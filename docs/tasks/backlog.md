# Backlog

Status: `todo` · `planned` · `in-progress` · `done` · `dropped`. One task at a time.

| # | Task | Status |
|---|---|---|
| 1 | Setup: docs, skills, bare app + API, CI, first deploy | done |
| 2 | Visual design: Home and the site map | done |
| 3 | Database, seed data, private demo copies | done |
| 4 | Search, filters, site details, browse by date | done |
| 5 | Cart, mock checkout, confirmation with email preview | done |
| 6 | Host: Today, Calendar, Map | done |
| 7 | Host: Reservations, Guests, actions | done |
| 8 | Remaining guest pages; phone, accessibility and speed pass; README | done |
| 9 | Update the live site (Neon `production`, the database secret, deploy) | todo |
| 10 | Portfolio card, in the portfolio's own repo | todo |

### 1. Setup
- **Accept:** `pnpm dev` runs the site and API together; both views open from the top bar; the five checks pass locally
  and in CI; the GitHub repo exists with `main` protected; the bare page is live on a free `workers.dev` address.
  GitHub and Cloudflare steps need the owner's OK first.

### 2. Visual design
- **Accept:** colors, type and photo style chosen; Home looks finished on phone and laptop; the illustrated map shows about 40 sites
  from `campground/sites.ts`, works by touch and keyboard, and a test fails if a site is missing from the map; site
  types are data, with a test proving a cabin can be added without code changes; the owner approves the look.

### 3. Database, seed data, private demo copies
- **Accept:** overlapping stays on a site are refused by the database, and same-day turnover is allowed (tested); about 60 guests and 150
  reservations, dated around today; two browsers can't see each other's data (tested); old copies are deleted.

### 4. Search, filters, site details, browse by date *(rough)*
- **Accept:** dates, camper length, hookups, back-in/pull-through, surface and max price all filter the map and list together,
  with match counts; a site too short for the camper never shows as available.
- **Browse by date (owner's idea):** for a guest who can't find a spot, an availability calendar of sites × dates shows when each
  site is open or booked, for all sites or only those matching the filters (dates aside). Picking open nights there sets
  the dates. A search with no results leads to it. Guests see only "booked", never by whom. It works on a phone.
  Task #6's host calendar reuses the same grid.

### 5. Cart, checkout, confirmation *(rough)*
- **Accept:** several sites with different dates in one checkout; prefilled, editable test card that is never sent; prices
  computed by the API; a clear message if a site was just taken; email preview. The home page's area cards open the map filtered to that area.
- **Left out of the MVP (owner's decision, 2026-12-18):** taxes and fees, and an automated browser test (Playwright).

### 6. Host: Today, Calendar, Map *(rough)*
- **Accept:** a booking made as a guest shows right away; the calendar is usable on a phone; a copy made days ago still
  makes sense (late arrivals and departures are shown as overdue).

### 7. Host: Reservations, Guests, actions *(rough)*
- **Accept:** search, full guest details and stay history; check in, check out, cancel; a cancelled stay frees the site.
  Each booking keeps the details as typed, and the Guests page groups them by email.

### 8. Finish *(rough)*
- **Accept:** all guest pages written; keyboard and phone pass on every page; README with screenshots.

## Ideas for later
A proper logo and richer images ·
Drag a reservation to move it · firewood add-ons · site lock fee · real email · sharing a demo copy between devices
