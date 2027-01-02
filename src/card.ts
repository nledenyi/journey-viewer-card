import { LitElement, css, html, nothing, unsafeCSS, type PropertyValues } from "lit";
import { property, query, state } from "lit/decorators.js";
import type { ActionConfig, HomeAssistant, LovelaceCard } from "custom-card-helpers";
import { hasAction } from "custom-card-helpers";
import leafletCss from "leaflet/dist/leaflet.css?inline";
import type { CardConfig, RoutePoint, SourceConfig, StatsRow, Trip } from "./types.js";
import { TripMap } from "./map.js";
import { tileUrlError, type TilesHass } from "./map-tiles.js";
import {
  calendarDay,
  formatContext,
  formatStat,
  renderLabel,
  suitsDelta,
  validateLabelTemplate,
  type FormatContext,
} from "./format.js";
import { getByPath } from "./lookup.js";
import { findStrava, isActivity, isStrava, stravaSensors, type StravaHass } from "./strava.js";
import {
  normalizeFromHass,
  previousTrip,
  sortTrips,
  tripKey,
} from "./data.js";
import { lineColor } from "./palette.js";
import { actionHandler } from "./action-handler-directive.js";
import {
  barPct,
  computeTrend,
  gradientColor,
  matchThreshold,
  resolveMax,
  type TrendInfo,
} from "./decorators.js";
import { MAP_DEFAULTS, PAGINATION_DEFAULTS } from "./defaults.js";
import { STAT_CATALOGUE } from "./editor/stat-catalogue.js";

/** Bumped on each release; shown in the browser console. */
const CARD_VERSION = "0.4.0";

/** Layout constants used by getCardSize() to estimate a stable Lovelace size. */
const CARD_HEADER_HEIGHT_PX = 60;
const STATS_ROW_HEIGHT_PX = 50;
const STATS_GRID_DEFAULT_COLS = 4;
const DEFAULT_MAP_HEIGHT_PX = MAP_DEFAULTS.height;

/** hass.entities (HA 2023.4+) is missing from custom-card-helpers. */
function entityRegistry(
  hass: HomeAssistant,
): Record<string, { device_id?: string } | undefined> | undefined {
  return (hass as unknown as { entities?: Record<string, { device_id?: string }> }).entities;
}
const deviceId = (hass: HomeAssistant, entity: string): string | undefined =>
  entityRegistry(hass)?.[entity]?.device_id;

const hasTrips = (hass: HomeAssistant | undefined, entity: string): boolean => {
  const trips: unknown = hass?.states[entity]?.attributes.trips;
  return Array.isArray(trips) && trips.length > 0;
};

/** Watch only what the card shows, not the whole hass tree. */
function relevantEntitiesChanged(
  oldHass: HomeAssistant | undefined,
  newHass: HomeAssistant | undefined,
  entityIds: string[],
): boolean {
  if (!oldHass) return true;
  if (!newHass) return false;
  // User profile, unit system and theme. These objects are only replaced when
  // something in them changed.
  for (const k of ["locale", "config", "themes"] as const) {
    if (oldHass[k] !== newHass[k]) return true;
  }
  for (const id of entityIds) {
    if (oldHass.states[id] !== newHass.states[id]) return true;
    // The entity registry can arrive after the states.
    if (deviceId(oldHass, id) !== deviceId(newHass, id)) return true;
  }
  return false;
}

/** Wait this long before asking again for a route that could not be loaded.
 *  Paging to the trip asks at once. */
const ROUTE_RETRY_MS = 60_000;

const DATA_CONTRACT_URL = "https://github.com/nledenyi/journey-viewer-card#data-contract";

const DEFAULT_LABEL_TPL = "{relative_day} {start_time} ({distance} / {duration})";

/** Cached per-row decorations for one (trip, prevTrip) pair. Building a map
 *  per render keyed on the trip reference is cheap; recomputing thresholds,
 *  gradients, bar layers, and trend info on every reactive change is not. */
interface RowComputed {
  formatted: string;
  decorationColor?: string;
  effectiveIcon?: string;
  colorTarget: "value" | "tile";
  barBgLayer?: string;
  barUsesAuto: boolean;
  trendInfo?: TrendInfo;
}

/** Cards on the page that react to the arrow keys. */
const keyboardCards = new Set<JourneyViewerCard>();

/** Elements that use the arrow keys themselves, or cover the dashboard. */
const ARROW_KEY_OWNERS =
  "input, textarea, select, dialog, [contenteditable], [aria-modal=true], " +
  ["dialog", "alertdialog", "slider", "spinbutton", "tab", "menu", "menuitem",
   "listbox", "option", "combobox", "radio", "grid", "tree"]
    .map((r) => `[role=${r}]`)
    .join(", ");

export class JourneyViewerCard extends LitElement implements LovelaceCard {
  @property({ attribute: false }) public hass?: HomeAssistant;
  @state() private config?: CardConfig;
  @state() private index = 0;
  @state() private trips: Trip[] = [];

  @query(".tv-map") private mapEl?: HTMLElement;
  private tripMap?: TripMap;
  /** Units, language and time zone for the formatters. */
  private fmt: FormatContext = {};
  /** Calendar day of the last render, so "Today" does not outlive midnight. */
  private renderedDay?: number;
  /** Memoized stats-row decorations, keyed on (trip, prevTrip) reference pair.
   *  Cleared whenever `trips` changes (refreshTrips() reassigns the array). */
  private rowCache?: { trip: Trip; prevTrip?: Trip; rows: WeakMap<StatsRow, RowComputed> };
  /** The trip the user paged to. Unset while the card shows its default trip,
   *  so that a new trip can take that place. */
  private pinned?: string;
  /** Routes loaded through `route_service`, by trip, with the number of points
   *  the trip announced then: a trip that grew is loaded again. */
  private routeCache = new Map<string, { count: number; route: RoutePoint[] }>();
  /** When loading a trip's route last failed. */
  private routeFailed = new Map<string, number>();
  private routeFetchInFlight = new Set<string>();
  /** Bumped when a route arrives or fails, to render again. */
  @state() private routeVersion = 0;
  /** Source entities already warned about a missing $device_id, so the
   *  warning fires once per source instead of on every `updated()` cycle. */
  private warnedNoDevice = new Set<string>();
  /** Where the mouse went down on the map, to tell a click from a drag. */
  private mapDown?: { x: number; y: number };

