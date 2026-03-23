import { resolve } from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  esbuild: {
    jsx: "automatic",
  },
  resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "src"),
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
