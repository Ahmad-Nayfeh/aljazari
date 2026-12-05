# STATE — «الجزري» (Al-Jazari)

> Always-current handover file. A new session reads this first, then `DECISIONS.md`, then `PLAN.md` (once it exists).

## Current phase
**Phase 4 — Release steps. All three machines are playable end to end (nine levels: 1.1–1.3, 2.1–2.3, 3.1–3.3), 35 validation checks pass. Machine 3 is reduced (one serpent, no diverter level). Remaining: site copy, signed APK, device testing, polish.** See `PROGRESS.md` for the table of what is done and what is not.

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
1. Owner: try the APK on a phone; merge the site branch if the web game is wanted live; create the GitHub release (the build session could not).
2. Polish: commission levels, Machine 2's own sounds, the Elephant Clock's second serpent and diverter, a verified quotation for Machine 3, Lighthouse performance on a real device.
3. Rebuilding the APK: `cd game && npm run build:apk && npx cap sync android && cd android && ANDROID_HOME=/opt/android-sdk gradle --no-daemon -I ../../prototypes/web/scripts/android-mirror.init.gradle assembleRelease`, then `zipalign` and `apksigner` with the owner's key. Bump `versionCode` in `android/app/build.gradle`.
4. Later machines or levels: a simulation in `game/src/sim/`, a scene in `game/src/render/`, level definitions in `game/src/levels/mN.ts` implementing `LevelDef` (`game/src/ui/levelDef.ts`); the level screen is machine-independent.

## Open problems
- No phone or emulator: real-device frame rate and the APK running on Android cannot be verified here.
- Quotation q8 (and the quotations for machines 2–3) still need checking against the Berlin manuscript images.
- No source-code licence chosen (owner's decision).
- Usage budget is limited; if it runs out, release fewer complete machines rather than unfinished ones.
