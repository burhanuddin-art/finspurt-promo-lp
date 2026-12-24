# promo.finspurt.com — Fortune 20 landing page

Migrated from Lovable (project "Fortune Equity Suite"). Served as static HTML on GitHub Pages.

- `src/routes/index.tsx` — landing page; `src/routes/thank-you.tsx` — 3-question flow + conversion events
- `src/lib/lead-attribution.ts` — captures UTM / Google Ads IDs (unchanged from Lovable)
- `src/lib/lead-submit.ts` — sends each lead to the Google Sheet (Apps Script) and Zoho Webform 329833000007712211.
  Line-for-line port of the former Lovable server route; `src/lib/lead-parity.test.ts` proves identical payloads.
- Tracking: GTM-5BW7659T only (Ads, GA4 and Meta load through GTM). Do not edit GTM from this repo.

Build: `npm install && npx vite build && node scripts/export-static.mjs` → `dist/`.
Every push to `main` builds, runs tests and deploys via `.github/workflows/deploy.yml`.
The custom domain is enabled by adding a `CNAME` file containing `promo.finspurt.com` (only at cutover).
