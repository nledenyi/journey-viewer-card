/** Trips from ha_strava (https://github.com/craibo/ha_strava), which has no
 *  trip list. Each recent activity is a device there: a main sensor (the title,
 *  with activity_id, polyline and the start position as attributes) and one
 *  sensor per value. */

import type { Coord, Trip } from "./types.js";

interface State {
  state: string;
  attributes: Record<string, unknown>;
}

export interface StravaHass {
  states: Record<string, State | undefined>;
  entities?: Record<string, { device_id?: string; platform?: string } | undefined>;
  devices?: Record<string, { identifiers?: [string, string][] } | undefined>;
  config?: { time_zone?: string };
}

export const isActivity = (s: State | undefined): boolean =>
  !!s?.attributes?.activity_id && "polyline" in s.attributes;

/** True for every sensor of ha_strava, also while it is unavailable. */
export function isStrava(hass: unknown, entity: string | undefined): boolean {
  const h = hass as StravaHass | undefined;
  if (!h || !entity) return false;
  return h.entities?.[entity]?.platform === "ha_strava" || isActivity(h.states?.[entity]);
}

/** The sensors of all recent activities of the athlete `entity` belongs to:
 *  one array per activity. */
export function stravaSensors(h: StravaHass, entity: string): string[][] {
  // "strava_<athlete>_recent" and "strava_<athlete>_recent_<n>" are the recent
  // activities, "strava_<athlete>_run" and so on the latest of one sport.
  const ident = (device?: string) =>
    h.devices?.[device ?? ""]?.identifiers?.find(([domain]) => domain === "ha_strava")?.[1] ?? "";
  const athlete = /^strava_([^_]+)_/.exec(ident(h.entities?.[entity]?.device_id))?.[1];
  if (!athlete) return [[entity]];
  const recent = new RegExp(`^strava_${athlete}_recent(_\\d+)?$`);
  const byDevice = new Map<string, string[]>();
  for (const [id, entry] of Object.entries(h.entities ?? {})) {
    const device = entry?.device_id;
    if (!device || entry.platform !== "ha_strava" || !recent.test(ident(device))) continue;
    if (!byDevice.has(device)) byDevice.set(device, []);
    byDevice.get(device)!.push(id);
  }
  return [...byDevice.values()];
}

/** The sensor to offer for a new card: the latest recent activity. */
export function findStrava(hass: unknown): string | undefined {
  const h = hass as StravaHass;
  const any = Object.keys(h.entities ?? {}).find(
    (id) => h.entities![id]?.platform === "ha_strava" && isActivity(h.states[id]),
  );
  if (!any) return undefined;
  const mains = stravaSensors(h, any).flatMap((ids) => ids.filter((id) => isActivity(h.states[id])));
  return mains.sort((a, b) => a.length - b.length || a.localeCompare(b))[0] ?? any;
}

/** To metres, seconds and so on, whatever unit the user picked. */
const FACTOR: Record<string, number> = {
  km: 1000, mi: 1609.344, ft: 0.3048, yd: 0.9144, min: 60, h: 3600, d: 86400,
};

export function stravaTrips(h: StravaHass, entity: string): Trip[] {
  const trips: Trip[] = [];
  for (const ids of stravaSensors(h, entity)) {
    const main = ids.find((id) => isActivity(h.states[id]));
    if (!main) continue;
    const { state, attributes: a } = h.states[main]!;
    const sensor = (suffix: string) => {
      const id = ids.find((x) => x.endsWith(`_${suffix}`)) ?? `${main}_${suffix}`;
      return h.states[id];
    };
    const num = (suffix: string): number | null => {
      const s = sensor(suffix);
      const v = parseFloat(s?.state ?? "");
      return Number.isFinite(v) ? v * (FACTOR[String(s!.attributes.unit_of_measurement)] ?? 1) : null;
    };
    const metres = num("distance");
    const moving = num("moving_time");
    const moved = !!metres && !!moving;
    const route = typeof a.polyline === "string" ? decodePolyline(a.polyline) : [];
    const begin = localTime(sensor("date")?.state, h.config?.time_zone);
    const position = { lat: a.latitude, lon: a.longitude } as Coord;
    trips.push({
      id: String(a.activity_id),
      label: state,
      source: "strava",
      source_entity: entity,
      more_info_entity: main,
      activity_type: String(a.sport_type ?? "other").toLowerCase() as Trip["activity_type"],
      start_ts: begin?.toISOString(),
      end_ts: begin && new Date(begin.getTime() + (num("elapsed_time") ?? 0) * 1000).toISOString(),
      start: route[0] ?? position,
      end: route[route.length - 1] ?? position,
      route,
      stats: {
        distance_m: metres,
        duration_s: moving,
        average_speed_kmh: moved ? (metres / moving) * 3.6 : null,
        pace_s_per_km: moved ? (moving / metres) * 1000 : null,
        elevation_gain_m: num("elevation_gain"),
        average_heartrate_bpm: num("average_heartrate"),
        calories_kcal: num("calories"),
      },
    });
  }
  return trips;
}

/** Google's encoded polyline format with 5 decimals. */
export function decodePolyline(text: string): Coord[] {
  const out: Coord[] = [];
  let i = 0;
  let lat = 0;
  let lon = 0;
  const next = (): number => {
    let shift = 0;
    let value = 0;
    let b: number;
    do {
      b = text.charCodeAt(i++) - 63;
      value |= (b & 31) << shift;
      shift += 5;
    } while (b >= 32);
    return value & 1 ? ~(value >> 1) : value >> 1;
  };
  while (i < text.length) {
    lat += next();
    lon += next();
    out.push({ lat: lat / 1e5, lon: lon / 1e5 });
  }
  return out;
}

/** "2027-01-02 06:19:47" is what the clock showed where the activity began,
 *  without a zone. Assume that was the zone of Home Assistant. */
export function localTime(text: string | undefined, zone: string | undefined): Date | undefined {
  const asUtc = Date.parse(`${text?.replace(" ", "T")}Z`);
  if (Number.isNaN(asUtc)) return undefined;
  const offset = (at: number): number => {
    const shown = new Date(at).toLocaleString("sv-SE", { timeZone: zone });
    return Date.parse(`${shown.replace(" ", "T")}Z`) - at;
  };
  // The second pass corrects times close to a daylight saving change.
  const guess = asUtc - offset(asUtc);
  return new Date(asUtc - offset(guess));
}
