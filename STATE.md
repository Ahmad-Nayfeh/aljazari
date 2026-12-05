# STATE — «الجزري» (Al-Jazari)

> Always-current handover file. A new session reads this first, then `DECISIONS.md`, then `PLAN.md` (once it exists).

## Current phase
**Phase 4 — Release steps. Three machines, thirteen levels (1.1–1.4, 2.1–2.4, 3.1–3.5) including a commission level each; the Elephant Clock has both serpents, the Balance and the hour dial. 39 validation checks pass. Web build and signed APK 0.2.0 are in the site repo's work branch with a pull request open.** See `PROGRESS.md`.

Working mode: serial, in the main session, economical with usage (`DECISIONS.md` #7).

## Done
- Research rounds 1–3, convergence, technology measurements, `PLAN.md` v2 and hostile review.
- `game/`: deterministic simulation core + 17 validation checks; render kit (paper, ink, water); boat scene; app shell with home, level screen (timeline, notebook, speeds, skip), settings, library; synthesised audio; AR/EN; PWA build with offline check.
- Docs: `PROGRESS.md`, `HISTORY_NOTES.md`, `VALIDATION.md`, `SOURCES.md`, `README.md`.

## How to work on it
- `cd game && npm install && npm run dev -- --port 5199`
- Screenshot: `node tools/shot.mjs '#level:1.2' out.png`; play a level through the UI: `node tools/play.mjs 1.2 1.0 out.png card`; built-app checks (offline, frame time): `npm run build && node tools/check.mjs`.
- Playwright is a global install in the container; Chromium needs `--use-angle=swiftshader`.

## Next
1. Owner: merge the site pull request; try the APK on a phone.
2. More machines from the book, one at a time (the owner asked why only three of fifty): candidates are the reciprocating pump (V.5), the peacock basin (III), the castle clock (I.1).
3. Rebuilding the APK: `cd game && npm run build:apk && npx cap sync android && cd android && ANDROID_HOME=/opt/android-sdk gradle --no-daemon -I ../../prototypes/web/scripts/android-mirror.init.gradle assembleRelease`, then `zipalign` and `apksigner` with the owner's key. Bump `versionCode` in `android/app/build.gradle`.
4. Later machines or levels: a simulation in `game/src/sim/`, a scene in `game/src/render/`, level definitions in `game/src/levels/mN.ts` implementing `LevelDef` (`game/src/ui/levelDef.ts`); the level screen is machine-independent.

## Open problems
- No phone or emulator: real-device frame rate and the APK running on Android cannot be verified here.
- Quotations q8, I.4 and II.10 are edition readings; the Berlin scan is out of reading order and the passages were not found.
- Licence: `LICENSE` says all rights reserved (`DECISIONS.md` #14); the owner can change it.
- Usage budget is limited; if it runs out, release fewer complete machines rather than unfinished ones.
