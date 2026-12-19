---
name: fix-bug
description: Fix a reported bug the test-first way: reproduce it, find the root cause, write a failing regression test, then make the smallest fix that turns it green. Use when something that should work doesn't, e.g. "/fix-bug the timer resets on refresh".
---

# Fix a bug

Bugs follow a different rhythm from features: **prove it, then fix it.** The regression test is the deliverable
as much as the fix.

1. **Log it.** Add the bug to `docs/tasks/backlog.md` as a `bug` entry with its own number (what happens, what
   should happen, how to reproduce). If it's already there, use that entry.
2. **Reproduce it.** Confirm the bug happens before changing anything, and record the exact steps and the
   observed vs. expected behaviour. If you can't reproduce it, stop and ask the owner for more detail. Don't fix
   what you can't see.
3. **Find the root cause.** Start from `docs/architecture/code-map.md`, then read the code. Name the cause in one
   sentence, e.g. "`X` reads state before `Y` has initialised it". A symptom ("it shows the wrong number") is not a cause.
4. **Short spec → approval.** In chat, give: the cause, the proposed fix (files and symbols, each confirmed in
   the code), the regression test, and any wider risk (other callers of the same code). Stop and wait for the
   owner's go-ahead. This is the bug-sized version of `/plan-task`.
5. **Branch.** `git switch main && git pull --ff-only && git switch -c fix/<n>-<short-slug>`.
   Set the backlog entry to `in-progress`.
6. **Failing test first.** Write a test that reproduces the bug and **watch it fail** for the right reason.
   If the bug can't be unit-tested (purely visual or timing-related), write down the manual reproduction steps instead and say so.
7. **Smallest fix.** Change only what the root cause needs. No refactors or "while I'm here" fixes. Note those
   as new backlog items instead.
8. **Green.** The regression test passes, and so does every check in `CLAUDE.md` → Commands.
9. **Explain briefly** (Mentoring): the root cause, why the fix works, and how the test guards against a recurrence.
10. Hand off to `/verify-task`, then `/checkpoint` (Conventional Commit type `fix`). Do not commit.
