# 0004 — One campground's facts live in one folder
- **Status:** Accepted
- **Date:** 2026-12-18
## Context
The owner wants to copy this repo to build real campground sites, with a different map, sites and options such as cabins.
## Decision
`campground/` holds everything specific to one campground: details, sites, site types, rates, map, photos. Site types are
data, so adding "cabin" is an entry, not a code change. The map is a picture, and each site states where it sits on it (`x`, `y`, `turn`).
The look lives there too: `theme.css` for colors, fonts and corners, `images.ts` for every picture. (Map and look refined in task #2.)
One repo copy = one campground.
## Consequences
- ➕ A new site starts by replacing one folder; type checks and `campground/campground.test.ts` catch mistakes in the data.
- ➖ Changing sites or rates needs a developer and a deploy. On-screen editing can come later.
- Alternative: many campgrounds in one system (like Campspot). Far more work; revisit only with several paying customers.
