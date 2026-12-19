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
| `shared/dates.ts` | Dates as `YYYY-MM-DD` text: `toDateText`, `addDays`, `nextFriday` |
| `shared/picture.ts` | The `Picture` type: a drawing or an image file |
| `src/main.ts` | Entry: sets the page title, mounts the app |
| `src/App.vue` | The shell: the guest/host switch, then header, page and footer |
| `src/router.ts` | Page addresses; `/sites` and `/host` load on demand; unknown addresses go home |
| `src/style.css` | Tailwind, base styles, and shared pieces: buttons, cards, fields, page width |
| `src/search.ts` | The guest's search, read from and written to the page address |
| `src/components/GuestHeader.vue` | Logo and guest menu |
| `src/components/GuestFooter.vue` | Contact details and the "this is a demo" note |
| `src/components/SearchBox.vue` | Dates and camper length form |
| `src/components/SiteMap.vue` | The map: the picture, a button per site, zoom |
| `src/components/SiteDetails.vue` | One site's facts; a bottom sheet on phones |
| `src/components/SitePicture.vue` | Shows a `Picture`, as a drawing or an image |
| `src/pages/GuestHome.vue` | Guest home page |
| `src/pages/GuestSites.vue` | Sites & Map: search, map, list, details |
| `src/pages/HostToday.vue` | Host's Today page (placeholder until task #6) |
| `worker/index.ts` | The API (Hono): `/api/health` |

`campground/art/` holds the drawings. `src/theme.test.ts` keeps colors in the theme file only;
`campground/campground.test.ts` checks the campground's own data.

Config: `cloudflare.config.ts` (hosting), `vite.config.ts` (app + API), `vitest.config.ts` (tests, plain Node).

## To change X, edit Y

| To change | Edit |
|---|---|
| Name, contact details, home page text | `campground/details.ts` |
| The whole look: colors, fonts, corners | `campground/theme.css` |
| A picture or the logo, including swapping a drawing for a photo | `campground/images.ts` |
| Sites, rates, hookups, or a new kind such as cabins | `campground/areas.ts` |
| The map | `campground/art/map.svg`, then each site's `x`, `y`, `turn` in `campground/areas.ts` |
| Buttons, cards and fields everywhere | `src/style.css` |
| Map zoom limits | `ZOOM` in `src/components/SiteMap.vue` |
| Add a page | `src/pages/`, then `src/router.ts` and `LINKS` in `src/components/GuestHeader.vue` |
