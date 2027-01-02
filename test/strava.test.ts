import { describe, expect, it } from "vitest";
import { normalizeFromHass } from "../src/data.js";
import { decodePolyline, findStrava, isStrava, localTime, stravaSensors, type StravaHass } from "../src/strava.js";

const LINE = "_p~iF~ps|U_ulLnnqC_mqNvxq`@"; // Google's own example
type Extra = { unit?: [string, string]; values?: Record<string, string>; attrs?: Record<string, unknown>; rename?: string };

/** One ha_strava device with the entity ids Home Assistant gives them. */
function activity(h: StravaHass, n: number, athlete = "12", x: Extra = {}) {
  const device = `dev${athlete}_${n}`;
  const base = x.rename ?? `sensor.recent_activity${athlete === "12" ? "" : "_b"}${n > 1 ? `_${n}` : ""}`;
  h.devices![device] = { identifiers: [["ha_strava", `strava_${athlete}_recent${n > 1 ? `_${n}` : ""}`]] };
  const add = (id: string, state: string, attributes: Record<string, unknown> = {}) => {
    h.states[id] = { state, attributes };
    h.entities![id] = { device_id: device, platform: "ha_strava" };
  };
  const [km, factor] = x.unit ?? ["km", "3.00"];
  add(base, `Walk ${n}`, { activity_id: `${athlete}00${n}`, sport_type: "Walk", polyline: LINE, latitude: 38.5, longitude: -120.2, ...x.attrs });
  const values: Record<string, [string, string?]> = {
    date: [`2027-01-0${9 - n} 06:19:47`], distance: [factor, km], moving_time: ["1800", "s"], elapsed_time: ["2000", "s"],
    elevation_gain: ["31.0", "m"], average_heartrate: ["118.0", "bpm"], calories: ["212.0", "kcal"], power: ["unknown", "W"],
  };
  for (const [k, [v, unit]] of Object.entries(values))
    add(`${base}_${k}`, x.values?.[k] ?? v, unit ? { unit_of_measurement: unit } : {});
  return base;
}
const hass = (): StravaHass => ({ states: {}, entities: {}, devices: {}, config: { time_zone: "Europe/Budapest" } });
const trips = (h: StravaHass, entity: string) => normalizeFromHass(h as never, [{ name: "Strava", entity }]);

