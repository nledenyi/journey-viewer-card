"""Answers in place of Toyota's server. Everything above it is real: pytoyoda
builds its models from these, and ha_toyota the sensor and the route service."""

from datetime import timedelta
from urllib.parse import parse_qs, urlparse

from homeassistant.util import dt as dt_util

# The address and names of a car as Toyota sends them, reduced to what pytoyoda needs.
CAR = {
    "alerts": [], "asiCode": "FB", "brand": "T", "capabilities": [], "carlineName": "RAV4",
    "displayModelDescription": "RAV4", "displaySubscriptions": [], "dcms": [], "evVehicle": True,
    "extendedCapabilities": {}, "externalSubscriptions": [], "features": {}, "fuelType": "I",
    "generation": "17CYPLUS", "image": "", "modelName": "RAV4", "modelYear": "2022", "nickName": "Test car",
    "region": "EU", "remoteServiceCapabilities": {}, "status": "SOLD", "subscriptions": [],
    "vin": "JTTEST00000000001",
}


def trip(number):
    start = dt_util.utcnow().replace(microsecond=0) - timedelta(days=number, hours=3)
    points = [(round(43.3 + 0.001 * i, 5), round(-1.98 + 0.001 * i, 5)) for i in range(30 + number)]
    return {
        "id": f"00000000-0000-4000-8000-00000000000{number}", "category": 0,
        "summary": {
            "startTs": start.strftime("%Y-%m-%dT%H:%M:%SZ"),
            "endTs": (start + timedelta(minutes=20)).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "startLat": points[0][0], "startLon": points[0][1], "endLat": points[-1][0], "endLon": points[-1][1],
            "length": 12000 + 1000 * number, "duration": 1200, "durationIdle": 3, "averageSpeed": 36.0, "maxSpeed": 0.0,
            "fuelConsumption": 500.0, "countries": ["ES"], "nightTrip": False,
            "lengthOverspeed": 0, "durationOverspeed": 0, "lengthHighway": 0, "durationHighway": 0,
        },
        "scores": {"global": 88, "acceleration": 90, "braking": 80},
        "hdc": {"evDistance": 6000, "evTime": 700, "ecoDist": 3000, "ecoTime": 300, "powerDist": 100, "powerTime": 10, "chargeDist": 100, "chargeTime": 10},
        "behaviours": [],
        "route": [
            {"lat": lat, "lon": lon, "isEv": i < 15, "overspeed": False, "highway": False, "mode": 1, "indexInPoints": i}
            for i, (lat, lon) in enumerate(points)
        ],
    }


def answer(endpoint):
    url = urlparse(endpoint)
    ok = {"status": "SUCCESS", "code": 200, "errors": [], "message": "Ok"}
    if url.path == "/v2/vehicle/guid":
        return {**ok, "payload": [CAR]}
    if url.path == "/v3/telemetry":
        now = dt_util.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ")
        km = {"unit": "km"}
        return {**ok, "payload": {"fuelType": "B", "fuelLevel": 60, "odometer": {"value": 30420, **km}, "distanceToEmpty": {"value": 400, **km}, "timestamp": now}}
    if url.path == "/v1/trips":
        query = {k: v[0] for k, v in parse_qs(url.query).items()}
        offset, limit = int(query.get("offset", 0)), int(query.get("limit", 5))
        trips = [trip(n) for n in range(1, 4)]
        return {**ok, "payload": {
            "from": query.get("from"), "to": query.get("to"), "trips": trips[offset:offset + limit], "summary": [],
            "_metadata": {
                "pagination": {"totalCount": len(trips), "currentPage": 1, "pageCount": 1, "limit": limit, "offset": offset},
                "sortedBy": [{"field": "summary.start.ts", "order": "DESC"}],
            },
        }}
    return {**ok, "payload": None}


def replace_server():
    """Called from the copy of ha_toyota, as soon as pytoyoda is installed."""
    from pytoyoda.controller import Controller

    async def login(self):
        return None

    async def request_json(self, method, endpoint, *args, **kwargs):
        return answer(endpoint)

    async def request_raw(self, *args, **kwargs):
        raise RuntimeError("pytoyoda bypassed the fake server")

    Controller.login, Controller.request_json, Controller.request_raw = login, request_json, request_raw
