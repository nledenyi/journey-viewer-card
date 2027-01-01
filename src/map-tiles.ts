/** Map tiles: Home Assistant's own OpenStreetMap proxy when it has one, a
 *  user supplied source, or OpenStreetMap directly on older Home Assistant. */

import L from "leaflet";
import type { MapConfig } from "./types.js";

/** The parts of hass the tiles need; missing from custom-card-helpers. */
export interface TilesHass {
  config?: { components?: string[] };
  connection?: { sendMessagePromise<T>(msg: { type: string }): Promise<T> };
  auth?: { data?: { hassUrl?: string } };
}

const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>';

// OSM raster stops at 19, so zoom 20 scales the last level up.
const LAYER_OPTIONS: L.TileLayerOptions = { maxZoom: 20, maxNativeZoom: 19 };

let warned = false;

/** "auto" follows the theme, "openstreetmap" (alias "osm") stays light.
 *  Everything else, including the carto-* values of older releases, is auto. */
export function tileProvider(value: string | undefined): "auto" | "openstreetmap" {
  if (value === "openstreetmap" || value === "osm") return "openstreetmap";
  if (value && value !== "auto" && !warned) {
    warned = true;
    console.warn(
      `journey-viewer-card: map.tile_provider "${value}" is no longer available, using "auto". ` +
        `CARTO tiles need an API key now; set map.tile_url to use your own source.`,
    );
  }
  return "auto";
}

/** Undefined when `url` is a usable tile template, otherwise what is wrong. */
export function tileUrlError(url: string): string | undefined {
  for (const t of ["{z}", "{x}"]) if (!url.includes(t)) return `${t} is missing`;
  if (!/\{-?y\}/.test(url)) return "{y} is missing";
  // Leaflet throws on a placeholder it does not know.
  const unknown = url.match(/\{(?!(?:z|x|-?y|s|r)\})[^}]*\}/);
  return unknown ? `unknown placeholder ${unknown[0]}` : undefined;
}

// ─── Proxy token ────────────────────────────────────────────────────────────

// Core rotates the token every 30 minutes and keeps two of them valid.
const REFRESH_MS = 20 * 60_000;
const RETRY_MIN_MS = 1000;
const RETRY_MAX_MS = 5 * 60_000;

let token: string | undefined;
let fetchedAt = 0;
let pending: Promise<string | undefined> | undefined;

/** The token, at most `maxAge` old and shared by all cards on the page.
 *  Undefined when it could not be fetched. */
export function proxyToken(hass: TilesHass, maxAge: number): Promise<string | undefined> {
  if (token && Date.now() - fetchedAt < maxAge) return Promise.resolve(token);
  pending ??= (async () => {
    try {
      const r = await hass.connection!.sendMessagePromise<{ token: string }>({
        type: "map_tiles/access_token",
      });
      fetchedAt = Date.now();
      return (token = r.token);
    } catch {
      return undefined;
    } finally {
      pending = undefined;
    }
  })();
  return pending;
}

/** Tiles from the proxy. Never falls back to OSM: a proxy that exists but does
 *  not answer is starting up or out of reach, so keep asking. */
function addProxyTiles(map: L.Map, hass: TilesHass): () => void {
  // Concatenated, because new URL() would encode the braces.
  const url = `${hass.auth?.data?.hassUrl ?? ""}/api/map_tiles/raster/{z}/{x}/{y}.png?token={token}`;
  const options: L.TileLayerOptions & { token: string } = {
    ...LAYER_OPTIONS,
    attribution: OSM_ATTRIBUTION,
    token: "",
  };
  const layer = L.tileLayer(url, options);
  let stopped = false;
  let failed = false;
  let delay = RETRY_MIN_MS;
  let retry: ReturnType<typeof setTimeout> | undefined;

  const update = async (maxAge: number): Promise<void> => {
    const t = await proxyToken(hass, maxAge);
    if (stopped) return;
    if (!t) return scheduleRetry();
    (layer.options as typeof options).token = t;
    if (!map.hasLayer(layer)) layer.addTo(map);
    else if (failed) {
      failed = false;
      layer.redraw();
    }
  };
  const scheduleRetry = (): void => {
    if (retry) return;
    retry = setTimeout(() => {
      retry = undefined;
      void update(RETRY_MIN_MS);
    }, delay);
    delay = Math.min(delay * 2, RETRY_MAX_MS);
  };

  // A refused tile usually means an expired token (tablet woke up).
  layer.on("tileerror", () => {
    failed = true;
    scheduleRetry();
  });
  layer.on("load", () => {
    if (!failed) delay = RETRY_MIN_MS;
  });
  const refresh = setInterval(() => void update(REFRESH_MS / 2), REFRESH_MS);
  void update(REFRESH_MS);

  return () => {
    stopped = true;
    clearTimeout(retry);
    clearInterval(refresh);
  };
}

// ─── Entry point ────────────────────────────────────────────────────────────

/** Add the configured tile layer to `map`. Returns a function that stops the
 *  timers; the layer itself goes away with the map. */
export function addTiles(map: L.Map, cfg: MapConfig, hass: TilesHass | undefined): () => void {
  const followTheme = !cfg.tile_url && tileProvider(cfg.tile_provider) === "auto";
  map.getContainer().classList.toggle("tv-map-auto", followTheme);

  if (!cfg.tile_url && hass?.config?.components?.includes("map_tiles")) {
    return addProxyTiles(map, hass);
  }
  // Attribution is user text: escape it, Leaflet writes HTML.
  const text = document.createElement("span");
  text.textContent = cfg.attribution ?? "";
  L.tileLayer(cfg.tile_url || "https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    ...LAYER_OPTIONS,
    attribution: cfg.tile_url ? text.innerHTML : OSM_ATTRIBUTION,
    // Home Assistant's page sends no referrer to other sites, and OSM answers
    // such requests with a placeholder image.
    referrerPolicy: "strict-origin-when-cross-origin",
  }).addTo(map);
  return () => {};
}
