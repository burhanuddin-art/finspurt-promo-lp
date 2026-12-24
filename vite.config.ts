// Build a Node server bundle; scripts/export-static.mjs then saves the rendered pages
// as plain HTML for GitHub Pages. Lead delivery runs in the browser (src/lib/lead-submit.ts).
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  nitro: { preset: "node-server" },
  tanstackStart: {
    server: { entry: "server" },
  },
});
