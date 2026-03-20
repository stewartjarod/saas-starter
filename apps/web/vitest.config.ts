import { resolve } from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@workspace/auth": resolve(
        import.meta.dirname,
        "../../packages/auth/src"
      ),
      "@workspace/ui": resolve(import.meta.dirname, "../../packages/ui/src"),
    },
  },
  test: {
    environment: "jsdom",
    globals: false,
  },
});
