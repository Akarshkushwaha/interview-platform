import { readFileSync } from "node:fs";
import { defineConfig } from "@playwright/test";

// Read the keys the app uses, without printing or copying them anywhere.
for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const match = line.match(/^(\w+)=("?)(.*?)\2\s*(#.*)?$/);
  if (match) process.env[match[1]] ??= match[3];
}
process.env.CLERK_PUBLISHABLE_KEY ??= process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

// Point the tests at a server that is already running with E2E_URL.
const url = process.env.E2E_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 90_000,
  expect: { timeout: 15_000 },
  workers: 3,
  fullyParallel: true,
  reporter: "list",
  use: {
    baseURL: url,
    channel: "chrome",
    viewport: { width: 1440, height: 900 },
    screenshot: "only-on-failure",
    launchOptions: {
      args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"],
    },
  },
  projects: [
    { name: "setup", testMatch: /setup\.ts/ },
    { name: "app", testMatch: /.*\.spec\.ts/, dependencies: ["setup"] },
  ],
  // Needs `npx convex dev` running in another terminal.
  webServer: {
    command: "npm run build && npm run start",
    url,
    reuseExistingServer: true,
    timeout: 180_000,
  },
});
