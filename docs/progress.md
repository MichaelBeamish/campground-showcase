# Progress log

Newest first.

## 2026-12-18 — Task #2 done: visual design, Home and the site map
- Pine, cream, amber and rust, with our own illustrations. Colors, fonts and corners live in `campground/theme.css`, pictures in `campground/images.ts`.
- 40 sites in four areas. The map is a picture with a real button per site, plus zoom, a list, and a details sheet on phones.
- Added two open-source fonts (Bitter, Figtree), served from our own site.
- The owner reviewed the look and approved it after three rounds of picture fixes.
- Verified: 20 tests, all five checks, screenshots at 1280 and 375 px, and a trial purple theme that recolored pages and drawings.
- Not yet: dates don't affect results until tasks #3 and #4, so the live site still shows the starter page.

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
