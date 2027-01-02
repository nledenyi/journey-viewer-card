import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testMatch: "*.spec.js",
  globalSetup: "./setup.js",
  // One Home Assistant for all tests, and some of them change its data.
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: "http://127.0.0.1:18700", timezoneId: "Europe/Madrid", screenshot: "only-on-failure" },
  projects: [
    { name: "chromium", use: devices["Desktop Chrome"], grepInvert: /@last/ },
    { name: "iphone", use: devices["iPhone 15"], grepInvert: /@last/ }, // WebKit, the engine of the iPhone app
    // Leaves an activity behind, so it runs once and after the others.
    { name: "last", use: devices["Desktop Chrome"], grep: /@last/, dependencies: (process.env.E2E_BROWSERS ?? "chromium,iphone").split(","), retries: 0 },
  ],
});
