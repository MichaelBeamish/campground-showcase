# Progress log

Newest first.

## 2026-12-18 — Task #9: the finished site is live
- https://lantern-cove.mikebeamish.workers.dev now runs the whole demo, on Neon's `production` branch.
- Checked there: a guest books for tonight, the host finds and checks in that booking, and a second visitor sees neither.
- To publish again: apply new migrations to `production` first, if there are any, then `pnpm exec cf deploy`. The database
  address is already stored on Cloudflare as a secret and stays there.

## 2026-12-18 — Task #8: guest pages, phone and accessibility pass, README
- Rates, Amenities, Things to Do, Rules & FAQ, Contact. Rates are worked out from the sites; the text pages are data in
  `campground/pages.ts`, so a real campground can add one without code.
- On phones and tablets the guest menu folds behind a button. Sites & Map moved into it; the cart stays out.
- Every page has its own tab title and a "Skip to content" button, and focus moves to a new page when it opens.
- Checked all 13 pages at 360 and 1280 px for overflow, contrast, names, headings and tap sizes.
- Code review found two bugs, fixed: a photo as the logo kept the app from starting, and focus got lost while the host side loaded.
- The live site still shows the starter page. Updating it, then the portfolio card, come next, each with the owner's OK.

## 2026-12-18 — Task #7: host actions, Reservations and Guests
- Check in, check out and cancel from any reservation. Leaving early frees the nights that are left, and the total stays the same.
- Reservations and Guests pages with search. Bookings with the same email show as one guest.
- A copy opened again days later moves its sample guests along and leaves two overdue as examples. The visitor's own bookings are
  told apart by having been made after the copy was, so no extra column was needed.
- Code review found three bugs, fixed: a stuck cancel question, a same-day check-out shown as arriving, and a host page that
  couldn't recover when its demo copy had run out.

## 2026-12-18 — Task #6: host Today, Calendar and Map
- Today: counts, arrivals, departures, and anyone overdue. Calendar: each stay is a bar with the guest's name. Map: what
  happens on each site, on any day. All three open the same reservation details.
- Reservations load each time the host side opens, so a booking just made as a guest is there.
- The guest and host calendars share one grid (`CalendarGrid`), and both maps share `SiteMap` with their own colors and key.
- Code review found that an overdue guest's site counted as free, and that a guest who never came showed as staying. Fixed and tested.
- Owner's wording: guests read "Available" and "Unavailable". "Booked" is kept for their own booking.

## 2026-12-18 — Fix: map colors confused "booked" with "filtered out"
- Found by the owner. Booked sites keep the red edge; sites the guest's own search rules out are now faded, with a key under the map.
  A site that is both is faded with a red edge. Choosing a selected site again closes it.

## 2026-12-18 — Task #5: cart, checkout, confirmation
- Cart and checkout share one page: several sites, each with its own dates, filled in with a made-up guest.
- The API prices every stay itself and saves a booking as one statement. If one site was just taken, nothing is booked (tested).
- Card details stay in their own inputs; nothing reads them. Confirmation shows the email a guest would get.
- Code review found three bugs, fixed: a failed page load after booking looked like a failed booking, two open tabs overwrote each
  other's cart, and dates nobody can book still counted sites as open.
- Owner's decisions: no taxes or fees, no Playwright, and no live site update yet.
- Owner's ideas added: home page area cards open the map filtered to that area; campers are now white and tent doors black,
  so neither blends into the sand.

## 2026-12-18 — Task #4: search, filters, browse by date
- Dates, camper length and filters work on the map and list together, with a count on every choice.
- New Calendar view (the owner's idea): sites × days, for sites that suit the guest whatever the dates. Two taps pick a stay. An empty
  search leads there.
- After the owner's review: a checkbox hides sites booked on the chosen dates, the dates are marked along the top, open nights stand
  out, and an unavailable site says so at the top of its details.
- `GET /api/booked` gives guests the taken nights and nothing about who took them (tested).
- Verified: 51 tests; in a browser at 1280 and 375 px: filtering, picking a 3-night stay that ends the day the next guest
  arrives, arrow keys on the calendar, a fully booked search, and a camper too long for every site.
- Code review found four bugs in the new screens, each reproduced in a browser and then fixed: a half-picked stay surviving a new search,
  filters wiping unsaved search text, arrow keys jumping after a pick, and "See open dates" on sites the calendar doesn't list.
- Learned: the local preview server can get stuck after switching branches and show a blank page. Restarting it fixes that.

## 2026-12-18 — Task #3 done: database, sample data, private demo copies
- Neon project linked (Postgres 18, US East). Local work uses a lasting `dev` branch; `production` is still empty.
- 60 invented guests and about 160 stays per copy, with arrivals, departures and free sites every day.
- Verified: 36 tests, the database ones on a real Postgres. Breaking the double-booking rule, and the per-visitor filter, each made a test fail.
- Verified on Neon `dev` through the local site: two browsers shared no rows; of 8 bookings sent at once, 1 succeeded and 7
  were refused; making a copy took 0.2 to 0.6 s.
- Code review found that a script could push out visitors' copies by making thousands. Fixed with a limit per address.
- Kept Neon's HTTP driver instead of Cloudflare Hyperdrive, which Neon's guide suggests: one less service for a small demo.

## 2026-12-18 — Task #2 done: visual design, Home and the site map
- Pine, cream, amber and rust, with our own illustrations. Colors, fonts and corners live in `campground/theme.css`, pictures in `campground/images.ts`.
- 40 sites in four areas. The map is a picture with a real button per site, plus zoom, a list, and a details sheet on phones.
- Added two open-source fonts (Bitter, Figtree), served from our own site.
- The owner reviewed the look and approved it after three rounds of picture fixes.
- Verified: 20 tests, all five checks, screenshots at 1280 and 375 px, and a trial purple theme that recolored pages and drawings.
- Not yet: dates don't affect results until tasks #3 and #4, so the live site still shows the starter page.

## 2026-12-18 — Task #1 done: setup, GitHub, first deploy
- Bare app and API run together; guest/host switch, docs, skills and CI file in place.
- Cloudflare's Vite plugin 2.x reads `cloudflare.config.ts`, not `wrangler.jsonc`, and deploys with the `cf` command. Most guides still show the old way.
- Verified: 4 tests; all five checks; `/`, `/host` and `/api/health` in dev, `/host` and `/api/health` in the production build; screenshots of both views.
- GitHub: public repo, `main` protected like the sister projects, CI green on Node 22 and LTS.
- Live at https://lantern-cove.mikebeamish.workers.dev, deployed by hand with `pnpm exec cf deploy`. Both views and the API checked there.
- A new `workers.dev` subdomain shows an SSL error for the first few minutes, until its certificate is issued.

## 2026-12-18 — Planning done
- Plan agreed with the owner: RV and tent sites, $0 running cost, private demo copies, email preview, template-ready.
- Heron Lake was dropped as a name (a real New Mexico campground). A quick web search found no Lantern Cove Campground.
