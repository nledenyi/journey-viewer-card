#!/usr/bin/env python3
"""Generate invented but street-accurate trips for the README hero image.

Geometry comes from the public OSRM demo server (car) and the FOSSGIS
routing server (bike / foot); everything else (times, EV split, fuel, scores)
is derived from that geometry with a small deterministic model, so distance,
duration, average speed and EV share always agree with each other.

Nobody drove these. Place: San Sebastian, Basque Country.
Responses are cached in cache/, so re-running does not hit the servers again.
"""
import hashlib, json, math, random, sys, time, urllib.request
from datetime import datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

HERE = Path(__file__).parent
CACHE = HERE / "cache"
CACHE.mkdir(exist_ok=True)
TZ = ZoneInfo("Europe/Madrid")
CAR = "https://router.project-osrm.org/route/v1/driving/"
BIKE = "https://routing.openstreetmap.de/routed-bike/route/v1/driving/"
FOOT = "https://routing.openstreetmap.de/routed-foot/route/v1/driving/"


def osrm(base, pts):
    url = (base + ";".join(f"{lon},{lat}" for lat, lon in pts)
           + "?overview=full&geometries=geojson&annotations=speed,distance,duration&steps=true")
    f = CACHE / (hashlib.sha1(url.encode()).hexdigest()[:16] + ".json")
    if not f.exists():
        req = urllib.request.Request(url, headers={"User-Agent": "readme-screenshot-generator/1.0"})
        f.write_bytes(urllib.request.urlopen(req, timeout=30).read())
        time.sleep(1.2)
    d = json.loads(f.read_text())
    if d["code"] != "Ok":
        sys.exit(f"{d['code']}: {url}")
    return d["routes"][0]


def hav(a, b):
    R = 6371000
    p1, p2 = math.radians(a[0]), math.radians(b[0])
    dp, dl = p2 - p1, math.radians(b[1] - a[1])
    h = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * R * math.asin(math.sqrt(h))


