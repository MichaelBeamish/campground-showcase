# Lantern Cove Campground

A demo website and booking system for a made-up campground, shown from both sides: **what guests see** and **what the
campground host sees**. No login. Book a site as a guest, switch tabs, and find the booking waiting as the host.

**Live demo:** https://lantern-cove.mikebeamish.workers.dev

![Guests pick a site on an illustrated map, with filters and prices](docs/screenshots/guest-map.webp)

| Host: the calendar | Host: today | On a phone |
|---|---|---|
| ![Every stay as a bar with the guest's name](docs/screenshots/host-calendar.webp) | ![Arrivals and departures, with one reservation open](docs/screenshots/host-today.webp) | ![The home page on a phone](docs/screenshots/phone-home.webp) |

## What it does

- **Guests** search by dates and camper length, filter by hookups, surface and price, and pick a site from a map, a list
  or a calendar. One checkout can hold several sites with different dates. Payment is pretend: card details never leave
  the browser, and the confirmation email is shown instead of sent.
- **The host** sees who arrives and leaves today, every stay on a calendar, any day on the map, and searchable lists of
  reservations and guests. They can check guests in and out, and cancel.
- **Every visitor gets a private copy** of the sample data, so nobody sees what someone else typed.

## Worth a look in the code

- **Double-booking is impossible, not just unlikely.** Postgres itself refuses overlapping stays, with an exclusion
  constraint ([`drizzle/`](drizzle)). Two people booking the last site at once can't both succeed.
- **One set of rules.** Prices, dates and what a host may do live in [`shared/`](shared), used by both the website and
  the API. The API never trusts a price from the browser.
- **Tests where bugs would hurt:** availability, pricing, filters, double-booking, and keeping visitors apart. They run
  against a real Postgres inside the test run.
- **Usable by keyboard and on a phone,** for guests and hosts.
- **Why it's built this way** is written down in [docs/decisions](docs/decisions).

## Built with

Vue 3, TypeScript, Vite, Tailwind CSS, a Hono API on Cloudflare Workers, and Neon Postgres with Drizzle.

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

## Using it for a real campground

Everything specific to one campground lives in `campground/`. See
[docs/using-as-a-template.md](docs/using-as-a-template.md) for what to change, and what a real site needs that this
demo leaves out.
