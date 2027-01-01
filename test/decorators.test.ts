import { describe, expect, it } from "vitest";
import {
  barPct,
  computeTrend,
  gradientColor,
  matchThreshold,
  resolveMax,
} from "../src/decorators.js";
import type { Trip } from "../src/types.js";

const LADDER = [
  { value: 0, color: "red" },
  { value: 50, color: "orange" },
  { value: 80, color: "green" },
];

describe("matchThreshold", () => {
  it("uses inclusive lower bounds", () => {
    expect(matchThreshold(0, LADDER)?.color).toBe("red");
    expect(matchThreshold(49.99, LADDER)?.color).toBe("red");
    expect(matchThreshold(50, LADDER)?.color).toBe("orange");
    expect(matchThreshold(1000, LADDER)?.color).toBe("green");
  });
  it("matches nothing below the ladder or without a value", () => {
    expect(matchThreshold(-1, LADDER)).toBeUndefined();
    expect(matchThreshold(null, LADDER)).toBeUndefined();
    expect(matchThreshold(Number.NaN, LADDER)).toBeUndefined();
    expect(matchThreshold(5, [])).toBeUndefined();
  });
  // README documents "walked top to bottom, last match wins".
  it("last match wins, so a descending ladder always gives its last entry", () =>
    expect(matchThreshold(90, [...LADDER].reverse())?.color).toBe("red"));
});

describe("gradientColor", () => {
  it("is exact on a threshold and mixes in between", () => {
    expect(gradientColor(80, LADDER)).toBe("green");
    expect(gradientColor(25, LADDER)).toBe(
      "color-mix(in srgb, red 50%, orange)",
    );
    expect(gradientColor(200, LADDER)).toBe("green");
  });
  it.fails("gives no colour to a non-numeric value", () =>
    expect(gradientColor(Number.NaN, LADDER)).toBeUndefined());
});

describe("bar", () => {
  const trip = { id: "1", stats: { distance_m: 2000 } } as unknown as Trip;
  it("resolves a number or a dot-path", () => {
    expect(resolveMax(100, trip)).toBe(100);
    expect(resolveMax("stats.distance_m", trip)).toBe(2000);
    expect(resolveMax("stats.nope", trip)).toBeUndefined();
    expect(resolveMax(undefined, trip)).toBeUndefined();
  });
  // The editor's field is a text selector, so a typed 100 is stored as "100".
  it.fails("resolves a numeric string", () =>
    expect(resolveMax("100", trip)).toBe(100));
  it("clamps the percentage", () => {
    expect(barPct(50, 200)).toBe(25);
    expect(barPct(300, 200)).toBe(100);
    expect(barPct(-5, 200)).toBe(0);
    expect(barPct(5, 0)).toBe(0);
    expect(barPct(Number.NaN, 10)).toBe(0);
  });
});

describe("computeTrend", () => {
  it("is current minus previous", () => {
    expect(computeTrend(12, 10, false)).toEqual({
      direction: "up",
      delta: 2,
      sentiment: "good",
    });
    expect(computeTrend(8, 10, false)?.sentiment).toBe("bad");
  });
  it("inverts the sentiment only", () => {
    expect(computeTrend(12, 10, true)).toMatchObject({
      direction: "up",
      sentiment: "bad",
    });
    expect(computeTrend(8, 10, true)?.sentiment).toBe("good");
    expect(computeTrend(10, 10, true)?.sentiment).toBe("neutral");
  });
  it("keeps zero and needs both sides", () => {
    expect(computeTrend(0, 5, false)?.delta).toBe(-5);
    expect(computeTrend(null, 5, false)).toBeUndefined();
    expect(computeTrend(5, undefined, false)).toBeUndefined();
  });
  it.fails("gives no trend for a non-numeric side", () =>
    expect(computeTrend(Number.NaN, 5, false)).toBeUndefined());
});
