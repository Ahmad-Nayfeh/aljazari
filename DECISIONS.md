# DECISIONS

Decisions taken without the owner (he is away), each with its reason. Newest last.

| # | Date | Decision | Reason |
|---|---|---|---|
| 1 | 2026-12-04 | Work only on branch `claude/stoic-fermi-b8mr3d` in both repositories; no pull request is opened unless the owner asks. | The session's push permission is limited to this branch. The game will therefore be delivered "ready to deploy" on that branch of the site repo; publishing to the live site needs a merge to `main` by the owner. |
| 2 | 2026-12-04 | Research is split into five parallel tracks per round (history, physics, game design, art/audio/licences, technology); each track writes a sourced report under `research/roundN/`, and `research/ROUND_N.md` is the cross-track analysis. | Matches the agenda in the build prompt §2 (A–E) and lets each track be checked against the others. |
| 3 | 2026-12-04 | The game will follow the site's existing layout: running app at `/apps/aljazari/app/`, APK and `latest.json` at `/apps/aljazari/`. | That is how every other app of the owner is published (site README, "Publishing an app"). |
