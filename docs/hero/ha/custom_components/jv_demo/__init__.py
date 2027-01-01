"""Demo data for the README screenshots: two trip sensors and a route service.

Same shape as ha_toyota: trips arrive without `route`, the card fetches it.
"""
import json
from pathlib import Path

from homeassistant.core import SupportsResponse
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv

DOMAIN = "jv_demo"
CONFIG_SCHEMA = cv.empty_config_schema(DOMAIN)


async def async_setup(hass, config):
    path = Path(hass.config.config_dir) / "trips.json"
    data = json.loads(await hass.async_add_executor_job(path.read_text))
    routes = {}
    for entity, key, name, icon in (
        ("sensor.rav4_recent_trips", "trips", "RAV4 recent trips", "mdi:car"),
        ("sensor.recent_workouts", "sport", "Recent workouts", "mdi:run"),
    ):
        trips = data[key]
        routes |= {t["id"]: t["route"] for t in trips}
        hass.states.async_set(entity, str(len(trips)), {
            "trips": [{k: v for k, v in t.items() if k != "route"} for t in trips],
            "friendly_name": name, "icon": icon})

    async def get_route(call):
        if call.data["trip_id"] not in routes:
            raise ServiceValidationError("unknown trip")
        return {"route": routes[call.data["trip_id"]]}

    hass.services.async_register(DOMAIN, "get_trip_route", get_route,
                                 supports_response=SupportsResponse.ONLY)
    return True
