import { describe, expect, it } from "vitest";
import { collectTrips, normalizeFromHass, previousTrip, sortTrips } from "../src/data.js";
import { getByPath } from "../src/lookup.js";
import type { Trip } from "../src/types.js";

const t = (id: string, start_ts?: string, extra = {}) =>
  ({ id, start_ts, stats: {}, ...extra }) as unknown as Trip;
const ids = (trips: Trip[]) => trips.map((x) => x.id).join("");

describe("collectTrips", () => {
  it("accepts an array or {trips: []} and nothing else", () => {
    expect(collectTrips([t("a")])).toHaveLength(1);
    expect(collectTrips({ trips: [t("a")] })).toHaveLength(1);
    for (const v of [null, undefined, "x", 1, {}, { trips: "x" }])
      expect(collectTrips(v)).toEqual([]);
  });
});

describe("normalizeFromHass", () => {
  const hass = {
    states: {
      "sensor.a": { attributes: { trips: [t("1", undefined, { source: "toyota" })] } },
      "sensor.b": { attributes: { trips: [t("1")] } },
      "sensor.c": { attributes: {} },
    },
  };
  it("merges sources, stamps the entity, and skips unusable ones", () => {
    const out = normalizeFromHass(hass, [
      { name: "Car", entity: "sensor.a" },
      { name: "Bike", entity: "sensor.b" },
      { name: "Empty", entity: "sensor.c" },
      { name: "Missing", entity: "sensor.nope" },
      { name: "No entity" },
    ]);
    expect(out.map((x) => [x.source, x.source_entity])).toEqual([
      ["toyota", "sensor.a"],
      ["Bike", "sensor.b"],
    ]);
  });
  it("does not mutate the state attributes", () => {
    normalizeFromHass(hass, [{ name: "Bike", entity: "sensor.b" }]);
    expect(hass.states["sensor.b"].attributes.trips[0]).not.toHaveProperty(
      "source_entity",
    );
  });
  it("returns nothing without hass", () =>
    expect(normalizeFromHass(undefined, [{ name: "a", entity: "b" }])).toEqual([]));
});

describe("sortTrips", () => {
  const list = [
    t("b", "2026-04-02T10:00:00Z"),
    t("c", "2026-04-03T10:00:00+02:00"),
    t("a", "2026-04-01T10:00:00Z"),
  ];
  it("sorts both ways without touching the input", () => {
    expect(ids(sortTrips(list, "newest_first"))).toBe("cba");
    expect(ids(sortTrips(list, "oldest_first"))).toBe("abc");
    expect(ids(list)).toBe("bca");
  });
  it("compares instants across UTC offsets", () =>
    expect(
      ids(
        sortTrips(
          [t("x", "2026-04-01T10:00:00+02:00"), t("y", "2026-04-01T09:00:00Z")],
          "newest_first",
        ),
      ),
    ).toBe("yx"));
  it("puts a missing start_ts last in newest_first", () =>
    expect(ids(sortTrips([t("z"), ...list], "newest_first"))).toBe("cbaz"));
  it("one unparseable start_ts does not break the order of the rest", () =>
    expect(
      ids(
        sortTrips(
          [
            t("a", "2026-04-01T10:00:00Z"),
            t("?", "garbage"),
            t("c", "2026-04-03T10:00:00Z"),
          ],
          "newest_first",
        ),
      ).replace("?", ""),
    ).toBe("ca"));
});

describe("previousTrip", () => {
  const list = [
    t("car2", undefined, { source_entity: "car" }),
    t("run", undefined, { source_entity: "watch", activity_type: "run" }),
    t("ride", undefined, { source_entity: "watch", activity_type: "ride" }),
    t("car1", undefined, { source_entity: "car" }),
  ];
  it("skips other sensors and other activities", () => {
    expect(previousTrip(list, 0, "newest_first")?.id).toBe("car1");
    expect(previousTrip(list, 1, "newest_first")).toBeUndefined();
    expect(previousTrip(list, 3, "oldest_first")?.id).toBe("car2");
    expect(previousTrip(list, 0, "oldest_first")).toBeUndefined();
  });
});

describe("getByPath", () => {
  it("walks dot-paths and stops at anything missing", () => {
    const o = { stats: { a: 0, n: null }, list: [5] };
    expect(getByPath(o, "stats.a")).toBe(0);
    expect(getByPath(o, "stats.n")).toBeNull();
    expect(getByPath(o, "stats.n.x")).toBeUndefined();
    expect(getByPath(o, "list.0")).toBe(5);
    expect(getByPath(o, "")).toBeUndefined();
    expect(getByPath(undefined, "a")).toBeUndefined();
  });
});
