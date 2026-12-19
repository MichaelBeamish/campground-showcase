# 0004 — One campground's facts live in one folder
- **Status:** Accepted
- **Date:** 2026-12-18
## Context
The owner wants to copy this repo to build real campground sites, with a different map, sites and options such as cabins.
## Decision
`campground/` holds everything specific to one campground: details, sites, site types, rates, map, photos. Site types are
data, so adding "cabin" is an entry, not a code change. The map is an SVG whose shapes are linked to sites by ID.
One repo copy = one campground.
## Consequences
- ➕ A new site starts by replacing one folder; type checks and a test catch a site missing from the map.
- ➖ Changing sites or rates needs a developer and a deploy. On-screen editing can come later.
- Alternative: many campgrounds in one system (like Campspot). Far more work; revisit only with several paying customers.
