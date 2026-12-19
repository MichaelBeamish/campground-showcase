# Code map — where things are, and how to change them

**The *where*** to the [architecture overview](overview.md)'s ***why***. The code map test in `src/` fails if a source file is
missing here or a listed file doesn't exist. Tests sit beside the code they cover and aren't listed.

## Files

| File | What it does |
|---|---|
| `campground/details.ts` | `CAMPGROUND`: the campground's name and tagline |
| `src/main.ts` | Entry: sets the page title, mounts the app |
| `src/App.vue` | The shell: the guest/host switch at the top, then the current page |
| `src/router.ts` | Page addresses; `/host` is loaded on demand; unknown addresses go home |
| `src/style.css` | Tailwind, and the design colors |
| `src/pages/GuestHome.vue` | Guest home page (placeholder until task #2) |
| `src/pages/HostToday.vue` | Host's Today page (placeholder until task #6) |
| `worker/index.ts` | The API (Hono): `/api/health` |

Config: `cloudflare.config.ts` (hosting), `vite.config.ts` (app + API), `vitest.config.ts` (tests, plain Node).

## To change X, edit Y

| To change | Edit |
|---|---|
| The campground's name or tagline | `campground/details.ts` |
| Colors | `src/style.css`, the `@theme` block |
| Add a page | `src/pages/`, then `src/router.ts` |
