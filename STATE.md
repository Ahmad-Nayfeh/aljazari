# STATE — «الجزري» (Al-Jazari)

> Always-current handover file. A new session reads this first, then `DECISIONS.md`, then `PLAN.md` (once it exists).

## Current phase
**Phase 3 — Build, vertical slice (Machine 1, the whistling boat).** Research converged for a three-machine first release (`research/CONVERGENCE.md`); technology chosen by measurement (`research/TECH_PROTOTYPES.md`); plan written and reviewed (`PLAN.md`, `research/PLAN_REVIEW.md`).

Working mode: serial, in the main session, economical with usage (`DECISIONS.md` #7).

## Done
- Research rounds 1–3 and their analyses; convergence statement.
- Two technology prototypes measured; web stack chosen (TypeScript, Vite, PixiJS 8, Capacitor 8).
- Android SDK at `/opt/android-sdk` in the container (must be reinstalled in a new container; see `prototypes/web/RESULTS.md` for the Maven mirror workaround).
- `PLAN.md` v2 and hostile review.

## Next
1. Game project skeleton under `game/`, simulation core with validation tests.
2. Machine 1 complete (levels 1.1–1.3, art, sound, timeline, notebook, library page, AR/EN, offline). Review against the standard; iterate.
3. Machine 2, then Machine 3 (see `PLAN.md` §3, §9).
4. Release tasks (`PLAN.md` §9 step 5).

## Open problems
- No phone or emulator: real-device frame rate and the APK running on Android cannot be verified here.
- Six of eight reward quotations still need checking against the Berlin manuscript images.
- Usage budget is limited; if it runs out, release fewer complete machines rather than unfinished ones.
