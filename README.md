# Lantern Cove Campground

A demo website and booking system for a made-up campground, shown from both sides: what guests see, and what the
campground host sees.

**Live demo:** https://lantern-cove.mikebeamish.workers.dev

**Status:** early setup. The plan is in [docs/tasks/backlog.md](docs/tasks/backlog.md).

## Run it

Requires Node 22.12 or newer and pnpm.

```
pnpm install
pnpm db:migrate
pnpm dev
```

The booking data needs a free [Neon](https://neon.com) Postgres database. Put its address in `.env.local`, which is
never committed, as `DATABASE_URL` (pooled) and `DATABASE_URL_UNPOOLED` (direct, for migrations). The tests need no
database: they run their own.

## Built with

Vue 3, TypeScript, Vite, Tailwind CSS, a Hono API on Cloudflare Workers, and Neon Postgres with Drizzle.

## Using it for a real campground

Everything specific to one campground lives in `campground/`. See
[docs/using-as-a-template.md](docs/using-as-a-template.md) for what to change, and what a real site needs that this
demo leaves out.
