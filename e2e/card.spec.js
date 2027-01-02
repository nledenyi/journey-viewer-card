/** The built card in the real frontend. start.py must be running; see README.md. */
import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const token = readFileSync(`${process.env.E2E_DIR}/token`, "utf8");
const PIXEL = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPj/HwADBwIAMCbHYQAAAABJRU5ErkJggg==",
  "base64",
);

const api = (request, path, data = {}) =>
  request.post(`/api/${path}`, { data, headers: { Authorization: `Bearer ${token}` } });

let problems; // what the card printed, and requests that left Home Assistant

test.beforeEach(async ({ page, baseURL, request }) => {
  await api(request, "services/e2e_demo/show_car");
  problems = [];
  await page.addInitScript(
    ([access_token, hassUrl]) => {
      localStorage.setItem("hassTokens", JSON.stringify({
        access_token, hassUrl, clientId: `${hassUrl}/`, token_type: "Bearer",
        expires_in: 1e9, expires: Date.now() + 1e12, refresh_token: "",
      }));
      window.opened = [];
      window.addEventListener("hass-more-info", (ev) => window.opened.push(ev.detail.entityId), true);
    },
    [token, baseURL],
  );
  page.on("console", (m) => {
    if (["error", "warning"].includes(m.type()) && /journey-viewer/.test(m.text())) problems.push(m.text());
  });
  page.on("pageerror", (e) => {
    if (/journey-viewer/.test(e.stack ?? "")) problems.push(e.message);
  });
  // Any map tile will do. OpenStreetMap should not get requests from every test run.
  await page.route("**/api/map_tiles/raster/**", (route) => route.fulfill({ body: PIXEL, contentType: "image/png" }));
});

test.afterEach(() => expect(problems).toEqual([]));

async function open(page, title) {
  await page.goto("/e2e-cards/cards");
  const card = page.locator("journey-viewer-card").filter({ has: page.getByText(title, { exact: true }) });
  await expect(card.locator("path.leaflet-interactive").first()).toBeAttached({ timeout: 30_000 });
  await card.scrollIntoViewIfNeeded();
  return card;
}
const next = (card) => card.locator("button").last();

test("draws the route in the colours of the trip", async ({ page }) => {
  const card = await open(page, "Car");
  await expect(card).toContainText("1 / 4");
  await expect(card).toContainText("10.00 km");
  // 8 stretches, alternately electric and not, and the two ends.
  await expect(card.locator("path.leaflet-interactive")).toHaveCount(10);
});

test("gets its map tiles from Home Assistant only", async ({ page, baseURL, request }) => {
  const urls = [];
  page.on("request", (r) => urls.push(r.url()));
  await open(page, "Car");
  const tiles = urls.filter((u) => u.includes("/api/map_tiles/raster/"));
  expect(tiles.length).toBeGreaterThan(0);
  expect(urls.filter((u) => /tile|openstreetmap|carto/.test(u) && !u.startsWith(baseURL))).toEqual([]);
  // The address and the token are right: one real answer, not from the stub above.
  const answer = await request.get(tiles[0]);
  expect([401, 403, 404]).not.toContain(answer.status());
});

test("pages, and stops at the end", async ({ page }) => {
  const card = await open(page, "Car");
  for (const n of [2, 3, 4]) {
    await next(card).click();
    await expect(card).toContainText(`${n} / 4`);
  }
  await expect(next(card)).toBeDisabled();
  await expect(card).toContainText("13.00 km");
  expect(await page.evaluate(() => window.opened)).toEqual([]);
});

test("a tap opens the sensor, the zoom buttons do not", async ({ page }) => {
  const card = await open(page, "Car");
  await card.getByRole("button", { name: "Zoom in" }).click();
  await page.waitForTimeout(600); // longer than the wait for a double tap
  expect(await page.evaluate(() => window.opened)).toEqual([]);
  await card.getByText("10.00 km", { exact: true }).click();
  await expect.poll(() => page.evaluate(() => window.opened)).toEqual(["sensor.demo_recent_trips"]);
});

test("shows miles", async ({ page }) => {
  const card = await open(page, "Miles");
  await expect(card).toContainText("6.21 mi");
  await expect(card).not.toContainText("km");
});

test("comes back after the sensor was unavailable", async ({ page, request }) => {
  const card = await open(page, "Car");
  await api(request, "services/e2e_demo/hide_car");
  await expect(card).toContainText("No trips");
  await api(request, "services/e2e_demo/show_car");
  await expect(card.locator("path.leaflet-interactive")).toHaveCount(10);
});

// Without a route service in the card: it has to find the one of ha_toyota.
test("reads ha_toyota", async ({ page }) => {
  const card = await open(page, "Toyota");
  for (const [km, n, share] of [["13.00 km", 1, "46%"], ["14.00 km", 2, "43%"], ["15.00 km", 3, "40%"]]) {
    await expect(card).toContainText(`${n} / 3`);
    await expect(card).toContainText(km);
    await expect(card).toContainText("0.50 L");
    await expect(card).toContainText("88 / 100");
    await expect(card).toContainText(share);
    // Electric, petrol, and the two ends: the route came, with its flags.
    await expect(card.locator("path.leaflet-interactive")).toHaveCount(4);
    if (n < 3) await next(card).click();
  }
});

test("reads ha_strava", async ({ page }) => {
  const card = await open(page, "Strava");
  for (const [name, n] of [["Evening walk", 1], ["Morning run", 2], ["Sunday ride", 3]]) {
    await expect(card).toContainText(name);
    await expect(card).toContainText(new RegExp(`${n} / \\d`));
    await expect(card).toContainText("3.00 km");
    await expect(card).toContainText("10:00 /km");
    await expect(card.locator("path.leaflet-interactive")).toHaveCount(3);
    if (n < 3) await next(card).click();
  }
});

test("can be added from the card picker, with a sensor filled in", async ({ page }) => {
  await page.goto("/e2e-cards/cards");
  await page.locator("journey-viewer-card").first().waitFor({ timeout: 30_000 });
  const added = await page.evaluate(async () => {
    const { hass } = document.querySelector("home-assistant");
    const entry = window.customCards.find((c) => c.type === "journey-viewer-card");
    const Card = customElements.get("journey-viewer-card");
    const editor = await Card.getConfigElement();
    editor.hass = hass;
    editor.setConfig(Card.getStubConfig(hass));
    document.body.append(editor);
    await new Promise((r) => setTimeout(r, 1500));
    const forms = [...editor.shadowRoot.querySelectorAll("ha-form")];
    return {
      stub: Card.getStubConfig(hass).sources[0].entity,
      byEntity: ["sensor.demo_recent_trips", "sensor.recent_activity", "sun.sun"].map((id) => !!entry.getEntitySuggestion(hass, id)),
      forms: forms.length,
      rendered: forms.every((f) => f.shadowRoot?.childElementCount > 0),
      top: forms[0]?.data,
    };
  });
  expect(added).toMatchObject({ stub: "sensor.demo_recent_trips", byEntity: [true, true, false], rendered: true, top: { order: "newest_first", units: "auto" } });
  expect(added.forms).toBeGreaterThan(5);
});

test("shows a new Strava activity by itself @last", async ({ page, request }) => {
  const card = await open(page, "Strava");
  await expect(card).toContainText("Evening walk");
  await api(request, "services/e2e_demo/add_activity");
  await request.post("/api/strava/webhook", {
    data: { object_type: "activity", aspect_type: "create", object_id: 15900000009, owner_id: 12345, subscription_id: 1, event_time: 1 },
  });
  await expect(card).toContainText("Brand new walk");
  await expect(card).toContainText("1 / 4");
});
