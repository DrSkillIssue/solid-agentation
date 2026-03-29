import { defineConfig } from "@playwright/test"

export default defineConfig({
  testDir: "./e2e",
  timeout: 5_000,
  workers: 8,
  fullyParallel: true,
  use: {
    baseURL: "http://localhost:3000",
    headless: true,
    actionTimeout: 2_000,
  },
  webServer: {
    command: "bun run build && bun x vite preview --port 3000",
    port: 3000,
    reuseExistingServer: true,
    timeout: 30_000,
  },
  projects: [
    { name: "chromium", use: { browserName: "chromium" } },
  ],
})
