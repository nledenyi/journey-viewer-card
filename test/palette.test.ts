import { expect, it } from "vitest";
import { lineColor } from "../src/palette.js";

it("prefers the palette, then the source colour, then the theme, then the default", () => {
  expect(lineColor("solid", { palette: { solid: "red" } }, "green")).toBe("red");
  expect(lineColor("solid", undefined, "green")).toBe("green");
  expect(lineColor("solid", undefined)).toBe("var(--journey-viewer-polyline-solid, #e63946)");
  expect(lineColor("ev", { color_by: "ev" }, "green")).toContain("polyline-ev");
});

it("tells overspeed from normal and the modes from each other", () => {
  const overspeed = { color_by: "overspeed" } as const;
  const hex = (key: string, p: object) => lineColor(key, p).match(/#\w+/)![0];
  expect(hex("solid", overspeed)).not.toBe(hex("overspeed", overspeed));
  const mode = { color_by: "mode", palette: { mode_1: "#00ffff" } } as const;
  expect(new Set([0, 1, 2].map((m) => hex(`mode_${m}`, mode))).size).toBe(3);
  expect(lineColor("mode_1", mode)).toBe("#00ffff");
});
