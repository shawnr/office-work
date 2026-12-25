import { defineConfig } from "vitest/config";

// Relative paths, so the build works at any address, including
// https://<user>.github.io/office-work/.
export default defineConfig({
  base: "./",
  test: { include: ["src/**/*.test.ts"] }, // e2e/ belongs to Playwright
});
