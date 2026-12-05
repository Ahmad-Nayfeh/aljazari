# PROGRESS

Updated 2026-12-05. One machine is complete at a time; the next starts only when this one is polished.

## Machine 1 — الزورق الصافر, the whistling boat (book VI.5) — playable

| Part | State |
|---|---|
| Simulation (fixed step 1/120 s, deterministic) | done, 17 automated checks pass (`VALIDATION.md`) |
| Level 1.1 «انظر» Watch | done, played through the real interface by `game/tools/play.mjs` |
| Level 1.2 «المثقب» The Reamer (founder at 60 ± 1 min) | done; solution 1.0 mm → 60:02 |
| Level 1.3 «الحوض» The Tub (whistle ≥ 5 s) | done; solution 13 cm → 5.8 s |
| Commission level (free design to a new target) | **not built**: see Unfinished |
| Manuscript-style drawing, water, sailor, whistle, bubbles | done, procedural, no copied art |
| Sound (synthesised: water, whistle, reamer, bell) | done; not yet judged by a human ear |
| Timeline, notebook with plot, speeds 1×/60×/600×, skip with slow-down before the event | done |
| Arabic (RTL, Arabic-Indic digits, RTL timeline) and English | done |
| Library page for the machine, with the two quotations and their sources | done |
| Offline after first visit (service worker) | checked by `game/tools/check.mjs` |
| Frame budget: p95 script time 5.9 ms at 4× CPU throttle (gate ≤ 8 ms) | measured in software GL only |

## Machine 2 — الكفّة وجارية الشراب (tipping bucket, wine servant) — not started
## Machine 3 — فنكان الفيل (Elephant Clock) — not started

## Release
| Item | State |
|---|---|
| PWA build | builds (`npm run build`), 0.9 MB precache; home screen loads from a 13 KB script, the drawing engine loads after first paint |
| Copy into site repo `public/apps/aljazari/app/` | not done |
| Signed Android APK + GitHub Release | not done (toolchain proven in `research/TECH_PROTOTYPES.md`) |
| Lighthouse (mobile, 2026-12-05) | accessibility **100**; performance **72**, gate of 90 **not met here**: first paint 0.8 s is good, but starting WebGL blocks the main thread and this container has only software rendering, so the number must be re-measured on a real device |

## Unfinished, honestly
- Machines 2 and 3, and everything listed as deferred in `PLAN.md` §10.
- Machine 1 Commission level. With this hull a dry launch of two hours is impossible (the hole would be too narrow to start), so the level needs a redesign, not just numbers.
- No test on a real phone: frame rate, GPU cost, touch feel and sound on a device are unverified. Firefox and Safari are untested.
- No human playtest.
- Quotation q8 is an edition reading not yet checked against a manuscript (flagged in the game).
- No licence chosen for the source code (the owner's decision).
