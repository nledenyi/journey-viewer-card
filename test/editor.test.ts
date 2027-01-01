// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import "../src/editor/editor.js";
import {
  SOURCE_PRESETS,
  detectSourcePreset,
} from "../src/editor/schema.js";
import {
  STAT_CATALOGUE,
  findCatalogueEntry,
} from "../src/editor/stat-catalogue.js";

/** Stand-in for HA's ha-form. Same contract as the 2026.12 source
 *  (src/components/ha-form/ha-form.ts): on a field change it fires
 *  value-changed with {...data, [name]: value}, and a cleared optional text or
 *  number field is sent as undefined. */
class FakeForm extends HTMLElement {
  data: Record<string, unknown> = {};
  schema: { name?: string; schema?: { name: string }[] }[] = [];
  names(): string[] {
    return this.schema.flatMap((s) =>
      s.schema ? s.schema.map((x) => x.name) : [s.name!],
    );
  }
  change(name: string, value: unknown) {
    this.data = { ...this.data, [name]: value };
    this.dispatchEvent(
      new CustomEvent("value-changed", { detail: { value: this.data } }),
    );
  }
}
customElements.define("ha-form", FakeForm);

type Cfg = Record<string, any>;
let el: any;
let last: Cfg | undefined;

async function mount(config: Cfg) {
  el = document.createElement("journey-viewer-card-editor");
  last = undefined;
  el.addEventListener("config-changed", (ev: CustomEvent) => {
    last = JSON.parse(JSON.stringify(ev.detail.config));
  });
  el.setConfig(config);
  document.body.append(el);
  await el.updateComplete;
}
const form = (...names: string[]): FakeForm => {
  const f = ([...el.shadowRoot.querySelectorAll("ha-form")] as FakeForm[]).find(
    (x) => names.every((n) => x.names().includes(n)),
  );
  if (!f) throw new Error(`no ha-form with ${names.join(", ")}`);
  return f;
};
const base = (extra: Cfg = {}): Cfg => ({
  type: "custom:journey-viewer-card",
  sources: [{ name: "Car", entity: "sensor.car" }],
  ...extra,
});

beforeEach(() => document.body.replaceChildren());

describe("section forms", () => {
  it("keeps YAML-only keys when a map field changes", async () => {
    await mount(
      base({
        tap_action: { action: "none" },
        map: { markers: { behaviours: { enabled: true } }, polyline: { palette: { ev: "red" } } },
      }),
    );
    form("height", "gestures").change("height", 400);
    expect(last).toMatchObject({
      tap_action: { action: "none" },
      map: {
        height: 400,
        markers: { behaviours: { enabled: true } },
        polyline: { palette: { ev: "red" } },
      },
    });
  });
  it("writes only non-default values and prunes empty sections", async () => {
    await mount(base({ map: { height: 400 } }));
    form("height", "gestures").change("height", 280);
    expect(last).not.toHaveProperty("map");
  });
  it("replaces a retired tile provider on the next map edit", async () => {
    await mount(base({ map: { tile_provider: "carto-positron", height: 200 } }));
    expect(form("height", "gestures").data.tile_provider).toBe("auto");
    form("height", "gestures").change("height", 220);
    expect(last!.map).toEqual({ height: 220 });
  });
  it("clearing the title removes it", async () => {
    await mount(base({ title: "Trips" }));
    form("title", "order").change("title", undefined);
    expect(last).not.toHaveProperty("title");
  });
  it("clearing the label template removes it", async () => {
    await mount(base({ label: { template: "{distance}" } }));
    form("template").change("template", undefined);
    expect(last?.label?.template).toBeUndefined();
  });
  it("clearing an empty-state text removes it", async () => {
    await mount(base({ empty_state: { title: "Nothing", body: "x" } }));
    form("title", "body").change("title", undefined);
    expect(last?.empty_state?.title).toBeUndefined();
  });
});

describe("sources", () => {
  it("keeps route settings and unknown keys on an unrelated edit", async () => {
    await mount(
      base({
        sources: [{ name: "A", entity: "sensor.a", route_service: null, extra: 1 }],
      }),
    );
    form("entity", "name").change("name", "B");
    expect(last!.sources[0]).toEqual({
      name: "B",
      entity: "sensor.a",
      route_service: null,
      extra: 1,
    });
  });
});

