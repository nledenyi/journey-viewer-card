"""Invented data for the browser tests: a car sensor shaped like the one of
ha_toyota, and a fake Strava API for the real ha_strava."""

from datetime import timedelta

from homeassistant.components.http import HomeAssistantView
from homeassistant.core import SupportsResponse
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv
from homeassistant.util import dt as dt_util

DOMAIN = "e2e_demo"
CONFIG_SCHEMA = cv.empty_config_schema(DOMAIN)
CAR = "sensor.demo_recent_trips"


def line(n, lat=43.30, lon=-1.98):
    """A route of n points, no two trips alike."""
    return [(round(lat + 0.0005 * i, 5), round(lon + 0.0007 * i + 0.002 * (i % 3), 5)) for i in range(n)]


def encode(points):
    """Google's encoded polyline, what Strava sends."""
    out, last = "", (0, 0)
    for point in points:
        for value, before in zip(point, last):
            x = round(value * 1e5) - round(before * 1e5)
            x = ~(x << 1) if x < 0 else x << 1
            while x >= 0x20:
                out += chr((0x20 | (x & 0x1F)) + 63)
                x >>= 5
            out += chr(x + 63)
        last = point
    return out


def car_trips():
    now = dt_util.utcnow().replace(microsecond=0)
    for i in range(4):
        start = now - timedelta(days=i, hours=2)
        route = [
            {"lat": lat, "lon": lon, "isEv": j % 10 < 5, "overspeed": j > 30}
            for j, (lat, lon) in enumerate(line(40 + i))
        ]
        yield route, {
            "id": f"car-{i}", "source": "demo", "activity_type": "drive",
            "start_ts": start.isoformat(), "end_ts": (start + timedelta(minutes=20)).isoformat(),
            "start": {k: route[0][k] for k in ("lat", "lon")},
            "end": {k: route[-1][k] for k in ("lat", "lon")},
            "route_point_count": len(route),
            "stats": {"distance_m": 10000 + 1000 * i, "duration_s": 1200, "average_speed_kmh": 30.0 + i},
            "scores": {"global": 90 - i},
        }


def activity(number, name, sport, days):
    start = dt_util.utcnow().replace(microsecond=0) - timedelta(days=days, hours=2)
    local = dt_util.as_local(start)
    points = line(50 + number, lat=43.32)
    return {
        "id": 15900000000 + number, "name": name, "type": sport, "sport_type": sport, "athlete": {"id": 12345},
        "distance": 3000.0, "moving_time": 1800, "elapsed_time": 2000, "total_elevation_gain": 31.0,
        "start_date": start.strftime("%Y-%m-%dT%H:%M:%SZ"), "start_date_local": local.strftime("%Y-%m-%dT%H:%M:%SZ"),
        "start_latlng": list(points[0]), "end_latlng": list(points[-1]), "average_speed": 1.67, "max_speed": 2.5,
        "average_heartrate": 118.0, "max_heartrate": 141.0, "kudos_count": 2, "achievement_count": 0, "gear_id": None,
        "calories": 212.0, "segment_efforts": [], "device_name": "Strava App",
        "map": {"id": "a", "summary_polyline": encode(points)},
    }


class FakeStrava(HomeAssistantView):
    """The parts of the Strava API that ha_strava uses."""

    url = "/fake_strava/{path:.*}"
    name = "e2e_demo:strava"
    requires_auth = False

    def __init__(self):
        self.activities = [
            activity(1, "Evening walk", "Walk", 0),
            activity(2, "Morning run", "Run", 1),
            activity(3, "Sunday ride", "Ride", 3),
        ]

    async def get(self, request, path):
        if path.endswith("athlete/activities"):
            found = self.activities
            if "after" in request.query:
                after, before = int(request.query["after"]), int(request.query["before"])
                found = [
                    a for a in found
                    if after < dt_util.parse_datetime(a["start_date"]).timestamp() < before
                ]
            return self.json(found)
        if path.endswith("athlete"):
            return self.json({"id": 12345, "firstname": "Test", "lastname": "Walker", "shoes": [], "bikes": []})
        if path.endswith("stats"):
            total = {"count": 1, "distance": 1.0, "moving_time": 1, "elapsed_time": 1, "elevation_gain": 1}
            return self.json({f"{when}_{sport}_totals": total for when in ("recent", "ytd", "all") for sport in ("run", "ride", "swim")})
        for a in self.activities:
            if path.endswith(f"activities/{a['id']}"):
                return self.json(a)
        return self.json([])

    async def post(self, request, path):
        return self.json({"id": 1, "access_token": "x", "refresh_token": "y", "expires_in": 99999})

    async def delete(self, request, path):
        return self.json({})


async def async_setup(hass, config):
    strava = FakeStrava()
    hass.http.register_view(strava)
    routes = {}

    async def show(call=None):
        trips = list(car_trips())
        routes.update({trip["id"]: route for route, trip in trips})
        hass.states.async_set(CAR, str(len(trips)), {"trips": [t for _, t in trips], "friendly_name": "Demo recent trips"})

    async def hide(call):
        hass.states.async_set(CAR, "unavailable")

    async def add_activity(call):
        strava.activities.insert(0, activity(9, "Brand new walk", "Walk", -0.05))

    async def get_route(call):
        if call.data["trip_id"] not in routes:
            raise ServiceValidationError("unknown trip")
        return {"route": routes[call.data["trip_id"]]}

    hass.services.async_register(DOMAIN, "show_car", show)
    hass.services.async_register(DOMAIN, "hide_car", hide)
    hass.services.async_register(DOMAIN, "add_activity", add_activity)
    hass.services.async_register(DOMAIN, "get_trip_route", get_route, supports_response=SupportsResponse.ONLY)
    await show()
    return True