  // ─── Lovelace lifecycle ────────────────────────────────────────────────

  /** The visual editor lives in its own ESM bundle. Lazy-load it the first
   *  time a user opens the edit dialog; keeps the main card bundle small. */
  static async getConfigElement(): Promise<HTMLElement> {
    await import("./editor/editor.js");
    return document.createElement("journey-viewer-card-editor");
  }

  /** `hass` is there when the card is added from the card picker. */
  static getStubConfig(hass?: HomeAssistant): Partial<CardConfig> {
    const entity = Object.keys(hass?.states ?? {}).find((id) => hasTrips(hass, id));
    return JourneyViewerCard.newConfig(entity ?? (hass && findStrava(hass)));
  }

  /** What a new card starts with. */
  static newConfig(entity?: string): Partial<CardConfig> {
    // Seed the two universal stats so a fresh card isn't map-only. Stamped
    // from the editor catalogue so the seeded rows can't drift from what the
    // stat picker would stamp (single-file bundle; the import costs nothing).
    const rows = ["distance", "duration"].map((id) => {
      const e = STAT_CATALOGUE.find((c) => c.id === id)!;
      const row: StatsRow = { key: e.key, label: e.label };
      if (e.defaultFormat) row.format = e.defaultFormat;
      if (e.defaultIcon) row.icon = e.defaultIcon;
      if (e.defaultDecimals != null) row.decimals = e.defaultDecimals;
      return row;
    });
    return {
      type: "custom:journey-viewer-card",
      sources: [{ name: "Journeys", entity: entity ?? "" }],
      stats_grid: { rows },
    };
  }

  setConfig(config: CardConfig): void {
    if (!config?.sources?.length) {
      throw new Error("journey-viewer-card: 'sources' is required");
    }
    if (config.label?.template) {
      const unknown = validateLabelTemplate(config.label.template);
      if (unknown.length) {
        throw new Error(
          `journey-viewer-card: unknown label template token(s): ${unknown.join(", ")}`,
        );
      }
    }
    if (
      config.default_index != null &&
      (!Number.isInteger(config.default_index) || config.default_index < 0)
    ) {
      throw new Error(
        "journey-viewer-card: 'default_index' must be a non-negative integer",
      );
    }
    const tileError = config.map?.tile_url && tileUrlError(config.map.tile_url);
    if (tileError) {
      throw new Error(`journey-viewer-card: map.tile_url: ${tileError}`);
    }
    // Map options are baked into the Leaflet instance at construction time
    // (tile provider, gestures, zoom behaviour). If they changed, tear the
    // map down so updated() rebuilds it against the new config - otherwise
    // editor changes to map.* silently don't apply until a page reload.
    if (
      this.tripMap &&
      JSON.stringify(this.config?.map ?? {}) !== JSON.stringify(config.map ?? {})
    ) {
      this.tripMap.destroy();
      this.tripMap = undefined;
    }
    this.config = config;
    this.index = config.default_index ?? 0;
    this.pinned = undefined;
    this.rowCache = undefined;
  }

  getCardSize(): number {
    const stats = this.config?.stats_grid?.rows?.length ?? 0;
    const mapH = this.config?.map?.height ?? DEFAULT_MAP_HEIGHT_PX;
    const statsHeight =
      Math.ceil(stats / STATS_GRID_DEFAULT_COLS) * STATS_ROW_HEIGHT_PX;
    return Math.ceil(
      (mapH + CARD_HEADER_HEIGHT_PX + statsHeight) / STATS_ROW_HEIGHT_PX,
    );
  }

  /** Sections-view layout hints (HA 2024.7+). `rows: "auto"` lets HA's
   *  grid CSS size the cell to the actual rendered card height. Same
   *  pattern HA's built-in entities-card uses for variable-height content
   *  - avoids the pixel-arithmetic trap of static heuristics that overflow
   *  whenever a config edge case pushes the card past the estimate. */
  getGridOptions(): {
    rows?: number | "auto";
    columns?: number;
    min_rows?: number;
    min_columns?: number;
    max_rows?: number;
    max_columns?: number;
  } {
    return { columns: 12, rows: "auto", min_columns: 6 };
  }

  // ─── State updates ─────────────────────────────────────────────────────

  /** Re-render only when something we actually care about changed. */
  protected override shouldUpdate(changed: PropertyValues): boolean {
    if (!this.config) return true;
    if (changed.size === 1 && changed.has("hass")) {
      if (calendarDay(new Date(), this.fmt) !== this.renderedDay) return true;
      const oldHass = changed.get("hass") as HomeAssistant | undefined;
      return relevantEntitiesChanged(oldHass, this.hass, this.watchedEntities());
    }
    return true;
  }

  private watched?: { config: unknown; entities: unknown; devices: unknown; ids: string[] };

  /** The source entities. For Strava also the sensors that belong to them,
   *  looked up again only when the registries change. */
  private watchedEntities(): string[] {
    const hass = this.hass as unknown as StravaHass;
    const { entities, devices } = hass;
    const w = this.watched;
    if (w && w.config === this.config && w.entities === entities && w.devices === devices) return w.ids;
    const ids = (this.config?.sources ?? []).flatMap(({ entity }) => {
      if (!entity) return [];
      return isStrava(hass, entity) ? [entity, ...stravaSensors(hass, entity).flat()] : [entity];
    });
    this.watched = { config: this.config, entities, devices, ids };
    return ids;
  }

  protected override willUpdate(changed: PropertyValues): void {
    this.fmt = formatContext(this.hass, this.config?.units);
    this.renderedDay = calendarDay(new Date(), this.fmt);
    if (changed.has("hass") || changed.has("config")) {
      this.refreshTrips();
    }
    if (changed.has("config")) {
      this.syncKeyboardListener();
    }
  }

  /** Keep the document-level keyboard listener in sync with
   *  config.pagination.keyboard. Called from willUpdate (config change) and
   *  from connectedCallback (re-attach after Lovelace edit-mode toggle).
   *  Idempotent: safe to call repeatedly. */
  private syncKeyboardListener(): void {
    // Default on, so `!== false` rather than `!!`.
    if (this.isConnected && this.config?.pagination?.keyboard !== false) {
      keyboardCards.add(this);
      document.addEventListener("keydown", this.handleKey);
    } else {
      keyboardCards.delete(this);
      document.removeEventListener("keydown", this.handleKey);
    }
  }

