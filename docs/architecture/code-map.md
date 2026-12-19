# Code map — where things are, and how to change them

**The *where*** to the [architecture overview](overview.md)'s ***why***. The code map test in `src/` fails if a source file is
missing here or a listed file doesn't exist. Tests sit beside the code they cover and aren't listed.

## Files

| File | What it does |
|---|---|
| `campground/details.ts` | `CAMPGROUND`: name, contact details, check-in times, directions, home page text |
| `campground/areas.ts` | `KINDS` (RV, tent...), `AREAS` with their sites, and `SITES`, the flat list |
| `campground/images.ts` | `IMAGES` and `AREA_IMAGES`: every picture, by where it's used |
| `campground/theme.css` | Every color, font and corner size, for pages and drawings |
| `shared/sites.ts` | What a site is; `listSites`, `fitsCamper`, `lowestRate` |
| `shared/dates.ts` | Dates as `YYYY-MM-DD` text: `dateIn`, `addDays`, `nightsBetween`, `nextFriday`, `isDate`, `formatDay` |
| `shared/availability.ts` | `isOpen`, `latestDeparture`: which nights are taken |
| `shared/booking.ts` | The booking rules and prices, used by the cart and the API: `checkBooking`, `datesProblem`, `stayTotal` |
| `shared/picture.ts` | The `Picture` type: a drawing or an image file |
| `src/main.ts` | Entry: sets the page title, mounts the app |
| `src/App.vue` | The shell: the guest/host switch, then header, page and footer |
| `src/router.ts` | Page addresses; `/sites` and `/host` load on demand; unknown addresses go home |
| `src/style.css` | Tailwind, base styles, and shared pieces: buttons, cards, fields, page width |
| `src/api.ts` | Calls the API; sets up the visitor's demo copy first |
| `src/cart.ts` | The cart, kept in this browser: `cart`, `addToCart`, `removeFromCart`, `inCart` |
| `src/filters.ts` | The filters: matching, counting, and the page address |
| `src/pickNights.ts` | Choosing a stay on the calendar: `tapDay`, `canDepart` |
| `src/search.ts` | The guest's search, read from and written to the page address |
| `src/components/GuestHeader.vue` | Logo and guest menu |
| `src/components/GuestFooter.vue` | Contact details and the "this is a demo" note |
| `src/components/SearchBox.vue` | Dates and camper length form |
| `src/components/FilterBar.vue` | Filter buttons with counts, and the price limit |
| `src/components/SiteCalendar.vue` | Browse by date: sites × days, open or booked |
| `src/components/SiteMap.vue` | The map: the picture, a button per site, zoom |
| `src/components/SiteDetails.vue` | One site's facts; a bottom sheet on phones |
| `src/components/PaymentCard.vue` | The pretend card form; its values never leave it |
| `src/components/EmailPreview.vue` | The confirmation email, shown instead of sent |
| `src/components/SitePicture.vue` | Shows a `Picture`, as a drawing or an image |
| `src/pages/GuestHome.vue` | Guest home page |
| `src/pages/GuestSites.vue` | Sites & Map: ties together search, filters, map, list, calendar and details |
| `src/pages/GuestCart.vue` | Cart and checkout on one page |
| `src/pages/GuestBooked.vue` | Confirmation, with the email preview |
| `src/pages/HostToday.vue` | Host's Today page (placeholder until task #6) |
| `worker/index.ts` | Entry: connects the API to the Neon database |
| `worker/app.ts` | The API (Hono): `/api/health`, `/api/demo`, `/api/booked` (no names), `/api/bookings`, `/api/reservations`, and the check that keeps each visitor in their own copy |
| `worker/booking.ts` | `saveBooking`: a guest and all their stays in one statement, or nothing; `makeCode` |
| `worker/demo.ts` | Demo copies: `createDemo`, `demoExists`, `removeOldDemos`, and the `DEMO` limits |
| `worker/seed.ts` | `makeSeed`: invented guests and stays, dated around today |
| `worker/db/schema.ts` | The tables: `demos`, `guests`, `reservations` |
| `worker/db/connect.ts` | `connect` to Neon, and the `Database` type |
| `worker/db/testDatabase.ts` | `openTestDatabase`: a real Postgres (PGlite) inside the tests |

`drizzle/` holds the database migrations; `0001` is the double-booking rule, written by hand. `campground/art/` holds the drawings. `src/theme.test.ts` keeps colors in the theme file only;
`campground/campground.test.ts` checks the campground's own data.

Config: `cloudflare.config.ts` (hosting), `vite.config.ts` (app + API), `vitest.config.ts` (tests, plain Node), `drizzle.config.ts` (migrations), `neon.ts` (Neon branches).

## To change X, edit Y

| To change | Edit |
|---|---|
| Name, contact details, home page text | `campground/details.ts` |
| The whole look: colors, fonts, corners | `campground/theme.css` |
| A picture or the logo, including swapping a drawing for a photo | `campground/images.ts` |
| Sites, rates, hookups, or a new kind such as cabins | `campground/areas.ts` |
| The map | `campground/art/map.svg`, then each site's `x`, `y`, `turn` in `campground/areas.ts` |
| Buttons, cards and fields everywhere | `src/style.css` |
| A table or column | `worker/db/schema.ts`, then `pnpm db:generate` and `pnpm db:migrate` |
| How long demo copies live, or how many are kept | `DEMO` in `worker/demo.ts` |
| How fast one address can make demo copies | `NEW_DEMO_LIMIT` in `cloudflare.config.ts` |
| How many sample guests and stays there are | `SEED` in `worker/seed.ts` |
| Longest stay, how far ahead guests can book, stays per booking | `BOOKING` in `shared/booking.ts` |
| The made-up guest that fills in the checkout | `SAMPLE` in `src/pages/GuestCart.vue` |
| How many days the calendar shows | `CALENDAR` in `src/components/SiteCalendar.vue` |
| What guests can filter by | `GROUPS` in `src/filters.ts` |
| Map zoom limits | `ZOOM` in `src/components/SiteMap.vue` |
| Add a page | `src/pages/`, then `src/router.ts` and `LINKS` in `src/components/GuestHeader.vue` |
