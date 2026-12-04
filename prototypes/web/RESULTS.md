# RESULTS — technology prototype 1 (web stack) for «الجزري»

Date: 2026-12-04. Everything below was produced in this container by the scripts in `scripts/`.
Raw outputs: `results-size.json`, `results-start.json`, `results-frames.json`, `hashes.json`,
`state_checkpoints.json`, `screens/`.

**Read this first**

- No phone, emulator or GPU was available. Headless Chromium rendered WebGL2 with **software GL**:
  `ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)`. All rAF / fps figures at full resolution measure SwiftShader's
  CPU rasteriser, **not** a phone GPU. They are not representative of a device. Only the
  "CPU ms" columns (JS sim + scene rebuild + Pixi render submit) and the 64×64 run carry over, and only roughly.
- Only Chromium is installed (`/opt/pw-browsers` has chromium + headless shell only). Firefox and WebKit: **NOT MEASURED**.
- The APKs were built and signature-verified, but **never installed or run** (no device/emulator). No claim is made that the app runs on Android.

Stack actually used: Node 22.23.5, TypeScript 7.0.2, Vite 8.4.1, PixiJS 8.23.0 (WebGLRenderer constructed directly,
WebGPU/canvas renderers not bundled), vite-plugin-pwa 2.0.0 (Workbox generateSW), @fontsource/amiri 5.3.0 (Amiri, OFL, arabic subset, weights 400+700),
Capacitor 8.6.3, AGP 8.13.0, system Gradle 8.14.3, JDK 21, Playwright 1.63.0 / Chromium 158.0.8127.88.

Scene: 164 static vector shapes (146 ornament + 18 apparatus), 2 wave polygons (25 points each) rebuilt per frame, stream, float, lever, counterweight,
3 Pixi `Text` objects, one full-screen fragment-shader pass (paper fibres + grain + vignette) at device resolution with MSAA on the filter target, DOM title.

## 1. Build size  (`node scripts/size.mjs dist`)

PWA build (`npm run build`, base `./`), bytes:

| File | raw | gzip-9 | brotli-11 |
|---|---:|---:|---:|
| `assets/amiri-arabic-400-normal-D0NIBXga.woff2` | 108560 | 108234 | 108055 |
| `assets/amiri-arabic-700-normal-D8FrblyB.woff2` | 99968 | 99474 | 99323 |
| `assets/browserAll-DlTm120N.js` | 43478 | 11098 | 9840 |
| `assets/index-B7mgFl_j.js` | 449415 | 132367 | 109772 |
| `assets/webworkerAll-DGh-yWS9.js` | 28 | 48 | 32 |
| `icon.svg` | 363 | 232 | 204 |
| `index.html` | 1113 | 683 | 467 |
| `manifest.webmanifest` | 311 | 244 | 195 |
| `sw.js` | 1476 | 815 | 706 |
| `workbox-2fbc6a65.js` | 15026 | 5168 | 4669 |
| **TOTAL** | **719738** | **358363** | **333263** |

- Needed before the first frame: `index.html` + `index-*.js` + 2 fonts = 659,056 raw / **317,617 brotli**.
- Fonts are 208,528 bytes (29 % raw, 62 % of the brotli total); woff2 does not compress further. They are un-subsetted "arabic" subsets from @fontsource; subsetting to the glyphs used and dropping one weight was NOT done.
- `browserAll-*.js` (Pixi accessibility/events/DOM extensions, 43 KB raw) is emitted as a lazy chunk and precached but never loaded by this prototype; it could be excluded. Not done.
- JS: 449 KB raw / 110 KB brotli for PixiJS (WebGL only) + app. App code itself is ~10 KB of that (NOT MEASURED precisely).
- APK-mode web assets (`npm run build:apk`, no SW/manifest): 702,726 raw / 352,042 gzip / 327,576 brotli.
- Pass line "≤ 3 MB brotli": met (0.33 MB).

## 2. Cold start, warm start, offline  (`node scripts/measure-start.mjs`)

Conditions: Playwright Chromium headless, viewport 415x923 DPR 2.6, CPU throttle 4x, network 10 Mbit/s / 40 ms (cold), offline (warm); brotli-11 precompressed; sub-path /aljazari/. Metric: `performance.mark('first-interactive-frame')` `startTime` (ms from navigation start), set right after the first
rendered frame with the sim loop running. The font guard waits for both font files before the first frame, so font download is inside this number.
5 repetitions, each in a fresh browser context (empty HTTP cache, no service worker).

