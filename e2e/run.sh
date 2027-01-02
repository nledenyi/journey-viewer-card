#!/bin/bash
# Build the card first (npm run build), then: e2e/run.sh [stable|beta|<version>] [playwright options]
# Installs that Home Assistant, starts it on 127.0.0.1:18700 and runs the checks.
# Needs uv, node, and browsers for Playwright (npx playwright install chromium webkit).
# E2E_BROWSERS=chromium leaves out WebKit.
set -euo pipefail
cd "$(dirname "$0")"
VERSION=${1:-stable}; shift || true
E2E_DIR=$(mktemp -d)
cleanup() {
  local pid; pid=$(cat "$E2E_DIR/ha/pid" 2>/dev/null) || true
  [ -z "$pid" ] || { kill "$pid" 2>/dev/null; timeout 30 tail --pid="$pid" -f /dev/null; } || true
  [ -n "${CI:-}" ] || rm -rf "$E2E_DIR"
}
trap cleanup EXIT
uv venv -q --python 3.14 "$E2E_DIR/venv"
case $VERSION in
  stable) spec=(homeassistant) ;;
  beta) spec=(--prerelease=allow homeassistant); export E2E_SOURCES=beta ;;
  *) spec=("homeassistant==$VERSION") ;;
esac
uv pip install -q --python "$E2E_DIR/venv/bin/python" "${spec[@]}"
python3 start.py "$E2E_DIR/ha" "$E2E_DIR/venv/bin/hass"
E2E_DIR=$E2E_DIR/ha npx playwright test --project last "$@"
