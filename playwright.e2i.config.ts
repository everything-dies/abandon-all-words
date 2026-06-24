import { defineConfig } from "@playwright/test";

export default defineConfig({
  reporter: "line",
  testDir: ".",
  testMatch: ["src/execution/playwright-runner.ts", ".lab/dps/e2i/**/*.test.ts"],
  use: {
    headless: true,
  },
});