describe("stat rows", () => {
  const ratio = {
    key: "stats.ev_distance_m",
    ratio_of: "stats.distance_m",
    label: "EV ratio",
    format: "{v:.0%}",
    icon: "mdi:lightning-bolt",
    decimals: 1,
  };
  it("keeps tile settings when a row changes", async () => {
    await mount(base({ stats_grid: { tile_bg_alpha: 0.5, rows: [{ ...ratio }] } }));
    form("label", "decimals").change("label", "EV");
    expect(last!.stats_grid.tile_bg_alpha).toBe(0.5);
  });
  it("renaming a ratio row keeps ratio_of", async () => {
    await mount(base({ stats_grid: { rows: [{ ...ratio }] } }));
    form("label", "decimals").change("label", "EV share");
    expect(last!.stats_grid.rows[0]).toEqual({ ...ratio, label: "EV share" });
  });
  it("changing the colour target keeps icon, format, decimals, ratio_of", async () => {
    await mount(base({ stats_grid: { rows: [{ ...ratio }] } }));
    form("color_target", "color_mode").change("color_target", "tile");
    expect(last!.stats_grid.rows[0]).toMatchObject({ ...ratio, color_target: "tile" });
  });
  it("editing a custom path keeps icon, format, decimals", async () => {
    const row = { key: "stats.x", label: "X", format: "{v} W", icon: "mdi:flash", decimals: 0 };
    await mount(base({ stats_grid: { rows: [row] } }));
    form("key", "ratio_of").change("key", "stats.y");
    expect(last!.stats_grid.rows[0]).toEqual({ ...row, key: "stats.y" });
  });
  it("picking Custom path opens the path fields", async () => {
    await mount(base({ stats_grid: { rows: [{ key: "stats.distance_m", label: "Distance", format: "km" }] } }));
    form("stat_id").change("stat_id", "__custom__");
    await el.updateComplete;
    expect(() => form("key", "ratio_of")).not.toThrow();
  });
  it("keeps the path fields open while the path matches a known stat", async () => {
    await mount(base({ stats_grid: { rows: [
      { key: "stats.distance_m", label: "Distance", format: "km" },
      { key: "stats.duration_s", label: "Duration", format: "duration" },
    ] } }));
    form("stat_id").change("stat_id", "__custom__");
    await el.updateComplete;
    form("key", "ratio_of").change("ratio_of", "stats.duration_s");
    await el.updateComplete;
    form("key", "ratio_of").change("ratio_of", undefined);
    await el.updateComplete;
    expect(form("key", "ratio_of").data.key).toBe("stats.distance_m");
    // The flag follows its row.
    el._moveRow(0, 1);
    await el.updateComplete;
    expect(form("key", "ratio_of").data.key).toBe("stats.distance_m");
    el._removeRow(1);
    await el.updateComplete;
    expect(() => form("key", "ratio_of")).toThrow();
  });
  it("clears a label and an icon", async () => {
    await mount(base({ stats_grid: { rows: [{ ...ratio }] } }));
    form("label", "decimals").change("label", "");
    expect(last!.stats_grid.rows[0].label).toBe("");
    form("label", "decimals").change("icon", undefined);
    expect(last!.stats_grid.rows[0]).not.toHaveProperty("icon");
  });
  it("re-seeds untouched fields when another stat is picked", async () => {
    await mount(base({ stats_grid: { rows: [{ key: "stats.distance_m", label: "Distance", format: "km" }] } }));
    form("stat_id").change("stat_id", "duration");
    expect(last!.stats_grid.rows[0]).toMatchObject({
      key: "stats.duration_s",
      label: "Duration",
      format: "duration",
    });
  });
  // Kept as typed: turning "1." into 1 on every key press makes 1.5 impossible
  // to type. resolveMax() reads the number.
  it("a number typed in the bar max field is kept as typed", async () => {
    await mount(base({ stats_grid: { rows: [{ key: "scores.global", label: "Score" }] } }));
    form("max", "track").change("max", "1.");
    expect(last!.stats_grid.rows[0].bar.max).toBe("1.");
  });
  it("switching the trend delta on and off again leaves no trend", async () => {
    await mount(base({ stats_grid: { rows: [{ key: "scores.global", label: "Score" }] } }));
    form("show_delta", "invert").change("show_delta", true);
    await el.updateComplete;
    form("show_delta", "invert").change("show_delta", false);
    expect(last!.stats_grid.rows[0]).not.toHaveProperty("trend");
  });
});

describe("presets and catalogue", () => {
  it("maps stored route settings back to a preset", () => {
    expect(detectSourcePreset({})).toBe("toyota");
    expect(detectSourcePreset({ route_service: "toyota.get_trip_route" })).toBe("toyota");
    expect(detectSourcePreset({ route_service: null })).toBe("none");
    expect(detectSourcePreset({ route_service: "" })).toBe("none");
    expect(detectSourcePreset({ route_service: "a.b" })).toBe("custom");
    const strava = SOURCE_PRESETS.find((p) => p.id === "strava")!;
    expect(detectSourcePreset(strava)).toBe("strava");
  });
  it("finds every catalogue entry again by key and ratio", () => {
    for (const e of STAT_CATALOGUE)
      expect(findCatalogueEntry(e.key, e.ratio_of).id).toBe(e.id);
    expect(findCatalogueEntry("stats.other", undefined).id).toBe("__custom__");
  });
});
