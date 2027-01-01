import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  formatContext,
  formatDistance,
  formatDuration,
  formatPace,
  formatRelativeDay,
  formatStat,
  formatTime,
  formatVolume,
  renderLabel,
  suitsDelta,
  validateLabelTemplate,
} from "../src/format.js";

// `it` marks a known bug: the body states the wanted behaviour. When the
// bug is fixed the test turns red, and `.fails` must be removed.

const DASH = "—";

describe("formatRelativeDay", () => {
  const tz = process.env.TZ;
  beforeEach(() => {
    process.env.TZ = "Europe/Budapest";
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    if (tz === undefined) delete process.env.TZ;
    else process.env.TZ = tz;
  });

  it("handles missing and invalid input", () => {
    expect(formatRelativeDay(undefined)).toBe(DASH);
    expect(formatRelativeDay("")).toBe(DASH);
    expect(formatRelativeDay("not a date")).toBe(DASH);
  });

  it("compares local calendar days, not 24 h spans", () => {
    vi.setSystemTime(new Date("2026-06-10T00:30:00+02:00"));
    expect(formatRelativeDay("2026-06-10T00:05:00+02:00")).toBe("Today");
    expect(formatRelativeDay("2026-06-09T23:55:00+02:00")).toBe("Yesterday");
  });

  it("survives both DST changes", () => {
    vi.setSystemTime(new Date("2026-03-30T00:10:00+02:00")); // 29 March has 23 h
    expect(formatRelativeDay("2026-03-29T00:10:00+01:00")).toBe("Yesterday");
    expect(formatRelativeDay("2026-03-28T23:50:00+01:00")).not.toBe("Yesterday");
    vi.setSystemTime(new Date("2026-10-26T00:10:00+01:00")); // 25 October has 25 h
    expect(formatRelativeDay("2026-10-25T00:10:00+02:00")).toBe("Yesterday");
    expect(formatRelativeDay("2026-10-24T23:50:00+02:00")).not.toBe("Yesterday");
  });

  it("does not show a bare weekday for a date weeks in the future", () => {
    vi.setSystemTime(new Date("2026-06-10T12:00:00+02:00"));
    expect(formatRelativeDay("2026-07-20T12:00:00+02:00")).toMatch(/\d/);
  });
});

describe("formatTime", () => {
  it("is zero padded 24 h in the browser zone", () => {
    const d = new Date(2026, 3, 27, 7, 5);
    expect(formatTime(d.toISOString())).toBe("07:05");
    expect(formatTime(undefined)).toBe(DASH);
    expect(formatTime("x")).toBe(DASH);
  });
});

describe("formatDistance", () => {
  it.each([
    [0, "0 m"],
    [876, "876 m"],
    [999, "999 m"],
    [1000, "1.00 km"],
    [1224, "1.22 km"],
    [null, DASH],
    [undefined, DASH],
  ])("%s -> %s", (v, out) => expect(formatDistance(v)).toBe(out));

  it("rolls over to km when rounding reaches 1000 m", () =>
    expect(formatDistance(999.6)).toBe("1.00 km"));
  it("shows a dash for NaN", () =>
    expect(formatDistance(Number.NaN)).toBe(DASH));
});

describe("formatDuration", () => {
  it.each([
    [0, "0s"],
    [45, "45s"],
    [59.6, "1:00"],
    [265, "4:25"],
    [3599.6, "1h 00m"],
    [4980, "1h 23m"],
    [null, DASH],
  ])("%s -> %s", (v, out) => expect(formatDuration(v)).toBe(out));

  it("shows a dash for NaN", () =>
    expect(formatDuration(Number.NaN)).toBe(DASH));
});

describe("formatVolume / formatPace", () => {
  it("formats millilitres as litres", () => {
    expect(formatVolume(275)).toBe("0.275 L");
    expect(formatVolume(0, 1)).toBe("0.0 L");
    expect(formatVolume(null)).toBe(DASH);
  });
  it("formats seconds per km", () => {
    expect(formatPace(332)).toBe("5:32 /km");
    expect(formatPace(359.7)).toBe("6:00 /km");
    for (const v of [0, -1, Number.NaN, Infinity, null, undefined])
      expect(formatPace(v)).toBe(DASH);
  });
});

describe("formatStat", () => {
  it("keeps zero and drops null", () => {
    expect(formatStat(0, "km", undefined)).toBe("0 m");
    expect(formatStat(0, "{v} / 100", undefined)).toBe("0 / 100");
    expect(formatStat(0, undefined, undefined)).toBe("0");
    expect(formatStat(null, "km", undefined)).toBe(DASH);
    expect(formatStat(undefined, undefined, 2)).toBe(DASH);
  });
  it("never prints NaN for a non-numeric value", () => {
    for (const f of ["km", "L", "duration", "pace", "{v:.1f} km/h"])
      expect(formatStat("unknown", f, undefined)).toBe(DASH);
  });
  it("expands the documented templates", () => {
    expect(formatStat(32.44, "{v:.1f} km/h", undefined)).toBe("32.4 km/h");
    expect(formatStat(0.481, "{v:.0%}", undefined)).toBe("48%");
    expect(formatStat(81, "{v} / 100", undefined)).toBe("81 / 100");
  });
  it("accepts numeric strings", () =>
    expect(formatStat("1500", "km", undefined)).toBe("1.50 km"));

  it("honours `decimals` with format km", () =>
    expect(formatStat(12345, "km", 1)).toBe("12.3 km"));
  it("expands {v:.1%}", () =>
    expect(formatStat(0.4812, "{v:.1%}", undefined)).toBe("48.1%"));
  it("treats an empty string as missing, not zero", () =>
    expect(formatStat("", "km", undefined)).toBe(DASH));
});

