# dev

Files that help build or test the tools but are not part of the website.

- `tropcode/tools/` — TropCode's exercise data and checker. In this repo, TropCode lives in `TropCode/`
  (not `site/`), so run the checker with: `python3 dev/tropcode/tools/verify.py --no-build`.
  To rebuild `TropCode/js/bank.js`, change `site/js/bank.js` to `TropCode/js/bank.js` in verify.py first.
- `tropcode/firestore.rules` — Firebase rules for TropCode's online mode.
- `tropyglot/worker`, `tropyglot/supabase` — Tropyglot's Cloudflare Worker and database schema.
- `traveltropia/source` — readable source of TravelTropia's Firestore bundle. Build: `npm i firebase@10.14.1 esbuild && npx esbuild cloud.src.js --bundle --minify --format=iife --target=es2020 --outfile=…/TravelTropia/assets/js/cloud.js`.
- `tropcreator/` — TropCreator's Cloudflare Worker (AI ideas) and its setup steps.
- `cloud/firestore.rules` — the security rules to paste in the Firebase console (project `tropverse`).
- `tropsplit/tests` — `node dev/tropsplit/tests/core.test.js` (tests TropMoney/split/core.js).
- `docs/` — the READMEs of the original repos (setup guides, e.g. Tropyglot's Worker).
