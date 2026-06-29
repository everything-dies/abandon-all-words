import { defineConfig } from "@playwright/test";

export default defineConfig({
  reporter: "line",
  testDir: ".",
  testMatch: ["src/execution/playwright-runner.ts"],
  use: {
    headless: true,
  },
});
