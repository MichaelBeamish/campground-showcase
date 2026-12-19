# Learning notes

## Hosting and structure
- **One worker for site and API.** Cloudflare serves the built files, and only `/api/*` runs our code.
  *Interview line:* "Same origin for the app and API, so no CORS, and one atomic deploy."
- **Route-level code splitting.** `/host` uses a dynamic `import()`, so guests don't download the host's code.
- **Testing an API without a server.** Hono apps take a standard `Request` and return a standard `Response`, so
  `app.request('/api/health')` runs in plain Node.

## Design
- **Design tokens.** Components use names such as `accent`, never colors. The names get values in one file, and a test
  stops colors leaking into components. *Interview line:* "Semantic tokens, so a rebrand is one file."
- **Inline SVG.** A drawing loaded with `<img>` can't see the page's CSS variables; one placed in the page can. That's
  why drawings are inlined and photos aren't. `v-html` is safe here only because the files are ours.
- **Real buttons over the map.** Sites are HTML buttons placed in percentages over the picture, so keyboards and screen readers work for
  free, and any picture can be the map.
- **State in the URL.** The search lives in the page address, so Back, reload and sharing a link all work.

## Database
- **Exclusion constraint.** Like a unique rule, but for "overlaps" instead of "equals". *Interview line:* "Checking for a free
  site and then inserting is a race condition; two requests can both pass the check. I let Postgres enforce it."
- **Half-open ranges.** A stay is `[arrive, depart)`: the last day isn't included, so same-day turnover just works.
- **Tenant isolation.** Each demo copy is a tenant. The ID comes from an HttpOnly cookie, one middleware checks it, and foreign keys
  include it, so even a bug can't link a stay to another visitor's guest.
- **One statement instead of a transaction.** `with ... insert ... insert` is all-or-nothing on its own, which suits a database
  reached over HTTP.
- **Testing with the real thing.** PGlite is Postgres compiled to WebAssembly. A mocked database would never have tested the overlap rule.

## Search and calendar
- **Derived state.** Results, counts and the calendar are all `computed` from three things: the page address, the sites and the taken nights.
  Nothing is stored twice, so nothing can disagree.
- **Filter in the browser, decide on the server.** With 40 sites, filtering locally is instant. The API still checks at booking time,
  because what the browser knows may be minutes old.
- **Faceted counts.** Each filter choice is counted as if it were switched on, so nobody clicks into an empty result.
- **Roving tabindex.** The calendar has over 1,000 buttons, but Tab stops once and arrow keys move inside, as in a spreadsheet.

## Booking
- **Check-then-act is a race.** "Is it free? Then book it" fails when two people do it at once. We save first and let the database refuse.
- **Atomicity.** The guest and all their stays are one SQL statement, so a booking can't be half made.
- **Never trust the client.** The browser sends sites and dates, not prices. The same rules run in the browser to help, and in the API to decide.
- **409 Conflict** means "fine request, but the situation changed", and 400 means "this request breaks the rules". The cart reacts differently to each.
- **Data you never collect can't leak.** The card inputs aren't bound to any variable, so no code has the number.

## Host pages
- **Slots for shared structure.** `CalendarGrid` owns the days, scrolling and headings, and each calendar fills in its rows through slots.
  The alternative, one component with an `isHost` switch, grows a new `if` with every feature.
- **Nested routes.** `/host` has a layout route that loads the data once. Its child pages can assume it is there.
- **Overdue is worked out, not stored.** It follows from the status, the dates and today, so it can't go stale.

## Host actions
- **State machine.** `actionsFor` says which moves are allowed from each status. The buttons and the API both ask it, so they can't disagree.
- **Optimistic locking.** The update only applies if the status is still the one we read. If two tabs act at once, the second gets a 409.
- **Snapshot or reference?** Each booking keeps the guest's details as they were typed. Grouping by email happens when showing them, so a
  stranger typing someone's email can't change that person's earlier records.

## Guest pages and accessibility
- **A single-page app must do what the browser did.** Without a page load, nothing renames the tab or tells a screen reader
  that the page changed. `router.afterEach` sets the title and moves focus to `<main>`.
- **Content as data.** Three pages share one component and differ only in `campground/pages.ts`. Rates are *derived* from the
  sites instead of typed again, so there is a single source of truth for prices.
- **Disclosure pattern.** The phone menu is a button with `aria-expanded` and plain links. ARIA's `menu` role is for
  app-style menus with arrow keys, and would make a list of links harder to use.
