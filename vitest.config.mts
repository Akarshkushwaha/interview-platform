import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/unit/**/*.test.ts"],
    testTimeout: 30_000,
    environment: "edge-runtime",
    server: { deps: { inline: ["convex-test"] } },
  },
});
