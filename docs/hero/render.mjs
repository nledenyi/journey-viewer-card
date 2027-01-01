// Usage: node render.mjs <out-dir> <tokens.json>   (PLAYWRIGHT=path/to/playwright/index.js)
import fs from "node:fs";
const pw = (await import(process.env.PLAYWRIGHT ?? "playwright")).default;
const [out, tokens] = process.argv.slice(2);
const HA = "http://127.0.0.1:18124";
const tok = JSON.parse(fs.readFileSync(tokens));
const browser = await pw.chromium.launch();
for (const mode of ["light", "dark"]) {
  const ctx = await browser.newContext({
    viewport: { width: 1000, height: 640 }, deviceScaleFactor: 2,
    colorScheme: mode, timezoneId: "Europe/Madrid", locale: "en-GB",
  });
  await ctx.addInitScript((t) => {
    localStorage.setItem("hassTokens", JSON.stringify(t));
    localStorage.setItem("dockedSidebar", '"auto"');
  }, { ...tok, hassUrl: HA, clientId: HA + "/", expires: 0 });
  const page = await ctx.newPage();
  const foreign = [];
  page.on("request", (r) => { if (!r.url().startsWith(HA) && r.url().startsWith("http")) foreign.push(r.url()); });
  const cards = page.locator("journey-viewer-card");
  // On its first start HA still installs packages on demand, and the frontend
  // does not recover from a call that failed meanwhile: reload until it draws.
  for (let n = 1; ; n++) {
    await page.goto(HA + "/jv-hero/main");
    try {
      await cards.nth(1).locator("path.leaflet-interactive").nth(2).waitFor({ timeout: 20000 });
      break;
    } catch (e) { if (n === 8) throw e; }
  }
  // A new HA asks once to keep its http settings.
  await page.getByRole("button", { name: "Confirm" }).click({ timeout: 3000 }).catch(() => {});
  // Hide the scratch instance's own repair notices ("installation method ...").
  await page.evaluate(async () => {
    const { hass } = document.querySelector("home-assistant");
    for (const i of (await hass.callWS({ type: "repairs/list_issues" })).issues)
      await hass.callWS({ type: "repairs/ignore_issue", domain: i.domain, issue_id: i.issue_id, ignore: true });
  });
  await page.waitForTimeout(3000);
  const bad = await cards.evaluateAll((cs) => cs.flatMap((c) =>
    [...c.shadowRoot.querySelectorAll("img.leaflet-tile")].filter((i) => !i.naturalWidth).length));
  await page.mouse.move(500, 5);
  await page.screenshot({ path: `${out}/hero-${mode}.png` });
  console.log(mode, "broken tiles per card:", bad, "requests outside HA:", foreign.length);
  await ctx.close();
}
await browser.close();
