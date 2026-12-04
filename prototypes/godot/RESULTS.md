# Prototype 2 — Godot 4.7.2 — measured results

Date: 2026-12-04. Machine: Linux x86_64 cloud container, 4 vCPU, **no GPU, no Android device or emulator**.
Engine: `Godot_v4.7.2-stable_linux.x86_64` (`4.7.2.stable.official.ed1daf0bf`), Compatibility renderer, GDScript only.
Browser: Playwright headless Chromium 158.0.8127.88.

Everything below is measured in this container unless marked **NOT MEASURED**.
Raw data: `sizes.json`, `hashes.json`, `state_checkpoints.json`, `results/*.json`. Scripts: `tools/`.

## 0. Summary

| Metric | Result |
|---|---|
| Web export total (15 files) | 40,171,701 raw / 10,579,863 gzip-9 / **7,316,492 brotli-11** |
| of which `index.wasm` | 39,514,754 / 10,153,810 / 6,902,599 |
| Bytes transferred on a cold load (brotli) | 7,216,454 |
| APK, arm64-v8a only | debug 28,640,677 B; **release 26,825,670 B** (signed, verified) |
| Cold start, 10 Mbit/s + 40 ms, CPU 4× (median of 5) | **10.16 s** (an earlier pass of the same test gave 12.38 s) |
| Cold start, no network throttle, CPU 4× (median of 5) | 4.52 s |
| Warm start, offline via service worker, CPU 4× (median of 5) | **2.32 s** |
| Offline works after | the **second** online visit, not the first |
| Main-thread CPU per frame, CPU 4×, 64×64 canvas | p50 7.5 / p95 11.5 / p99 17.4 ms |
| Main-thread CPU per frame, CPU 4×, 1078×2399 canvas | p50 10.3 / p95 19.0 / p99 30.1 ms |
| rAF delta, CPU 4×, 1078×2399 canvas | p50 133 / p95 150 / p99 200 ms (software GL — not representative) |
| Determinism, Linux headless vs web export | identical, 9 + 6 runs |
| Determinism, Godot vs web-stack prototype | **bit-for-bit identical** (10 hashes, 5 checkpoints) |
| Arabic rendering | correct on inspection (section 5) |
| Android export headless | worked; **not run on any device** |

Against the pass lines proposed in `E_technology.md` 7.5: web size ≤ 3 MB brotli **fails** (7.3 MB);
cold ≤ 3 s **fails** (10.2 s); warm ≤ 1.5 s **fails** (2.3 s); CPU work p95 ≤ 8 ms / p99 ≤ 12 ms at 4×
**fails** (11.5 / 17.4 ms in the CPU-only run); determinism **passes**.

## 1. Build size

Web export, single-threaded (`variant/thread_support=false`), PWA enabled. `node tools/sizes.mjs`
(Node zlib: gzip level 9; brotli quality 11, lgwin 24).

| File | raw | gzip-9 | brotli-11 |
|---|---:|---:|---:|
| `index.144x144.png` | 10,417 | 10,440 | 10,421 |
| `index.180x180.png` | 14,473 | 14,496 | 14,477 |
| `index.512x512.png` | 52,393 | 51,481 | 51,412 |
| `index.apple-touch-icon.png` | 14,473 | 14,496 | 14,477 |
| `index.audio.position.worklet.js` | 2,973 | 1,168 | 895 |
| `index.audio.worklet.js` | 7,298 | 2,195 | 1,820 |
| `index.html` | 5,559 | 2,268 | 1,751 |
| `index.icon.png` | 5,713 | 5,736 | 5,717 |
| `index.js` | 279,815 | 68,917 | 59,854 |
| `index.manifest.json` | 356 | 239 | 184 |
| `index.offline.html` | 971 | 587 | 377 |
| `index.pck` | 235,220 | 232,421 | 231,358 |
| `index.png` | 21,443 | 19,459 | 19,366 |
| `index.service.worker.js` | 5,843 | 2,150 | 1,784 |
| `index.wasm` | 39,514,754 | 10,153,810 | 6,902,599 |
| **total** | **40,171,701** | **10,579,863** | **7,316,492** |

- The four files needed to start (`html`, `js`, `wasm`, `pck`): 40,035,348 raw / 10,457,416 gzip / 7,195,562 brotli.
- `index.wasm` is 94 % of the brotli total. It is the stock template; the project's own content is the 235 KB `.pck`.
- The `.pck` barely compresses because 208 KB of it is the imported Amiri font, which Godot already stores compressed.
- Size reduction by compiling a custom template (disabling 3D, unused modules): **NOT MEASURED** — needs the
  engine source and an Emscripten toolchain, neither set up here.

