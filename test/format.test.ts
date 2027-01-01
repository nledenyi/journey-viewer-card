import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  formatDistance,
  formatDuration,
  formatPace,
  formatRelativeDay,
  formatStat,
  formatTime,
  formatVolume,
  renderLabel,
  validateLabelTemplate,
} from "../src/format.js";

// `it.fails` marks a known bug: the body states the wanted behaviour. When the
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

  it.fails("does not show a bare weekday for a date weeks in the future", () => {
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

  it.fails("rolls over to km when rounding reaches 1000 m", () =>
    expect(formatDistance(999.6)).toBe("1.00 km"));
  it.fails("shows a dash for NaN", () =>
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

  it.fails("shows a dash for NaN", () =>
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

  it.fails("honours `decimals` with format km", () =>
    expect(formatStat(12345, "km", 1)).toBe("12.3 km"));
  it.fails("expands {v:.1%}", () =>
    expect(formatStat(0.4812, "{v:.1%}", undefined)).toBe("48.1%"));
  it.fails("treats an empty string as missing, not zero", () =>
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
  it.fails("does not throw on a trip without stats", () =>
    expect(
      renderLabel("{distance}", { ...trip, stats: undefined } as never),
    ).toBe(DASH));
});
