# Campground Showcase (Lantern Cove) — Project Instructions

A live demo of a made-up campground's website and booking system, shown from both sides: **what guests see** and
**what the host sees**. It has two audiences: campground owners who might want it, and employers reading the code.
It is also the **template** for real campground sites (ADR 0004). Running cost must stay **$0** until it earns money.
The owner is an experienced Vue developer returning after a break (since 2022). Same way of working as Creature World.

## Mentoring (owner preference)
Claude leads development, and the owner wants to grow as a developer along the way.
- When implementing something **important**, briefly explain the *why*, the tradeoffs, the alternatives and the name of the pattern,
  so the owner can maintain it and discuss it in an interview. Database and API topics are newer ground than Vue.
- Label these points **"Worth knowing"**, put them at the end of a task summary, and add them to `docs/learning-notes.md`.
- **Skip trivial code.** Keep it to a few bullets.

## Read first
- `docs/product/vision.md`: what we're building, and what we're NOT
- `docs/architecture/overview.md`: structure and the *why*
- `docs/architecture/code-map.md`: every file, and "to change X, edit Y"
- `docs/tasks/backlog.md`: the next task
- `docs/decisions/`: accepted decisions (ADRs); don't contradict them silently

## Working rules
1. **Plan before code.** Each task gets a short spec (`/plan-task`) approved by the owner.
2. **One task at a time.** Small, testable steps. No drive-by features or refactors.
3. **Ask before major decisions** (new dependencies, architecture changes, anything that costs money), then record with `/adr`.
4. **Verify before done** with `/verify-task`. Test where bugs would hurt (availability, pricing, filters, double-booking), not everything.
5. **No commits without the owner's explicit approval; nothing reaches GitHub or goes live without it; only the owner merges.**
6. **Keep docs current:** progress, backlog, code map. Check `README.md` on every task.
7. **Verify before you reference.** Confirm files and symbols in the code, never from memory.
8. **Prefer simple.** Fewer files, fewer abstractions, no speculative generality.
9. **Report honestly.** Failures come with their output, and skipped steps are named.

## Rules that protect people
- **Card details never leave the browser.** Never send, log or store them. Cloudflare's free plan also forbids collecting them.
- **One visitor's details are never shown to another** (ADR 0002). Every reservation and guest query is limited to the visitor's demo copy.
- Seed guests are invented: `example.com` emails and 555-01xx phone numbers only.

## Template rule (ADR 0004)
Anything specific to one campground (name, text, sites, site types, rates, map, photos) lives in `campground/`.
Code in `src/` and `worker/` never hard-codes it.

## Git workflow (one branch + pull request per task)
1. `/plan-task n` → owner approves. 2. `/implement-task n` → branch `task/<n>-<slug>` from an up-to-date `main`.
3. `/verify-task n`. 4. `/checkpoint` → one approval covers commit + push + PR. 5. CI green → share the link.
6. **The owner merges.** 7. After the merge: switch to `main`, `git pull --ff-only`, delete the local branch.
Bugs use `/fix-bug` on a `fix/<n>-<slug>` branch. Never commit directly to `main` (except the very first commit),
amend pushed commits, force-push, or skip hooks unless the owner asks.

## Stack (ADR 0001)
Vue 3 `<script setup>` · Vue Router · TypeScript (strict) · Vite · Tailwind CSS · Hono API on Cloudflare Workers ·
Neon Postgres + Drizzle (tests run on PGlite) · Vitest · ESLint + Prettier · pnpm. TypeScript stays on 6.x, as in the sister projects.

## Code conventions
- Pure logic (no DOM, Vue, or database) in plain `.ts` modules with tests beside them; components and routes stay thin.
- Phone first. Every feature works on a phone, for guests **and** hosts.
- Accessibility first: real buttons and links, keyboard friendly, readable contrast, respect "reduce motion".
- Stays are nights between calendar dates (`YYYY-MM-DD`), never timestamps. The checkout day is free for the next guest.

## Commands
Requires Node >= 22.12 and pnpm (version pinned in `package.json`).

| Command | Purpose |
|---|---|
| `pnpm dev` | Site and API together, with hot reload (http://localhost:5173) |
| `pnpm build` | Type-check, then production build to `.cloudflare/output/` |
| `pnpm preview` | Run the production build locally |
| `pnpm exec cf deploy` | Build and publish the live site, by hand, only with the owner's OK |
| `pnpm test` | Unit tests once (Vitest) |
| `pnpm db:generate --name <what>` | Write a migration after changing `worker/db/schema.ts` |
| `pnpm db:migrate` | Apply migrations to the linked Neon branch (`dev`; the live `production` branch only with the owner's OK) |
| `pnpm typecheck` | Type-check app, API and config |
| `pnpm lint` | ESLint |
| `pnpm format` / `pnpm format:check` | Prettier write / check (Markdown excluded) |

`test`, `typecheck`, `lint`, `format:check` and `build` must all pass before a task is done. CI runs the same five.
