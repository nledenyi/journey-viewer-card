#!/usr/bin/env python3
"""Start a throwaway Home Assistant with the card, invented trips, and the
latest ha_strava set up against a fake Strava. Everything stays on 127.0.0.1.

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


def install_strava(components):
    """The latest release, pointed at the fake Strava."""
    with urllib.request.urlopen("https://github.com/craibo/ha_strava/releases/latest") as r:
        tag = r.url.rsplit("/", 1)[1]
    with urllib.request.urlopen(f"https://github.com/craibo/ha_strava/archive/refs/tags/{tag}.zip") as r:
        archive = zipfile.ZipFile(io.BytesIO(r.read()))
    for name in archive.namelist():
        _, _, path = name.partition("/")  # without the folder of the archive
        inner = path.removeprefix("custom_components/")
        if inner == path or name.endswith("/"):
            continue
        data = archive.read(name)
        if name.endswith(".py"):
            data = data.replace(b"https://www.strava.com", f"{BASE}/fake_strava".encode())
        target = components / inner
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
    print("ha_strava", tag)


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
    install_strava(config / "custom_components")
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
    print("Home Assistant", call("/api/config")["version"], "at", BASE)


main()
