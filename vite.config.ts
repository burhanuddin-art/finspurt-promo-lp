// Build a Node server bundle; scripts/export-static.mjs then saves the rendered pages
// as plain HTML for GitHub Pages. Lead delivery runs in the browser (src/lib/lead-submit.ts).
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// PAGES_BASE is set only for the temporary github.io test copy (served under /finspurt-promo-lp/).
const base = process.env.PAGES_BASE || "/";

export default defineConfig({
  vite: { base },
  nitro: { preset: "node-server" },
  tanstackStart: {
    server: { entry: "server" },
  },
});
