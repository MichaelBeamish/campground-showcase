# Vision

A live demo of a campground website with booking built in. A campground owner opens a link, with no login, and
understands within a minute what their guests would see and what they would see. An employer opens the repo and
finds clean, tested code.

## What it does
- **Guest side:** Home, Sites & Map, Rates, Amenities, Things to Do, Rules & FAQ, Contact.
  Booking: dates + camper length + filters → map and list → site details → cart (several sites, each with its own
  dates) → mock checkout → confirmation with a preview of the email.
- **Host side:** Today, Calendar (sites × dates), Map for any date, Reservations, Guests. Check in, check out, cancel.
- **The moment that sells it:** book a site as a guest, switch tabs, and see the booking as the host.

## Principles
- Simple beats complete. We borrow ideas from Campspot, not its size, design or text.
- Phone first, for guests and hosts.
- Free to run until it earns money.
- One demo today, a template for real campgrounds tomorrow (ADR 0004).

## What it is NOT (v1)
Real payments, real emails, logins, cabins in the demo (the code allows them), editing sites or rates on screen,
seasonal pricing, guest self-service changes, or several campgrounds in one deployment.
