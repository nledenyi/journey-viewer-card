# Ideas for later

Roughly in order.

- [ ] **Encoded polyline on a trip.** Accept a `polyline` string and decode it in the card, so that Strava-like sources need no service call.
- [ ] **Strava template.** Publish a tested template sensor for ha_strava. Needs someone with a real Strava account.
- [ ] **Card picker.** Suggest the card for sensors with a `trips` attribute and fill in the entity.
- [ ] **Trip picker.** Tap the label to choose a trip from a list or by date. Needed before the trip history below.
- [ ] **Accessibility.** Keyboard access to the tap action, a label for the map, announce paging, larger buttons.
- [ ] **Smaller bundle.** Minify it and drop `custom-card-helpers`.
- [ ] **Toyota trip history.** ha_toyota 4.2.0 can return older trips, without routes.
- [ ] **Translations.** The strings are English only.
- [ ] **Full-screen map.**
- [ ] **hacs/default.** Submit the card, so that it needs no custom repository.

## Open questions about Toyota data

- Behaviour `type`: only `A` and `B` seen, probably acceleration and braking. The events have no position at the moment.
- Drive `mode` of a route point: 0, 1 and 2 seen on a plug-in hybrid. What they mean is not confirmed.
