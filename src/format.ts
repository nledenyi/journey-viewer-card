/** Formatters used by the label template + stats grid. */

import type { TripStats, Units } from "./types.js";

/** hass.locale; custom-card-helpers only knows part of it. */
interface Locale {
  language: string;
  number_format?: string;
  time_format?: string;
  date_format?: string;
  time_zone?: string;
}

/** What the formatters need to know about the user. Without a locale they use
 *  plain 24 h times and a decimal point. */
export interface FormatContext {
  imperial?: boolean;
  locale?: Locale;
  /** Home Assistant's own time zone, for users who chose "server time". */
  serverTimeZone?: string;
}

export function formatContext(
  hass: unknown,
  units: Units | undefined,
): FormatContext {
  const h = hass as
    | {
        locale?: Locale;
        config?: { time_zone?: string; unit_system?: { length?: string } };
      }
    | undefined;
  return {
    imperial:
      units === "imperial" ||
      (units !== "metric" && h?.config?.unit_system?.length === "mi"),
    locale: h?.locale,
    serverTimeZone: h?.config?.time_zone,
  };
}

const DASH = "—";
const KM_PER_MILE = 1.609344;
const M_PER_FOOT = 0.3048;
const PAD = (n: number) => String(n).padStart(2, "0");

// ─── Numbers ────────────────────────────────────────────────────────────────

/** Same mapping as Home Assistant's numberFormatToLocale. */
function numberLocale(locale: Locale): string | string[] | undefined {
  switch (locale.number_format) {
    case "comma_decimal":
      return ["en-US", "en"];
    case "decimal_comma":
      return ["de", "es", "it"];
    case "space_comma":
      return ["fr", "sv", "cs"];
    case "quote_decimal":
      return ["de-CH"];
    case "none":
      return "en-US";
    case "system":
      return undefined;
    default:
      return locale.language;
  }
}

/** `decimals` unset prints the number as it is, without grouping: it may be a
 *  year or an id. */
function num(v: number, decimals: number | undefined, ctx: FormatContext): string {
  if (!ctx.locale) return decimals == null ? String(v) : v.toFixed(decimals);
  return new Intl.NumberFormat(numberLocale(ctx.locale), {
    minimumFractionDigits: decimals ?? 0,
    maximumFractionDigits: decimals ?? 20,
    useGrouping: decimals != null && ctx.locale.number_format !== "none",
  }).format(v);
}

// ─── Dates ──────────────────────────────────────────────────────────────────

function timeZone(ctx: FormatContext): string | undefined {
  return ctx.locale?.time_zone === "server" ? ctx.serverTimeZone : undefined;
}

/** Days since 1970 of the calendar day `d` falls on for this user. */
export function calendarDay(d: Date, ctx: FormatContext = {}): number {
  const parts: Record<string, string> = {};
  for (const p of new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    timeZone: timeZone(ctx),
  }).formatToParts(d)) {
    parts[p.type] = p.value;
  }
  return Date.UTC(+parts.year!, +parts.month! - 1, +parts.day!) / 86400000;
}

function parseDate(iso: string | undefined): Date | undefined {
  const d = iso ? new Date(iso) : undefined;
  return d && !Number.isNaN(d.getTime()) ? d : undefined;
}

export function formatRelativeDay(iso: string | undefined, ctx: FormatContext = {}): string {
  const d = parseDate(iso);
  if (!d) return DASH;
  const diffDays = calendarDay(new Date(), ctx) - calendarDay(d, ctx);
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  const order = ctx.locale?.date_format;
  const language = order === "system" ? undefined : ctx.locale?.language;
  if (diffDays > 0 && diffDays < 7)
    return d.toLocaleDateString(language, { weekday: "short", timeZone: timeZone(ctx) });
  const parts = new Intl.DateTimeFormat(language, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: timeZone(ctx),
  }).formatToParts(d);
  if (order === "DMY" || order === "MDY" || order === "YMD") {
    const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
    const by: Record<string, string> = { D: get("day"), M: get("month"), Y: get("year") };
    return [...order].map((c) => by[c]).join(get("literal"));
  }
  return parts.map((p) => p.value).join("");
}

