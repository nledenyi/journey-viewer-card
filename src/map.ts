/** Leaflet map wrapper: render one trip's polyline + start/end + behaviour markers. */

import L from "leaflet";
import { tripKey } from "./data.js";
import type { MapConfig, RoutePoint, Trip } from "./types.js";
import { MAP_DEFAULTS, POLYLINE_DEFAULTS } from "./defaults.js";
import { addTiles, type TilesHass } from "./map-tiles.js";
import { lineColor } from "./palette.js";

export class TripMap {
  private map?: L.Map;
  private layer?: L.LayerGroup;
  private stopTiles?: () => void;
  private resizeObserver?: ResizeObserver;
  /** Deferred setTimeout / rAF callbacks still pending, so destroy() can
   *  cancel them wholesale - calling into a removed Leaflet instance throws
   *  on its unloaded panes (e.g. an editor map.* change tears the map down
   *  between slider ticks, after checkpoints were already scheduled). */
  private pendingTimeouts = new Set<ReturnType<typeof setTimeout>>();
  private pendingFrames = new Set<number>();
  /** Last trip the caller asked us to render, replayed when the container
   *  gets a size or changes it. */
  private last?: { trip: Trip; sourceColor?: string };
  /** What is on the map now, to skip updates that change nothing on it. */
  private drawn?: { key: string; content: string; hasRoute: boolean };
  /** The view the last fit ended on. As long as the map is still there the
   *  user has not moved it. */
  private fitted?: { zoom: number; center: L.LatLng };
  private lastSize = { w: 0, h: 0 };

  constructor(
    private container: HTMLElement,
    private cfg: MapConfig,
    private hass?: TilesHass,
  ) {
    // Observe from day one. If render() is called while the container is
    // zero-sized (hidden conditional card, inactive tab, edit-mode layout
    // churn), the observer wakes us the moment layout gives it a real box - 
    // no rAF polling, no busy-loop while the card stays hidden.
    this.resizeObserver = new ResizeObserver(([entry]) => this.onResize(entry));
    this.resizeObserver.observe(container);
  }

  isBoundTo(el: HTMLElement | null | undefined): boolean {
    return this.container === el;
  }

  private onResize(entry: ResizeObserverEntry | undefined): void {
    if (!entry) return;
    const { width, height } = entry.contentRect;
    if (width === 0 || height === 0) {
      // Container hidden (edit mode, drawer collapse, off-screen). Reset
      // our size tracking so the next non-zero observation is treated as
      // a meaningful resize.
      this.lastSize = { w: 0, h: 0 };
      return;
    }
    if (!this.map) {
      // Container just gained real dimensions; replay the render that
      // ensure() had to shelve while the box was 0×0.
      if (this.last) this.render(this.last.trip, this.last.sourceColor);
      return;
    }
    this.map.invalidateSize();
    const sizeChanged =
      Math.abs(width - this.lastSize.w) > 1 ||
      Math.abs(height - this.lastSize.h) > 1;
    this.lastSize = { w: width, h: height };
    if (sizeChanged && this.last) {
      // Defer one frame so Leaflet's invalidateSize commit fully applies
      // before we re-fit. render() doesn't mutate container size, so this
      // won't loop the observer.
      this.deferFrame(() => {
        // invalidateSize() alone leaves the line at the old pixel positions.
        if (this.drawn) this.drawn.content = "";
        if (this.last) this.render(this.last.trip, this.last.sourceColor);
      });
    }
  }

  /** Track a macrotask-deferred callback so destroy() can cancel it. */
  private deferTimeout(fn: () => void): void {
    const t = setTimeout(() => {
      this.pendingTimeouts.delete(t);
      fn();
    }, 0);
    this.pendingTimeouts.add(t);
  }

  /** Track a frame-deferred callback so destroy() can cancel it. */
  private deferFrame(fn: () => void): void {
    const f = requestAnimationFrame(() => {
      this.pendingFrames.delete(f);
      fn();
    });
    this.pendingFrames.add(f);
  }

