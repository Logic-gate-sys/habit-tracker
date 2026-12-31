import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    testTimeout: 15_000,
    hookTimeout: 30_000,
    globalSetup: ["./tests/setup/globalSetup.ts"],
    clearMocks: true,
    restoreMocks: true,
    fileParallelism: false,
    pool: "threads",
    coverage: {
      provider: "v8",
      enabled: false,
    },
  },
});