import { defineConfig, devices } from "@playwright/test";

const ci = !!process.env.CI;

// Plays the built game the way GitHub Pages serves it, from a folder.
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: ci,
  timeout: 60_000, // the iPhone browser is slow on GitHub
  retries: 0, // a flaky test is a broken test
  reporter: ci ? [["github"], ["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: "http://localhost:4173/office-work/", trace: "retain-on-failure" },
  webServer: {
    command: "npx vite preview --base /office-work/ --port 4173 --strictPort",
    url: "http://localhost:4173/office-work/",
  },
  projects: [
    { name: "phone", use: devices["Pixel 7"] },
    { name: "desktop", use: devices["Desktop Chrome"] },
    // Safari needs its own browser download, so it only runs on GitHub.
    ...(ci ? [{ name: "iphone", use: devices["iPhone 15"], testIgnore: /media/ }] : []),
  ],
});