  protected override updated(_changed: PropertyValues): void {
    // Idempotent init + render. Called after every render, including the
    // first. ensureMap() bails if the map is already constructed; render()
    // bails if the container has zero size and queues an rAF retry. This
    // double-bail strategy is more reliable than scheduling rAFs from
    // firstUpdated, which races with Lit's internal property batch updates
    // inside HA's grid sections layout.
    this.showOnMap();
  }

  private showOnMap(): void {
    this.ensureMap();
    const trip = this.currentTrip;
    if (!this.tripMap || !trip) return;
    this.tripMap.render(this.resolveTrip(trip), this.sourceOf(trip)?.color);
    // Lazy-load the route polyline if the trip arrived without it (HA
    // ships only metadata in attributes; the full polyline lives in the
    // integration's cache and is fetched on demand via route_service).
    this.maybeLoadRoute(trip);
  }

  /** Return ``trip`` with ``route`` filled from the lazy-load cache. Until the
   *  route is there the map shows the endpoints only. */
  private resolveTrip(trip: Trip): Trip {
    if (trip.route?.length) return trip;
    const cached = this.routeCache.get(tripKey(trip));
    return cached ? { ...trip, route: cached.route } : trip;
  }

  /** The configured source a trip came from. */
  private sourceOf(trip: Trip): SourceConfig | undefined {
    return this.config?.sources?.find((s) => s.entity === trip.source_entity);
  }

  private routeDone(key: string, loaded?: { count: number; route: RoutePoint[] }): void {
    if (loaded) {
      this.routeCache.set(key, loaded);
      this.routeFailed.delete(key);
    } else {
      this.routeFailed.set(key, Date.now());
    }
    this.routeVersion += 1;
  }

  /** Kick off a route fetch for ``trip`` if not already cached / in-flight.
   *  No-op when the trip has no route (route_point_count missing or 0),
   *  when the trip already has a route, when the source has lazy-loading
   *  disabled, or when the payload references $device_id and no device id
   *  can be resolved.
   */
  private maybeLoadRoute(trip: Trip): void {
    const count = trip.route_point_count;
    if (trip.route?.length || !count || !trip.id || !this.hass) return;
    const key = tripKey(trip);
    if (this.routeCache.get(key)?.count === count) return;
    if (this.routeFetchInFlight.has(key)) return;
    if (Date.now() - (this.routeFailed.get(key) ?? 0) < ROUTE_RETRY_MS) return;

    const source = this.sourceOf(trip);
    if (!source?.entity) return;
    // Explicit undefined check (not ??): the docstring promises that "" AND
    // null both disable lazy-load; ?? would map null back to the default.
    const serviceName =
      source.route_service === undefined
        ? "toyota.get_trip_route"
        : source.route_service;
    if (!serviceName) return; // Empty/null disables lazy-load.

    const [domain, service] = serviceName.split(".");
    if (!domain || !service) return;

    // Build the service payload. Values are copied verbatim except for the
    // `$trip_id` / `$device_id` placeholders. Default payload matches
    // ha_toyota's get_trip_route; ha_strava needs {activity_id: "$trip_id"}.
    const payloadTemplate = source.route_service_data ?? {
      device_id: "$device_id",
      trip_id: "$trip_id",
    };
    const needsDevice = Object.values(payloadTemplate).some(
      (v) => typeof v === "string" && v.includes("$device_id"),
    );
    const device = deviceId(this.hass, source.entity);
    if (needsDevice && !device) {
      if (!entityRegistry(this.hass)) return; // Not loaded yet.
      if (!this.warnedNoDevice.has(source.entity)) {
        this.warnedNoDevice.add(source.entity);
        console.warn(
          `journey-viewer-card: source "${source.name}" has no device for ` +
            `$device_id in route_service_data; skipping route lazy-load. ` +
            `Template-sensor sources should set route_service_data without ` +
            `$device_id (e.g. {activity_id: "$trip_id"}).`,
        );
      }
      this.routeDone(key);
      return;
    }
    const data: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(payloadTemplate)) {
      if (v === "$trip_id") {
        // Exactly the placeholder: pass the id through verbatim so producers
        // with numeric trip ids keep numbers on the wire (a strict service
        // schema may reject a stringified int). Embedded placeholders
        // ("trip-$trip_id") still substitute as strings.
        data[k] = trip.id;
      } else if (typeof v === "string") {
        data[k] = v
          .replace("$trip_id", String(trip.id))
          .replace("$device_id", device ?? "");
      } else {
        data[k] = v;
      }
    }

    this.routeFetchInFlight.add(key);
    // HA's hass.callService(...) accepts (domain, service, data, target,
    // notifyOnError, returnResponse) - the 6th arg is missing from
    // custom-card-helpers's types but present at runtime since 2024.4.
    const callService = (this.hass as unknown as {
      callService: (
        domain: string,
        service: string,
        data: Record<string, unknown>,
        target?: unknown,
        notifyOnError?: boolean,
        returnResponse?: boolean,
      ) => Promise<{ response?: { route?: RoutePoint[] } }>;
    }).callService;