APK (arm64-v8a only, non-Gradle export = repacked official template):

| APK | bytes | notes |
|---|---:|---|
| `build/android/aljazari-godot-debug.apk` | 28,640,677 | signed with Godot's auto-generated debug keystore |
| `build/android/aljazari-godot-release.apk` | 26,825,670 | signed with the throwaway keystore |

Inside the release APK: `libgodot_android.so` 71,114,944 B uncompressed, `classes.dex` 5,135,696 B,
`libc++_shared.so` 1,374,336 B. minSdk 24, targetSdk 36.

## 2. Start-up time

`node tools/measure.mjs cold|warm`. Server: `tools/serve.mjs`, precompressed brotli-11. Viewport 415×923,
DPR 2.6, `Emulation.setCPUThrottlingRate {rate: 4}`. Time = `performance.now()` (relative to navigation
start) when the game emits `performance.mark('first-interactive-frame')` through `JavaScriptBridge.eval`,
which happens after the second `RenderingServer.frame_post_draw`. The sim had completed 16 steps at that
point in every run.

| Scenario | runs (ms) | median |
|---|---|---:|
| **Cold**: fresh browser per run, 10 Mbit/s + 40 ms latency, CPU 4× | 9870, 10401, 10155, 10011, 10217 | **10,155 ms** |
| Cold, no network throttle (localhost), CPU 4× | 4356, 4450, 4536, 4559, 4522 | 4,522 ms |
| **Warm / offline**: service worker active, `context.setOffline(true)`, CPU 4× | 2431, 2238, 2318, 2285, 2331 | **2,318 ms** |

- In the throttled cold run the wasm finished downloading at about 6.4 s; the remaining ~3.7 s is compile,
  engine init and first frame. So roughly 60 % of cold start is the 6.9 MB download at 10 Mbit/s.
- Run-to-run spread between sessions is real: an earlier pass of the identical cold test (previous build,
  same sizes) gave 12,327 / 12,377 / 12,788 / 13,198 / 12,253 ms (median 12,377 ms) and warm 2,864 ms.
  Another prototype was being built and measured on the same 4 vCPUs at the time. Treat the cold number
  as 10–12.5 s.
- **Offline does not work after one visit.** After the first online load the service worker cache held only
  7 files (`html`, `js`, offline page, icons, worklets); `index.wasm` and `index.pck` were absent, the page
  was not controlled by the worker, and an offline reload showed Godot's "You are offline" page. After a
  second online load the cache held 9 files including wasm and pck and offline reloads worked 5 out of 5.
  This is stock Godot service-worker behaviour, observed, not changed.
- CDP CPU throttling slows the main thread only; a real mid-range phone also has slower wasm compilation
  on background threads. Real-device start-up: **NOT MEASURED** (no device).

## 3. Frame time

`node tools/measure.mjs frames <full|tiny> 60`, 60 s recording starting 2 s after the first frame.

**WebGL renderer string:** `ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)`,
`WebGL 2.0 (OpenGL ES 3.0 Chromium)`. This is a **software rasteriser**: the rAF numbers at full resolution
measure SwiftShader filling 2.6 million pixels on a CPU, and say nothing about a phone GPU.

Columns: *rAF delta* = time between animation frames. *Main-loop callback* = duration of Godot's
`requestAnimationFrame` callback, measured by wrapping rAF in the page — one whole engine iteration on the
main thread (sim, scripts, canvas batching, GL command submission; not GPU-side rasterisation).

| Run | canvas | CPU | rAF delta p50 / p95 / p99 (ms) | fps | main-loop callback p50 / p95 / p99 / max (ms) | callbacks > 16.7 ms / > 33.4 ms |
|---|---|---:|---|---:|---|---|
| full | 1078×2399 | 4× | 133.3 / 150.0 / 200.0 | 7.7 | 10.3 / 19.0 / 30.1 / 47.8 | 34 / 4 of 491 |
| tiny | 64×64 | 4× | 16.7 / 16.8 / 16.8 | 59.7 | 7.5 / 11.5 / 17.4 / 43.5 | 42 / 4 of 3697 |
| full | 1078×2399 | 1× | 100.0 / 116.7 / 133.3 | 9.7 | 4.4 / 6.7 / 9.5 / 14.4 | 0 / 0 of 602 |
| tiny | 64×64 | 1× | 16.7 / 16.8 / 16.8 | 60.0 | 3.4 / 4.6 / 6.8 / 31.4 | 7 / 0 of 3717 |

