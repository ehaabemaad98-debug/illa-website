// Plain static site: one HTML file per page at the root, everything else
// from public/. The parts every page shares live in partials/ and are
// inlined with  <!-- @include partials/_name.html -->  before Vite scans
// the page for scripts and styles.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const root = fileURLToPath(new URL(".", import.meta.url));
const partialsDir = resolve(root, "partials");
const pages = ["index", "services", "technology", "frontdoor", "about", "careers", "contact"];

function inlinePartials() {
  return {
    name: "illa-inline-partials",
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        return html.replace(/<!--\s*@include\s+(\S+)\s*-->/g, (_, file) =>
          readFileSync(resolve(root, file), "utf8"));
      },
    },
    configureServer(server) {
      // Partials are read with fs, so Vite would not notice when one changes.
      server.watcher.add(partialsDir);
      server.watcher.on("change", (path) => {
        if (path.startsWith(partialsDir)) server.ws.send({ type: "full-reload" });
      });
    },
  };
}

export default defineConfig({
  base: "./",
  plugins: [inlinePartials()],
  build: {
    outDir: "dist",
    rollupOptions: {
      // Listed explicitly so the files in partials/ are never built as pages.
      input: Object.fromEntries(pages.map((page) => [page, resolve(root, `${page}.html`)])),
    },
  },
});
