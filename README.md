# Journey Viewer Card

A Home Assistant dashboard card that shows your trips one at a time: the route on a map, with distance, duration, speed, fuel and scores below it. Page through past drives, rides, runs and hikes.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/nledenyi/journey-viewer-card/main/docs/img/hero-dark.png">
  <img alt="Two Journey Viewer cards on a Home Assistant dashboard: a car trip coloured by electric and combustion driving, and a run" src="https://raw.githubusercontent.com/nledenyi/journey-viewer-card/main/docs/img/hero-light.png">
</picture>

<sub>Invented trips on real roads. Map data © OpenStreetMap contributors.</sub>

## What works with what

| Source | Setup |
|---|---|
| Toyota and Lexus in Europe, with [ha_toyota](https://github.com/pytoyoda/ha_toyota) | Works directly. Follow the [Toyota steps](#toyota-step-by-step). |
| Strava, with [ha_strava](https://github.com/craibo/ha_strava) | Works directly. Follow the [Strava steps](#strava-step-by-step). Needs a paid Strava subscription. |
| Anything else | You need a sensor with a list of trips in the [format below](#data-contract), for example a template sensor. |

## Features

- One trip per view, with previous and next buttons or the arrow keys.
- Route on the map in one colour, or coloured by electric and combustion, overspeed, highway or drive mode.
- Map tiles come from your own Home Assistant (2026.9 or newer). Dark themes get a dark map.
- Stats grid with your choice of rows, colour thresholds, bars and trend arrows.
- Kilometres or miles, and your own time, date and number format, as set in Home Assistant.
- Several sources in one card, mixed and sorted by date.
- Routes are loaded only for the trip you look at.
- Visual editor.

## Install

<!-- ha-marketplace:exclude-start -->
[![Open this card in the Marketplace of your Home Assistant.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=nledenyi&repository=journey-viewer-card&category=plugin)

Use the button, or:

1. Go to *Settings > Marketplace*. On your first visit, read and accept the notice.
2. Search for **Journey Viewer Card**, open it and select *Install*. Confirm with *Install*.
3. Select *Reload* when Home Assistant offers it, or reload the page yourself.

On Home Assistant 2026.10 and older there is no Marketplace. Search for the card in [HACS](https://hacs.xyz) instead and select *Download*. The button works there too.

To install it by hand, copy `dist/journey-viewer-card.js` to `/config/www/community/journey-viewer-card/` and add `/local/community/journey-viewer-card/journey-viewer-card.js` as a JavaScript module under *Settings > Dashboards > three-dot menu > Resources*. If you had to create the `www` folder, restart Home Assistant.
<!-- ha-marketplace:exclude-end -->

The card needs data. Continue with [Toyota](#toyota-step-by-step) or [Strava](#strava-step-by-step). If you already have a sensor with trips, go to [Add the card](#add-the-card).

## Toyota, step by step

You need a car that shows its trips in the MyToyota app, and the email and password you use there. This works in Europe only.

1. Go to *Settings > Marketplace*, search for **Toyota EU community integration**, and install it. On Home Assistant 2026.10 and older, use HACS and restart Home Assistant afterwards.
2. A login form opens. Choose Toyota or Lexus and log in. If no form opens, go to *Settings > Devices & services > Add integration* and search for **Toyota**.
3. Go to *Settings > Devices & services > Toyota EU community integration* and select the gear icon. Set **Recent trips to keep in cache** to 10, or up to 20, and select *Submit*. It starts at 1, and then the card has only one trip to show.
4. Open your car's device and press **Refresh recent trips**. After a moment, *Recent trips* on the same page shows how many trips there are.
5. [Add the card](#add-the-card). The sensor is `sensor.<your car>_recent_trips`.

New trips appear by themselves some minutes after a drive, as long as **Refresh vehicle status remotely** is on in the same settings. Trips without GPS do not appear.

## Strava, step by step

You need:

- A paid Strava subscription. Since June 2026 [Strava requires one](https://communityhub.strava.com/insider-journal-9/an-update-to-our-developer-program-13428) for the application you create in step 1.
- A Home Assistant with an internet address, for example through Home Assistant Link (formerly Home Assistant Cloud, also paid). Strava sends new activities to it. Without one, the setup stops with a message about a public URL.
- Home Assistant 2026.12.2 or newer.

1. Go to [strava.com/settings/api](https://www.strava.com/settings/api) and create an application. Set **Authorization Callback Domain** to `my.home-assistant.io`. The other fields are up to you. Keep the page open, you need the *Client ID* and *Client Secret*.
2. In Home Assistant, go to *Settings > Marketplace*, search for **Strava (Unofficial)**, and install it.
3. A form opens. If not, go to *Settings > Devices & services > Add integration* and search for **Strava**. Fill in `client_id` and `client_secret`, leave the rest as it is, and select *Submit*. Allow access at Strava with all boxes ticked. If a page then asks to link the account to Home Assistant, confirm it.
4. Go to *Settings > Devices & services > Strava (Unofficial)* and select the gear icon:
   - **Activity Types to Track**: only Run, Ride and Swim are on at first. Tick every other type you use, such as Walk, Hike, TrailRun or GravelRide.
   - **Number of Recent Activities**: drag the slider all the way to the right. That is 10, the maximum.

   Then select *Submit*. These two settings count only here, not in the form of step 3.
5. [Add the card](#add-the-card). The sensor is `sensor.recent_activity`. The card finds the other activities by itself.

New activities appear a little after you save them in Strava.

If there is no line on the map, look at *Settings > Privacy Controls > Map Visibility* in Strava. A hidden map is hidden for Home Assistant too. Activities without GPS have no line either.

This was tested with ha_strava 4.6.14 and made-up activities, not yet with a real Strava account. If something looks wrong, please [open an issue](https://github.com/nledenyi/journey-viewer-card/issues).

## Add the card

1. Open a dashboard of your own. The built-in *Overview* cannot hold the card. If you have no other, go to *Settings > Dashboards > Add dashboard > New dashboard from scratch*, give it a title and select *Create*. Then open it from the sidebar.
2. Select the pencil. If there is none, open the three-dot menu and select *Edit dashboard*.
3. Select the **+** in a dashed box inside a section, and then the **By card** tab.
4. Search for **Journey Viewer** and select it. If it found your sensor, it already shows your latest trip. If the card is not in the list, reload the page.
5. Under *Sources*, check that *Entity* is the sensor you want.
6. Under *Stats grid rows*, select *+ Add row* and pick a value under *Stat*. For sports, try *Pace*, *Elevation gain* and *Avg heart rate*.
7. Select *Save*, and then *Done* at the top.

You are finished when you can page through your trips with the arrows on the card.

If you prefer to paste the whole card, select *Show code editor* in step 5 and replace everything there. An example for Strava:

```yaml
type: custom:journey-viewer-card
title: Strava
sources:
  - name: Strava
    entity: sensor.recent_activity
    icon: mdi:run
label:
  template: "{label}, {relative_day} {start_time}"
stats_grid:
  rows:
    - { key: stats.distance_m, label: Distance, format: distance }
    - { key: stats.duration_s, label: Moving time, format: duration }
    - { key: stats.pace_s_per_km, label: Pace, format: pace }
    - { key: stats.elevation_gain_m, label: Climb, format: elevation }
    - { key: stats.average_heartrate_bpm, label: Heart rate, format: "{v:.0f} bpm" }
    - { key: stats.calories_kcal, label: Energy, format: "{v:.0f} kcal" }
```

## Configuration

The visual editor covers most of this. Only `sources` is required.

```yaml
type: custom:journey-viewer-card
title: RAV4 trips

sources:
  - name: RAV4
    entity: sensor.rav4_recent_trips
    color: "#e63946"            # line colour with color_by: solid
    icon: mdi:car               # shown beside the trip label
    # route_service and route_service_data: see "Route loading"

units: auto                     # auto | metric | imperial, see "Units"
order: newest_first             # newest_first | oldest_first
default_index: 0                # trip to show first, 0 is the first in order

tap_action: { action: more-info }   # see "Actions"
hold_action: { action: none }
double_tap_action: { action: none }

pagination:
  show_counter: true            # "1 / 5"
  wrap: false                   # go round at the ends
  keyboard: true                # left and right arrow keys

label:
  template: "{relative_day} {start_time} ({distance} / {duration})"
  # also: {end_time} {label} {activity_type} {source}

map:
  height: 280
  zoom_to_fit: true             # false: start point at a fixed zoom
  padding_pct: 10               # space around the route, in pixels (not percent)
  gestures: locked              # locked: the page scrolls | enabled: pan and zoom
  tile_provider: auto           # auto | openstreetmap, see "Map tiles"
  # tile_url, attribution: see "Map tiles"
  polyline:
    color_by: ev                # solid | ev | overspeed | highway | mode
    weight: 4
    opacity: 0.9
    palette:                    # keys: solid ev ice overspeed highway mode_0 mode_1 ...
      ev: "#1d8cf8"
      ice: "#f6a800"
  markers:
    start: { color: "#2a9d8f" }
    end: { color: "#e63946" }
    behaviours:                 # nothing to show for Toyota at the moment
      enabled: false
      style:
        good: { color: "#2a9d8f", radius: 5 }
        bad: { color: "#e63946", radius: 6 }
      tooltip: "{type} severity={severity}"   # also {ts}

stats_grid:
  columns_default: 4
  columns_mobile: 2             # used when the card is narrow
  tile_bg_color: ~              # any CSS colour
  tile_bg_alpha: 1.0            # 0 to 1, background only
  rows:
    - { key: stats.distance_m, label: Distance, format: distance }
    - { key: stats.duration_s, label: Duration, format: duration }
    - { key: stats.average_speed_kmh, label: Avg speed, format: speed }
    - { key: stats.fuel_consumption_ml, label: Fuel, format: L, decimals: 2 }

    # Colours, bar and trend arrow
    - key: scores.global
      label: Score
      format: "{v} / 100"
      icon: mdi:medal
      thresholds:               # the last one that matches wins
        - { value: 0, color: var(--error-color) }
        - { value: 50, color: var(--warning-color) }
        - { value: 80, color: var(--success-color), icon: mdi:medal-outline }
      color_target: value       # value | tile
      color_mode: solid         # solid | gradient
      bar:
        max: 100                # a number, or a path such as stats.distance_m
        color: auto             # auto: the threshold colour
        track: rgba(0, 0, 0, 0.06)
      trend:                    # compared with the previous trip of this
        position: after_value   # source and activity type
        show_delta: true        # after_value | before_value | replace_icon
        invert: false           # true when lower is better

    # Ratio: key divided by ratio_of
    - key: stats.ev_distance_m
      ratio_of: stats.distance_m
      label: EV share
      format: "{v:.0%}"
      bar: { max: 1 }

empty_state:
  title: No recent trips
  body: Nothing in the last 14 days.
  icon: mdi:car-off             # "" hides the icon
```

### Units

`units: auto` follows the unit system of Home Assistant. Use `imperial` if you keep Home Assistant in metric but want miles, and `metric` for the opposite. The label and these formats follow the setting:

| Format | Input | Metric | Imperial |
|---|---|---|---|
| `distance` | metres | 4.94 km, 120 m | 3.07 mi, 394 ft |
| `speed` | km/h | 32.4 km/h | 20.1 mph |
| `pace` | seconds per km | 5:32 /km | 8:54 /mi |
| `elevation` | metres | 214 m | 702 ft |

These never change: `km` is always kilometres, `mi` always miles, `mph` always miles per hour. `L` shows millilitres as litres, `duration` shows seconds as `9:09` or `1h 23m`.

Everything else is a template: `{v}` is the value as it is, `{v:.1f}` has one decimal, `{v:.0%}` is a percentage. Text around it stays, for example `"{v:.0f} bpm"`.

Rows made with the editor of 0.2 contain `format: km` or `"{v:.1f} km/h"` and keep showing kilometres. To get miles there, change them to `distance` and `speed`.

Values in `thresholds` and `bar.max` are compared with the raw number in the trip, so always metres and km/h.

### Actions

A tap opens the details of the sensor the trip on screen came from. `tap_action`, `hold_action` and `double_tap_action` take the usual Home Assistant actions. Use `tap_action: { action: none }` to switch tapping off.

The previous and next buttons, the zoom buttons and dragging the map do not count as a tap. With `gestures: enabled` the map only pans and zooms, so tap the label or the stats instead.

With more than one of these cards on a page, the arrow keys work on the card that has the focus or is under the mouse.

### Map tiles

Home Assistant 2026.9 and newer has its own proxy for OpenStreetMap, and the card uses it. Your browser does not contact OpenStreetMap, and no key is needed. On older versions the card loads the tiles from OpenStreetMap directly, which tells OpenStreetMap the address of your Home Assistant.

- `auto` shows a dark map with a dark theme.
- `openstreetmap` (or `osm`) stays light.
- `carto-positron` and `carto-dark-matter` from older releases now mean `auto`, because CARTO asks for an API key.

To use another source of raster tiles:

```yaml
map:
  tile_url: https://tiles.example.com/{z}/{x}/{y}.png
  attribution: "© Example Maps"     # plain text, shown on the map
```

These tiles are loaded by the browser, which sends that server the address of your Home Assistant. They are not darkened.

### Several sources

```yaml
sources:
  - { name: RAV4, entity: sensor.rav4_recent_trips, icon: mdi:car }
  - { name: Cycling, entity: sensor.my_cycling_trips, icon: mdi:bike, color: "#2a9d8f" }
```

The trips of all sources are mixed and sorted by date. Use one card per source to keep them apart.

## Data contract

The sensor has an attribute `trips`, a list of trips like this one:

```json
{
  "id": "fc204ad5-6fac-400a-b5c0-f512bb35a0cb",
  "label": "Tuesday afternoon drive",
  "source": "toyota",
  "activity_type": "drive",
  "start_ts": "2026-04-26T07:06:45Z",
  "end_ts":   "2026-04-26T07:15:54Z",
  "start": { "lat": 0.10, "lon": 0.10 },
  "end":   { "lat": 0.18, "lon": 0.16 },
  "route": [
    { "lat": 0.10, "lon": 0.10, "isEv": true,  "overspeed": false },
    { "lat": 0.12, "lon": 0.11, "isEv": false, "overspeed": false }
  ],
  "route_point_count": 2,
  "stats": {
    "distance_m": 4943,
    "duration_s": 549,
    "max_speed_kmh": 67,
    "average_speed_kmh": 32.4,
    "fuel_consumption_ml": 275,
    "ev_distance_m": 2379,
    "ev_time_s": 291
  },
  "scores": { "acceleration": 90, "braking": 71, "global": 81 },
  "behaviours": [
    { "lat": 0.13, "lon": 0.12, "type": "A", "good": true, "severity": 205.84 }
  ]
}
```

The flags on route points are optional and drive the line colours: `isEv`, `overspeed`, `highway`, `mode`. `behaviours` are events with a position, such as hard braking, drawn as markers.

Everything under `stats` is an open namespace: the stats grid reads any dot-path. The stat picker in the editor also knows these keys for sports:

```json
"stats": {
  "pace_s_per_km": 332,
  "elevation_gain_m": 214,
  "average_heartrate_bpm": 148,
  "calories_kcal": 620
}
```

### Route loading

`route` is optional. Home Assistant stores attributes in its database and sends them to every open browser, so long routes do not belong there. Leave them out and let the card fetch them:

- The sensor lists each trip with `route_point_count`, the number of points there are, and without `route`.
- When you page to a trip, the card calls the source's `route_service`. It must return `{route: [...]}`. The default is `toyota.get_trip_route`.
- `route_service_data` is the payload. `$trip_id` and `$device_id` are filled in. The default, `{device_id: $device_id, trip_id: $trip_id}`, is for ha_toyota. With the sensors of ha_strava the card needs no service. If you have your own template sensor for Strava, use:

  ```yaml
  route_service: ha_strava.get_activity_route
  route_service_data:
    activity_id: $trip_id
  ```

`$device_id` is the device of the source entity. Template sensors have none, so their payload must not use it. A value that is just `$trip_id` keeps the type of the id, so a number stays a number.

The card keeps the routes it has loaded. If a route cannot be loaded, the map says "Route unavailable" and the card asks again when you return to the trip.

A trip that has `route` in the attribute needs no call. `route_service: ""` switches loading off for a source.

## Theming

The card uses the colours of your theme. You can set the line colours in the card, in a theme or with card_mod. The first one found wins:

1. `map.polyline.palette` in the card. With `color_by: solid`, the `color` of the source comes next.
2. A CSS variable from your theme or card_mod.
3. The default.

```css
--journey-viewer-polyline-ev          /* default #1d8cf8 (blue)  */
--journey-viewer-polyline-ice         /* default #f6a800 (orange) */
--journey-viewer-polyline-overspeed   /* default #e63946 (red)    */
--journey-viewer-polyline-highway     /* default #7b2cbf (purple) */
--journey-viewer-polyline-solid       /* default #e63946 (red), grey-blue with overspeed */
--journey-viewer-polyline-mode_0      /* also mode_1, mode_2 ...     */
```

In a theme:

```yaml
my_theme:
  journey-viewer-polyline-ev: "#39d353"
  journey-viewer-polyline-ice: "#ff7f50"
```

With card_mod:

```yaml
card_mod:
  style: |
    :host {
      --journey-viewer-polyline-ev: hotpink;
    }
```

## Development

```sh
npm install
npm test
npm run typecheck
npm run build        # writes dist/journey-viewer-card.js, which is committed
```

For a live preview with your own trips:

```sh
cp .env.example .env.local     # set DEV_HA_URL and DEV_HA_TOKEN
npm run dev                    # http://localhost:5173
```

Vite passes `/ha-api` on to your Home Assistant and adds the token on the server side, so it never reaches the browser. The preview reads `sensor.rav4_recent_trips`; change that in `dev/main.ts`. Without the two variables you see the empty state.

`e2e/run.sh` checks the built card in a real Home Assistant, see [e2e/README.md](e2e/README.md).

`docs/hero/make.sh` makes the pictures at the top of this page with a throwaway Home Assistant.

### Exporting your Strava history

`scripts/strava-fixture.py` downloads your whole Strava history and writes it to a JSON file in the [format above](#data-contract). The card does not read files, so you then need a sensor that loads the file and has the list in its `trips` attribute, for example a command line sensor. The script needs Python and nothing else, and a Strava subscription like the integration.

```sh
./scripts/strava-fixture.py --since 2019-01-01 --detailed --out my-trips.json
```

The first time, it asks for the client ID and secret of a Strava API app, which you create at https://www.strava.com/settings/api, and opens a browser to log in. It keeps the tokens in `~/.config/strava-fixture.json`.

Strava allows one Authorization Callback Domain per app. This script needs `localhost` and `ha_strava` needs `my.home-assistant.io`. If you use both, leave it on `my.home-assistant.io` and switch to `localhost` only while you authorize the script.

### Notes

- The strings of the card are English only.
- `custom-card-helpers` is used for types and one small function. It is no longer maintained, so the source casts around its `HomeAssistant` type where that is out of date.
- `src/action-handler-directive.ts` comes from [Mushroom](https://github.com/piitaya/lovelace-mushroom) (Apache-2.0).

## Credits

- Maps: [Leaflet](https://leafletjs.com) and [OpenStreetMap](https://www.openstreetmap.org/copyright).
- Built with [Lit](https://lit.dev).
- [gpbicego](https://github.com/gpbicego) fixed loading tiles from OpenStreetMap directly.
- For continuous tracking instead of single trips, see [ha-map-card](https://github.com/nathan-gs/ha-map-card).

## AI disclosure

This card is built with AI agents from multiple providers, using [spec-kit](https://github.com/github/spec-kit) and a software factory workflow. Every change is reviewed and approved.

## License

MIT, see [LICENSE](LICENSE).
