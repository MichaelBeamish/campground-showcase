---
name: verify-task
description: Verify an implemented task against its acceptance criteria, then update the backlog and progress log. Use after /implement-task, before /checkpoint.
---

# Verify a task

1. Confirm you are on the task or fix branch (`task/<n>-…` or `fix/<n>-…`), not `main`.
2. Run every check listed in `CLAUDE.md` → Commands (tests, type-check, lint, format, build, whatever the stack has).
3. Walk through each acceptance criterion and mark it ✅ / ❌ with evidence (test name, command output, or screenshot/visual check).
   - For visual criteria, run the app (use the `run` skill or ask the owner to look). Don't assume.
   - If the owner already has a dev server running, reuse it; only stop processes you started yourself.
   - When a new test guards something, prove it can fail (break the thing briefly and watch it go red).
4. Check `git status`/`git diff` for stray changes outside the task's scope.
5. **Review the diff** before reporting:
   - Run `/code-review` on the branch's changes (default level; never `max`/`ultra` unless the owner asks).
   - Run `/security-review` if the change touches user input, auth, secrets/config, network calls, storage, or
     dependencies. Otherwise state "security review not needed: <reason>".
   - Fix confirmed findings that are inside the task's scope, then rerun the checks. List any finding outside the
     scope, or any you disagree with, for the owner to decide on. Don't fix those silently.
   - `/simplify` is optional and runs only with the owner's OK, because it applies changes itself.
6. Report results **and review findings (with what was fixed)** to the owner honestly, including failures.
7. If everything passes and the owner agrees:
   - Set the task to `done` in `docs/tasks/backlog.md`.
   - Add a dated entry to the top of `docs/progress.md` (what was done, how verified, anything learned).
   - Update `docs/architecture/overview.md` if the structure changed.
   - Add this task's "Worth knowing" points to `docs/learning-notes.md` (CLAUDE.md → Mentoring).
   - **Check `docs/architecture/code-map.md`**: new/renamed/removed files mapped; new or changed tuning constants in
     the "to change X, edit Y" table; recipes still accurate (the drift test enforces what it can).
   - **Check `README.md`** (the repo's public front page): does this task change anything it describes, such as
     features, controls, commands, requirements, the architecture summary, links, or status/roadmap? Update it if so; otherwise state
     "README checked — no change" in the report. Verify any new links resolve.
8. Suggest `/checkpoint`. Do not commit. CI on the pull request is the final gate before the owner merges.
