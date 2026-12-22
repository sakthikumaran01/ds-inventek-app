import { defineConfig } from "@playwright/test";

// BASE_URL tests a server that is already running (for example a production
// build); without it the dev server is started on port 3000.
const external = process.env.BASE_URL;

export default defineConfig({
  testDir: "./tests",
  timeout: 90000,
  fullyParallel: true,
  workers: 4,
  reporter: [["list"]],
  use: {
    baseURL: external || "http://localhost:3000",
  },
  // Each browser twice: device set to dark, and device set to light.
  projects: [
    { name: "chrome", use: { browserName: "chromium", channel: "chrome" } },
    { name: "webkit", use: { browserName: "webkit" } },
    { name: "firefox", use: { browserName: "firefox" } },
  ].flatMap(({ name, use }) => [
    // seo.spec.js and speed.spec.js don't depend on the browser, so one is enough.
    { name, testIgnore: name === "chrome" ? [] : ["seo.spec.js", "speed.spec.js"], use: { ...use, colorScheme: "dark" } },
    { name: `${name}-light`, testIgnore: ["theme.spec.js", "seo.spec.js", "speed.spec.js"], use: { ...use, colorScheme: "light" } },
  ]),
  webServer: external
    ? undefined
    : {
        command: "npm run dev",
        url: "http://localhost:3000",
        reuseExistingServer: true,
        timeout: 60000,
      },
});
