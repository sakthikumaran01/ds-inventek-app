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
  projects: [
    { name: "chrome", use: { browserName: "chromium", channel: "chrome" } },
    { name: "webkit", use: { browserName: "webkit" } },
    { name: "firefox", use: { browserName: "firefox" } },
  ],
  webServer: external
    ? undefined
    : {
        command: "npm run dev",
        url: "http://localhost:3000",
        reuseExistingServer: true,
        timeout: 60000,
      },
});