describe("label template", () => {
  const trip = {
    start_ts: new Date(2026, 3, 27, 7, 6).toISOString(),
    end_ts: new Date(2026, 3, 27, 7, 15).toISOString(),
    stats: { distance_m: 4943, duration_s: 549 },
  };
  it("lists unknown tokens once", () => {
    expect(validateLabelTemplate("{distance} {foo} {foo} {bar}")).toEqual([
      "{foo}",
      "{bar}",
    ]);
    expect(validateLabelTemplate("{label} plain")).toEqual([]);
  });
  it("renders tokens and collapses space around empty ones", () => {
    expect(renderLabel("{start_time}-{end_time}", trip)).toBe("07:06-07:15");
    expect(renderLabel("{label} {distance}", trip)).toBe("4.94 km");
  });
  it("does not expand tokens found inside trip text", () =>
    expect(renderLabel("{label}", { ...trip, label: "{distance}" })).toBe(
      "{distance}",
    ));
  it("does not throw on a trip without stats", () =>
    expect(
      renderLabel("{distance}", { ...trip, stats: undefined } as never),
    ).toBe(DASH));
});

describe("units", () => {
  const hass = (length: string, locale = {}) => ({
    locale: { language: "en", number_format: "language", time_format: "language", ...locale },
    config: { unit_system: { length }, time_zone: "America/New_York" },
  });
  const km = formatContext(hass("km"), undefined);
  const mi = formatContext(hass("mi"), "auto");

  it("auto follows Home Assistant, an explicit setting wins", () => {
    expect(km.imperial).toBe(false);
    expect(mi.imperial).toBe(true);
    expect(formatContext(hass("mi"), "metric").imperial).toBe(false);
    expect(formatContext(hass("km"), "imperial").imperial).toBe(true);
    expect(formatContext(undefined, undefined).imperial).toBe(false);
  });
  it.each([
    ["distance", 16093.44, 2, "16.09 km", "10.00 mi"],
    ["distance", 16093.44, 0, "16 km", "10 mi"],
    ["distance", 120, undefined, "120 m", "394 ft"],
    ["speed", 32.4, undefined, "32.4 km/h", "20.1 mph"],
    ["speed", 120, 0, "120 km/h", "75 mph"],
    ["elevation", 214, undefined, "214 m", "702 ft"],
    ["pace", 332, undefined, "5:32 /km", "8:54 /mi"],
    // Fixed units do what they say, whatever the setting.
    ["km", 16093.44, 1, "16.1 km", "16.1 km"],
    ["mi", 16093.44, 1, "10.0 mi", "10.0 mi"],
    ["mph", 32.4, undefined, "20.1 mph", "20.1 mph"],
    ["{v:.1f} km/h", 32.4, undefined, "32.4 km/h", "32.4 km/h"],
  ])("%s of %s (decimals %s)", (format, v, decimals, metric, imperial) => {
    expect(formatStat(v, format, decimals, km)).toBe(metric);
    expect(formatStat(v, format, decimals, mi)).toBe(imperial);
  });
  it("the {distance} token follows the setting", () => {
    const trip = { stats: { distance_m: 16093.44 } };
    expect(renderLabel("{distance}", trip, mi)).toBe("10.00 mi");
  });
  it("deltas reuse unit presets and bare percentages only", () => {
    for (const f of ["km", "distance", "pace", "L", "{v:.0%}"]) expect(suitsDelta(f)).toBe(true);
    for (const f of [undefined, "{v} / 100", "{v:.1f} km/h", "constructor"])
      expect(suitsDelta(f)).toBe(false);
  });
});

describe("user profile", () => {
  const ctx = (locale = {}) =>
    formatContext(
      { locale: { language: "en", ...locale }, config: { time_zone: "America/New_York" } },
      undefined,
    );
  const noon = "2026-04-27T16:05:00Z"; // 12:05 in New York

  it("uses 12 or 24 h and the server time zone", () => {
    const server = { time_zone: "server" };
    expect(formatTime(noon, ctx({ ...server, time_format: "24" }))).toBe("12:05");
    expect(formatTime(noon, ctx({ ...server, time_format: "12" }))).toMatch(/^12:05\sPM$/);
    expect(formatTime(noon, ctx({ ...server, time_format: "language" }))).toMatch(/PM$/);
  });
  it("finds the calendar day in the server time zone", () => {
    vi.useFakeTimers({ now: new Date("2026-04-28T03:00:00Z") }); // 27 April, 23:00
    expect(formatRelativeDay(noon, ctx({ time_zone: "server" }))).toBe("Today");
    vi.useRealTimers();
  });
  it("uses the number and date format", () => {
    const de = ctx({ number_format: "decimal_comma", date_format: "YMD" });
    expect(formatStat(12345678, "km", 1, de)).toBe("12.345,7 km");
    expect(formatStat(32.44, "{v:.1f} km/h", undefined, de)).toBe("32,4 km/h");
    expect(formatStat(2026, "{v}", undefined, de)).toBe("2026");
    expect(formatRelativeDay("2020-04-27T12:00:00Z", de)).toBe("2020/04/27");
    const none = ctx({ number_format: "none" });
    expect(formatStat(12345678, "km", 1, none)).toBe("12345.7 km");
  });
});