  /**
   * Init Leaflet once the container has real dimensions.
   *
   * The zero-size container trap: when Lit first renders us into the DOM,
   * the .tv-map div is laid out asynchronously. If we call L.map(container)
   * during that window, Leaflet captures size 0×0 and bakes that into its
   * pixel arithmetic - every later fitBounds works off that stale viewport.
   * Symptoms: tiles render, polyline doesn't, bounds calculation is wrong.
   *
   * Fix: defer init until the container has a non-zero box, then attach a
   * ResizeObserver so subsequent resizes call invalidateSize() too.
   */
  private ensure(): L.Map | undefined {
    if (this.map) return this.map;
    const rect = this.container.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return undefined;

    // gestures: "locked" (default) → all interaction off. Page scroll passes
    // through cleanly on mobile. The +/- zoom buttons remain functional - 
    // they're a separate UI element bound to map.zoomIn/Out, not gesture-
    // captured. Locked mode is the right default for an embedded dashboard
    // card; users wanting to explore the map should switch to "enabled".
    const locked = this.cfg.gestures !== "enabled";
    const m = L.map(this.container, {
      zoomControl: true,
      // OSM requires a visible credit.
      attributionControl: true,
      scrollWheelZoom: !locked,
      dragging: !locked,
      touchZoom: !locked,
      doubleClickZoom: !locked,
      boxZoom: !locked,
      keyboard: !locked,
    });
    // Drop Leaflet's "Leaflet" marketing prefix - keep just the map credit.
    m.attributionControl.setPrefix(false);

    this.stopTiles = addTiles(m, this.cfg, this.hass);
    this.map = m;

    // Defensive: even though the container had non-zero rect when we read it,
    // Leaflet's internal _size may not match by the time the first paint
    // happens. Schedule an invalidateSize after the next layout pass AND a
    // microtask later. Cheap, idempotent, and reliably fixes the "panes are
    // 0×0 even though the container is sized" symptom inside shadow DOM /
    // grid-layout containers. Tracked so destroy() cancels them if the map
    // is torn down before they fire.
    this.deferTimeout(() => m.invalidateSize());
    this.deferFrame(() => m.invalidateSize());
    return m;
  }

  /** Show this trip. Redraws only when something on the map changed, and keeps
   *  the user's zoom unless it is another trip or its route just arrived. */
  render(trip: Trip, sourceColor?: string): void {
    this.last = { trip, sourceColor };
    const m = this.ensure();
    if (!m) return; // No size yet; the ResizeObserver replays this.

    const route = (Array.isArray(trip.route) ? trip.route : []).filter(validCoord);
    const key = tripKey(trip);
    const content = JSON.stringify([route, trip.start, trip.end, trip.behaviours, sourceColor]);
    const was = this.drawn;
    if (was?.key === key && was.content === content) return;
    this.drawn = { key, content, hasRoute: route.length > 0 };

    this.layer?.remove();
    this.layer = L.layerGroup().addTo(m);
    this.drawPolyline(route, sourceColor);
    this.dropEndpoints(trip);
    this.dropBehaviours(trip);

    const routeArrived = route.length > 0 && !was?.hasRoute;
    if (was?.key === key && !routeArrived && this.userMoved(m)) return;
    const coords = route.map((p) => [p.lat, p.lon] as [number, number]);
    for (const c of [trip.start, trip.end]) if (validCoord(c)) coords.push([c.lat, c.lon]);
    this.fitAndSettle(m, coords);
  }

  private userMoved(m: L.Map): boolean {
    if (!this.fitted) return false;
    const { zoom, center } = this.fitted;
    // A few pixels of tolerance: resizing rounds the centre.
    return m.getZoom() !== zoom || m.project(m.getCenter()).distanceTo(m.project(center)) > 5;
  }

  /**
   * Fit + invalidateSize at multiple staggered checkpoints.
   *
   * In a Lit shadow DOM with HA's grid sections layout, Leaflet's internal
   * size cache can lag the actual container size. We hit invalidateSize at
   * three checkpoints: now (best-effort), next macrotask (post-layout), next
   * frame (post-paint). Each is idempotent + cheap, and at least one will
   * land at the right time across the timing variations we've observed.
   */
  private fitAndSettle(m: L.Map, coords: Array<[number, number]>): void {
    m.invalidateSize();
    this.fitToBounds(m, coords);
    const settle = () => {
      m.invalidateSize();
      this.fitToBounds(m, coords);
    };
    this.deferTimeout(settle);
    this.deferFrame(settle);
  }

  // ─── Polyline ─────────────────────────────────────────────────────────────

  private drawPolyline(route: RoutePoint[], sourceColor?: string): void {
    const cfg = this.cfg.polyline ?? {};
    const style = {
      weight: cfg.weight ?? POLYLINE_DEFAULTS.weight,
      opacity: cfg.opacity ?? POLYLINE_DEFAULTS.opacity,
    };
    const colorBy = cfg.color_by ?? POLYLINE_DEFAULTS.color_by;
    const keyFor = (p: RoutePoint): string => {
      if (colorBy === "ev") return p.isEv ? "ev" : "ice";
      if (colorBy === "mode") return `mode_${p.mode ?? 0}`;
      if (colorBy === "overspeed" || colorBy === "highway") return p[colorBy] ? colorBy : "solid";
      return "solid";
    };
    for (const run of splitRuns(route, keyFor)) {
      L.polyline(run.coords, {
        ...style,
        color: lineColor(run.key, this.cfg.polyline, sourceColor),
      }).addTo(this.layer!);
    }
  }

