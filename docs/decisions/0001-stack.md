# 0001 — Vue app and Hono API on one Cloudflare Worker, with Neon Postgres
- **Status:** Accepted
- **Date:** 2026-12-18
## Context
We need a website, an API and a database, free to run, usable for pitching to businesses, close to the owner's Vue background.
## Decision
Vue 3 + Vite + Tailwind, a small Hono API, both on one Cloudflare Worker. Postgres on Neon through Drizzle.
The database refuses overlapping stays on a site (an exclusion constraint).
## Consequences
- ➕ One deploy, one address, no CORS. Both services have free plans.
- ➕ Double-booking is impossible even when two requests arrive together; a check in code alone can't promise that.
- ➖ The free worker allows 10 ms of CPU time per request, so the API must stay light.
- ➖ Neon sleeps when idle, so the first visit after a quiet spell is slower.
- Alternatives: Vercel (its free plan is for personal or non-commercial use only); Cloudflare D1 (simpler, but SQLite has no exclusion constraints).
- Terms checked 2026-12-18: no ban on commercial use in Cloudflare's agreement or developer-platform terms, or in Neon's product schedule.
  Neon's parent agreement (Databricks) was not read; check it before selling. Cloudflare's updated terms start 2027-01-15.
