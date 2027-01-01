// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { MapConfig } from "../src/types.js";

// Fresh module per test: the token and the "warned" flag live in it.
let m: typeof import("../src/map-tiles.js");
let L: typeof import("leaflet");
let stop: (() => void) | undefined;
let warn: ReturnType<typeof vi.spyOn>;
beforeEach(async () => {
  vi.resetModules();
  m = await import("../src/map-tiles.js");
  L = (await import("leaflet")).default as never;
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.useFakeTimers();
});
afterEach(() => {
  stop?.();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const proxyHass = (send: () => Promise<unknown>) => ({
  config: { components: ["map_tiles"] },
  connection: { sendMessagePromise: send as never },
});
function show(cfg: MapConfig, hass?: object) {
  const el = document.createElement("div");
  const map = L.map(el).setView([0.1, 0.1], 10);
  stop = m.addTiles(map, cfg, hass);
  const tiles = () => [...el.querySelectorAll<HTMLImageElement>("img.leaflet-tile")];
  return { el, tiles, src: () => tiles()[0]?.getAttribute("src") ?? "" };
}

describe("tileProvider", () => {
  it("accepts the osm alias and reads retired values as auto, warning once", () => {
    expect(m.tileProvider(undefined)).toBe("auto");
    expect(m.tileProvider("osm")).toBe("openstreetmap");
    expect(warn).not.toHaveBeenCalled();
    expect(m.tileProvider("carto-positron")).toBe("auto");
    expect(m.tileProvider("carto-dark-matter")).toBe("auto");
    expect(warn).toHaveBeenCalledTimes(1);
  });
});

describe("tileUrlError", () => {
  it("accepts Leaflet templates and names the problem otherwise", () => {
    expect(m.tileUrlError("https://{s}.t.example/{z}/{x}/{-y}{r}.png?k=1")).toBeUndefined();
    expect(m.tileUrlError("https://t.example/{z}/{x}")).toBe("{y} is missing");
    expect(m.tileUrlError("https://t.example/{z}/{x}/{y}?k={key}")).toContain("{key}");
  });
});

describe("addTiles", () => {
  it("uses the proxy with a token", async () => {
    const s = show({}, proxyHass(async () => ({ token: "T1" })));
    await vi.advanceTimersByTimeAsync(0);
    expect(s.src()).toMatch(/^\/api\/map_tiles\/raster\/10\/\d+\/\d+\.png\?token=T1$/);
    expect(s.el.classList.contains("tv-map-auto")).toBe(true);
  });
  it("keeps asking for a token and never falls back to OSM", async () => {
    let n = 0;
    const s = show({}, proxyHass(async () => {
      if (++n < 4) throw { code: "unknown_command" };
      return { token: "T2" };
    }));
    await vi.advanceTimersByTimeAsync(3000);
    expect(s.tiles()).toHaveLength(0);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(s.src()).toContain("token=T2");
  });
  it("fetches a new token and redraws after a refused tile", async () => {
    let n = 0;
    const s = show({}, proxyHass(async () => ({ token: `T${++n}` })));
    await vi.advanceTimersByTimeAsync(0);
    await vi.advanceTimersByTimeAsync(5000);
    s.tiles()[0].dispatchEvent(new Event("error"));
    await vi.advanceTimersByTimeAsync(1100);
    expect(s.src()).toContain("token=T2");
  });
  it("loads OSM with a referrer when there is no proxy", () => {
    const s = show({ tile_provider: "osm" }, { config: { components: [] } });
    expect(s.src()).toMatch(/^https:\/\/tile\.openstreetmap\.org\/10\//);
    expect(s.tiles()[0].referrerPolicy).toBe("strict-origin-when-cross-origin");
    expect(s.el.classList.contains("tv-map-auto")).toBe(false);
  });
  it("prefers tile_url and shows its credit as text", () => {
    const s = show(
      { tile_url: "https://t.example/{z}/{x}/{y}.png", attribution: "<b>me</b>" },
      proxyHass(async () => ({ token: "T" })),
    );
    expect(s.src()).toMatch(/^https:\/\/t\.example\/10\//);
    expect(s.el.querySelector(".leaflet-control-attribution b")).toBeNull();
    expect(s.el.querySelector(".leaflet-control-attribution")!.textContent).toContain("<b>me</b>");
  });
});
