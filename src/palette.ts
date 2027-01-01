/** Line colours, shared by the map and its legend. */

import type { ColorBy, MapConfig } from "./types.js";

const DEFAULTS: Record<string, string> = {
  solid: "#e63946",
  ev: "#1d8cf8",
  ice: "#f6a800",
  overspeed: "#e63946",
  highway: "#7b2cbf",
  mode_0: "#1d8cf8",
  mode_1: "#f6a800",
  mode_2: "#7b2cbf",
};

/** The colour of `key` ("ev", "solid", "mode_1", ...) as a CSS expression.
 *  Precedence: map.polyline.palette, the source's own colour (solid lines
 *  only), the theme variable --journey-viewer-polyline-<key>, the default. */
export function lineColor(
  key: string,
  polyline: MapConfig["polyline"],
  sourceColor?: string,
): string {
  const colorBy: ColorBy = polyline?.color_by ?? "solid";
  const own = polyline?.palette?.[key] || (colorBy === "solid" && sourceColor);
  if (own) return own;
  // "Normal" has to differ from the red of "overspeed".
  const fallback =
    key === "solid" && colorBy === "overspeed"
      ? "#5c7c99"
      : (DEFAULTS[key] ?? DEFAULTS.solid);
  return `var(--journey-viewer-polyline-${key}, ${fallback})`;
}
