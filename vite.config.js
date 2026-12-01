// Plain static site: index.html at root, everything else from public/.
// No build step needed — assets are copied as-is.
import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  build: { outDir: "dist" },
});
