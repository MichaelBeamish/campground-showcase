# Lantern Cove Campground

A demo website and booking system for a made-up campground, shown from both sides: what guests see, and what the
campground host sees.

**Live demo:** https://lantern-cove.mikebeamish.workers.dev

**Status:** early setup. The plan is in [docs/tasks/backlog.md](docs/tasks/backlog.md).

## Run it

Requires Node 22.12 or newer and pnpm.

```
pnpm install
pnpm dev
```

## Built with

Vue 3, TypeScript, Vite, Tailwind CSS, and a Hono API on Cloudflare Workers. Postgres is added in task 3.

## Using it for a real campground

Everything specific to one campground lives in `campground/`. See
[docs/using-as-a-template.md](docs/using-as-a-template.md) for what to change, and what a real site needs that this
demo leaves out.
