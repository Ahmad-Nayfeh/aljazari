# DECISIONS

Decisions taken without the owner (he is away), each with its reason. Newest last.

| # | Date | Decision | Reason |
|---|---|---|---|
| 1 | 2026-12-04 | Work only on branch `claude/stoic-fermi-b8mr3d` in both repositories; no pull request is opened unless the owner asks. | The session's push permission is limited to this branch. The game will therefore be delivered "ready to deploy" on that branch of the site repo; publishing to the live site needs a merge to `main` by the owner. |
| 2 | 2026-12-04 | Research is split into five parallel tracks per round (history, physics, game design, art/audio/licences, technology); each track writes a sourced report under `research/roundN/`, and `research/ROUND_N.md` is the cross-track analysis. | Matches the agenda in the build prompt §2 (A–E) and lets each track be checked against the others. |
| 3 | 2026-12-04 | The game will follow the site's existing layout: running app at `/apps/aljazari/app/`, APK and `latest.json` at `/apps/aljazari/`. | That is how every other app of the owner is published (site README, "Publishing an app"). |
| 4 | 2026-12-04 | Technology: TypeScript + Vite + PixiJS 8 (WebGL2) + DOM interface + custom fixed-step simulation + vite-plugin-pwa + Capacitor 8 for the APK. Godot 4.7.2 rejected. | Measured in `research/TECH_PROTOTYPES.md`: 0.33 MB vs 7.3 MB download, 1.1 s vs 10 s cold start, offline after one visit vs two, 7.3 ms vs 19 ms CPU per frame (p95, 4× throttle). Determinism and Arabic rendering were equal. |
| 5 | 2026-12-04 | No general rigid-body physics library. Simulation arithmetic is restricted to `+ − × ÷ √`. | Every mechanism in the candidate machines is a single-degree-of-freedom chain (`research/round1/B_physics.md` §9.6). With that restriction the same run gave identical state hashes in V8, QuickJS, and Godot native and WebAssembly builds. Planck.js states it is not cross-platform deterministic. |
| 6 | 2026-12-04 | The 60 fps gate is tested as a main-thread CPU budget under 4× CPU throttling (p95 ≤ 8 ms), because no phone is available. Real-device frame rate is reported as unverified. | Headless Chromium uses a software rasteriser, so its frame rate says nothing about a phone GPU. Claiming a real-device result without a device would be false. |
| 7 | 2026-12-05 | From now on, work serially in the main session; no parallel research or build agents. Research and build are scoped to what the first release actually needs. | The owner reported that about 15 % of his weekly usage was consumed in one hour and asked for the work to continue without wasting usage. Parallel researchers were the main cost. |
| 8 | 2026-12-05 | Manuscript images: ship only files that the holding institution itself marks CC0 or Public Domain Mark (Met, Cleveland, Staatsbibliothek zu Berlin Ms. or. fol. 3306). No Wikimedia "PD-Art"-only files, no Freer or Harvard images. | `research/round2/CD2_licences_priorart.md` §3.4: one-link provenance, no dependence on jurisdiction-specific rules about photographs of old works. |
| 9 | 2026-12-05 | Arabic interface defaults: event timeline runs right-to-left; Arabic-Indic digits; both switchable in settings. The machine and manuscript images are never mirrored. | Material and Apple right-to-left guidance; CLDR `ar-SA` numbering system (`CD2` §5). |

## 10. Android package name `com.ahmadnayfeh.aljazari`, version 0.1.0 (2026-12-05)
Chosen from the site's domain. It cannot be changed after people install the app without making it a different app. Portrait only.

## 11. Machine 3 is shipped reduced (2026-12-05)
One serpent and one falcon instead of two, no diverter level, no hours dial, no commission levels. Reason: usage budget; the timekeeping loop (bowl, scribe, ball, serpent, refloat) is complete and validated, and the reduction is stated in the game's library page and in `HISTORY_NOTES.md`. The plan's level 3.3 «يمنة ويسرة» is not built; the game's 3.3 is the plan's 3.4 «الفيل».

## 12. The web game is added to the site repo on the work branch only (2026-12-05)
`public/apps/aljazari/app/` plus an app page (`content/apps/details/aljazari.ts`) on branch `claude/stoic-fermi-b8mr3d` of the site repo. Nothing is live until the owner merges it. The page offers the browser game only; the APK is not linked there because it has never been run on a device.

## 13. Release signing key (2026-12-05)
Generated outside the repository (never committed) and handed to the owner as files. Whoever holds it can publish updates; if it is lost, an update must be installed as a new app. A GitHub release could not be created from the build session (not permitted for this session type), so the APK was handed to the owner as a file. When it is published it should be marked a pre-release until it has run on a real phone.
