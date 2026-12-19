# 0003 — Show the confirmation email instead of sending it
- **Status:** Accepted
- **Date:** 2026-12-18
## Context
Email services need a verified domain to send to anyone, and the owner won't pay for one before there is income.
## Decision
The confirmation page shows the finished email, labeled as a preview. Nothing is sent.
## Consequences
- ➕ Free, and nobody can use the demo to send mail to strangers.
- ➖ Less impressive than a real email arriving. Revisit when there is a domain; the same email can then be sent.