| | median | min | max |
|---|---:|---:|---:|
| Cold start (network, empty cache) | **1067.4 ms** | 1016.7 | 1147.1 |
| Warm start, service worker active, **offline** | **639.3 ms** | 601.8 | 692.7 |

| rep | cold ms | warm offline ms | SW controls page | server requests during offline reload | sim running after reload |
|---|---:|---:|---|---:|---|
| 1 | 1119.6 | 692.7 | true | 0 | true |
| 2 | 1067.4 | 601.8 | true | 0 | true |
| 3 | 1016.7 | 666.2 | true | 0 | true |
| 4 | 1147.1 | 639.3 | true | 0 | true |
| 5 | 1025.7 | 609.9 | true | 0 | true |

- Offline (7.5 #6): after one online load, with the context offline, reload starts the game in all 5 repetitions, 0 requests reached the server. **Works** in headless Chromium, served under the sub-path `/aljazari/` from a build with base `./`.
- Caveats: software GL (shader compile and first frame are on the CPU); localhost server; CDP network throttling applies to the page, not to the service worker's own precache fetches; the service worker is registered only after the first frame. An earlier variant that registered it before the first frame measured 1154 ms cold / 733 ms warm (one run of 5).
- Pass lines (cold ≤ 3 s, warm ≤ 1.5 s, emulated): met in this emulation. Real phone: **NOT MEASURED** (no device).
- APK offline launch (`adb install`, airplane mode): **NOT MEASURED** (no device/emulator).

## 3. Frame time  (`node scripts/measure-frames.mjs`)

Viewport 415×923, DPR 2.6 (drawing buffer 1079×2400), 60 s per run, scripted level running in real time (≈7,250 sim steps per run, so the valve events at 2000 and 5000 are inside the window).
"CPU" = time measured with `performance.now()` inside the rAF callback: sim steps, scene rebuild (Graphics clear + re-tessellation of moving parts, text update), `renderer.render()` (Pixi scene traversal + WebGL command submission). It does **not** include GPU/raster time, which in this container is SwiftShader on the CPU, outside the callback.
`performance.now()` is coarsened to 0.1 ms by Chromium, so the sim figures are at the resolution floor. The first frame is excluded.

| Run | frames | avg fps | rAF Δ p50/p95/p99 ms | frames >16.7 / >33.4 ms | sim p50/p95/p99 | scene rebuild p50/p95/p99 | render submit p50/p95/p99 | **CPU total p50/p95/p99** | CPU >8 / >16.7 ms |
|---|---:|---:|---|---|---|---|---|---|---|
| full-res, CPU 4x | 385 | 6.3 | 150 / 183.4 / 233.4 | 385 / 385 | 0 / 0.1 / 0.8 | 0.6 / 1.7 / 4.1 | 2.3 / 6.4 / 11.2 | 3 / 7.3 / 13.4 (max 22.8) | 16 / 1 |
| 64x64 canvas, CPU 4x | 3601 | 59.4 | 16.7 / 16.8 / 16.8 | 1280 / 1 | 0 / 0 / 0.1 | 0.1 / 0.9 / 1.4 | 1.2 / 2.7 / 4.8 | 1.4 / 3.2 / 5.5 (max 18.5) | 13 / 1 |
| full-res, CPU 1x | 455 | 7.5 | 133.3 / 166.6 / 183.4 | 455 / 455 | 0 / 0.1 / 0.1 | 0.1 / 0.3 / 2.2 | 0.5 / 1.7 / 4 | 0.7 / 2.6 / 4.1 (max 8.8) | 1 / 0 |
| 64x64 canvas, CPU 1x | 3589 | 59.1 | 16.7 / 16.7 / 16.8 | 1268 / 3 | 0 / 0 / 0.1 | 0.1 / 0.2 / 0.3 | 0.3 / 0.7 / 1.5 | 0.4 / 0.8 / 1.9 (max 6.4) | 0 / 0 |
| full-res, shader pass off, CPU 4x | 677 | 11.1 | 83.4 / 100.1 / 116.7 | 677 / 677 | 0 / 0.1 / 0.6 | 0.2 / 1.5 / 3.1 | 1.2 / 3.9 / 6.2 | 1.8 / 4.9 / 7.6 (max 11) | 5 / 0 |

Reading:

- **Full resolution: ~6 fps at 4× and ~7.5 fps at 1× CPU throttle — this is the software rasteriser filling 2.6 M pixels with MSAA plus a full-screen noise shader. It says nothing about a phone GPU.** Removing the shader pass roughly doubles the software frame rate (11 fps), which only shows that the pass is fill-rate work.
- 64×64 canvas (same scene, same draw calls, almost no pixels): 59–60 fps, rAF p99 16.8 ms; the ">16.7" count there is vsync jitter of 16.7 vs 16.8 ms, and the single >33 ms frame is a start-up hitch (max 633–717 ms on the second frame: first shader compile / text texture upload).
- CPU work at 4× throttle: p95 3.2 ms / p99 5.5 ms (64×64) and p95 7.3 ms / p99 13.4 ms (full-res, inflated because SwiftShader threads compete for the same 4 cores). Proposed pass line (p95 ≤ 8 ms, p99 ≤ 12 ms): met in the 64×64 run; in the full-res run p95 is met and p99 (13.4 ms) is slightly over, under software-GL contention.
- The sim itself (1–2 steps of 4 state variables per frame) is below the timer resolution; this scene does not stress the sim.
- Real device (7.5 #3b), GPU frame time, thermal behaviour: **NOT MEASURED**.

## 4. Determinism  (`node scripts/determinism-node.mjs`, `node scripts/determinism-browser.mjs`)

Contract: `SIM_SPEC.md`. 100,000 steps, FNV-1a 64 over the 32 little-endian state bytes after every 10,000 completed steps.

| after step | hash |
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

| Engine | runs | runs identical | identical to Node | numeric checkpoints identical |
|---|---:|---|---|---|
| node v22.23.5 (V8 12.4.254.21-node.57) x64 | 3 | true | — | — |
| chromium 158.0.8127.88 (Playwright headless) | 3 (fresh context each) | true | true | true |
| Firefox (SpiderMonkey) | — | **NOT MEASURED** — not installed | | |
| WebKit (JavaScriptCore) | — | **NOT MEASURED** — not installed | | |
| Android WebView | — | **NOT MEASURED** — no device | | |

Node and Chromium are both V8 (12.4 vs 15.8), so this confirms run-to-run and V8-version stability, **not** cross-engine determinism. The browser run uses the Vite/Rolldown-minified bundle and the Node run the unbundled TypeScript, so minification did not change the arithmetic.

State after N completed steps, 17 significant digits (`state_checkpoints.json` also has the exact bit patterns in hex and the derived constants):

| step | V1 (m³) | V2 (m³) | theta (rad) | omega (rad/s) |
|---:|---|---|---|---|
| 1000 | 0.019605810833906990 | 0.00039418916609292850 | -0.34999999999999998 | 0.0000000000000000 |
| 2000 | 0.019162630949396586 | 0.00083736905060334001 | -0.26021429824489989 | 0.017623461473284981 |
| 5000 | 0.019162630949396586 | 0.00083736905060334001 | -0.25976587202110879 | -2.5772624495886039e-15 |
| 10000 | 0.017022726480311733 | 0.0029772735196881670 | 0.34999999999999998 | 0.0000000000000000 |
| 100000 | 0.0000000000000000 | 0.019999999999999896 | 0.34999999999999998 | 0.0000000000000000 |

Events for orientation: float leaves the lower stop during step 1389, reaches the upper stop during step 9259, tank A reaches exactly 0 at step 91970.
100,000 steps take 5–30 ms in Node (first run includes JIT warm-up).
Two parameters were not in the brief and were chosen here; the Godot port must use them: float height `HF = 0.08 m`, `Y0 = y_pivot_ref = 0.06 m` (float bottom above the floor of B at theta = 0). Initial theta = −0.35 (resting on the lower stop).

## 5. Arabic rendering  (`node scripts/screens.mjs` → `screens/`, run log `screens/screens-run.json`)

All screenshots at DPR 2.6, Chromium headless. I looked at each image; this is my own reading, **not a sign-off by a native Arabic reader** (7.5 #5 asks for human sign-off — pending).

| File | What it shows | Judgement |
|---|---|---|
| `scene-start.png`, `scene-step1900.png`, `scene-step7000.png` (+ `-labels` crops) | full scene at steps ≈0 / ≈2000 / ≈7200 | scene complete; stream visible at 7000 (valve open), absent at ≈2000 (closed) |
| in-canvas «خزّان الماء» (Pixi Text, Amiri 700) | | letters joined (خ‍ـز, ز does not join forward, ا‍ن, ا‍ل‍م‍ا, ء isolated); shadda sits above the zay; RTL order correct |
| in-canvas «المنسوب: ٤٧٫٩ سم» (Amiri 400) | live read-out | RTL order correct: label on the right, colon, number, unit «سم» on the left; Arabic-Indic digits; decimal separator U+066B «٫»; digits inside the number run left-to-right as they should (٤٧ then ٫ then ٩) |
| in-canvas «الأسطوانة» | lam-alef test | lam + alef-with-hamza form the ligature; rest joined |
| DOM title «الجزري — نموذج أولي» (`dir=rtl`, Amiri 700) | | correct order and joining |
| `dom-reference.png` | the same three strings as plain DOM text in the same font | canvas and DOM shapes look the same by eye; a pixel diff was NOT done |
| `scene-font-fail-guarded*.png` | font URLs deliberately 404 | guard detects failure, `data-font="fallback"`, everything drawn consistently in the system fallback (a sans face with Arabic coverage in this container), still shaped and ordered correctly; start is not blocked (first frame 327 ms) |
| `scene-font-slow-guarded*.png` | font files delayed 1.5 s | first frame waits for the font (1.82 s), all text in Amiri |
| `scene-font-slow-noguard*.png` | same delay, guard disabled (`?font=noguard`) | **the bug the guard prevents**: static label «خزّان الماء» stays in the fallback sans font forever, while the read-out (re-rendered when its string changes) and the DOM title switch to Amiri → mixed fonts |

Findings:

- PixiJS 8.23 `TextStyle` has no `direction` option and draws on an off-DOM canvas (LTR base direction). The strings are wrapped in U+200F (RLM) so the bidi base direction does not matter; with that, single-line Arabic comes out right. `letterSpacing` must stay 0 (Pixi then issues one `fillText` per line; otherwise it draws character by character and joining breaks) — not tested, known from the Pixi source (`CanvasTextGenerator`).
- Extra `padding` on the text style is needed or marks above/below can be clipped by Pixi's Latin-based height measurement (set to 0.6 × font size; clipping without it NOT TESTED).
- With fast local loading the "no guard" race did not show at all (the font won the race); it only appears with a slow font fetch — i.e. on a real network. The guard is necessary.
- Multi-line wrapping, tashkeel-heavy text, and mixed Arabic + Latin strings: NOT TESTED.

## 6. Android (Capacitor 8.6.3)

| | Result |
|---|---|
| `gradle assembleDebug` | **built**, `android/app/build/outputs/apk/debug/app-debug.apk` = **4,503,465 bytes** (4.29 MiB), 1 m 47 s incl. dependency downloads |
| `gradle assembleRelease` | **built**, unsigned 3,515,823 bytes, 1 m 09 s |
| zipalign + apksigner (throwaway key) | `android/app/build/outputs/apk/release/aljazari-web-release-signed.apk` = **3,559,196 bytes** (3.39 MiB); `apksigner verify`: v2 + v3 OK |
| Installed / launched on a device or emulator | **NOT MEASURED** — none available. Not claimed to run. |
| WebView frame time, determinism hash, offline launch in the APK | **NOT MEASURED** |

Package `com.example.aljazari`, label «الجزري», minSdk 24, target/compile SDK 36, no native libraries. Uncompressed content: `classes.dex` 7.1 MB (Capacitor + AndroidX + Kotlin stdlib; `minifyEnabled false`, the template default — R8 shrinking NOT tried), web assets 0.70 MB.
The throwaway keystore is `/tmp/claude-0/s/391932468014/scratchpad/aljazari-throwaway.jks` (not in the repo; `*.jks`, `*.apk` are git-ignored).

Commands that worked:

```bash
npm run build:apk                         # vite build --mode apk --outDir dist-apk (no service worker)
npx cap init "الجزري" com.example.aljazari --web-dir dist-apk && npx cap add android && npx cap sync android
cd android
ANDROID_HOME=/opt/android-sdk GRADLE_USER_HOME=<scratch>/gradle-home \
  gradle --no-daemon -I ../scripts/android-mirror.init.gradle assembleDebug assembleRelease
zipalign -f -p 4 app-release-unsigned.apk aligned.apk
apksigner sign --ks <scratch>/aljazari-throwaway.jks --ks-key-alias proto ... --out aljazari-web-release-signed.apk aligned.apk
```

Problems hit:

1. `npm i @capacitor/core` now resolves to **9.0.0**; pinned `@8` (8.6.3; `@capacitor/app` 8.1.2) because Capacitor 9 needs a newer Gradle than the installed 8.14.3.
2. First `gradle assembleDebug` **failed: Maven Central (`repo.maven.apache.org`) answered HTTP 429** on many artifacts. Fixed with `scripts/android-mirror.init.gradle`, which rewrites Maven Central repositories to `https://maven-central.storage-download.googleapis.com/maven2/`. (The init script proposed in E_technology 7.3 was not used as written; this one rewrites existing repositories instead of adding new ones.)
3. The Gradle wrapper was not used (its distribution URL redirects to github.com); system `gradle` 8.14.3 matches the wrapper version.
4. Capacitor 8's template sets `compileSdk/targetSdk = 36`, the container had only platform 35. AGP downloaded and installed **`platforms;android-36` into `/opt/android-sdk`** by itself (licence already accepted). This is a change outside the prototype folder. Build-tools 35.0.0 (AGP 8.13's default) was sufficient.
5. Gradle caches were put in the scratchpad (`GRADLE_USER_HOME`), not in `~/.gradle`.
6. No edits to the generated `android/` project were needed. Capacitor's own `android/.gitignore` already excludes the copied web assets.

## 7. Effort notes

Lines (`wc -l`): sim 175, renderer + app 471 (`main.ts` 99, `scene.ts` 235, `ornaments.ts` 90, `font.ts` 45, env 2), HTML 26, Vite config 42, measurement scripts 296 (+17 Gradle init), `SIM_SPEC.md` 217. Total hand-written ≈ 1,030 lines of code + the spec.
Time: one agent session, roughly an hour of wall-clock including all builds and the ~6 minutes of frame runs. Person-hours for a human: NOT MEASURED.

Pain points, in the order met:

- **Pixi Text and RTL**: no `direction` in `TextStyle`; needs RLM wrapping and manual padding. Workable for scene labels; confirms "DOM for real UI text".
- **Font guard**: must be written by hand (FontFace + `document.fonts.load` + timeout + late restyle). Easy, but the failure is invisible in local testing.
- **Pixi filter defaults**: a `Filter` renders at resolution 1 without MSAA unless `resolution` and `antialias: 'on'` are set — at DPR 2.6 the whole scene would be blurred. The full-screen pass means the scene is rendered to an off-screen target first; its GPU cost on a phone is NOT MEASURED.
- **Pixi bundle**: constructing `WebGLRenderer` directly and importing `pixi.js/graphics|text|filters` keeps WebGPU out, but an unused 43 KB extension chunk still gets emitted; finer tree-shaking needs more work. Size versus the default `Application` + `autoDetectRenderer` path was NOT MEASURED.
- **No art pipeline**: all 164 shapes are code. A real SVG → geometry step is still to be built and its cost is unknown.
- **Per-frame Graphics rebuild** (clear + re-tessellate water, lever, float): 0.1–0.6 ms p50 here; fine for this scene, would need meshes/transform-only updates for a full level.
- **TypeScript 7 / Node type stripping**: the sim is imported unbundled by Node, which requires erasable-only syntax (`erasableSyntaxOnly`); one constructor parameter property had to be rewritten.
- **PWA**: `base: './'` with relative `start_url/scope` and `navigateFallback: 'index.html'` worked under a sub-path at first attempt. Registering the service worker before the first frame made precaching compete with start-up; moved to after the first frame.
- **Android**: the three environment problems in section 6; nothing Capacitor-specific went wrong, but nothing could be run.
- **Measurement limits**: software GL makes every GPU-side number meaningless; a real phone is required before choosing a stack on performance.

## Not measured — summary

| Item | Reason |
|---|---|
| Real-device frame time / thermal (7.5 #3b), GPU cost of the shader pass | no device, software GL only |
| Firefox and WebKit determinism | browsers not installed; instruction was not to install |
| Android WebView determinism, APK launch, APK offline start | no device/emulator |
| Native-reader sign-off and pixel diff for Arabic text | only my own visual check |
| R8-minified APK size, subsetted-font build size | not attempted |
| Lighthouse / installability check | not attempted |
