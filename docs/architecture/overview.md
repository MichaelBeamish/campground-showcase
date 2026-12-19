# Architecture overview

One Cloudflare Worker serves everything: the built Vue app as static files, and the API under `/api/*`.

```
browser ── Vue app (src/) ── /api/* ── Hono (worker/) ── Postgres on Neon
                 └──────── campground/ ────────┘
```

- **`campground/`**: one campground's facts. The app and the API both read it. Swap it to make another site (ADR 0004).
- **`src/`**: the Vue app. `/host` pages load on demand, so guests never download them.
- **`worker/`**: the API. It decides availability and prices; the browser's numbers are never trusted.
- **One address for site and API** means no CORS setup and one thing to deploy.
- **Demo copies** (ADR 0002): the app calls `POST /api/demo` first, which sets a cookie naming the visitor's copy. Every
  later route runs behind one check that reads that cookie, and every query filters on the copy's ID.
- **Double-booking** is refused by Postgres itself (`drizzle/0001`), so two people booking at once can't both succeed.
- **Two databases:** Neon's `dev` branch for local work, `production` for the live site. Tests use PGlite, a real
  Postgres inside the test run, with the same migrations.
