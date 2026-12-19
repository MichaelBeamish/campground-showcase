# 0002 — Every visitor gets a private copy of the demo
- **Status:** Accepted
- **Date:** 2026-12-18
## Context
There is no login, and the host view shows guests' details. With shared data, one visitor would see (and could cancel) another's booking.
## Decision
Each browser gets its own copy of the sample data, dated relative to today, identified by a random cookie. Copies are deleted after 7 days.
Old copies are cleared whenever a new one is made, so no scheduled job is needed. Only the newest 2,000 are kept, which caps storage.
One address can make 5 new copies a minute, so a script can't easily push out everyone else's.
## Consequences
- ➕ Nobody sees another visitor's details, nobody can spoil the demo, and host actions are safe to try.
- ➖ A booking made on a phone doesn't show on a laptop.
- ➖ Each visitor adds about 220 rows (roughly 110 KB), so cleanup matters (Neon's free plan holds 1 GB).
- ➖ A copy keeps the dates it was made with, so it looks slightly behind when someone returns days later.
- A real site has one shared set of data and a host login instead (`docs/using-as-a-template.md`).
