# Architecture overview

One Cloudflare Worker serves everything: the built Vue app as static files, and the API under `/api/*`.

```
browser ── Vue app (src/) ── /api/* ── Hono (worker/) ── Postgres on Neon (task #3)
                 └──────── campground/ ────────┘
```

- **`campground/`**: one campground's facts. The app and the API both read it. Swap it to make another site (ADR 0004).
- **`src/`**: the Vue app. `/host` pages load on demand, so guests never download them.
- **`worker/`**: the API. It decides availability and prices; the browser's numbers are never trusted.
- **One address for site and API** means no CORS setup and one thing to deploy.
- **Demo copies** (ADR 0002) and **double-booking protection in the database** (ADR 0001) arrive with task #3.
