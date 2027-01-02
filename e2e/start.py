#!/usr/bin/env python3
"""Start a throwaway Home Assistant with the card, invented trips, and the
latest ha_strava and ha_toyota, set up against fake servers. Everything stays
on 127.0.0.1. With E2E_SOURCES=beta their pre-releases count too.

usage: start.py <folder> <path to hass>   (the folder is created and can be deleted afterwards)

Writes <folder>/token and <folder>/pid. Needs only the Python standard library.
"""

import io
import json
import os
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import zipfile
from pathlib import Path

HERE = Path(__file__).parent
BASE = "http://127.0.0.1:18700"
token = None


def call(path, data=None, form=False):
    headers = {"Content-Type": "application/x-www-form-urlencoded" if form else "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    body = None if data is None else (urllib.parse.urlencode(data) if form else json.dumps(data)).encode()
    with urllib.request.urlopen(urllib.request.Request(BASE + path, body, headers), timeout=30) as r:
        text = r.read()
    return json.loads(text) if text[:1] in (b"{", b"[") else None


def wait_for(what, check, seconds=180):
    end = time.time() + seconds
    while time.time() < end:
        try:
            if result := check():
                return result
        except (urllib.error.URLError, ConnectionError, TimeoutError):
            pass
        time.sleep(1)
    sys.exit(f"timed out: {what}")


def newest_release(repo):
    if os.environ.get("E2E_SOURCES") != "beta":
        with urllib.request.urlopen(f"https://github.com/{repo}/releases/latest") as r:
            return r.url.rsplit("/", 1)[1]
    headers = {"Authorization": f"Bearer {os.environ['GITHUB_TOKEN']}"} if os.environ.get("GITHUB_TOKEN") else {}
    request = urllib.request.Request(f"https://api.github.com/repos/{repo}/releases?per_page=1", headers=headers)
    with urllib.request.urlopen(request) as r:
        return json.load(r)[0]["tag_name"]


def install(repo, components, change):
    """The newest release. `change` gets the path and content of each Python file."""
    tag = newest_release(repo)
    with urllib.request.urlopen(f"https://github.com/{repo}/archive/refs/tags/{tag}.zip") as r:
        archive = zipfile.ZipFile(io.BytesIO(r.read()))
    for name in archive.namelist():
        _, _, path = name.partition("/")  # without the folder of the archive
        inner = path.removeprefix("custom_components/")
        if inner == path or name.endswith("/"):
            continue
        data = archive.read(name)
        target = components / inner
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(change(inner, data) if name.endswith(".py") else data)
    print(repo, tag)


def fake_strava(path, data):
    return data.replace(b"https://www.strava.com", f"{BASE}/fake_strava".encode())


def fake_toyota(path, data):
    hook = b"\nfrom custom_components.e2e_demo.toyota import replace_server\n\nreplace_server()\n"
    return data + hook if path in ("toyota/config_flow.py", "toyota/__init__.py") else data


def set_up_strava():
    flow = call("/api/config/config_entries/flow", {"handler": "ha_strava"})
    step = f"/api/config/config_entries/flow/{flow['flow_id']}"
    answers = {f["name"]: f["default"] for f in flow["data_schema"] if "default" in f}
    result = call(step, {**answers, "client_id": "1", "client_secret": "s"})
    state = urllib.parse.parse_qs(urllib.parse.urlparse(result["url"]).query)["state"][0]
    call("/auth/external/callback?" + urllib.parse.urlencode({"code": "c", "state": state}))
    result = wait_for("the Strava login", lambda: (r := call(step)).get("type") != "external" and r)
    assert result["type"] == "create_entry", result
    # As in the README: walks and the number of activities count only here.
    entry = result["result"]["entry_id"]
    flow = call("/api/config/config_entries/options/flow", {"handler": entry})
    answers = {f["name"]: f["default"] for f in flow["data_schema"] if "default" in f}
    answers["activity_types_to_track"] = ["Run", "Ride", "Walk"]
    answers["num_recent_activities"] = 10
    result = call(f"/api/config/config_entries/options/flow/{flow['flow_id']}", answers)
    assert result["type"] == "create_entry", result
    wait_for("three Strava activities", lambda: exists("sensor.recent_activity_3_distance"))


def set_up_toyota():
    """The steps of the README."""
    flow = call("/api/config/config_entries/flow", {"handler": "toyota"})
    answers = {f["name"]: f["default"] for f in flow["data_schema"] if "default" in f}
    result = call(f"/api/config/config_entries/flow/{flow['flow_id']}", {**answers, "email": "a@example.com", "password": "p"})
    assert result["type"] == "create_entry", result
    wait_for("the Toyota sensor", lambda: exists("sensor.test_car_recent_trips"))
    flow = call("/api/config/config_entries/options/flow", {"handler": result["result"]["entry_id"]})
    answers = {f["name"]: f["default"] for f in flow["data_schema"] if "default" in f}
    answers["max_recent_trips"] = 10
    result = call(f"/api/config/config_entries/options/flow/{flow['flow_id']}", answers)
    assert result["type"] == "create_entry", result

    def three_trips():
        call("/api/services/button/press", {"entity_id": "button.test_car_refresh_recent_trips"})
        time.sleep(2)
        return (exists("sensor.test_car_recent_trips") or {}).get("state") == "3"

    wait_for("three Toyota trips", three_trips)


def exists(entity):
    try:
        return call(f"/api/states/{entity}")
    except urllib.error.HTTPError:
        return None


def main():
    global token
    folder, hass = Path(sys.argv[1]).resolve(), sys.argv[2]
    config = folder / "config"
    shutil.copytree(HERE / "ha", config)
    (config / "www").mkdir()
    shutil.copy(HERE.parent / "dist/journey-viewer-card.js", config / "www")
    install("craibo/ha_strava", config / "custom_components", fake_strava)
    install("pytoyoda/ha_toyota", config / "custom_components", fake_toyota)
    with open(folder / "ha.log", "w") as log:
        process = subprocess.Popen([hass, "-c", str(config)], stdout=log, stderr=log, start_new_session=True)
    (folder / "pid").write_text(str(process.pid))

    def onboarding():
        if process.poll() is not None:
            sys.exit("Home Assistant stopped:\n" + (folder / "ha.log").read_text()[-3000:])
        return call("/api/onboarding")

    wait_for("Home Assistant", onboarding, 600)
    client = {"client_id": BASE + "/"}
    user = {"name": "Test", "username": "test", "password": os.urandom(8).hex(), "language": "en"}
    code = call("/api/onboarding/users", {**client, **user})["auth_code"]
    token = call("/auth/token", {**client, "grant_type": "authorization_code", "code": code}, form=True)["access_token"]
    for step in ("core_config", "analytics"):
        call(f"/api/onboarding/{step}", {})
    call("/api/onboarding/integration", {**client, "redirect_uri": BASE + "/"})
    (folder / "token").write_text(token)
    wait_for("the start to finish", lambda: call("/api/config")["state"] == "RUNNING")
    set_up_strava()
    set_up_toyota()
    print("Home Assistant", call("/api/config")["version"], "at", BASE)


main()
