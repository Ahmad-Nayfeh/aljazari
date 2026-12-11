# STATE — «الجزري» (Al-Jazari)

> Always-current handover file. A new session reads this first, then `DECISIONS.md`, then `PLAN.md` (once it exists).

## Current phase
**Phase 4 — Release 0.8.0. Twelve machines, forty-nine levels (1.1–1.4, 2.1–2.4, 3.1–3.5, 4.1–4.5, 5.1–5.4, 6.1–6.3, 7.1–7.4, 8.1–8.4, 9.1–9.4, 10.1–10.4, 11.1–11.4, 12.1–12.4), each machine with a commission level and a library page. 124 automated checks pass. Web build and signed APK 0.8.0 are in the site repo and live on ahmadnayfeh.com/apps/aljazari.** See `PROGRESS.md`.

Working mode: serial, in the main session, economical with usage (`DECISIONS.md` #7). The owner has given standing authority to merge the site's pull requests for this game.

## Done
- Research rounds 1–3, convergence, technology measurements, `PLAN.md` v2 and hostile review.
- `game/`: deterministic simulations for twelve machines (`src/sim/`), a drawn scene for each (`src/render/`), level definitions (`src/levels/m1.ts`–`m12.ts`, registry in `machines.ts`), one machine-independent level screen, home, settings, library, synthesised audio, AR/EN, PWA, Capacitor Android project.
- Docs: `PROGRESS.md`, `HISTORY_NOTES.md`, `VALIDATION.md`, `SOURCES.md`, `README.md`, `DECISIONS.md`.

## How to work on it
- `cd game && npm install && npm run dev -- --port 5199`
- Screenshot: `node tools/shot.mjs '#level:1.2' out.png`; play a level through the UI: `node tools/play.mjs 1.2 1.0 out.png card` (several chips: `"2.0,8"`; a chip in a given row: `"2:text"`); open every level in both languages: `node tools/smoke.mjs`; built-app checks (offline, frame time): `npm run build && node tools/check.mjs`.
- Playwright is a global install in the container; Chromium needs `--use-angle=swiftshader`.

## Next
1. Owner: try the APK on a phone and say what feels wrong; nothing has been tried on a real device.
2. More machines, if wanted. Candidates: a blood-letting basin (III.5–8), a musical automaton (II or IV), the other water-raising machines (V.3, V.4), the combination lock (VI), the pitcher that pours by itself (III.2).
3. Adding a machine: a simulation in `game/src/sim/` (only `+ − × ÷ √` and `detmath.ts`), tests with hand calculations, a scene in `game/src/render/`, levels in `game/src/levels/mN.ts` implementing `LevelDef` (`game/src/ui/levelDef.ts`), texts in `i18n.ts` (`mN`, `mNsub`, `lN.k`, `cN.k`, `gN.k`, `libNP1..P3`, `libNMs`), then one line each in `machines.ts`, `stage.ts` and `main.ts`.
4. Rebuilding the APK: `cd game && npm run build:apk && npx cap sync android && cd android && ANDROID_HOME=/opt/android-sdk gradle --no-daemon -I ../../prototypes/web/scripts/android-mirror.init.gradle assembleRelease`, then `zipalign` and `apksigner` with the owner's key. Bump `versionCode` in `android/app/build.gradle`. Run `npm run build` again before copying the web build to the site.

## Open problems
- No phone or emulator: real-device frame rate and the APK running on Android cannot be verified here.
- Twelve of the fourteen quotations are edition readings (flagged in the game); the Berlin scan is out of reading order and the passages were not found.
- Licence: `LICENSE` says all rights reserved (`DECISIONS.md` #16); the owner can change it.
- Usage budget is limited; if it runs out, release fewer complete machines rather than unfinished ones.
