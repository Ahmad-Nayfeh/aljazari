# Technology prototypes — measurements and choice

Date: 2026-12-04. Survey behind the shortlist: `research/round1/E_technology.md`. Full per-prototype write-ups with scripts: `prototypes/web/RESULTS.md`, `prototypes/godot/RESULTS.md`.

## The test

Both stacks implement the same scene from one written contract (`prototypes/web/SIM_SPEC.md`, one arithmetic operation per line): a tank draining through a 6 mm orifice into a second vessel, whose rising water lifts a float that turns a counterweighted lever. Arabic labels in the scene («خزّان الماء», a live read-out «المنسوب: ٤٧٫٩ سم», «الأسطوانة») and an Arabic title. About 150 ornament shapes, animated water, one full-screen paper-grain shader pass. Fixed step 1/120 s, state `[V1, V2, θ, ω]` in 64-bit floats, arithmetic restricted to `+ − × ÷ √`.

Measured with Playwright Chromium 158, viewport 415×923 at device pixel ratio 2.6 (1079×2400), CPU throttled 4×.

## Results

| Metric | Web stack (TypeScript, Vite, PixiJS 8, Capacitor 8) | Godot 4.7.2 (Compatibility renderer, single-threaded web export) |
|---|---|---|
| Web download, brotli | **0.33 MB** (0.21 MB of it is the unsubsetted Amiri font) | 7.32 MB (6.90 MB is the engine) |
| Web download, raw | 0.72 MB | 40.2 MB |
| Cold start, 10 Mbit/s + 40 ms, CPU 4× (median of 5) | **1.07 s** | 10.2 s (another pass: 12.4 s) |
| Warm start, offline (median of 5) | **0.64 s** | 2.32 s |
| Offline after first visit | Yes | **No** — needed a second online visit before offline worked |
| Main-thread CPU per frame at full resolution, CPU 4× (p50 / p95 / p99) | **3.0 / 7.3 / 13.4 ms** | 10.3 / 19.0 / 30.1 ms |
| Same, 64×64 canvas (CPU-only isolation) | 1.4 / 3.2 / 5.5 ms | 7.5 / 11.5 / 17.4 ms |
| Frame rate with a 64×64 canvas, CPU 4× | 59.4 fps | 59.7 fps |
| Simulation pacing when frames are slow | Keeps wall-clock time | Falls behind (caps at 8 ticks per frame) |
| Signed release APK | 3.6 MB (uses the system WebView) | 26.8 MB (arm64 only; engine included) |
| APK build | Needed a Maven mirror workaround; Gradle; Capacitor pinned to 8.6.3 | One editor setting; no Gradle |
| Arabic shaping, RTL, Arabic-Indic digits (screenshots inspected) | Correct | Correct |
| Code written | ≈1,030 lines | ≈1,020 lines |

### Determinism

The same 100,000-step run produced the **same ten FNV-1a state hashes** (final `bdb1b4b4ccc8adfa`) in every implementation tried:

| Implementation | Result |
|---|---|
| Node 22 (V8, x86-64), 3 runs | identical |
| Chromium 158 (V8), 3 runs | identical |
| QuickJS compiled to WebAssembly (an independent JavaScript engine; run by us after the prototypes) | identical |
| Godot native Linux x86-64 (C++ doubles), 3 processes × 3 runs | identical |
| Godot web export (WebAssembly) in Chromium | identical |

So four independent arithmetic implementations agree bit for bit when the simulation is limited to `+ − × ÷ √`.

## What was not measured (and why)

- **GPU cost on a phone.** Headless Chromium rendered with SwiftShader, a CPU rasteriser (renderer string recorded in both RESULTS files). The full-resolution frame rates (6–8 fps in both stacks) measure that rasteriser, not a phone GPU, and are not used in the decision. Only main-thread CPU time and the 64×64 runs are meaningful.
- **Anything on an Android device.** No phone or emulator exists in this environment. Both APKs build, are aligned and pass `apksigner verify`, but neither was installed or launched.
- **Firefox (SpiderMonkey) and Safari (JavaScriptCore).** Not installed here. Determinism in those engines rests on the IEEE-754 guarantee for the five permitted operations plus the four implementations above.
- **ARM determinism.** Not measured in either stack.

## Decision

**The web stack is chosen**: TypeScript, Vite, PixiJS 8 (WebGL2), a DOM layer for the interface, a custom fixed-step simulation, `vite-plugin-pwa`, and Capacitor 8 for the APK.

Reasons, from the measurements:
1. **Download and start-up.** 22× smaller on the web and about ten times faster to a first frame on a throttled connection. The requirement is a small download; Godot's engine alone is 6.9 MB before any content.
2. **Offline.** The web build works offline after one visit, which the product gate requires; the Godot export did not.
3. **CPU headroom.** At 4× throttle the web stack uses under half the 16.7 ms budget at p95; Godot exceeds the budget at p95 before any real game content is added.
4. **Determinism is equal** in both, so it does not separate them.
5. **Arabic is equal** in both for single-line labels. The web stack additionally gets the browser's full text layout for interface text.

Costs accepted with this choice:
- The APK depends on the device's system WebView, so rendering speed on a given phone is not under our control. Mitigation: a quality setting that lowers canvas resolution and turns off the full-screen shader pass; main-thread budget kept under 8 ms at 4× throttle.
- PixiJS text has no right-to-left option; in-canvas Arabic needs direction marks and padding. Mitigation: interface text lives in the DOM; in-canvas labels go through one helper.
- The Android build needs a Maven mirror in this environment and Capacitor pinned to version 8.

## Open risk carried forward

Real-device frame rate is unverified and cannot be verified here. It is listed in `STATE.md` as an open problem, and the release notes must say so plainly.