describe("ha_strava", () => {
  it("turns every recent activity into a trip, whichever one is picked", () => {
    const h = hass();
    const ids = [1, 2, 3].map((n) => activity(h, n));
    for (const id of ids) expect(trips(h, id).map((t) => t.id)).toEqual(["12001", "12002", "12003"]);
    const [t] = trips(h, ids[0]!);
    expect(t).toMatchObject({
      label: "Walk 1", activity_type: "walk", source_entity: ids[0], more_info_entity: ids[0],
      start_ts: "2027-01-08T05:19:47.000Z", end_ts: "2027-01-08T05:53:07.000Z",
      start: { lat: 38.5, lon: -120.2 }, end: { lat: 43.252, lon: -126.453 },
      stats: { distance_m: 3000, duration_s: 1800, average_speed_kmh: 6, pace_s_per_km: 600, elevation_gain_m: 31, average_heartrate_bpm: 118, calories_kcal: 212 },
    });
    expect(trips(h, ids[0]!)[2]!.more_info_entity).toBe(ids[2]);
  });

  it("does not mix athletes and ignores the sensors of a sport", () => {
    const h = hass();
    const mine = activity(h, 1);
    const other = activity(h, 1, "34");
    h.devices!.run = { identifiers: [["ha_strava", "strava_12_run"]] };
    h.entities!["sensor.run"] = { device_id: "run", platform: "ha_strava" };
    h.states["sensor.run"] = { state: "Old run", attributes: { activity_id: "1", polyline: LINE } };
    expect(trips(h, mine).map((t) => t.id)).toEqual(["12001"]);
    expect(trips(h, other).map((t) => t.id)).toEqual(["34001"]);
    expect(trips(h, "sensor.run").map((t) => t.id)).toEqual(["12001"]);
    expect(findStrava(h)).toBe(mine);
  });

  it("converts the units of the sensors", () => {
    const h = hass();
    const id = activity(h, 1, "12", { unit: ["mi", "1.864"] });
    h.states[`${id}_elevation_gain`] = { state: "100", attributes: { unit_of_measurement: "ft" } };
    h.states[`${id}_moving_time`] = { state: "30", attributes: { unit_of_measurement: "min" } };
    const { stats } = trips(h, id)[0]!;
    expect(stats.distance_m).toBeCloseTo(2999.8, 1);
    expect(stats.duration_s).toBe(1800);
    expect(stats.elevation_gain_m).toBeCloseTo(30.48);
  });

  it("finds the values after the main sensor was renamed", () => {
    const h = hass();
    const id = activity(h, 1);
    h.states["sensor.my_walk"] = h.states[id];
    h.entities!["sensor.my_walk"] = h.entities![id];
    delete h.states[id];
    delete h.entities![id];
    expect(trips(h, "sensor.my_walk")[0]!.stats.distance_m).toBe(3000);
  });

  it("copes with no route, no position, missing values and unavailable sensors", () => {
    const h = hass();
    const hidden = activity(h, 1, "12", { attrs: { polyline: null } });
    activity(h, 2, "12", { attrs: { polyline: "", latitude: undefined, longitude: undefined }, values: { distance: "unavailable", date: "unknown" } });
    const three = activity(h, 3);
    h.states[three] = { state: "unavailable", attributes: {} };
    const out = trips(h, hidden);
    expect(out).toHaveLength(2);
    expect(out[0]).toMatchObject({ route: [], start: { lat: 38.5, lon: -120.2 }, end: { lat: 38.5 } });
    expect(out[1]).toMatchObject({ route: [], start_ts: undefined, stats: { distance_m: null, pace_s_per_km: null } });
    expect(isStrava(h, three)).toBe(true);
    expect(trips(h, three)).toHaveLength(2);
  });

  it("reads the picked activity without the registries", () => {
    const h = hass();
    const id = activity(h, 1);
    const bare = { states: h.states, config: h.config };
    expect(trips(bare, id)[0]!.stats.distance_m).toBe(3000);
    expect(stravaSensors(bare, id)).toEqual([[id]]);
  });

  it("prefers a trips attribute and leaves other sensors alone", () => {
    const h = hass();
    h.states["sensor.template"] = { state: "1", attributes: { trips: [{ id: "x" }], activity_id: "1", polyline: LINE } };
    h.states["sensor.car"] = { state: "1", attributes: {} };
    expect(trips(h, "sensor.template").map((t) => t.id)).toEqual(["x"]);
    expect(trips(h, "sensor.car")).toEqual([]);
    expect(isStrava(h, "sensor.car")).toBe(false);
    expect(findStrava(h)).toBeUndefined();
  });
});

describe("helpers", () => {
  it("decodes Google's example", () => {
    expect(decodePolyline(LINE)).toEqual([{ lat: 38.5, lon: -120.2 }, { lat: 40.7, lon: -120.95 }, { lat: 43.252, lon: -126.453 }]);
    expect(decodePolyline("")).toEqual([]);
  });
  it("places local time in the zone of Home Assistant, also around clock changes", () => {
    const at = (t: string, z = "Europe/Budapest") => localTime(t, z)?.toISOString();
    expect(at("2026-07-01 08:00:00")).toBe("2026-07-01T06:00:00.000Z");
    expect(at("2026-03-29 03:30:00")).toBe("2026-03-29T01:30:00.000Z");
    expect(at("2026-10-25 03:30:00")).toBe("2026-10-25T02:30:00.000Z");
    expect(at("2026-10-25 00:30:00")).toBe("2026-10-24T22:30:00.000Z");
    expect(at("2026-07-01 08:00:00", "America/New_York")).toBe("2026-07-01T12:00:00.000Z");
    expect(at("unknown")).toBeUndefined();
  });
});