def car_trip(tid, label, start, pts, seed, charge=0.55):
    """`charge`: 0..1, how long the hybrid battery lasts before the engine starts."""
    rnd = random.Random(seed)
    r = osrm(CAR, pts)
    coords = [(lat, lon) for lon, lat in r["geometry"]["coordinates"]]
    speeds, segs = [], []
    for leg in r["legs"]:
        speeds += leg["annotation"]["speed"]
        segs += leg["annotation"]["distance"]
    # Traffic: town streets run slower than free flow, lights add stops.
    secs = 0.0
    kmh = []
    for v, d in zip(speeds, segs):
        k = v * 3.6
        k *= 0.97 if k > 85 else 0.90 if k > 55 else 0.80
        kmh.append(k)
        secs += d / max(k / 3.6, 2)
    stops = sum(1 for leg in r["legs"] for s in leg["steps"]
                if s["maneuver"]["type"] in ("turn", "end of road", "roundabout", "fork"))
    secs += stops * 4.5
    # Engine model: a hysteresis on speed and a small battery, like a full hybrid.
    soc, ev, route, ev_m, ev_s = charge, True, [], 0.0, 0.0
    hold = 0.0
    for i, c in enumerate(coords):
        k = kmh[min(i, len(kmh) - 1)] if kmh else 0
        d = segs[i] if i < len(segs) else 0
        hold -= d
        if hold <= 0:
            want = (k < 62 and soc > 0.18) if ev else (k < 50 and soc > 0.34)
            if want != ev:
                ev, hold = want, rnd.uniform(350, 900)
        soc += (-d / 5200 if ev else d / 9500)
        soc = min(0.8, max(0.1, soc))
        if ev:
            ev_m += d
            ev_s += d / max(k / 3.6, 2) + (stops * 3.5) * d / r["distance"]
        route.append({"lat": round(c[0], 5), "lon": round(c[1], 5), "isEv": ev,
                      "highway": k > 85, "overspeed": False, "mode": 0})
    dist = r["distance"]
    accel, brake = rnd.randint(74, 96), rnd.randint(68, 94)
    # ~5 l/100 km overall, all of it burnt on the engine kilometres
    fuel = (dist - ev_m) / 1000 * rnd.uniform(72, 84)
    beh = []
    for _ in range(rnd.randint(0, 2)):
        p = coords[rnd.randint(len(coords) // 5, len(coords) - 10)]
        beh.append({"lat": p[0], "lon": p[1], "type": rnd.choice("AB"),
                    "good": rnd.random() > 0.4, "severity": round(rnd.uniform(2, 9), 1)})
    return pack(tid, label, "RAV4", "drive", start, secs, dist, route, {
        "average_speed_kmh": round(dist / secs * 3.6, 1),
        "max_speed_kmh": round(max(kmh)),
        "fuel_consumption_ml": round(fuel), "ev_distance_m": round(ev_m), "ev_time_s": round(ev_s)},
        {"global": round((accel + brake) / 2), "acceleration": accel, "braking": brake}, beh)


def pack(tid, label, source, act, start, secs, dist, route, stats, scores=None, beh=None):
    end = start + timedelta(seconds=secs)
    t = {"id": tid, "label": label, "source": source, "activity_type": act,
         "start_ts": start.isoformat(), "end_ts": end.isoformat(),
         "start": {k: route[0][k] for k in ("lat", "lon")},
         "end": {k: route[-1][k] for k in ("lat", "lon")},
         "route_point_count": len(route), "route": route,
         "stats": {"distance_m": round(dist), "duration_s": round(secs), **stats}}
    if scores:
        t["scores"] = scores
    if beh:
        t["behaviours"] = beh
    return t


def at(days_ago, hh, mm, ss=0):
    d = datetime.now(TZ).replace(hour=hh, minute=mm, second=ss, microsecond=0)
    return d - timedelta(days=days_ago)


# lat, lon
GROS = (43.3232, -1.9735)
ANTIGUO = (43.3098, -2.0093)
ZARAUTZ = (43.2838, -2.1692)
GETARIA = (43.3036, -2.2045)
HONDARRIBIA = (43.3640, -1.7920)
HERNANI = (43.2662, -1.9760)
MIRAMON = (43.2897, -1.9858)
IGELDO = (43.3098, -2.0420)
PASAIA = (43.3254, -1.9275)
ORIO = (43.2783, -2.1262)

TRIPS = [
    car_trip("t1", "Zarautz to Gros", at(1, 17, 42), [ZARAUTZ, GROS], 7, 0.45),
    car_trip("t2", "School run", at(2, 8, 9), [GROS, MIRAMON], 11, 0.6),
    car_trip("t3", "Hondarribia", at(1, 10, 31), [GROS, HONDARRIBIA], 46, 0.7),
    car_trip("t4", "Coast road", at(3, 16, 5), [GETARIA, ORIO, ANTIGUO], 3, 0.5),
    car_trip("t5", "Groceries", at(4, 18, 20), [ANTIGUO, HERNANI], 21, 0.5),
    car_trip("t6", "Pasaia", at(5, 9, 14), [GROS, PASAIA], 13, 0.7),
]


def sport(tid, label, act, base, pts, start, kmh, hr, kcal_km, climb):
    r = osrm(base, pts)
    route = [{"lat": round(lat, 5), "lon": round(lon, 5)} for lon, lat in r["geometry"]["coordinates"]]
    d = r["distance"]
    s = d / (kmh / 3.6)
    return pack(tid, label, "Strava", act, start, s, d, route,
                {"average_speed_kmh": round(kmh, 1), "pace_s_per_km": round(3600 / kmh),
                 "average_heartrate_bpm": hr, "calories_kcal": round(kcal_km * d / 1000),
                 "elevation_gain_m": climb})


SPORT = [
    sport("s1", "Evening run, La Concha", "run", FOOT,
          [(43.3252, -1.9740), (43.3201, -1.9852), (43.3160, -1.9893), (43.3218, -2.0058)],
          at(1, 18, 47), 11.2, 151, 74, 31),
    sport("s2", "Igeldo loop", "ride", BIKE,
          [(43.3143, -2.0030), (43.3005, -2.0620), (43.2783, -2.1262), (43.2662, -2.0240), (43.3143, -2.0030)],
          at(3, 9, 12), 22.4, 139, 26, 612),
]
# A few older ones, so the pager has somewhere to go.
for i in range(1, 4):
    for base in SPORT[:2]:
        o = json.loads(json.dumps(base))
        o["id"] += f"-{i}"
        for k in ("start_ts", "end_ts"):
            o[k] = (datetime.fromisoformat(o[k]) - timedelta(days=7 * i)).isoformat()
        SPORT.append(o)

(HERE / "trips.json").write_text(json.dumps({"trips": TRIPS, "sport": SPORT}, indent=1))
for t in TRIPS + SPORT:
    s = t["stats"]
    print(t["id"], t["label"], s["distance_m"], "m", s["duration_s"], "s", s["average_speed_kmh"], "km/h",
          "EV", round(100 * s.get("ev_distance_m", 0) / s["distance_m"]), "%",
          "fuel", s.get("fuel_consumption_ml"), "pts", t["route_point_count"], t.get("scores"))
