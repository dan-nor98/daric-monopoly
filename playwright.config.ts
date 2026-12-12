import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  testMatch: "*.spec.ts",
  workers: 1,
  timeout: 120000,
  use: { trace: "off", launchOptions: { executablePath: process.env.CHROMIUM_PATH } },
});