rAF deltas above 20 ms in the tiny runs: 19 of 3641 at 4×, 3 of 3658 at 1×. (The ">16.7 ms" count for rAF
deltas in the JSON is not meaningful: deltas alternate 16.6/16.7/16.8.)

Godot's own numbers for the same runs (`results/frames_*.json`):

| Run | GDScript per frame (sim + `_process` + `_draw`) p50 / p95 / p99 | sim alone p95 | `Performance.TIME_PROCESS` p50 / p95 | draw calls |
|---|---|---:|---|---:|
| full, 4× | 1.9 / 4.3 / 7.1 ms | 0.8 ms | 14.9 / 28.3 ms | 278 |
| tiny, 4× | 1.4 / 2.7 / 4.8 ms | 0.4 ms | 15.9 / 34.2 ms | 288 |
| full, 1× | 0.4 / 0.8 / 1.6 ms | 0.1 ms | 5.7 / 9.3 ms | 278 |
| tiny, 1× | 0.3 / 0.6 / 0.9 ms | 0.1 ms | 6.4 / 26.5 ms | 288 |

- `Performance.TIME_PROCESS` is refreshed once per second and behaves as the worst process step of the last
  second, not a per-frame value (its p50 exceeds the frame interval in the 60 fps run). Use the callback
  column for per-frame CPU.
- Of the ~7.5 ms per frame at 4×, GDScript is ~1.4 ms; the rest is engine work for 662 canvas objects and
  ~280 draw calls. The scene redraws the whole machine with immediate-mode `draw_*` calls each frame and the
  antialiased lines are not batched together; no optimisation was attempted.
- **Side effect seen at low frame rate:** Godot caps a frame at `max_physics_steps_per_frame` (8) physics
  ticks. At 7.7 fps the sim advanced 4008 steps in ~64 s instead of ~7700, i.e. it ran in slow motion. The
  state stays deterministic, but wall-clock pacing is not guaranteed below 15 fps.
