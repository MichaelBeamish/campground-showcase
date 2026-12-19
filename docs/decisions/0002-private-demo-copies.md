# 0002 — Every visitor gets a private copy of the demo
- **Status:** Accepted
- **Date:** 2026-12-18
## Context
There is no login, and the host view shows guests' details. With shared data, one visitor would see (and could cancel) another's booking.
## Decision
Each browser gets its own copy of the sample data, dated relative to today, identified by a random cookie. Copies are deleted after 7 days.
## Consequences
- ➕ Nobody sees another visitor's details, nobody can spoil the demo, and host actions are safe to try.
- ➖ A booking made on a phone doesn't show on a laptop.
- ➖ Each visitor adds a few hundred rows, so cleanup matters (Neon's free plan holds 1 GB).
- A real site has one shared set of data and a host login instead (`docs/using-as-a-template.md`).
