#!/bin/bash
# Make the README pictures again, from the committed dist/.
#   npm run build && docs/hero/make.sh
# Starts a throwaway Home Assistant on 127.0.0.1:18124 with the card and
# invented trips, and takes screenshots of its real frontend. The map tiles come
# from OpenStreetMap through Home Assistant's own proxy.
# Needs: uv, node, playwright with chromium (PLAYWRIGHT=path/to/index.js when it
# is not installed here). Pillow is optional. Uses no real Home Assistant.
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd)
REPO=$(cd "$HERE/../.." && pwd)
OUT=${OUT:-$REPO/docs/img}; WORK=${WORK:-$(mktemp -d)}; HA_VERSION=${HA_VERSION:-2026.12.3}
mkdir -p "$OUT" "$WORK"

# 1. trips (cached OSRM answers, dates relative to today)
python3 "$HERE/gen_trips.py"

# 2. scratch Home Assistant
CONF=$WORK/config; cp -r "$HERE/ha" "$CONF"; mkdir -p "$CONF/www"
cp "$REPO/dist/journey-viewer-card.js" "$CONF/www/"; cp "$HERE/trips.json" "$CONF/"
if [ -z "${HASS_BIN:-}" ]; then
  uv venv -q --python 3.14 "$WORK/venv"
  FE=$(curl -s "https://raw.githubusercontent.com/home-assistant/core/$HA_VERSION/homeassistant/components/frontend/manifest.json" | grep -o 'home-assistant-frontend==[0-9.]*')
  uv pip install -q --python "$WORK/venv/bin/python" "homeassistant==$HA_VERSION" "$FE"
  HASS_BIN=$WORK/venv/bin/hass
fi
"$HASS_BIN" -c "$CONF" > "$WORK/ha.log" 2>&1 & HA_PID=$!
trap 'kill $HA_PID 2>/dev/null' EXIT
for _ in $(seq 120); do curl -fs -o /dev/null http://127.0.0.1:18124/api/onboarding && break; sleep 1; done
sleep 5
python3 "$HERE/onboard.py" "$WORK/tokens.json"

# 3. pictures
node "$HERE/render.mjs" "$OUT" "$WORK/tokens.json"
# 256 colours are enough and a third of the size. Skipped without Pillow.
python3 - "$OUT" <<'PY' || echo "Pillow is missing, pictures not compressed"
import glob, sys
from PIL import Image
for f in glob.glob(sys.argv[1] + "/hero-*.png"):
    Image.open(f).convert("RGB").quantize(256, dither=Image.Dither.FLOYDSTEINBERG).save(f, optimize=True)
PY
