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
