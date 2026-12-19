# Progress log

Newest first.

## 2026-12-18 — Task #1 done: setup, GitHub, first deploy
- Bare app and API run together; guest/host switch, docs, skills and CI file in place.
- Cloudflare's Vite plugin 2.x reads `cloudflare.config.ts`, not `wrangler.jsonc`, and deploys with the `cf` command. Most guides still show the old way.
- Verified: 4 tests; all five checks; `/`, `/host` and `/api/health` in dev, `/host` and `/api/health` in the production build; screenshots of both views.
- GitHub: public repo, `main` protected like the sister projects, CI green on Node 22 and LTS.
- Live at https://lantern-cove.mikebeamish.workers.dev, deployed by hand with `pnpm exec cf deploy`. Both views and the API checked there.
- A new `workers.dev` subdomain shows an SSL error for the first few minutes, until its certificate is issued.

## 2026-12-18 — Planning done
- Plan agreed with the owner: RV and tent sites, $0 running cost, private demo copies, email preview, template-ready.
- Heron Lake was dropped as a name (a real New Mexico campground). A quick web search found no Lantern Cove Campground.
