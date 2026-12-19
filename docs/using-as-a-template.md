# Using this for a real campground

## Change
1. Copy the repo.
2. Replace what's in `campground/`: details, text pages, sites, site types, rates, map and photos. `campground/campground.test.ts` checks your data.
   The map can be any picture. Put each site on it with `x`, `y` and `turn`, in the picture's own units.
3. Set the project name in `cloudflare.config.ts`, and the colors, fonts and corners in `campground/theme.css`.
4. Replace the pictures and logo in `campground/images.ts`. Drawings follow the theme colors; photos work too.

## Add: the demo leaves these out on purpose
Do not take real bookings without them.
- **A host login.** In the demo, anyone can open the host page.
- **One shared set of data** instead of a private copy per visitor (ADR 0002).
- **Real payments** through a provider's own checkout page, such as Stripe, so card details never touch our server.
- **Real email**, which needs a domain (ADR 0003).
- **A privacy policy, backups, and a check of the hosting terms** for a paying business.