export function formatTime(iso: string | undefined, ctx: FormatContext = {}): string {
  const d = parseDate(iso);
  if (!d) return DASH;
  const { locale } = ctx;
  if (!locale) return `${PAD(d.getHours())}:${PAD(d.getMinutes())}`;
  return new Intl.DateTimeFormat(locale.language, {
    hour: "numeric",
    minute: "2-digit",
    hourCycle: usesAmPm(locale) ? "h12" : "h23",
    timeZone: timeZone(ctx),
  }).format(d);
}

/** Same rule as Home Assistant's useAmPm. */
function usesAmPm(locale: Locale): boolean {
  if (locale.time_format === "12" || locale.time_format === "24")
    return locale.time_format === "12";
  const language = locale.time_format === "system" ? undefined : locale.language;
  return new Date(2023, 0, 1, 22).toLocaleString(language).includes("10");
}

export function formatDuration(seconds: number | null | undefined): string {
  if (seconds == null || !Number.isFinite(seconds)) return DASH;
  const s = Math.round(seconds);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const sec = s % 60;
  if (m < 60) return `${m}:${PAD(sec)}`;
  const h = Math.floor(m / 60);
  const min = m % 60;
  return `${h}h ${PAD(min)}m`;
}

// ─── Quantities ─────────────────────────────────────────────────────────────

/** "1.22 km" / "876 m", or "0.76 mi" / "310 ft". */
export function formatDistance(
  meters: number | null | undefined,
  ctx: FormatContext = {},
  decimals = 2,
): string {
  if (meters == null || !Number.isFinite(meters)) return DASH;
  if (ctx.imperial) {
    const miles = meters / 1000 / KM_PER_MILE;
    return miles < 0.1
      ? `${num(meters / M_PER_FOOT, 0, ctx)} ft`
      : `${num(miles, decimals, ctx)} mi`;
  }
  return Math.round(meters) < 1000
    ? `${num(meters, 0, ctx)} m`
    : `${num(meters / 1000, decimals, ctx)} km`;
}

/** "32.4 km/h" or "20.1 mph". */
export function formatSpeed(kmh: number, ctx: FormatContext = {}, decimals = 1): string {
  return ctx.imperial
    ? `${num(kmh / KM_PER_MILE, decimals, ctx)} mph`
    : `${num(kmh, decimals, ctx)} km/h`;
}

/** "214 m" or "702 ft". */
export function formatElevation(meters: number, ctx: FormatContext = {}, decimals = 0): string {
  return ctx.imperial
    ? `${num(meters / M_PER_FOOT, decimals, ctx)} ft`
    : `${num(meters, decimals, ctx)} m`;
}

export function formatVolume(
  ml: number | null | undefined,
  decimals = 3,
  ctx: FormatContext = {},
): string {
  if (ml == null) return DASH;
  return `${num(ml / 1000, decimals, ctx)} L`;
}

/** Running/cycling pace from seconds-per-km: "5:32 /km" or "8:54 /mi". */
export function formatPace(
  secPerKm: number | null | undefined,
  ctx: FormatContext = {},
): string {
  if (secPerKm == null || !Number.isFinite(secPerKm) || secPerKm <= 0)
    return DASH;
  const s = Math.round(ctx.imperial ? secPerKm * KM_PER_MILE : secPerKm);
  return `${Math.floor(s / 60)}:${PAD(s % 60)} ${ctx.imperial ? "/mi" : "/km"}`;
}

/** Values of a row's `format` other than templates. "distance", "speed",
 *  "elevation" and "pace" follow the `units` setting; "km", "mi" and "mph"
 *  always mean that unit. */
const PRESETS: Record<
  string,
  (v: number, ctx: FormatContext, decimals: number | undefined) => string
> = {
  distance: formatDistance,
  km: (v, ctx, d) => formatDistance(v, { ...ctx, imperial: false }, d),
  mi: (v, ctx, d) => formatDistance(v, { ...ctx, imperial: true }, d),
  speed: formatSpeed,
  mph: (v, ctx, d) => formatSpeed(v, { ...ctx, imperial: true }, d),
  elevation: formatElevation,
  pace: formatPace,
  L: (v, ctx, d) => formatVolume(v, d, ctx),
  duration: formatDuration,
};

/** True when a difference between two values can use the same format. Not for
 *  templates with text such as "{v} / 100", which would misread on a delta. */
export function suitsDelta(format: string | undefined): boolean {
  return !!format && (Object.hasOwn(PRESETS, format) || /^\{v:\.\d+%\}$/.test(format));
}

// ─── Label template ─────────────────────────────────────────────────────────

