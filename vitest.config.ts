import { defineConfig } from "vitest/config";

// Separate from vite.config.ts: that one sets root to dev/ in development mode.
export default defineConfig({
  test: { include: ["test/**/*.test.ts"], environment: "node" },
});