    callService(domain, service, data, undefined, false, true)
      .then((resp) => {
        const route = resp?.response?.route;
        // The trip announced points, so an empty answer is a failure too:
        // ha_toyota gives one when the trip is not in its cache yet.
        if (!Array.isArray(route) || !route.length) throw new Error("no route in the answer");
        this.routeDone(key, { count, route });
      })
      .catch((err: unknown) => {
        console.warn(
          `journey-viewer-card: ${serviceName} failed for trip ${trip.id}`,
          err,
        );
        this.routeDone(key);
      })
      .finally(() => {
        this.routeFetchInFlight.delete(key);
      });
  }

  /** default_index, limited to the trips there are. */
  private get defaultIndex(): number {
    return Math.min(this.config?.default_index ?? 0, this.trips.length - 1);
  }

  private refreshTrips(): void {
    if (!this.config) return;
    const fromEntity = normalizeFromHass(this.hass, this.config.sources ?? []);
    this.trips = sortTrips(fromEntity, this.config.order ?? "newest_first");
    // While there are none, remember where we were for when they come back.
    if (this.trips.length) {
      const at = this.trips.findIndex((t) => tripKey(t) === this.pinned);
      this.index =
        this.pinned == null
          ? this.defaultIndex
          : at >= 0
            ? at
            : Math.min(this.index, this.trips.length - 1);
    }
    // Trip array reassigned -> bust per-row decoration cache.
    this.rowCache = undefined;
  }

  private ensureMap(): void {
    // render() drops .tv-map in the empty states and creates a new one later;
    // a TripMap bound to the old node would draw into a detached element.
    if (this.tripMap && !this.tripMap.isBoundTo(this.mapEl)) {
      this.tripMap.destroy();
      this.tripMap = undefined;
    }
    if (!this.mapEl || this.tripMap) return;
    this.tripMap = new TripMap(
      this.mapEl,
      this.config?.map ?? {},
      this.hass as unknown as TilesHass,
    );
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.tripMap?.destroy();
    this.tripMap = undefined;
    this.syncKeyboardListener();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.syncKeyboardListener();
    // Recover from Lovelace edit-mode toggle: the card was disconnected
    // (which destroyed the TripMap) and now reconnected. Lit's updated()
    // doesn't refire on reconnect alone if no reactive prop changed, so
    // we manually rebuild + render after the next paint.
    requestAnimationFrame(() => {
      // The card may have been disconnected again before this frame fired
      // (rapid edit-mode toggle, card deleted). Building a TripMap now would
      // leak it - disconnectedCallback already ran and won't run again.
      if (!this.isConnected) return;
      this.showOnMap();
    });
  }

  // ─── Pagination ────────────────────────────────────────────────────────

  private get currentTrip(): Trip | undefined {
    return this.trips[this.index];
  }

  private prev = (ev?: Event): void => {
    ev?.stopPropagation();
    const wrap = this.config?.pagination?.wrap ?? PAGINATION_DEFAULTS.wrap;
    if (this.index > 0) this.show(this.index - 1);
    else if (wrap) this.show(this.trips.length - 1);
  };

  private next = (ev?: Event): void => {
    ev?.stopPropagation();
    const wrap = this.config?.pagination?.wrap ?? PAGINATION_DEFAULTS.wrap;
    if (this.index < this.trips.length - 1) this.show(this.index + 1);
    else if (wrap) this.show(0);
  };

  private show(index: number): void {
    const trip = this.trips[index];
    if (!trip) return; // Arrow key on an empty list.
    this.index = index;
    this.pinned = index === this.defaultIndex ? undefined : tripKey(trip);
    this.routeFailed.delete(tripKey(trip)); // Ask again.
  }

  /** HA's action handler listens on ha-card for these. Stop the ones from the
   *  pager, or paging would also run the tap action. Arrow keys must pass, the
   *  document listener needs them. */
  private stopAction = (ev: Event): void => {
    if (ev instanceof KeyboardEvent && !["Enter", " "].includes(ev.key)) return;
    ev.stopPropagation();
  };

  /** Same for the map: its own controls, the end of a mouse drag, and all of
   *  it when gestures are enabled. */
  private guardMap = (ev: Event): void => {
    let dragged = false;
    if (ev instanceof MouseEvent) {
      const { clientX: x, clientY: y } = ev;
      if (ev.type === "mousedown") this.mapDown = { x, y };
      else if (this.mapDown)
        dragged = Math.hypot(x - this.mapDown.x, y - this.mapDown.y) > 10;
    }
    const onControl = ev
      .composedPath()
      .some((n) => n instanceof Element && n.classList.contains("leaflet-control"));
    if (onControl || dragged || this.config?.map?.gestures === "enabled")
      this.stopAction(ev);
  };

  private handleKey = (ev: KeyboardEvent): void => {
    if (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight") return;
    if (ev.defaultPrevented || ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
    const path = ev.composedPath();
    if (path.some((n) => n instanceof Element && n.matches(ARROW_KEY_OWNERS))) return;
    // With several cards on the page only the focused or hovered one reacts.
    const cards = [...keyboardCards];
    const target =
      cards.find((c) => path.includes(c)) ??
      cards.find((c) => c.matches(":hover")) ??
      (cards.length === 1 ? cards[0] : undefined);
    if (target !== this) return;
    if (ev.key === "ArrowLeft") this.prev();
    else this.next();
  };

  // ─── Actions (tap / hold / double-tap) ─────────────────────────────────

  /** Forward the resolved interaction up the tree as a `hass-action` event.
   *  HA's standard handler picks it up and routes to more-info / toggle /
   *  perform-action / navigate / url / etc., honouring confirmations and
   *  haptics - we don't reimplement that machinery here. Default actions
   *  follow the HA convention: tap → more-info, hold/double-tap → none.
   *  See https://developers.home-assistant.io/blog/2023/07/07/action-event-custom-cards/ */
  private handleAction = (ev: CustomEvent<{ action?: string }>): void => {
    if (!this.hass || !this.config || !ev.detail?.action) return;
    const action = ev.detail.action;
    const synthetic = {
      ...this.config,
      // More-info opens the sensor the trip on screen came from.
      entity: this.currentTrip?.more_info_entity ?? this.currentTrip?.source_entity,
      tap_action: this.tapAction,
    };
    const event = new Event("hass-action", { bubbles: true, composed: true });
    (event as Event & { detail?: unknown }).detail = {
      config: synthetic,
      action,
    };
    this.dispatchEvent(event);
  };

  private get tapAction(): ActionConfig {
    return this.config?.tap_action ?? { action: "more-info" };
  }

  // ─── Render ────────────────────────────────────────────────────────────

  protected override render() {
    if (!this.trips.length) return this.renderEmpty();
    const trip = this.currentTrip!;
    const icon = this.sourceOf(trip)?.icon;
    const hasHold = hasAction(this.config?.hold_action);
    const hasDoubleClick = hasAction(this.config?.double_tap_action);
    const actionable = hasAction(this.tapAction) || hasHold || hasDoubleClick;
    return html`<ha-card
      class=${actionable ? "tv-actionable" : ""}
      .actionHandler=${actionHandler({ hasHold, hasDoubleClick, disabled: !actionable })}
      @action=${this.handleAction}
    >
      ${this.renderTitle()}
      <div class="tv-header">
        ${icon ? html`<ha-icon class="tv-source-icon" icon=${icon}></ha-icon>` : nothing}
        <div class="tv-label">${renderLabel(this.config?.label?.template ?? DEFAULT_LABEL_TPL, trip, this.fmt)}</div>
        ${this.renderPager()}
      </div>
      <div
        class="tv-map-wrap"
        @mousedown=${this.guardMap}
        @touchstart=${this.guardMap}
        @touchend=${this.guardMap}
        @keydown=${this.guardMap}
        @click=${this.guardMap}
        style=${`height: ${this.config?.map?.height ?? DEFAULT_MAP_HEIGHT_PX}px;`}
      >
        <div class="tv-map"></div>
        ${this.renderLegend(trip)}
        ${this.routeFailed.has(tripKey(trip))
          ? html`<div class="tv-note">Route unavailable</div>`
          : nothing}
      </div>
      ${this.renderStats(trip)}
    </ha-card>`;
  }

  private renderTitle() {
    return this.config?.title
      ? html`<div class="tv-title">${this.config.title}</div>`
      : nothing;
  }

  /** Tiny corner overlay explaining the line colours. */
  private renderLegend(trip: Trip) {
    const polyline = this.config?.map?.polyline;
    const colorBy = polyline?.color_by ?? "solid";
    let labels: Array<[key: string, label: string]>;
    if (colorBy === "ev") {
      labels = [["ev", "EV"], ["ice", "ICE"]];
    } else if (colorBy === "overspeed") {
      labels = [["overspeed", "Overspeed"], ["solid", "Normal"]];
    } else if (colorBy === "highway") {
      labels = [["highway", "Highway"], ["solid", "City"]];
    } else if (colorBy === "mode") {
      const route = this.resolveTrip(trip).route;
      const modes = new Set(Array.isArray(route) ? route.map((p) => p?.mode ?? 0) : []);
      labels = [...modes].sort().map((m) => [`mode_${m}`, `Mode ${m}`]);
    } else {
      return nothing;
    }
    if (!labels.length) return nothing;
    const items = labels.map(([key, label]) => ({ color: lineColor(key, polyline), label }));
    return html`<div class="tv-legend">
      ${items.map(
        (it) => html`<div class="tv-legend-item">
          <span class="tv-legend-dot" style=${`background: ${it.color};`}></span>
          <span>${it.label}</span>
        </div>`,
      )}
    </div>`;
  }

  private renderEmpty() {
    const states = this.hass?.states;
    const entities = (this.config?.sources ?? [])
      .map((s) => s.entity)
      .filter((e): e is string => !!e);
    // A wrong entity id must not look like an empty trip list.
    const missing = states ? entities.filter((e) => !states[e]) : [];
    if (missing.length) {
      return html`<ha-card>
        ${this.renderTitle()}
        <hui-warning>Entity not found: ${missing.join(", ")}</hui-warning>
      </ha-card>`;
    }
    const e = this.config?.empty_state ?? {};
    let title = e.title ?? "No trips";
    let body: unknown = e.body ?? "No trip data available.";
    // Nor must a sensor of another kind.
    const unsuitable = entities.find(
      (id) =>
        states?.[id] &&
        !["unavailable", "unknown"].includes(states[id].state) &&
        !isStrava(this.hass, id) &&
        !Array.isArray(states[id].attributes.trips),
    );
    if (!entities.length) {
      title = e.title ?? "No source configured";
      body = e.body ?? "Pick a source entity in the card editor to get started.";
    } else if (unsuitable) {
      title = "No trip list";
      body = html`${unsuitable} has no <code>trips</code> attribute. See
        <a href=${DATA_CONTRACT_URL} target="_blank" rel="noreferrer">what the card needs</a>.`;
    }
    // "" explicitly suppresses the icon (YAML-only escape hatch - the GUI
    // editor strips empty strings); unset falls back to the default.
    const icon = e.icon === "" ? undefined : (e.icon ?? "mdi:map-marker-off");
    return html`<ha-card>
      ${this.renderTitle()}
      <div class="tv-empty">
        ${icon ? html`<ha-icon icon=${icon}></ha-icon>` : nothing}
        <div class="tv-empty-title">${title}</div>
        <div class="tv-empty-body">${body}</div>
      </div>
    </ha-card>`;
  }

  private renderPager() {
    if (!this.trips.length) return nothing;
    const cfg = this.config?.pagination ?? {};
    const counter = cfg.show_counter !== false;
    const wrap = cfg.wrap ?? PAGINATION_DEFAULTS.wrap;
    const atFirst = !wrap && this.index === 0;
    const atLast = !wrap && this.index === this.trips.length - 1;
    return html`<div
      class="tv-pager"
      @mousedown=${this.stopAction}
      @touchstart=${this.stopAction}
      @touchend=${this.stopAction}
      @keydown=${this.stopAction}
      @click=${this.stopAction}
    >
      <button
        class="tv-btn"
        ?disabled=${atFirst}
        @click=${this.prev}
        aria-label="Previous trip"
        title="Previous trip"
      >
        ‹
      </button>
      ${counter
        ? html`<span class="tv-counter" aria-label="Trip ${this.index + 1} of ${this.trips.length}">${this.index + 1} / ${this.trips.length}</span>`
        : nothing}
      <button
        class="tv-btn"
        ?disabled=${atLast}
        @click=${this.next}
        aria-label="Next trip"
        title="Next trip"
      >
        ›
      </button>
    </div>`;
  }

  private renderStats(trip: Trip) {
    const grid = this.config?.stats_grid;
    if (!grid?.rows?.length) return nothing;
    const cols = grid.columns_default ?? STATS_GRID_DEFAULT_COLS;
    const colsMobile = grid.columns_mobile ?? 2;
    const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
    const bgAlpha = grid.tile_bg_alpha != null ? clamp01(grid.tile_bg_alpha) : 1;
    const styleParts = [
      `--tv-cols: ${cols}`,
      `--tv-cols-mobile: ${colsMobile}`,
      `--jv-tile-bg-alpha: ${bgAlpha}`,
    ];
    if (grid.tile_bg_color) {
      styleParts.push(`--jv-tile-bg-color: ${grid.tile_bg_color}`);
    }
    const prevTrip = previousTrip(this.trips, this.index, this.config?.order ?? "newest_first");

    // (Re-)build the per-trip cache when the (trip, prevTrip) pair changes.
    if (
      !this.rowCache ||
      this.rowCache.trip !== trip ||
      this.rowCache.prevTrip !== prevTrip
    ) {
      this.rowCache = { trip, prevTrip, rows: new WeakMap() };
    }

    return html`<div class="tv-stats-wrap">
      <div class="tv-stats" style=${styleParts.join("; ")}>
        ${grid.rows.map((row) => this.renderStatTile(row, trip, prevTrip))}
      </div>
    </div>`;
  }

  /** Compute the resolved numeric value for a row, honoring `ratio_of`.
   *  Returns the value to display (used by formatStat) and the number to
   *  feed the threshold/bar/trend computations. They diverge only when
   *  ratio_of is set + the denominator is missing → both null. */
  private computeRowValue(
    row: StatsRow,
    trip: Trip,
  ): { display: unknown; numeric: number | null } {
    let display: unknown = row.key ? getByPath(trip, row.key) : undefined;
    let numeric =
      typeof display === "number" ? display : display == null ? null : Number(display);
    if (row.ratio_of && numeric != null && Number.isFinite(numeric)) {
      const denomRaw = getByPath(trip, row.ratio_of);
      const denom = typeof denomRaw === "number" ? denomRaw : Number(denomRaw);
      if (Number.isFinite(denom) && denom !== 0) {
        numeric = numeric / denom;
        display = numeric;
      } else {
        numeric = null;
        display = null;
      }
    }
    return { display, numeric };
  }

  /** Resolve the bar background gradient layer for a row. Returns undefined
   *  when no bar is configured or the value is missing/non-finite. */
  private computeBarLayer(
    row: StatsRow,
    trip: Trip,
    numeric: number | null,
    decorationColor: string | undefined,
  ): string | undefined {
    const bar = row.bar;
    if (!bar || numeric == null || !Number.isFinite(numeric)) return undefined;
    const max = resolveMax(bar.max, trip);
    if (max == null) return undefined;
    const pct = barPct(numeric, max);
    const explicit = bar.color && bar.color !== "auto" ? bar.color : null;
    const barColor =
      explicit ??
      decorationColor ??
      // Fall back to primary if `auto` was set but no thresholds resolved.
      "var(--primary-color, #03a9f4)";
    const track = bar.track ?? "transparent";
    // Multi-layer background: bar gradient on top, tile bg below (the
    // existing color-mix on .tv-tile via --jv-tile-bg-color/alpha).
    return `linear-gradient(to right, ${barColor} ${pct}%, ${track} ${pct}%)`;
  }

  /** Compute trend info for a row, including ratio_of-aware previous value. */
  private computeRowTrend(
    row: StatsRow,
    prevTrip: Trip | undefined,
    numeric: number | null,
  ): TrendInfo | undefined {
    if (!row.trend || !prevTrip || !row.key) return undefined;
    const prevValue = getByPath(prevTrip, row.key);
    let prevNumeric: number | null =
      typeof prevValue === "number"
        ? prevValue
        : prevValue == null
          ? null
          : Number(prevValue);
    if (row.ratio_of && prevNumeric != null && Number.isFinite(prevNumeric)) {
      const denomRaw = getByPath(prevTrip, row.ratio_of);
      const denom = typeof denomRaw === "number" ? denomRaw : Number(denomRaw);
      prevNumeric =
        Number.isFinite(denom) && denom !== 0 ? prevNumeric / denom : null;
    }
    return computeTrend(numeric, prevNumeric, row.trend.invert ?? false);
  }

  /** Build (or reuse) the cached set of computed decorations for one row. */
  private getRowComputed(
    row: StatsRow,
    trip: Trip,
    prevTrip: Trip | undefined,
  ): RowComputed {
    const cache = this.rowCache!;
    const cached = cache.rows.get(row);
    if (cached) return cached;

    const { display, numeric } = this.computeRowValue(row, trip);
    const formatted = formatStat(display, row.format, row.decimals, this.fmt);

    const matched = matchThreshold(numeric, row.thresholds);
    const decorationColor =
      (row.color_mode ?? "solid") === "gradient"
        ? gradientColor(numeric, row.thresholds)
        : matched?.color;
    const colorTarget = row.color_target ?? "value";
    const effectiveIcon = matched?.icon ?? row.icon;
    const barUsesAuto = !!row.bar && (!row.bar.color || row.bar.color === "auto");
    const barBgLayer = this.computeBarLayer(row, trip, numeric, decorationColor);
    const trendInfo = this.computeRowTrend(row, prevTrip, numeric);

    const computed: RowComputed = {
      formatted,
      decorationColor,
      effectiveIcon,
      colorTarget,
      barBgLayer,
      barUsesAuto,
      trendInfo,
    };
    cache.rows.set(row, computed);
    return computed;
  }

  private renderStatTile(row: StatsRow, trip: Trip, prevTrip: Trip | undefined) {
    const c = this.getRowComputed(row, trip, prevTrip);

    // When the bar IS using the threshold color (bar.color: auto), the bar
    // already carries the colour signal. Applying color_target as well would
    // double-up the same colour and tank value-text readability. Skip the
    // redundant decoration in that case. User who wants both can set
    // bar.color to an explicit colour distinct from the thresholds.
    const colorOnTextOrTile = c.barUsesAuto ? undefined : c.decorationColor;

    const tileStyles: string[] = [];
    const tileClasses: string[] = ["tv-tile"];
    if (colorOnTextOrTile) {
      if (c.colorTarget === "value") {
        tileStyles.push(`--jv-row-color: ${colorOnTextOrTile}`);
      } else {
        tileStyles.push(`--jv-tile-bg-color: ${colorOnTextOrTile}`);
      }
    }
    if (c.barBgLayer) {
      tileStyles.push(`--jv-bar-layer: ${c.barBgLayer}`);
      tileClasses.push("has-bar");
    }
    if (c.colorTarget === "value" && colorOnTextOrTile)
      tileClasses.push("colored-value");

    return html`<div
      class=${tileClasses.join(" ")}
      style=${tileStyles.join("; ")}
    >
      <div class="tv-tile-label">
        ${c.trendInfo && row.trend?.position === "replace_icon"
          ? this.renderTrendIcon(c.trendInfo, row)
          : c.effectiveIcon
            ? html`<ha-icon icon=${c.effectiveIcon}></ha-icon>`
            : nothing}
        ${row.label}
      </div>
      <div class="tv-tile-value">
        ${c.trendInfo && row.trend?.position === "before_value"
          ? this.renderTrend(c.trendInfo, row)
          : nothing}
        ${c.formatted}
        ${c.trendInfo &&
        (row.trend?.position === "after_value" || row.trend?.position == null)
          ? this.renderTrend(c.trendInfo, row)
          : nothing}
      </div>
    </div>`;
  }

  private renderTrend(info: TrendInfo, row: StatsRow) {
    const arrow = info.direction === "up" ? "↑" : info.direction === "down" ? "↓" : "→";
    return html`<span class=${`tv-trend tv-trend-${info.sentiment}`}
      >${arrow}${this.trendDelta(info, row)}</span
    >`;
  }

  /** " 1.20 km", or "" when the delta is switched off or zero. */
  private trendDelta(info: TrendInfo, row: StatsRow): string {
    // Delta format precedence (most → least specific):
    //   1. trend.format if user set it explicitly
    //   2. row.format if it is a unit preset or a bare percentage: units must
    //      transfer to the delta or the number is meaningless
    //   3. plain numeric with smart decimals (integer → 0, float → 2)
    // Templates like "{v} / 100" are NOT inherited because the "/ 100"
    // suffix would misread on a delta. Users with max-suffix templates set
    // trend.format explicitly (usually `~` or "{v}").
    const fmt = row.trend?.format ?? (suitsDelta(row.format) ? row.format : undefined);
    const decimals =
      row.decimals ?? (fmt ? undefined : Number.isInteger(info.delta) ? 0 : 2);
    return row.trend?.show_delta && info.direction !== "flat"
      ? ` ${formatStat(Math.abs(info.delta), fmt, decimals, this.fmt)}`
      : "";
  }

  private renderTrendIcon(info: TrendInfo, row: StatsRow) {
    const icon =
      info.direction === "up"
        ? "mdi:trending-up"
        : info.direction === "down"
          ? "mdi:trending-down"
          : "mdi:trending-neutral";
    return html`<span class=${`tv-trend tv-trend-${info.sentiment}`}
      ><ha-icon icon=${icon}></ha-icon>${this.trendDelta(info, row)}</span
    >`;
  }

  static override styles = css`
    ${unsafeCSS(leafletCss)}

    /*
     * Theme tokens. Every value below cascades from HA theme variables when
     * present, otherwise sensible fallbacks. Users can override any of them
     * via:
     *   - theme YAML:  journey-viewer-polyline-ev: "#ff00aa"
     *   - card_mod:    :host { --journey-viewer-polyline-ev: hotpink; }
     *   - per-card YAML: map.polyline.palette.ev: "#ff00aa"  (highest precedence)
     */
    :host {
      --jv-radius: var(--ha-card-border-radius, 12px);
      --jv-radius-sm: 6px;
      --jv-tile-bg: var(--secondary-background-color, #f3f4f6);
      --jv-legend-bg: var(--card-background-color, rgba(255, 255, 255, 0.92));
      --jv-leaflet-control-bg: var(--card-background-color, #fff);
      --jv-leaflet-control-fg: var(--primary-text-color, #333);
    }

    ha-card {
      /* Real HA's ha-card is block already; this makes the padding also
         apply when the element is undefined (dev harness, tests). */
      display: block;
      padding: 12px 12px 8px;
      box-sizing: border-box;
    }
    /* When tap/hold/double-tap actions are configured, hint affordance.
       Cursor only appears outside the map (Leaflet sets its own cursors)
       and outside pager buttons (their own .tv-btn cursor wins). */
    ha-card.tv-actionable {
      cursor: pointer;
    }

    /* Make Leaflet's zoom buttons + attribution legible against any theme.
       Leaflet ships its own white-background controls; without an override
       they look stark against HA dark themes. */
    .leaflet-bar a,
    .leaflet-bar a:hover {
      background-color: var(--jv-leaflet-control-bg);
      color: var(--jv-leaflet-control-fg);
      border-bottom-color: var(--divider-color, #ddd);
    }
    .leaflet-bar a:hover {
      background-color: var(--secondary-background-color, #eee);
    }
    /* The raster tiles have no dark variant. Home Assistant darkens its own
       raster map with this filter, which it defines for dark themes only. */
    .tv-map-auto .leaflet-tile-pane .leaflet-tile {
      filter: var(--map-filter, none);
    }
    /* OSM asks for a credit that is readable without hovering. */
    .leaflet-container .leaflet-control-attribution {
      background: color-mix(in srgb, var(--jv-leaflet-control-bg) 85%, transparent);
      color: var(--jv-leaflet-control-fg);
      font-size: 10px;
      padding: 0 5px;
      line-height: 16px;
    }
    .leaflet-container .leaflet-control-attribution a {
      color: inherit;
      text-decoration: underline;
    }
    .tv-title {
      font-weight: 500;
      font-size: 16px;
      /* Whole pixels: a map at a fractional offset shows seams. */
      line-height: 24px;
      margin-bottom: 8px;
    }
    .tv-header {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 8px;
    }
    .tv-label {
      flex: 1;
      font-weight: 500;
      font-size: 14px;
      line-height: 20px;
      color: var(--primary-text-color);
    }
    .tv-source-icon {
      --mdc-icon-size: 20px;
      color: var(--secondary-text-color);
    }
    .tv-pager {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .tv-btn {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      border: 1px solid var(--primary-color, #03a9f4);
      background: transparent;
      color: var(--primary-color, #03a9f4);
      cursor: pointer;
      font-size: 18px;
      line-height: 1;
      padding: 0;
      transition:
        background 120ms ease,
        opacity 120ms ease;
    }
    /* Hover, mousedown, and keyboard focus all share the filled-accent look.
       Without explicit :active and :focus-visible rules the browser falls
       back to its default light-grey button styling, which is near-identical
       to our [disabled] state and makes a freshly-clicked button look like
       it just got greyed out. */
    .tv-btn:hover:not([disabled]),
    .tv-btn:active:not([disabled]),
    .tv-btn:focus-visible:not([disabled]) {
      background: var(--primary-color, #03a9f4);
      color: var(--text-primary-color, #fff);
      outline: none;
    }
    /* Suppress the default focus ring when focus came from a click (mouse).
       :focus-visible above keeps the ring for keyboard users who need it. */
    .tv-btn:focus:not(:focus-visible) {
      outline: none;
    }
    .tv-btn[disabled] {
      opacity: 0.3;
      cursor: default;
      border-color: var(--disabled-text-color, #999);
      color: var(--disabled-text-color, #999);
    }
    .tv-counter {
      font-size: 12px;
      color: var(--secondary-text-color);
      min-width: 36px;
      text-align: center;
    }
    .tv-map-wrap {
      width: 100%;
      border-radius: var(--jv-radius);
      overflow: hidden;
      background: var(--jv-tile-bg);
      /* Confine Leaflet z-index stack to this card. Without isolation, Leaflet
         .leaflet-top/.leaflet-bottom controls (z-index 1000) escape upward and
         overlap HA's side drawer + mobile-app nav. Establishing a new stacking
         context here clamps all Leaflet z-indexes to within. */
      isolation: isolate;
      position: relative;
      z-index: 0;
    }
    .tv-map {
      width: 100%;
      height: 100%;
      /* Leaflet's own light grey would flash in a dark theme. */
      background: var(--jv-tile-bg);
    }
    .tv-legend {
      position: absolute;
      top: 8px;
      right: 8px;
      background: var(--jv-legend-bg);
      border-radius: var(--jv-radius-sm);
      padding: 4px 8px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
      display: flex;
      gap: 10px;
      font-size: 11px;
      pointer-events: none;
      z-index: 400;
    }
    .tv-note {
      position: absolute;
      left: 8px;
      bottom: 8px;
      background: var(--jv-legend-bg);
      color: var(--primary-text-color);
      border-radius: var(--jv-radius-sm);
      padding: 4px 8px;
      font-size: 11px;
      pointer-events: none;
      z-index: 400;
    }
    .tv-legend-item {
      display: flex;
      align-items: center;
      gap: 4px;
      color: var(--primary-text-color);
    }
    .tv-legend-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      display: inline-block;
    }
    /* The width of the card decides, not of the window: a card in a narrow
       column of a wide screen needs the small layout too. */
    .tv-stats-wrap {
      container-type: inline-size;
      margin-top: 8px;
    }
    .tv-stats {
      display: grid;
      grid-template-columns: repeat(var(--tv-cols, 4), minmax(0, 1fr));
      gap: 8px;
    }
    @container (max-width: 400px) {
      .tv-stats {
        grid-template-columns: repeat(var(--tv-cols-mobile, 2), minmax(0, 1fr));
      }
    }
    .tv-tile {
      /* Background composes two layers when a bar is present:
         1. Bar gradient overlay (top layer, opaque colored fill on left,
            track on right; supplied via --jv-bar-layer).
         2. Tile base color via color-mix (theme bg or per-row override,
            with alpha multiplier).
         When .has-bar is absent, --jv-bar-layer falls back to a transparent
         layer so the tile base shines through. */
      background:
        var(--jv-bar-layer, linear-gradient(transparent, transparent)),
        color-mix(
          in srgb,
          var(--jv-tile-bg-color, var(--jv-tile-bg))
            calc(var(--jv-tile-bg-alpha, 1) * 100%),
          transparent
        );
      border-radius: var(--jv-radius);
      padding: 8px 10px;
    }
    /* When color_target=value, the matched threshold colour rides on
       --jv-row-color which only the value text reads. Default fall-through
       is the tile's own primary text colour (no decoration). */
    .tv-tile.colored-value .tv-tile-value {
      color: var(--jv-row-color);
    }
    /* Trend arrow colours by sentiment. */
    .tv-trend {
      white-space: nowrap;
      font-weight: 500;
      margin: 0 4px;
      font-size: 13px;
    }
    .tv-trend-good {
      color: var(--success-color, #2a9d8f);
    }
    .tv-trend-bad {
      color: var(--error-color, #e63946);
    }
    .tv-trend-neutral {
      color: var(--secondary-text-color, #888);
    }
    .tv-tile-label .tv-trend ha-icon {
      --mdc-icon-size: 18px;
    }
    .tv-tile-label {
      font-size: 11px;
      color: var(--secondary-text-color);
      display: flex;
      align-items: center;
      gap: 4px;
    }
    /* Arrow, difference and label do not fit side by side in a narrow tile. */
    .tv-tile-label:has(.tv-trend) {
      flex-wrap: wrap;
    }
    .tv-tile-label ha-icon {
      --mdc-icon-size: 14px;
    }
    .tv-tile-value {
      font-size: 16px;
      font-weight: 500;
      margin-top: 2px;
    }
    .tv-empty {
      padding: 24px;
      text-align: center;
      color: var(--secondary-text-color);
    }
    .tv-empty ha-icon {
      --mdc-icon-size: 48px;
      margin-bottom: 8px;
    }
    .tv-empty-title {
      font-size: 16px;
      font-weight: 500;
      margin-bottom: 4px;
    }
  `;
}

// Self-register for Lovelace card picker. Guard against the bundle being
// re-evaluated (HACS hot-reload, manual reload via the resources page,
// import() from another script) by checking the registry before defining.
// We deliberately AVOID the `@customElement` decorator on JourneyViewerCard
// because it throws synchronously on duplicate registration; manual
// `customElements.define` lets us guard idempotently.
declare global {
  interface Window {
    customCards?: Array<{
      type: string;
      name: string;
      description: string;
      preview?: boolean;
      documentationURL?: string;
      getEntitySuggestion?: (
        hass: HomeAssistant,
        entity: string,
      ) => { config: Record<string, unknown> } | null;
    }>;
  }
}
if (!customElements.get("journey-viewer-card")) {
  customElements.define("journey-viewer-card", JourneyViewerCard);
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: "journey-viewer-card",
    name: "Journey Viewer",
    description:
      "Your trips one at a time, on a map with stats. For ha_toyota, ha_strava, or any sensor with a list of trips.",
    preview: true,
    documentationURL: "https://github.com/nledenyi/journey-viewer-card#readme",
    // Offers the card when one of its sensors is picked (By entity).
    getEntitySuggestion: (hass, entity) =>
      hasTrips(hass, entity) || isActivity((hass as unknown as StravaHass).states[entity])
        ? { config: JourneyViewerCard.newConfig(entity) as Record<string, unknown> }
        : null,
  });
  // HACS convention: emit a styled banner on first load so users can confirm
  // version + presence in DevTools console without poking around.
  // eslint-disable-next-line no-console
  console.info(
    `%c JOURNEY-VIEWER-CARD %c v${CARD_VERSION} `,
    "color: white; background: #1d8cf8; font-weight: 700;",
    "color: #1d8cf8; background: white; font-weight: 700;",
  );
}