/** Tokens recognised by the card's `label.template` config. Listed once so
 *  validateLabelTemplate() and renderLabel() agree on the supported set. */
export const LABEL_TOKENS = [
  "{relative_day}",
  "{start_time}",
  "{end_time}",
  "{distance}",
  "{duration}",
  "{label}",
  "{activity_type}",
  "{source}",
] as const;

/** Return the list of `{tokens}` in the template that aren't in LABEL_TOKENS.
 *  Empty array means the template is valid; a non-empty array is the error
 *  surface for setConfig validation. */
export function validateLabelTemplate(template: string): string[] {
  const supported = new Set<string>(LABEL_TOKENS);
  const found = template.match(/\{[^}]+\}/g) ?? [];
  return Array.from(new Set(found.filter((t) => !supported.has(t))));
}

/** Compose the card's top-row label from the configured template.
 *
 *  Supported tokens (see LABEL_TOKENS):
 *  - `{relative_day}`   - "Today" / "Yesterday" / "Mon" / "27/04/2026"
 *  - `{start_time}`     - time of trip start
 *  - `{end_time}`       - time of trip end
 *  - `{distance}`       - "1.22 km" / "876 m" / "0.76 mi"
 *  - `{duration}`       - "4:25" / "1h 23m" / "45s"
 *  - `{label}`          - the trip's own title ("Morning Run"); "" if absent
 *  - `{activity_type}`  - contract activity_type ("drive", "run"); "" if absent
 *  - `{source}`         - trip's source string; "" if absent
 */
export function renderLabel(
  template: string,
  trip: {
    start_ts?: string;
    end_ts?: string;
    label?: string | null;
    activity_type?: string | null;
    source?: string | null;
    stats?: Pick<TripStats, "distance_m" | "duration_s">;
  },
  ctx: FormatContext = {},
): string {
  const values: Record<string, string> = {
    "{relative_day}": formatRelativeDay(trip.start_ts, ctx),
    "{start_time}": formatTime(trip.start_ts, ctx),
    "{end_time}": formatTime(trip.end_ts, ctx),
    "{distance}": formatDistance(trip.stats?.distance_m, ctx),
    "{duration}": formatDuration(trip.stats?.duration_s),
    "{label}": trip.label ?? "",
    "{activity_type}": trip.activity_type ?? "",
    "{source}": trip.source ?? "",
  };
  // Single pass so substituted text is never re-scanned: brace text inside
  // trip-supplied fields ({label} etc.) can't get substituted again. Tokens
  // that resolve to "" leave a \0 sentinel so the cleanup below collapses
  // only the whitespace they orphan, not spacing the template author wrote.
  const out = template.replace(/\{[a-z_]+\}/g, (token) => {
    const v = values[token];
    if (v === undefined) return token; // unknown; setConfig validation's job
    return v === "" ? "\0" : v;
  });
  return out
    .replace(/\s*\0+\s*/g, (m) => (/\s/.test(m) ? " " : ""))
    .trim();
}

// ─── Stats grid ─────────────────────────────────────────────────────────────

/** Format a single stats-grid row value. */
export function formatStat(
  value: unknown,
  format: string | undefined,
  decimals: number | undefined,
  ctx: FormatContext = {},
): string {
  if (value == null || value === "") return DASH;
  if (typeof value !== "number" && typeof value !== "string" && typeof value !== "boolean")
    return DASH;

  const v = typeof value === "number" ? value : Number(value);
  // Numeric formats on a non-numeric value ("unknown", "n/a") would render
  // literal "NaN" strings - fall back to the placeholder instead.
  const numeric = Number.isFinite(v);
  const preset = format && Object.hasOwn(PRESETS, format) ? PRESETS[format] : undefined;
  if (preset) return numeric ? preset(v, ctx, decimals) : DASH;

  if (format && format.includes("{v")) {
    if (!numeric) return DASH;
    // Light templating: "{v:.1f}" / "{v:.0%}" / "{v} / 100"
    return format.replace(
      /\{v(?::\.(\d+)([f%]))?\}/g,
      (_m, d?: string, kind?: string) =>
        d == null
          ? num(v, undefined, ctx)
          : kind === "%"
            ? `${num(v * 100, Number(d), ctx)}%`
            : num(v, Number(d), ctx),
    );
  }

  if (typeof value === "number" || (decimals != null && numeric))
    return numeric ? num(v, decimals, ctx) : DASH;
  return String(value);
}
