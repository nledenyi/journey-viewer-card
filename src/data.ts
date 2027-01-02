/** Pulling trips from a hass object's source entities, plus shape helpers. */

import { isStrava, stravaTrips, type StravaHass } from "./strava.js";
import type { SourceConfig, Trip } from "./types.js";

/** Take a fixture or hass-attribute payload and extract the trips array. */
export function collectTrips(payload: unknown): Trip[] {
  if (Array.isArray(payload)) return payload as Trip[];
  if (payload && typeof payload === "object" && "trips" in payload) {
    const t = (payload as { trips: unknown }).trips;
    if (Array.isArray(t)) return t as Trip[];
  }
  return [];
}

/** Read trips from each configured source's HA entity attributes. */
export function normalizeFromHass(
  hass: { states?: Record<string, { attributes?: Record<string, unknown> }> } | undefined,
  sources: SourceConfig[],
): Trip[] {
  if (!hass?.states) return [];
  const out: Trip[] = [];
  for (const src of sources) {
    if (!src.entity) continue;
    const ent = hass.states[src.entity];
    if (!ent?.attributes) continue;
    if (!("trips" in ent.attributes) && isStrava(hass, src.entity)) {
      out.push(...stravaTrips(hass as StravaHass, src.entity));
      continue;
    }
    const trips = collectTrips(ent.attributes.trips);
    for (const t of trips)
      if (t && typeof t === "object") out.push({ ...t, source: t.source ?? src.name, source_entity: src.entity });
  }
  return out;
}

/** Identifies a trip across updates. Includes the entity, because two sources
 *  may use the same ids. */
export function tripKey(trip: Trip): string {
  return `${trip.source_entity ?? ""}|${trip.id ?? trip.start_ts}`;
}

/** The newest trip older than `trips[index]` that it can be compared with:
 *  same sensor, same kind of activity. */
export function previousTrip(
  trips: Trip[],
  index: number,
  order: "newest_first" | "oldest_first",
): Trip | undefined {
  const trip = trips[index]!;
  const older = order === "newest_first" ? trips.slice(index + 1) : trips.slice(0, index).reverse();
  return older.find(
    (t) => t.source_entity === trip.source_entity && t.activity_type === trip.activity_type,
  );
}

export function sortTrips(
  trips: Trip[],
  order: "newest_first" | "oldest_first",
): Trip[] {
  const cp = trips.slice();
  cp.sort((a, b) => {
    const at = Date.parse(a.start_ts ?? "") || 0;
    const bt = Date.parse(b.start_ts ?? "") || 0;
    return order === "newest_first" ? bt - at : at - bt;
  });
  return cp;
}