- Real-device frame time (7.5 #3b), GPU cost of the full-screen shader, shader-compile stutter on a phone:
  **NOT MEASURED**.

## 4. Determinism

Sim: `sim.gd`, a line-by-line port of `../web/SIM_SPEC.md` (v1, md5 `01e988b0…`), one arithmetic operation per
statement, only `+ − × ÷ sqrt`, state in a `PackedFloat64Array`. 100,000 steps, FNV-1a 64 over the 32
little-endian state bytes every 10,000 steps.

| Target | runs | identical within target |
|---|---|---|
| Linux editor binary, `--headless --script res://det_run.gd` | 3 processes × 3 runs = 9 | yes |
| Web export (wasm) in headless Chromium 158, `index.html?det=1` | 2 page loads × 3 runs = 6 | yes |
| Linux vs web export | | **identical** (hashes and checkpoint bit patterns) |

| step | hash |
|---:|---|
| 10000 | `f36c45517a3773e7` |
| 20000 | `72f7f1e8369800ca` |
| 30000 | `1b87e682e35463a3` |
| 40000 | `00f0b62c059c0619` |
| 50000 | `c0132c42e01deb93` |
| 60000 | `9cdb5f62f6aebfd9` |
| 70000 | `debcd0eb16b31ce3` |
| 80000 | `502b60051f6c43e6` |
| 90000 | `61927573bc026308` |
| 100000 | `bdb1b4b4ccc8adfa` |

State checkpoints (17 significant digits; full hex in `state_checkpoints.json`):

| step | V1 | V2 | theta | omega |
|---:|---|---|---|---|
| 1000 | 0.019605810833906990 | 0.00039418916609292850 | -0.34999999999999998 | 0.0000000000000000 |
| 2000 | 0.019162630949396586 | 0.00083736905060334001 | -0.26021429824489989 | 0.017623461473284981 |
| 5000 | 0.019162630949396586 | 0.00083736905060334001 | -0.25976587202110879 | -2.5772624495886039e-15 |
| 10000 | 0.017022726480311733 | 0.0029772735196881670 | 0.34999999999999998 | 0.0000000000000000 |
| 100000 | 0.0000000000000000 | 0.019999999999999896 | 0.34999999999999998 | 0.0000000000000000 |

**Comparison with the web-stack prototype** (`../web/hashes.json`, `../web/state_checkpoints.json`, produced
by Node v22.23.5 and Chromium 158): all 10 hashes equal, all 5 checkpoints equal as bit patterns and as
decimal strings, all 9 derived constants equal. **The two stacks agree bit-for-bit.**

Notes:
- GDScript parsed all 19 decimal literals of the spec to the same doubles as JavaScript (checked by hex,
  `primary_constants_as_parsed_by_gdscript`). This was a risk: Godot uses its own number parser.
- GDScript has no `%.17g`. The engine emits bit patterns as hex; `tools/det_collect.mjs` prints the decimals.
- The FNV offset basis `0xcbf29ce484222325` exceeds the signed 64-bit range, so it is written as
  `-3750763034362895579`; multiplication wraps as required.
- Speed: 100,000 steps take ~93 ms on Linux and ~110 ms in wasm (GDScript VM). The same loop in Node is
  reported as 4–5 ms in `../web/hashes.json`.
- Firefox, WebKit: **NOT MEASURED** (only Chromium used here).
- **Android native (ARM64) build: NOT MEASURED** — no device or emulator. This is the case where
  `E_technology.md` 6.1 expects a possible difference (FMA contraction), so the cross-platform claim for
  Godot remains open exactly where it matters.

## 5. Arabic rendering

Font: **Amiri Regular**, SIL OFL 1.1, 385,840 B TTF, fetched from
`https://fonts.gstatic.com/s/amiri/v30/J7aRnpd8CGxBHqUp.ttf` (URL taken from
`https://fonts.googleapis.com/css2?family=Amiri:wght@400`); sha256 `7f19c4a5…f220e3`. Licence text in
`fonts/OFL-Amiri.txt` (copied from the `@fontsource/amiri` 5.3.0 npm tarball, which itself ships only
WOFF/WOFF2 subsets, so it was not used for the font file).

Screenshots at DPR 2.6 (canvas 1078×2399): `screens/full.png`, `screens/labels.png`, `screens/title.png`,
`screens/labels_small.png`. I inspected all four:

| Check | Result |
|---|---|
| Joined forms | Correct in every label: «الجزري», «نموذج», «خزّان», «المنسوب», «العائمة» |
| Shadda | «خزّان»: shadda sits above the zay. «الثِّقل»: shadda with the kasra placed beneath it, above the letter (normal Amiri behaviour) |
| Lam-alef | «الأسطوانة» shows the لأ ligature with hamza |
| RTL order | Title reads «الجزري — نموذج أولي» right to left, dash in the right place. Read-out reads label, number, unit from the right |
| Digits | Arabic-Indic «٤٨٫٩»; the decimal separator U+066B renders as Amiri's comma-shaped glyph |
| Sharpness | Crisp at DPR 2.6 with `canvas_items` stretch; no blur from upscaling |
| HTML title | `document.title` = «الجزري — نموذج أولي» |

Caveats:
- The digits are converted by a 10-line GDScript function, not by Godot's locale numeral system, so the
  result does not depend on the browser locale.
- "Include Text Server Data" (ICU break data, +4.8 MB raw) was left **off**; these single-line labels render
  correctly without it. Multi-line Arabic paragraph breaking: **NOT MEASURED**.
- Visual diff against a DOM reference and the "font not loaded" screenshot from 7.5 #5: **NOT DONE**. The
  font is inside the `.pck`, so there is no separate font-loading race to guard.
- Review was by me from screenshots; a native reader's sign-off is still needed.

## 6. Android export

Worked headlessly, both variants, about 11 s each:

```
godot --headless --export-debug   "Android" build/android/aljazari-godot-debug.apk
godot --headless --export-release "Android" build/android/aljazari-godot-release.apk
```

What was needed:
1. `android_debug.apk` and `android_release.apk` templates (232 MB together) in
   `~/.local/share/godot/export_templates/4.7.2.stable/`.
2. One editor setting: `export/android/android_sdk_path = "/opt/android-sdk"` in
   `~/.config/godot/editor_settings-4.7.tres` (the file name in `E_technology.md` 7.4 was right). The default was
   `/root/Android/Sdk`. `java_sdk_path` was auto-detected as JDK 21.
3. Godot created its own debug keystore on first run (`~/.local/share/godot/keystores/debug.keystore`);
   the `keytool` step for a debug keystore in 7.4 is unnecessary.
4. Release keystore passed by environment variables `GODOT_ANDROID_KEYSTORE_RELEASE_PATH/_USER/_PASSWORD`.
   The throwaway keystore lives in the session scratchpad, not in the repo.
5. `rendering/textures/vram_compression/import_etc2_astc=true` in `project.godot`.
6. No Gradle, no Maven access, no NDK.

Messages that did not block: `Could not find version of build tools that matches Target SDK, using 35.0.0`
(target SDK is 36, installed build-tools are 35.0.0; `build-tools;35.0.1` from the docs was not needed) and
`cannot connect to daemon at tcp:5037` (adb, irrelevant without a device).

Verification done: `apksigner verify` passes for both (v2 + v3 schemes; release signer
`CN=aljazari prototype throwaway`), `zipalign -c 4` passes, `aapt2 dump badging` shows package
`org.aljazari.proto.godot`, label «الجزري», native-code `arm64-v8a`, portrait.

**Not verified: that the APK installs, starts, renders or keeps the same hashes on Android.** No device or
emulator is available. AAB / Gradle build: **NOT MEASURED**.

## 7. Effort notes

Lines written (1,022 total):

| Part | lines |
|---|---:|
| `sim.gd` (spec port + hash) | 186 |
| `main.gd` (scene, labels, instrumentation) | 279 |
| `ornaments.gd` (150 static shapes, counted at run time) | 89 |
| `det_core.gd` + `det_run.gd` | 54 |
| `paper.gdshader` | 33 |
| `main.tscn`, `project.godot`, `export_presets.cfg` | 138 |
| `tools/` (build, serve, sizes, shot, measure, det_collect) | 243 |

Toolchain downloads:

| Item | bytes |
|---|---:|
| Editor `Godot_v4.7.2-stable_linux.x86_64.zip` (146 MB unpacked) | 77,860,424 |
| `web_nothreads_release.zip` + `web_nothreads_debug.zip` | 20,432,478 compressed in the archive |
| `android_release.apk` + `android_debug.apk` | 229,784,476 compressed in the archive |
| Amiri TTF | 385,840 |
| **Total fetched** | **≈ 328 MB** (instead of 1.28 GB for the whole template archive) |

The Android SDK (590 MB on disk, platform 35 + build-tools 35.0.0) was already installed and is not counted.
The debug templates were fetched but only the Android debug one was used; a release-only setup needs ≈ 192 MB.

What went smoothly:
- The download URLs and the range-request script from 7.1/7.4 worked unchanged.
- Web and Android exports worked on the first attempt from hand-written `export_presets.cfg`; each takes
  4–11 s.
- Arabic shaping, RTL and the PWA option needed no workarounds.
- The sim port matched the reference hashes on the first run.

Pain points:
- `export_presets.cfg` and editor settings had to be written by hand; there is no CLI to create a preset.
- `--import` scans the whole project folder: it imported screenshots and the previous web export and
  left `*.import` files in `build/web` and `screens/`. Fixed with empty `.gdignore` files in `build/`,
  `screens/`, `tools/`, `results/`. The measured `.pck` was exported before that fix; the size table above
  excludes the stray `.import` files.
- `Performance.TIME_PROCESS` is not a per-frame value; per-frame CPU had to be measured from JavaScript.
- No `%.17g` in GDScript, and 64-bit hex constants above `INT64_MAX` cannot be written directly.
- ES-module scripts cannot import the globally installed Playwright by name; `createRequire` was needed.
- The service worker only makes the game offline-capable from the second visit.
- Frame delta is capped at 8 physics ticks, so a slow device runs the sim in slow motion.
- The scene is built in code; the editor's visual tools were not exercised at all (headless container),
  so this prototype says nothing about the art workflow in the editor.

Hours: about 45 minutes of agent wall-clock time for everything, including measurement runs. Not comparable
with human hours.

## 8. How to reproduce

```bash
export KS=/path/outside/repo/throwaway-release.keystore      # see tools/build.sh for the keytool line
tools/build.sh                                               # import, web export, sizes.json, both APKs
node tools/serve.mjs 8792 &                                  # static server with brotli
node tools/measure.mjs det && node tools/det_collect.mjs     # hashes.json, state_checkpoints.json, comparison
node tools/measure.mjs cold; NONET=1 node tools/measure.mjs cold; node tools/measure.mjs warm
node tools/measure.mjs frames full 60; node tools/measure.mjs frames tiny 60
node tools/shot.mjs 14000                                    # screens/*.png
```