  // ─── Endpoint pins ────────────────────────────────────────────────────────

  private dropEndpoints(trip: Trip): void {
    const m = this.cfg.markers ?? {};
    const startC = m.start?.color ?? "#2a9d8f";
    const endC = m.end?.color ?? "#e63946";

    if (validCoord(trip.start)) {
      L.circleMarker([trip.start.lat, trip.start.lon], {
        radius: 8,
        color: "#fff",
        weight: 2,
        fillColor: startC,
        fillOpacity: 1,
      })
        .bindTooltip("Start")
        .addTo(this.layer!);
    }
    if (validCoord(trip.end)) {
      L.circleMarker([trip.end.lat, trip.end.lon], {
        radius: 8,
        color: "#fff",
        weight: 2,
        fillColor: endC,
        fillOpacity: 1,
      })
        .bindTooltip("End")
        .addTo(this.layer!);
    }
  }

  // ─── Behaviour markers ────────────────────────────────────────────────────

  private dropBehaviours(trip: Trip): void {
    const cfg = this.cfg.markers?.behaviours;
    if (!cfg?.enabled || !Array.isArray(trip.behaviours)) return;
    const goodStyle = cfg.style?.good ?? { color: "#2a9d8f", radius: 6 };
    const badStyle = cfg.style?.bad ?? { color: "#e63946", radius: 8 };
    const tipTpl = cfg.tooltip ?? "{type} severity={severity}";

    for (const b of trip.behaviours) {
      if (!validCoord(b)) continue;
      const style = b.good ? goodStyle : badStyle;
      // A DOM node: Leaflet writes strings as HTML, and this is sensor data.
      const tip = document.createElement("span");
      tip.textContent = tipTpl.replace(/\{(type|severity|ts)\}/g, (_m, k: "type" | "severity" | "ts") =>
        String(b[k] ?? (k === "ts" ? "" : "?")),
      );
      L.circleMarker([b.lat, b.lon], {
        radius: style.radius ?? 5,
        color: "#fff",
        weight: 1,
        fillColor: style.color ?? "#000",
        fillOpacity: 0.9,
      })
        .bindTooltip(tip)
        .addTo(this.layer!);
    }
  }

  // ─── Bounds ───────────────────────────────────────────────────────────────

  private fitToBounds(m: L.Map, coords: Array<[number, number]>): void {
    // Not animated, so that `fitted` is the final view.
    if (!coords.length) {
      m.setView([0, 0], 2, { animate: false });
    } else if (this.cfg.zoom_to_fit === false) {
      m.setView(coords[0]!, 14, { animate: false });
    } else {
      const pad = this.cfg.padding_pct ?? MAP_DEFAULTS.padding_pct;
      m.fitBounds(L.latLngBounds(coords), {
        padding: [pad, pad],
        maxZoom: 17,
        animate: false,
      });
    }
    this.fitted = { zoom: m.getZoom(), center: m.getCenter() };
  }

  destroy(): void {
    for (const t of this.pendingTimeouts) clearTimeout(t);
    this.pendingTimeouts.clear();
    for (const f of this.pendingFrames) cancelAnimationFrame(f);
    this.pendingFrames.clear();
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
    this.stopTiles?.();
    this.map?.remove();
    this.map = undefined;
    this.layer = undefined;
    this.last = undefined;
    this.lastSize = { w: 0, h: 0 };
  }
}

// ─── Helpers ────────────────────────────────────────────────────────────────

function validCoord(c: { lat?: number | null; lon?: number | null } | null | undefined): c is {
  lat: number;
  lon: number;
} {
  return Number.isFinite(c?.lat) && Number.isFinite(c?.lon);
}

interface Run {
  key: string;
  coords: Array<[number, number]>;
}

/** Split a route into runs of points with the same colour key. Each run starts
 *  at the last point of the one before, so the line has no gaps. */
function splitRuns(route: RoutePoint[], keyFor: (p: RoutePoint) => string): Run[] {
  const out: Run[] = [];
  let current: Run | undefined;
  for (const p of route) {
    const key = keyFor(p);
    if (current?.key !== key) {
      const last: [number, number] | undefined = current?.coords.at(-1);
      current = { key, coords: last ? [last] : [] };
      out.push(current);
    }
    current!.coords.push([p.lat, p.lon]);
  }
  return out;
}
