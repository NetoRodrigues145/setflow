import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3189";
export default defineConfig({
  testDir: "./tests/e2e",
  workers: 1,
  use: {
    baseURL,
    launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined }
  },
  webServer: {
    command: "npm run start -- -p 3189 -H 127.0.0.1",
    url: baseURL + "/api/health",
    timeout: 60000
  }
});
