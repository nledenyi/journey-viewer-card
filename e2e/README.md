# Browser checks

`run.sh` installs Home Assistant, starts it on 127.0.0.1:18700 with the built card, and checks the card in its real frontend, in Chromium and in WebKit at the size of an iPhone. Nothing is left behind.

```sh
npm run build
cd e2e && npm ci && npx playwright install chromium webkit
./run.sh                 # the current Home Assistant
./run.sh beta            # the newest beta, also of ha_strava and ha_toyota
./run.sh 2026.12.3       # a certain version
E2E_BROWSERS=chromium ./run.sh beta --headed     # options go to Playwright
```

You also need [uv](https://docs.astral.sh/uv/).

| File | What it does |
|---|---|
| `start.py` | starts Home Assistant, creates a user, and sets up the newest releases of ha_strava and ha_toyota |
| `ha/` | its configuration, the cards, and `e2e_demo`, which invents trips and plays the servers of Strava and Toyota |
| `card.spec.js` | the checks |

GitHub runs this for every push with the current Home Assistant, and every Monday and Thursday also with the beta. When a run fails, its page has the screenshots and the log of Home Assistant.

These checks cannot notice a change at Strava or Toyota, because both are made up here. Map tiles are replaced by an empty picture, so that OpenStreetMap does not get requests from every run.
