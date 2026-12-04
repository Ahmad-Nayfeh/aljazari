# E. Technology research — «الجزري» (round 1)

Date of research: 2026-12-04. Author: technology researcher agent.

**Evidence labels used throughout**

- **[MEASURED]** — I ran the command in this container today and read the result.
- **[DOC]** — read today from the official documentation / registry page cited.
- **[SEARCH]** — from a web search result summary today (secondary; lower confidence).
- **[PRIOR]** — from my background knowledge, NOT re-verified today. Treat as a hypothesis to test in the prototype.
- **UNCERTAIN** — I could not establish it; do not rely on it.

> Research limitation: the web-search tool hit a usage limit part-way through the session (it later resumed, and the most important gaps were then closed). Android WebView behaviour, parts of C, and D(3)–D(5) still lean more on [PRIOR] than I wanted. Every such claim is labelled, and section 8 lists what remains open. All version numbers, sizes and download URLs in sections 1, 2 and 7 are [MEASURED].

---

## 0. Executive summary

1. **Recommended #1 — Web stack: TypeScript + Vite + PixiJS v8 (WebGL2) + DOM overlay for Arabic UI + custom deterministic simulation (no physics library at first; Planck.js if balls need it) + vite-plugin-pwa (Workbox) + Capacitor 8 for the APK.** It is the only candidate that plausibly meets the "few MB" budget: PixiJS full bundle is 203 KB brotli, versus 6.9 MB brotli for the Godot web engine alone, before any game content.
2. **Recommended #2 — Godot 4.7.2 (Compatibility renderer, single-threaded web export, built-in PWA option, native Android export).** Strongest tooling, native Android performance and real HarfBuzz shaping in the official web template, but it misses the size target by roughly 3× before content, and web cold-start on a mid-range phone is the main risk.
3. Both must be prototyped with the same scene (section 7) because the two decisive unknowns — real frame times on a Snapdragon 680 / Helio G85 class device, and cold-start time — cannot be established from documents.
4. Determinism is achievable in both, but only if the simulation avoids platform math libraries for transcendental functions. In JS: `+ − × ÷ Math.sqrt` are exact by specification; `Math.sin/cos/exp/log/pow` are not. In Godot: the engine's own physics is not cross-platform deterministic, and C++ compilers may contract `a*b+c` into FMA on ARM64, so a custom fixed-point or carefully written simulation is needed there too.

---

## 1. Current versions (all checked today)

| Item | Version | Evidence |
|---|---|---|
| Godot stable | **4.7.2-stable** (4.8 is at rc1) | [MEASURED] `godotengine.org/download/archive/` lists `4.7.2-stable`, `4.8-rc1` |
| PixiJS | **8.23.0** (modified 2026-11-30) | [MEASURED] `npm view` |
| Phaser | **4.2.1** | [MEASURED] `npm view` |
| three | 0.187.0 | [MEASURED] |
| canvaskit-wasm | 0.42.0 | [MEASURED] |
| planck | 1.5.1 | [MEASURED] |
| @dimforge/rapier2d(-deterministic) | 0.21.0 | [MEASURED] |
| matter-js | 0.20.0 (last modified 2024-06 — effectively unmaintained) | [MEASURED] |
| box2d3-wasm (Box2D v3 WASM build) | 6.0.0 | [MEASURED] |
| Vite | **8.4.1** (engines: node `^20.19.0 \|\| >=22.12.0`) | [MEASURED] |
| vite-plugin-pwa | **2.0.0** (peer: vite ^3…^8, workbox-build ^7.4.1) | [MEASURED] |
| workbox-build / workbox-window | 7.4.1 | [MEASURED] |
| Capacitor | **9.0.0 published today (2026-12-04)**; `latest-8` = **8.6.3** | [MEASURED] `npm view @capacitor/cli dist-tags` |
| @bubblewrap/cli | 1.28.1 | [MEASURED] |
| Vitest | 5.1.2 | [MEASURED] |
| Playwright | 1.65.2 | [MEASURED] |
| TypeScript | 7.0.2 | [MEASURED] |
| Lighthouse | 13.7.0 | [MEASURED] |
| Android cmdline-tools | 24.0 = `commandlinetools-linux-17093898_latest.zip` | [MEASURED] parsed `dl.google.com/android/repository/repository2-3.xml` |
| Android platforms available | up to `android-37.x`; `android-36` present | [MEASURED] same XML |
| Container | Node v22.23.5, JDK 21.0.13, Gradle 8.14.3, `keytool` present; no `sdkmanager`/`adb`/`apksigner`; no `ANDROID_HOME` | [MEASURED] |

**Capacitor version decision.** Capacitor 9.0.0 requires Node ≥ 24, AGP 9.4.1, Gradle wrapper 9.8.2, minSdk 26, compileSdk/targetSdk 37, Android Studio 2026.1.4 [DOC: capacitorjs.com/docs/next/updating/9-0; MEASURED `npm view @capacitor/cli@9 engines` → `>=24.0.0`]. It was published hours ago. **Capacitor 8.6.3** requires Node ≥ 22 [MEASURED], and its Android library pins AGP 8.13.0, compileSdk 36, targetSdk 36, minSdk 24, Java 21, androidx.webkit 1.14.0 [MEASURED: `@capacitor/android@8.6.3/capacitor/build.gradle` read from jsDelivr]. The container's Node 22 / JDK 21 / Gradle 8.14.3 match Capacitor 8 exactly. → **Use Capacitor 8.6.3 for the prototype**; revisit 9.x once it has a few patch releases.

---

## 2. Measured sizes

All compressed with `gzip -9` and brotli quality 11 in this container. [MEASURED]

### 2.1 Godot 4.7.2 official web export template (`web_nothreads_release.zip`, extracted from the official `export_templates.tpz` by HTTP range requests)

| File | Raw | gzip -9 | brotli 11 |
|---|---:|---:|---:|
| `godot.wasm` | 39,514,754 | 10,084,297 | **6,902,599** |
| `godot.js` | 279,815 | 68,400 | 59,854 |
| `godot.service.worker.js`, audio worklets, html | ≈ 21 KB | — | — |
| `icudt_godot.dat` (optional ICU break-iterator data, shipped only if "Include Text Server Data" is enabled) | 4,797,472 | — | 2,821,420 (deflate, as stored in the tpz) |

- The official web template **does contain HarfBuzz** — `strings godot.wasm` shows `HarfBuzz text shaping library` and a reference to `res://icudt_godot.dat`. So TextServerAdvanced is in the stock web template and Arabic shaping works without a custom engine build. [MEASURED]
- Engine-only download is therefore **≈ 7.0 MB brotli / 10.2 MB gzip** before the `.pck` (game content). The "few MB" target is missed by the stock template.
- A custom-compiled template (`optimize=size_extra`, `disable_3d=yes`, `disable_advanced_gui=yes`, build profile, `lto=full`, unused modules off) reduces this. The docs give tiers, not numbers ("Disabling 3D … about 15%") [DOC]. Community reports of 2D-only builds [PRIOR] land around 3–5 MB brotli **while keeping the advanced text server**, which is the largest remaining module and cannot be dropped for Arabic ("Right-to-left typesetting and complex scripts, required to write languages such as Arabic and Hebrew" are advanced-only [DOC]). The exact figure is **UNCERTAIN** and compiling the template needs Emscripten plus ≥ 8–12 GB RAM for LTO [DOC]. Emscripten SDK is distributed via GitHub/Google storage — reachability from this container not tested.

### 2.2 Web-stack libraries (single-file minified builds from jsDelivr; tree-shaken app bundles will be smaller)

| Library | Raw | gzip -9 | brotli 11 |
|---|---:|---:|---:|
| PixiJS 8.23.0 `dist/pixi.min.mjs` (everything: WebGL + WebGPU + Canvas renderers, all features) | 913,218 | 255,157 | **203,183** |
| Phaser 4.2.1 `dist/phaser.min.js` | 1,375,976 | 352,227 | 282,694 |
| three 0.187.0 `three.module.min.js` (+ `three.core.min.js`) | 392,177 (+422,062) | 89,390 (+105,278) | 74,029 (+85,146) |
| CanvasKit 0.42.0 `canvaskit.wasm` + `.js` | 7,317,345 + 120,877 | 2,939,182 + 37,328 | **2,275,862** + 32,993 |
| Planck 1.5.1 `planck.min.js` | 297,211 | 54,798 | **45,548** |
| Matter 0.20.0 `matter.min.js` | 83,476 | 25,784 | 22,716 |
| Rapier2D 0.21.0 wasm (`rapier2d`) | 2,404,467 | 906,361 | 673,073 |
| Rapier2D 0.21.0 wasm (`rapier2d-deterministic`) | 2,436,321 | 919,145 | **681,486** |
| box2d3-wasm 6.0.0 `Box2D.compat.wasm` (+ ~100 KB JS glue) | 611,964 | not measured | not measured |

Reading: a PixiJS + Planck game shell is **≈ 250 KB brotli** before art, fonts and audio; a Rapier-based one ≈ 900 KB. An Arabic font subset (e.g. an OFL Naskh face, WOFF2) is typically 60–150 KB per weight [PRIOR]. That leaves most of a 3 MB budget for art and audio.

---

## 3. Candidate A — Godot 4.7.2

### 3.1 Web export facts [DOC: docs.godotengine.org "Exporting for the Web", 4.7]

- **Renderer:** web is WebGL 2.0 only, Compatibility renderer only. Forward+/Mobile are unsupported; WebGPU is not supported officially.
- **Threads:** single-threaded export exists since 4.3 and "is the preferred and now default way to export your games on the Web". Threads are optional and require `Cross-Origin-Opener-Policy: same-origin` + `Cross-Origin-Embedder-Policy: require-corp` and a secure context. So on plain static hosting under the Next.js site, the single-threaded build needs **no special headers**.
- **PWA:** export option "Progressive Web App > Enable" installs a service worker for offline loading after first visit, manifest/icons, optional offline page; it can also inject COOP/COEP via the service worker for threaded builds. The docs warn that browsers may evict the cache.
- **Safari/iOS:** "Safari has WebGL 2.0 issues that other browsers don't have"; docs recommend Chromium/Firefox, while noting that single-threaded export "works very well on macOS and iOS too". Not a hard requirement for this project (Android + PWA), but an iPhone PWA user is a foreseeable visitor.
- **Mobile web performance:** docs state CPU/GPU performance "is at a premium" on mobile and more so on web because it is WebAssembly.
- **Audio:** default since 4.3 is **Sample** playback through Web Audio (low latency without threads; no AudioEffects, no procedural audio). **Stream** mode gives full features but adds latency, "especially when thread support is disabled". Autoplay needs a user gesture.
- **GDExtension on web** requires the dlink templates and cross-origin isolation — relevant if a native deterministic sim library were considered; avoid.
- **C#** cannot be exported to web in Godot 4. Use GDScript.
- **Persistence:** `user://` is IndexedDB; unavailable in private browsing.
- **Compression:** serve `.wasm`/`.pck` precompressed; brotli preferred; `.wasm` must be `application/wasm`.

### 3.2 Startup time and frame rate on mobile browsers

- No official benchmark exists. [SEARCH] One 2026 forum report of an unoptimised Godot 4 web game on a mid-range Android: 31 fps and 22 s load, improved to 60 fps mainly through atlasing and lazy loading (anecdotal; forum.godotengine.org/t/…/143268). Shader compilation stutter on first use is a recurring report on the Compatibility/web path, with the workaround of pre-warming effects off-screen (forum thread 36170).
- Mechanism [PRIOR]: cold start = download ~7–10 MB + WebAssembly compile of a 39.5 MB module (streaming compilation; a mid-range phone typically needs several seconds on first run, less afterwards thanks to the browser's code cache) + engine init + `.pck` load. Expect 4–10 s cold on a Snapdragon 680-class device — **UNCERTAIN, must be measured**.

### 3.3 Arabic / RTL

- Stock web template contains HarfBuzz [MEASURED]. BiDi and UI mirroring are "transparent"; `layout_direction` controls mirroring; structured-text overrides exist; numeral-system conversion is built in [DOC: internationalizing_games].
- ICU break-iterator data "is not included in exported projects by default"; enabling "Include Text Server Data" adds ~4.8 MB raw / ~2.8 MB compressed [DOC + MEASURED]. Whether Arabic line-breaking is acceptable without it (whitespace-based breaking should suffice for Arabic) is **UNCERTAIN → check in prototype**.
- If a custom size-reduced template is compiled, the advanced text server must stay enabled; the fallback server has no RTL or complex-script support [DOC].

### 3.4 Determinism

- GDScript `float` is a 64-bit IEEE double, but engine vector types (`Vector2` etc.) are 32-bit unless the engine is built with `precision=double` [PRIOR].
- Godot's built-in 2D physics is not cross-platform deterministic. No official doc statement was found; GDQuest's glossary states "Godot, like most game engines, is not deterministic", that its physics "extensively uses floating-point numbers" and that deterministic work needs fixed-point code or plugins (SG Physics 2D; the godot-rapier plugin offers a slower cross-platform-deterministic build) [SEARCH: gdquest.com glossary, godot.rapier.rs/docs/documentation/determinism]. Those plugins are GDExtensions, which on web need the dlink templates and cross-origin isolation (3.1) — so they are a poor fit; a custom GDScript sim is the path.
- C++ level: WebAssembly float semantics are fully specified (no implicit FMA, no x87), so the web build is deterministic for `+ − × ÷ sqrt` across browsers. The native Android build (ARM64, clang) may contract `a*b+c` into fused multiply-add depending on `-ffp-contract`, and calls the platform libm for `sin/cos/pow`. So **web build and Android native build of the same Godot project can diverge** unless the simulation uses integer / fixed-point math or only GDScript-level scalar `+ − × ÷ sqrt`. GDScript scalar arithmetic is executed one operation at a time by the VM, which makes cross-statement FMA contraction unlikely, but that is an inference, not a guarantee — **UNCERTAIN, test by state hash on web vs. Android**.
- Practical rule for Godot: write the sim in GDScript with integers or fixed-point (`int` is 64-bit), own polynomial `sin/cos`, fixed timestep in `_physics_process` with manual stepping.

### 3.5 2D vector art workflow

- No runtime SVG renderer: SVG files are rasterised at import (ThorVG) into textures [PRIOR]. Godot 4.5+ added scalable SVG textures for UI (`DPITexture`) — **UNCERTAIN whether it suits animated world art**.
- Runtime vector shapes are `Polygon2D`, `Line2D`, and `CanvasItem._draw()` calls. `Line2D`/`draw_*` have an `antialiased` option that works by adding feathered geometry; polygon-edge antialiasing otherwise depends on MSAA 2D, whose availability in the Compatibility renderer on WebGL2 is **UNCERTAIN** [PRIOR]. Curved manuscript-style outlines need manual tessellation.
- Shaders: full canvas-item shader language, good for water and paper effects; first-use compile stutter on web (see 3.2).

### 3.6 Android export [DOC: "Exporting for Android", 4.7]

- OpenJDK 17 recommended ("Higher versions of the JDK are also supported"); container has 21.
- SDK packages: `platform-tools` (≥ 35.0.0), `build-tools;35.0.1`, `platforms;android-35`, `cmdline-tools;latest`, plus `cmake;3.10.2.4988404` and `ndk;28.1.13356709` (the last two matter only for Gradle builds).
- **Gradle is optional for APK export** (required only for AAB) — the prebuilt `android_release.apk` template is repacked and signed, so no Maven access is needed. This sidesteps the Maven Central problem noted in 4.4.
- Keystore: `keytool -v -genkey -keystore mygame.keystore -alias mygame -keyalg RSA -validity 10000`; store and key password must be identical. CI variables: `GODOT_ANDROID_KEYSTORE_RELEASE_PATH`, `_RELEASE_USER`, `_RELEASE_PASSWORD` (and `_DEBUG_*`).
- APK size: the release template is 104.8 MB raw for all ABIs [MEASURED from the tpz directory]; a single-ABI (arm64-v8a) export is typically ~25–30 MB [PRIOR] — **UNCERTAIN, measure**. This is far above the "few MB" target, though for an APK on a GitHub Release that target may be less strict than for the PWA.
- Runs natively (Vulkan Mobile or GLES3 Compatibility), so Android performance is the best of all candidates.

### 3.7 Headless CI

- `godot --headless --path <project> --export-release "<preset>" <output>` and `--import` are the documented CLI entry points [PRIOR, standard since 4.0].
- Download URLs that avoid github.com are in section 7.1 and were verified today.

### 3.8 Verdict for A

Strengths: integrated editor, animation and shader tooling, HarfBuzz shaping in-engine (text can be drawn inside the scene, rotated, shaded), one codebase to native Android, built-in PWA export. Weaknesses: 7 MB brotli engine floor on web (2–3× the whole budget), cold-start risk, shader stutter, weaker vector-shape antialiasing story, two different float environments (wasm vs. native ARM) for determinism.

---

## 4. Candidate B — Web stack

### 4.1 Renderer options

| Option | Size (brotli) | Assessment |
|---|---:|---|
| **PixiJS 8.23** | 203 KB full; less tree-shaken | WebGL2 and WebGPU renderers, batching, filters, masks, render textures, `Graphics` with reusable `GraphicsContext`, mesh + custom shader support. Best fit. |
| Raw Canvas2D | 0 | Simplest and has the best native path antialiasing. Risk: full-screen redraw at 1080×2400 physical pixels each frame with many stroked paths and no shaders. Water/paper shader effects would need WebGL anyway. Good for a fallback or for baking static layers. |
| Custom thin WebGL2 layer | ~10–30 KB own code | Smallest and fully controllable, but you must write tessellation, antialiasing, batching, text-to-texture and context-loss handling. Reasonable only if PixiJS proves too heavy; not for round 1. |
| Phaser 4.2.1 | 283 KB | Full game framework (scenes, input, loader, Arcade/Matter physics). Its value is in things this project replaces with custom code; vector `Graphics` is not its strength. No advantage over PixiJS here. |
| Three.js ortho | 74–160 KB | 3D engine; 2D vector shapes need `ShapeGeometry` tessellation, no path antialiasing beyond MSAA. Not competitive for 2D manuscript art. |
| Skia CanvasKit 0.42 | 2.28 MB + 33 KB | Excellent path quality and built-in text shaping (Skia Paragraph + HarfBuzz), but 2.3 MB brotli consumes the budget, and it must be compiled by WebAssembly at start. Only worth it if path quality elsewhere is unacceptable. |

**PixiJS v8 notes.**
- v8 is a single package with one import root designed for tree shaking; sub-path imports (`pixi.js/app` etc.) and later releases (8.16) improved it further [SEARCH: pixijs.com v8 migration guide, 8.16.0 blog].
- `Graphics` builds a `GraphicsContext` (instructions → tessellated geometry). The official v8 Graphics guide says **do not call `.clear()` and rebuild every frame** — it re-triangulates on the CPU — and instead to swap prebuilt `GraphicsContext` objects; a context can be shared by many `Graphics` objects "just like textures" [SEARCH: pixijs.com/8.x/guides/components/scene-objects/graphics, performance-tips]. Consequences for this game: build shapes once and animate by transform; for the genuinely dynamic water surface use a `Mesh` whose vertex buffer is updated directly (or a custom shader), not `Graphics`; cache static manuscript layers into a texture (`cacheAsTexture` / `RenderTexture`) [PRIOR for the last two]. The prototype should include a "200 dynamic shapes" stress scene to quantify the cost on the phone.
- Antialiasing of `Graphics` relies on MSAA (`antialias: true`) on WebGL2 [PRIOR]; quality at DPR 2.6 is normally fine because the pixel density hides stair-stepping.
- **Text:** `Text` rasterises through a 2D canvas (`fillText`), so the **browser shapes Arabic correctly**; `BitmapText` and MSDF fonts lay out glyph-by-glyph and **do not shape or reorder Arabic** [PRIOR, long-standing and consistent with PixiJS design]. `HTMLText` (SVG foreignObject) also shapes correctly but is slower to update.
- WebGPU: available in Chrome for Android on recent devices; in Android **WebView** availability is **UNCERTAIN**. Use `preference: 'webgl'` for the prototype so PWA and APK behave the same.

**Raw Canvas2D at DPR 2–3** [PRIOR]: Chrome on Android GPU-rasterises canvas; cost is dominated by path complexity and overdraw, not by `clearRect`. Use `Path2D` objects built once (avoids re-parsing; the tessellation is still redone per draw), integer-aligned `drawImage` of pre-rendered layers from offscreen canvases, and consider rendering at a capped backing-store scale (e.g. DPR clamped to 2). `OffscreenCanvas` in a worker moves raster work off the main thread and is supported in Chrome/WebView and Safari ≥ 16.4. Expect it to cope with dozens of animated paths, and to struggle with full-screen animated water plus texture blending.

### 4.2 Physics

| Option | Determinism | Size | Note |
|---|---|---:|---|
| **No library (custom lumped-volume + constraint mechanisms)** | Fully under our control | 0 | Matches the game design; the float, lever, orifice and vessel are 1-DOF systems where a general rigid-body solver adds nothing. |
| **Planck.js 1.5.1** | Pure JS, single-threaded, fixed iteration order. Deterministic across engines provided no implementation-approximated `Math` function is hit in the step. [MEASURED] `planck.min.js` contains only 3 `Math.sin`, 3 `Math.cos`, 2 `Math.atan2` call sites, no `Math.pow`/`exp`, and 1 `Math.random` — so making it bit-exact is a small patch (replace those call sites at build time, e.g. a Vite `define`/alias or a patched copy). Whether Planck offers an official hook is UNCERTAIN | 46 KB | Mature Box2D 2.4 port, TypeScript, good for balls, ramps, joints. |
| **Rapier2D-deterministic 0.21.0** | Docs: "the WASM/Typescript/JavaScript version of Rapier is fully cross-platform deterministic"; caveat that initial values computed by `Math.sin/cos` are not [SEARCH: rapier.rs determinism guide] | 681 KB | Strongest determinism guarantee out of the box (WASM semantics + software libm). Costs 0.7 MB and async WASM init. Snapshot/restore built in. |
| Matter.js 0.20.0 | Pure JS; no determinism statement; last release mid-2024; 7 `sin`, 7 `cos`, 3 `pow` call sites [MEASURED] | 23 KB | Lower solver quality (stacking, joints), stale. Not recommended. |
| box2d3-wasm 6.0.0 | Box2D v3 claims cross-platform determinism upstream [PRIOR]; WASM build inherits it | ~612 KB raw wasm | Alternative to Rapier; smaller. Not evaluated in depth. |

Recommendation: start with **no library**; add **Planck.js** only for free rolling balls, with `sin/cos` routed through the project's own math module; keep Rapier-deterministic as the fallback if Planck's determinism cannot be made bit-exact.

### 4.3 Android packaging

| Option | Self-contained offline APK? | Notes |
|---|---|---|
| **Capacitor 8.6.3** | **Yes.** Web assets are copied into the APK and served from a local origin (`https://localhost`) by the system WebView; works with no network from first launch. | Needs Android SDK + Gradle + JDK 21. APK ≈ assets + ~1–3 MB of shell [PRIOR]. Plugins for back button (`@capacitor/app`), share, filesystem, status bar, splash. |
| TWA via Bubblewrap 1.28.1 | **No.** The APK is a thin launcher that opens the hosted URL in Chrome (or another TWA-capable browser); needs the site live, `/.well-known/assetlinks.json` at the **domain root** matching the signing key fingerprint, and network on first run; content is not inside the APK [PRIOR]. Confirmed: "When you launch a Trusted Web Activity, the browser verifies the Digital Asset Links. If verification fails, the browser falls back to displaying your website as a Custom Tab"; a wrong signing key is the common cause; offline behaviour is entirely the service worker's job [SEARCH: developer.chrome.com TWA quick-start / "What's new for Web in Play"]. | Tiny APK (< 1 MB), full Chrome engine, shares storage with the PWA. Bad fit for "signed APK on a GitHub Release that just works offline". |
| Plain WebView wrapper (hand-written Activity + `WebViewAssetLoader`) | Yes | Smallest APK and no npm dependency, but you re-implement what Capacitor gives: asset serving under a secure origin, back button, safe-area, file sharing. `file://` origins break service workers, ES modules/fetch and are not a secure context — use `androidx.webkit.WebViewAssetLoader`. Reasonable later optimisation, not for round 1. |

**→ Capacitor is the option that yields a self-contained signed APK suitable for a GitHub Release.**

WebView specifics [PRIOR unless marked]:
- Since Android 10 the system WebView is a separate updatable package built from the same Chromium source as Chrome; JS (V8) and WebGL2 performance are close to Chrome. Differences: WebView can be out of date on devices that do not update it; some features (WebGPU, some PWA APIs, persistent storage prompts) differ; rendering is composited inside the app's view hierarchy. Hardware acceleration must stay enabled (default).
- **Audio autoplay:** WebView's `mediaPlaybackRequiresUserGesture` defaults to true; Capacitor exposes a config for it. Design for "first tap unlocks audio" on both targets anyway.
- **Safe area / immersive:** Capacitor 8 and Android 15+ (targetSdk 35+) enforce edge-to-edge; use `viewport-fit=cover` and `env(safe-area-inset-*)`. Note Capacitor 9 changes the default insets handling to native and stops injecting `--safe-area-inset-*` variables [DOC] — a migration item later. Immersive (hidden system bars) requires a small native call or a community plugin.
- **Back button:** `App.addListener('backButton', …)` from `@capacitor/app`; in the PWA use the History API (push a state per screen).
- **Saving/sharing files:** `@capacitor/filesystem` + `@capacitor/share` in the APK; in the PWA `navigator.share({files})` / download link. Wrap both behind one interface.
- **Service worker inside Capacitor:** unnecessary (assets are local). Disable SW registration in the APK build to avoid stale caches.
- **Determinism between PWA and APK:** both run V8, so even `Math.sin` would agree — but Firefox/Safari PWA users would not, hence own math functions regardless.

### 4.4 Build-environment findings for this container [MEASURED]

- `services.gradle.org/distributions/gradle-*.zip` **redirects (307) to `github.com/gradle/gradle-distributions/releases/download/...`**. If GitHub release downloads are blocked, the Gradle wrapper cannot fetch a distribution → **run the system `gradle` 8.14.3 instead of `./gradlew`** (it is exactly the version Capacitor 8's AGP 8.13.0 expects). This is a second reason to stay on Capacitor 8: Capacitor 9 needs Gradle 9.8.2, which is not installed.
- **Maven Central returned HTTP 429** (Cloudflare, from `repo.maven.apache.org` and `repo1.maven.org`) on every attempt today, including single requests minutes apart. Google's mirror **`https://maven-central.storage-download.googleapis.com/maven2/`** answered 206, as did Google Maven (`dl.google.com/dl/android/maven2/`). `plugins.gradle.org/m2/` answered 200/303. → Android Gradle builds in this container should add the Google-hosted Maven Central mirror ahead of `mavenCentral()` (init script in 7.3). Whether the 429 is persistent is **UNCERTAIN**.
- Observation that conflicts with the brief: a ranged GET of `https://github.com/godotengine/godot-builds/releases/download/4.7.2-stable/Godot_v4.7.2-stable_linux.x86_64.zip` returned **206** today (redirect to `release-assets.githubusercontent.com`), while `https://github.com/godotengine/godot/releases` (HTML) returned 403. So release-asset downloads may in fact work from this container right now; I still give non-GitHub URLs everywhere and do not depend on this.
- `dl.google.com/android/repository/…` (cmdline-tools, platform zips) reachable (206).

### 4.5 Verdict for B

Strengths: ~0.25 MB engine, near-instant start, browser-native Arabic shaping, trivial static hosting under `/aljazari/`, fastest test loop (Vitest + Playwright in this container), one JS engine family across PWA and APK. Weaknesses: no editor — art pipeline and animation tooling must be built (SVG → path data at build time); vector tessellation and antialiasing quality need care; performance depends on the device's WebView; APK is a WebView app, not native.

---

## 5. Candidate C — others (brief)

- **Defold.** Tiny runtime (web engine ≈ 1–2 MB compressed [PRIOR]), HTML5 + Android, Lua, free with source available under a custom licence (not OSI open source — check against the "everything free/open-source" rule). Arabic: a Defold forum reply states text shaping was added in **1.12.0 beta** with RTL as a use case, requiring `font.runtime_generation = 1`; another user reported RTL not displaying correctly in 1.12.1 [SEARCH: forum.defold.com/t/…/82091]. Vector art is weak (sprites/meshes, no path renderer). **Disqualifier: Arabic shaping is brand new and reported flaky; licence is not open source.** Otherwise the most competitive outsider on size.
- **Flutter + Flame.** Skia/Impeller rendering with proper Arabic shaping and RTL, native Android. Web build uses CanvasKit or skwasm: ≥ 2.3 MB brotli for the renderer alone [MEASURED for canvaskit 0.42] plus the Dart runtime and app, typically 4–6 MB total [PRIOR], and slower web start. **Disqualifier: web size and start-up; strength: best native Android text and path quality.**
- **LÖVE (love.js).** Emscripten port of LÖVE 11; community-maintained, multi-MB wasm, Lua float math compiled per platform, no complex-text shaping in LÖVE 11 (HarfBuzz shaping arrives in LÖVE 12, unreleased as far as I know — UNCERTAIN). **Disqualifier: Arabic and web-port maintenance.**
- **Bevy.** Rust, wasm builds commonly 10–30 MB raw / several MB compressed [PRIOR]; text via cosmic-text does shape Arabic in recent versions (UNCERTAIN for the current release); Android support still maturing; no editor. **Disqualifier: size, mobile maturity, iteration cost.**
- **Kotlin / Compose Multiplatform.** Android is first-class; the web target (Kotlin/Wasm + Skiko) ships a multi-MB Skia wasm and has had RTL/IME gaps on web [PRIOR]. **Disqualifier: web size and maturity; not a game toolkit.**
- **libGDX (TeaVM web backend).** Java, solid Android; web via gdx-teavm (community). Built-in fonts are bitmap/FreeType without shaping — Arabic needs a third-party shaper. **Disqualifier: Arabic shaping and a community-maintained web backend.**
- **Cocos Creator.** Web + Android, TypeScript, editor is free but closed source; engine is MIT. Label rendering on web goes through canvas (shapes correctly), on native through FreeType without full shaping [PRIOR — UNCERTAIN]. Engine web size ≈ 1–2 MB+. **Disqualifier: closed editor, inconsistent Arabic between web and native.**
- **Construct 3.** Proprietary subscription tool. **Disqualified by the free/open-source requirement.**

---

## 6. Cross-cutting topics

### 6.1 Float determinism

**JavaScript.**
- All Numbers are IEEE 754 binary64. `+ − × ÷`, `%`, comparisons, `Math.sqrt`, `Math.abs`, `Math.floor/ceil/trunc/round`, `Math.fround`, `Math.min/max`, integer ops (`|0`, `Math.imul`), and typed-array reads/writes are **exactly specified** and bit-identical on V8, JavaScriptCore and SpiderMonkey on ARM and x86. JS engines do not fuse multiply-add and do not use x87 extended precision. [PRIOR for the engine statement; the spec part is confirmed below]
- The specification marks `Math.sin, cos, tan, asin, acos, atan, atan2, exp, expm1, log, log1p, log2, log10, pow, sinh, cosh, tanh, cbrt, hypot` as **implementation-approximated** (term introduced in ES2021); fdlibm is only recommended in a note. `Math.sqrt` is exact. [SEARCH: stdlib "Whose maths is it", es-discuss]
- Real divergence exists: V8 changed its sin/cos implementation several times (own → fdlibm port → fdlibm C → glibc-derived for speed), Firefox historically used the platform libm; one project documented simulation hashes diverging between Node and Chrome solely because of `Math.sin/cos` in the integrator, while `Math.sqrt` matched [SEARCH: bugzilla.mozilla.org 1823880 / 967709; codeberg.org/perplexdotgg/bounce/issues/8].
- **Mitigation (adopt as a project rule):**
  1. Fixed timestep (e.g. 1/120 s) with an accumulator; rendering interpolates and never feeds back into state.
  2. A `detmath` module implementing `sin, cos, atan2, exp, log, pow` from `+ − × ÷ sqrt` only (range reduction + fixed polynomial / CORDIC), with fixed evaluation order. ESLint rule banning `Math.sin|cos|tan|exp|log|pow|atan2|hypot|cbrt…` inside `src/sim/`.
  3. No `Math.random` (seeded integer PRNG), no `Date`/`performance.now` in the sim, no iteration over `Set`/`Map` of objects whose insertion order depends on input timing, no `Array.prototype.sort` without a total-order comparator.
  4. Orifice flow `Q = Cd·A·√(2gh)` needs only `sqrt` — exact.
  5. Consider storing state in a `Float64Array` so the state hash is a hash of raw bytes.
  6. Golden-hash tests in Vitest (Node/V8) and Playwright (Chromium, Firefox, WebKit) — three engines in CI.

**Godot / C++.**
- WebAssembly: arithmetic is strictly IEEE, no FMA contraction is permitted, NaN bit patterns are the only non-determinism. The web build is deterministic across browsers for engine C++ math, including its bundled libm (compiled into the wasm).
- Native Android (ARM64/clang): FMA contraction is governed by `-ffp-contract` (clang's default permits contraction within an expression); x87 is irrelevant on ARM64 and x86-64 (SSE2). libm differs between bionic and the Emscripten musl libm. So web vs. native results can differ in the last bit for engine-side float code. [PRIOR — UNCERTAIN which flags Godot's build uses]
- Conclusion: in Godot, keep the simulation in integer/fixed-point GDScript, or accept determinism "per platform" only. The prototype must hash state on web and on Android.

### 6.2 PWA offline

- **Lighthouse removed the PWA category** in Lighthouse 12 (shipped with Chrome 126, 2024) following Chrome's revised installability criteria; PWA testing in Lighthouse is marked deprecated [SEARCH: Lighthouse release notes "PWA Category Removal"; developer.chrome.com "Revisiting Chrome's installability criteria"]. Current Lighthouse is 13.7.0 [MEASURED]. Use Lighthouse for **Performance / Accessibility / Best Practices** only; check installability in Chrome DevTools → Application → Manifest, and test offline with Playwright (`context.setOffline(true)` then reload).
- Chrome's installability no longer requires a service worker with a fetch handler; a valid manifest (name, icons 192/512, `start_url`, `display`) over HTTPS is enough for the install UI [PRIOR per the Chrome blog above]. Offline still needs the service worker.
- **Precache strategy:** the whole game is a few MB of immutable hashed files → `vite-plugin-pwa` 2.0.0 with `strategies: 'generateSW'`, precache everything (`globPatterns: ['**/*.{js,css,html,woff2,png,webp,svg,ogg,mp3,json,wasm}']`), raise `maximumFileSizeToCacheInBytes` if any asset exceeds the 2 MiB default [PRIOR for the default value].
- **Sub-path scope:** set Vite `base: '/aljazari/'`; manifest `scope` and `start_url` = `/aljazari/`; the service worker file must be served from `/aljazari/sw.js` so its default scope is the sub-path (no `Service-Worker-Allowed` header needed). Ensure the Next.js site does not register a root-scope service worker that would also control `/aljazari/`; if it does, the more specific scope wins for navigation requests inside `/aljazari/`. `navigateFallback: '/aljazari/index.html'`. Serve `sw.js` and `index.html` with `Cache-Control: no-cache`.
- **Update flow:** `registerType: 'prompt'` with `workbox-window`: show "تحديث متوفر" between levels and call `updateSW(true)`; never swap code mid-level (determinism of replays depends on the sim version — store a `simVersion` in saves/replays).
- **Storage persistence:** call `navigator.storage.persist()` after a user gesture; on Chrome it is granted heuristically (installed PWA / engagement), without a prompt [PRIOR]. Save games in IndexedDB (or `localStorage` for tiny state); offer export/import of a save file as a safety net because browsers may evict.
- **Install prompt:** Chrome Android fires `beforeinstallprompt` (keep the event, show own button). iOS Safari has no such event — show instructions for "Add to Home Screen".
- **Godot path:** the export's built-in PWA option generates its own service worker and manifest; sub-path hosting works because all paths are relative, but update UX is cruder (cache version = export hash; reload required) [PRIOR — verify].

### 6.3 Arabic text in canvas / WebGL

- `CanvasRenderingContext2D.fillText` uses the browser's text stack (HarfBuzz in Chromium and Firefox, CoreText in Safari): joining, ligatures (lam-alef), marks/tashkeel and BiDi reordering are correct for a single line [PRIOR, well established].
- Set `ctx.direction = 'rtl'` explicitly (default `inherit` takes it from the canvas element/document `dir`); `textAlign = 'start'|'end'` then follow direction, or use `'right'`. An off-DOM canvas (as PixiJS `Text` uses) inherits nothing useful — pass direction/alignment in the style, and set `<html lang="ar" dir="rtl">`.
- **No automatic line wrapping** in `fillText`; wrap by measuring words with `measureText` (PixiJS `wordWrap` does this — splitting on spaces is fine for Arabic; never split inside a word, and never apply per-character `letterSpacing` to Arabic, it breaks joining).
- **Font loading:** load with the FontFace API and wait before the first draw: `await document.fonts.load('24px "MyNaskh"', 'ابجد')` (or `new FontFace(...).load()` then `document.fonts.add`). Drawing earlier silently falls back to a system font, and the PixiJS text texture will not refresh on its own. Ship the font as a subsetted WOFF2 in the precache; do not depend on Google Fonts at runtime (offline).
- **Digits:** decide once — Arabic-Indic (٠١٢٣) or Western (0123). Format through `Intl.NumberFormat('ar-EG'|'ar-SA-u-nu-arab' | 'ar-u-nu-latn')` rather than relying on font/locale defaults, which differ by locale. In mixed strings (Arabic + numbers + units), wrap fragments with FSI/PDI isolates (U+2068/U+2069) or use `<bdi>` in the DOM to stop neutral punctuation from jumping.
- **DOM overlay vs. in-canvas UI:** use the **DOM for menus, dialogs, level text, settings, hints** (free shaping, wrapping, accessibility, selection, `dir="rtl"`, CSS logical properties), and canvas `Text` only for labels that live inside the scene (rotated, attached to mechanisms). DOM over a WebGL canvas composites well in Chrome/WebView as long as the overlay is not animated every frame.
- **Godot path:** in-engine HarfBuzz gives identical output on web and Android, independent of the system fonts/browser — a real advantage for manuscript-style typography inside the scene.

### 6.4 Testing

- **Vitest 5.1.2** for the simulation: pure TS modules, golden state hashes after N steps, property tests (volume conservation: total water constant to 1 ulp-bounded tolerance; monotonic drain), and replay tests (input log → hash).
- **Playwright 1.65.2** for smoke and performance:
  - CPU throttle through CDP: `const cdp = await context.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });` (Chromium only).
  - Device emulation: `viewport: {width: 415, height: 923}, deviceScaleFactor: 2.6` gives ≈ 1080×2400 physical pixels (1080/2.6 = 415.4; 2400/2.6 = 923.1).
  - Frame times: collect `requestAnimationFrame` timestamps in the page, or instrument the game loop to record sim ms and render ms separately; report p50/p95/p99.
  - Offline: `context.setOffline(true)` + reload after the service worker is active.
- **How representative is 4× throttle?** It only slows main-thread CPU work by duty-cycling; it does **not** emulate a slower GPU, memory bandwidth, thermal throttling, small caches, or the GPU process. Lighthouse's own calibration treats 4× on a fast desktop as roughly a mid-tier phone for *script* work [PRIOR]. So it is valid for the **simulation + scene-graph + tessellation CPU cost**, and invalid for fill-rate/shader cost.
- **GPU caveat:** headless Chromium in a container has no GPU; WebGL runs on **SwiftShader** (CPU rasteriser, via ANGLE). At 1080×2400 it will be far slower than a phone's Adreno 610 / Mali-G52 and its timings mean nothing for rendering. Mitigations: (a) measure CPU-side time by timing the JS up to the end of the draw-call submission and count draw calls/vertices instead of trusting frame time; (b) run a second pass at a tiny canvas to isolate CPU cost; (c) **do the real measurement on a physical mid-range phone** via `adb` + `chrome://inspect` (Playwright can drive Android Chrome/WebView through `_android`, experimental) — this cannot be replaced. Chromium deprecated the automatic SwiftShader WebGL fallback from Chrome 130, and from Chromium 138/139 the fallback is **opt-in**: without a flag, WebGL context creation simply fails on a GPU-less machine [SEARCH: chromium docs/gpu/swiftshader.md; blink-dev "Intent to Remove: SwiftShader Fallback"; chromedp commit]. Launch Playwright Chromium with `args: ['--use-gl=angle', '--use-angle=swiftshader-webgl', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']`, and assert in the smoke test that a WebGL2 context was obtained. Whether Playwright 1.65 adds any of these itself is UNCERTAIN. Corollary for the game: handle WebGL context-creation failure gracefully (message, or a Canvas2D fallback).
- Godot web builds can be measured by the same Playwright harness (frame timestamps via `requestAnimationFrame` in the host page; state hash exposed through `JavaScriptBridge`).

### 6.5 Audio

- Web Audio on Android: output latency is device-dependent, commonly 20–100+ ms on mid-range devices; read `audioContext.outputLatency`/`baseLatency`, use `latencyHint: 'interactive'`, pre-decode short SFX to `AudioBuffer`s, and play through `AudioBufferSourceNode` (never `<audio>` elements for SFX) [PRIOR]. For a puzzle game with mechanical clicks and water ambience this is adequate. Resume the context on first pointer event; handle `visibilitychange` to suspend.
- Formats: Ogg Vorbis/Opus works in Chrome/WebView/Firefox; Safari needs AAC/MP3 or Opus-in-CAF/WebM on recent versions — ship MP3 or AAC as the common denominator if iOS PWA matters [PRIOR].
- Godot web: Sample mode (default) is low-latency via Web Audio but without effects/procedural audio; Stream mode has higher latency in single-threaded builds [DOC]. Water sound that reacts to flow rate should be done with pitch/volume on samples, not procedural streams.

---

## 7. Recommendation and prototype protocol

### 7.0 Ranking

1. **Web stack: TypeScript 7 + Vite 8 + PixiJS 8 (WebGL2) + DOM overlay + custom sim (+ Planck.js optional) + vite-plugin-pwa 2 + Capacitor 8.6.3.**
2. **Godot 4.7.2**, Compatibility renderer, single-threaded web export with PWA option, native Android APK export.

Decision rule after the prototypes: choose Godot only if (a) the web stack fails the frame-time budget on the real phone, or (b) vector/shader art quality in PixiJS is judged insufficient, **and** the stakeholders accept ≥ 7 MB first download (or a custom template build is shown to get under an agreed limit).

### 7.1 Verified download URLs (no github.com) [MEASURED today]

| What | URL | Result |
|---|---|---|
| Godot 4.7.2 editor, Linux x86_64 | `https://downloads.godotengine.org/?version=4.7.2&flavor=stable&slug=linux.x86_64.zip&platform=linux.64` | 302 → `https://godot-releases.nbg1.your-objectstorage.com/4.7.2-stable/Godot_v4.7.2-stable_linux.x86_64.zip` → 200, 77,860,424 bytes, `accept-ranges: bytes` |
| Godot 4.7.2 export templates | `https://downloads.godotengine.org/?version=4.7.2&flavor=stable&slug=export_templates.tpz&platform=templates` (the `platform` value is not significant; I tested with `linux.64`) | 302 → `https://godot-releases.nbg1.your-objectstorage.com/4.7.2-stable/Godot_v4.7.2-stable_export_templates.tpz` → 200, **1,281,349,702 bytes**, range requests supported |
| Android cmdline-tools 24.0 | `https://dl.google.com/android/repository/commandlinetools-linux-17093898_latest.zip` | 206 on ranged GET |
| Android repository index | `https://dl.google.com/android/repository/repository2-3.xml` | 200 |
| Google Maven | `https://dl.google.com/dl/android/maven2/` | 206 on a POM |
| Maven Central mirror (Google-hosted) | `https://maven-central.storage-download.googleapis.com/maven2/` | 206 on a POM |
| Gradle plugin portal | `https://plugins.gradle.org/m2/` | 200 |

Not usable:
- `https://downloads.tuxfamily.org/godotengine/` — the index answers 200 (1,374 bytes) but `…/4.7.2/Godot_v4.7.2-stable_linux.x86_64.zip` and even `…/4.3/…` return **404**. The TuxFamily mirror is dead for practical purposes.
- `https://downloads.godotengine.org/` with no query → 404 (the query string is required).
- `https://repo.maven.apache.org/maven2/` and `https://repo1.maven.org/maven2/` → **429** today.
- `https://services.gradle.org/distributions/gradle-X-all.zip` → 307 to github.com release assets.

The templates archive is 1.28 GB, but only two members are needed. It is a plain ZIP on a server that supports range requests, so they can be extracted without downloading the rest (I did this today for the web template). Directory of the relevant members [MEASURED]:

| Member | Compressed | Raw |
|---|---:|---:|
| `templates/web_nothreads_release.zip` | 10,221,796 | 10,245,903 |
| `templates/web_nothreads_debug.zip` | 10,210,682 | 10,232,720 |
| `templates/android_release.apk` | 103,949,600 | 104,803,333 |
| `templates/android_debug.apk` | 125,834,876 | 127,260,725 |
| `templates/android_source.zip` (Gradle builds only) | 214,421,853 | 214,418,211 |
| `templates/icudt_godot.dat` | 2,821,420 | 4,797,472 |
| `templates/version.txt` | 13 | 13 |

### 7.2 The common prototype scene

One level, identical in both stacks:

- **Tank A** (rectangular, cross-section `A1`, initial level `h1₀`), orifice of area `a` at its base; flow `Q = Cd · a · √(2 g max(h1 − h_out, 0))`.
- **Vessel B** (cross-section `A2`) receives `Q`; level `h2` rises.
- **Float** in B (mass `m`, cross-section `Af`): 1-DOF vertical body with buoyancy `ρ g Af · submerged_depth`, linear damping, constrained by the lever link.
- **Lever**: 1-DOF rotation about a pivot; float pushes one arm via a pin-in-slot (or simple rod) constraint; a counterweight on the other arm; angle clamped by stops.
- **Arabic label** attached to the tank: «خزّان الماء» and a live read-out «المنسوب: ١٢٫٥ سم» (tests shaping with shadda, lam-alef elsewhere e.g. «الأسطوانة», Arabic-Indic digits, mixed number + unit), plus one DOM (or Control) title «الجزري — نموذج أولي».
- **Art load**: paper texture background, ~150 vector shapes (static manuscript ornament), animated water surface (sine-sum wave mesh, with own `detmath` if it feeds the sim; pure visual waves may use `Math.sin`), one full-screen shader pass (paper grain/vignette).
- **Sim**: fixed step 1/120 s, semi-implicit Euler, state in a `Float64Array` (web) / `PackedFloat64Array` or integer fixed-point (Godot). Input script: orifice plug opens at step 120; a valve toggles at steps 2,000 and 5,000.

### 7.3 Prototype 1 — Web stack: commands

Not executed today (the brief said not to install heavy things); versions are the ones verified in section 1.

```bash
# --- project ---
mkdir -p /home/user/aljazari/proto/web && cd /home/user/aljazari/proto/web
npm create vite@latest . -- --template vanilla-ts
npm i pixi.js@8.23.0
npm i -D vite@8.4.1 typescript@7.0.2 vite-plugin-pwa@2.0.0 workbox-window@7.4.1 \
        vitest@5.1.2 @playwright/test@1.65.2
npx playwright install chromium          # downloads from cdn.playwright.dev (host answered today, HTTP 400 on '/', i.e. reachable; an actual browser download was NOT tested)
# vite.config.ts: base: '/aljazari/', VitePWA({ registerType:'prompt', scope:'/aljazari/',
#   manifest:{ start_url:'/aljazari/', scope:'/aljazari/', lang:'ar', dir:'rtl', display:'fullscreen', ... },
#   workbox:{ globPatterns:['**/*.{js,css,html,woff2,png,webp,svg,ogg,mp3,json}'], navigateFallback:'/aljazari/index.html' } })
npm run build

# --- size (raw + gzip + brotli) ---
node -e '
const fs=require("fs"),p=require("path"),z=require("zlib");let R=0,G=0,B=0;
(function w(d){for(const f of fs.readdirSync(d)){const q=p.join(d,f);if(fs.statSync(q).isDirectory())w(q);else{
const b=fs.readFileSync(q);const g=z.gzipSync(b,{level:9}).length,
br=z.brotliCompressSync(b,{params:{[z.constants.BROTLI_PARAM_QUALITY]:11}}).length;
R+=b.length;G+=g;B+=br;console.log(q,b.length,g,br)}}})("dist");console.log("TOTAL",R,G,B)'
```

```bash
# --- Android SDK (no github.com) ---
export ANDROID_HOME=/opt/android-sdk
mkdir -p $ANDROID_HOME/cmdline-tools && cd /tmp
curl -fLO https://dl.google.com/android/repository/commandlinetools-linux-17093898_latest.zip
unzip -q commandlinetools-linux-17093898_latest.zip -d $ANDROID_HOME/cmdline-tools
mv $ANDROID_HOME/cmdline-tools/cmdline-tools $ANDROID_HOME/cmdline-tools/latest
export PATH=$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$PATH
# sdkmanager is a JVM tool; JAVA_TOOL_OPTIONS in this container already carries the proxy + truststore.
# If it cannot reach the network, add: --proxy=http --proxy_host=127.0.0.1 --proxy_port=<port from JAVA_TOOL_OPTIONS>
yes | sdkmanager --licenses
sdkmanager "platform-tools" "platforms;android-36" "build-tools;36.1.0"
#   (build-tools 36.1.0 and platforms;android-36 exist in today's repository index; AGP 8.13 may auto-request
#    its own default build-tools version — let it, licences are already accepted.)

# --- Capacitor 8 ---
cd /home/user/aljazari/proto/web
npm i @capacitor/core@8.6.3 @capacitor/app@8
npm i -D @capacitor/cli@8.6.3 @capacitor/android@8.6.3
npx cap init "الجزري" com.example.aljazari --web-dir dist
# For the APK build use base './' (or a separate Vite mode) and skip service-worker registration.
npx cap add android && npx cap sync android

# --- Maven Central workaround for this container (Central answered 429 today) ---
mkdir -p ~/.gradle/init.d && cat > ~/.gradle/init.d/mirror.gradle <<'EOF'
def mirror = 'https://maven-central.storage-download.googleapis.com/maven2/'
settingsEvaluated { s ->
  s.pluginManagement.repositories { maven { url mirror }; google(); gradlePluginPortal() }
  s.dependencyResolutionManagement.repositories { maven { url mirror }; google() }
}
allprojects {
  buildscript.repositories { maven { url mirror }; google() }
  repositories { maven { url mirror }; google() }
}
EOF
# UNTESTED: Capacitor's template declares repositories at project level; if Gradle complains about
# settings-level repositories, drop the dependencyResolutionManagement line.

# --- keystore + signed release APK, using the SYSTEM gradle 8.14.3 (the wrapper would fetch from github.com) ---
keytool -genkeypair -v -keystore /home/user/aljazari/proto/aljazari-proto.jks -alias aljazari \
  -keyalg RSA -keysize 2048 -validity 10000 -storepass changeit -keypass changeit \
  -dname "CN=Aljazari Prototype"
cd android && gradle assembleRelease
BT=$ANDROID_HOME/build-tools/36.1.0
$BT/zipalign -f -p 4 app/build/outputs/apk/release/app-release-unsigned.apk /tmp/aligned.apk
$BT/apksigner sign --ks /home/user/aljazari/proto/aljazari-proto.jks --ks-key-alias aljazari \
  --ks-pass pass:changeit --key-pass pass:changeit --out aljazari-web.apk /tmp/aligned.apk
$BT/apksigner verify --print-certs aljazari-web.apk && ls -l aljazari-web.apk
```

Never commit the keystore; the real release key must be created and held by the owner.

### 7.4 Prototype 2 — Godot 4.7.2: commands

```bash
mkdir -p /opt/godot && cd /opt/godot
curl -fL -o godot.zip "https://downloads.godotengine.org/?version=4.7.2&flavor=stable&slug=linux.x86_64.zip&platform=linux.64"
unzip -q godot.zip && ln -sf /opt/godot/Godot_v4.7.2-stable_linux.x86_64 /usr/local/bin/godot
godot --headless --version        # expect 4.7.2.stable.official.<hash>
```

Export templates — full download (1.28 GB) **or** just the needed members by range request:

```bash
T=~/.local/share/godot/export_templates/4.7.2.stable && mkdir -p $T
# Option 1: everything
curl -fL -o /tmp/tpl.tpz "https://downloads.godotengine.org/?version=4.7.2&flavor=stable&slug=export_templates.tpz&platform=templates"
unzip -q -j /tmp/tpl.tpz 'templates/*' -d $T

# Option 2: only selected members (~125 MB instead of 1.28 GB) — script I used today
cat > /tmp/rz.py <<'EOF'
import sys, struct, subprocess, zlib
url, dest, wanted = sys.argv[1], sys.argv[2], set(sys.argv[3:])
def rng(a, b):
    return subprocess.run(['curl','-sS','-fL','-r',f'{a}-{b}',url],capture_output=True,check=True).stdout
h = subprocess.run(['curl','-sS','-fLI',url],capture_output=True,check=True).stdout.decode().lower()
n = int([l for l in h.splitlines() if l.startswith('content-length')][-1].split(':')[1])
tail = rng(n-70000, n-1); i = tail.rfind(b'PK\x05\x06')
cdsize, cdoff = struct.unpack('<II', tail[i+12:i+20])
cd = rng(cdoff, cdoff+cdsize-1); p = 0
while cd[p:p+4] == b'PK\x01\x02':
    meth, = struct.unpack('<H', cd[p+10:p+12])
    cs, us, fl, el, cl = struct.unpack('<IIHHH', cd[p+20:p+34]); lo, = struct.unpack('<I', cd[p+42:p+46])
    name = cd[p+46:p+46+fl].decode(); p += 46+fl+el+cl
    base = name.split('/')[-1]
    if base in wanted:
        lh = rng(lo, lo+29); lfl, lel = struct.unpack('<HH', lh[26:30])
        d = rng(lo+30+lfl+lel, lo+30+lfl+lel+cs-1)
        if meth == 8: d = zlib.decompress(d, -15)
        assert len(d) == us; open(f'{dest}/{base}', 'wb').write(d); print('ok', base, us)
EOF
python3 -I /tmp/rz.py "https://godot-releases.nbg1.your-objectstorage.com/4.7.2-stable/Godot_v4.7.2-stable_export_templates.tpz" $T \
  version.txt web_nothreads_release.zip web_nothreads_debug.zip android_release.apk android_debug.apk
```

(The script assumes a non-ZIP64 archive, which held today: all offsets are below 4 GiB.)

```bash
# Android SDK for Godot's non-Gradle APK export (per Godot 4.7 docs)
sdkmanager "platform-tools" "build-tools;35.0.1" "platforms;android-35"
# Editor settings for headless use (path of the file name is version-specific: editor_settings-4.7.tres — VERIFY after first run):
#   export/android/android_sdk_path = "/opt/android-sdk"
#   export/android/java_sdk_path    = "/usr/lib/jvm/java-21-openjdk-amd64"
# A debug keystore is required even for release export validation:
keytool -genkeypair -v -keystore ~/.local/share/godot/debug.keystore -alias androiddebugkey -keyalg RSA \
  -validity 10000 -storepass android -keypass android -dname "CN=Android Debug,O=Android,C=US"
export GODOT_ANDROID_KEYSTORE_RELEASE_PATH=/home/user/aljazari/proto/aljazari-proto.jks
export GODOT_ANDROID_KEYSTORE_RELEASE_USER=aljazari
export GODOT_ANDROID_KEYSTORE_RELEASE_PASSWORD=changeit

cd /home/user/aljazari/proto/godot       # project.godot with renderer = gl_compatibility; export_presets.cfg with
                                         # preset "Web" (variant/thread_support=false, progressive_web_app/enabled=true)
                                         # and preset "Android" (architectures/arm64-v8a only, gradle_build/use_gradle_build=false)
godot --headless --import
godot --headless --export-release "Web" build/web/index.html
godot --headless --export-release "Android" build/aljazari-godot.apk
```

### 7.5 Measurements (same for both)

| # | Metric | Method | Pass line (proposal) |
|---|---|---|---|
| 1 | **Build size** | Size script from 7.3 on the web output directory: raw, gzip-9, brotli-11, per file and total. APK size via `ls -l`. | Web ≤ 3 MB brotli total; record APK |
| 2 | **Cold start** | Playwright, fresh context (empty cache), static server with precompressed brotli, network throttled through CDP `Network.emulateNetworkConditions` (e.g. 10 Mbit/s, 40 ms RTT), CPU 4×. Time from `navigationStart` to a `performance.mark('first-interactive-frame')` emitted by the game on its first rendered frame with the sim running. Repeat 5×, report median. Then warm start (second load, service worker active, offline). | Cold ≤ 3 s, warm ≤ 1.5 s (emulated); on real phone record only |
| 3 | **Frame time** | Playwright Chromium, `viewport 415×923`, `deviceScaleFactor 2.6`, CDP `Emulation.setCPUThrottlingRate {rate: 4}`; run the scripted level for 60 s; record per frame: sim ms, render-submit ms, and rAF delta; report p50/p95/p99 and count of frames > 16.7 ms and > 33 ms. Run twice: full resolution, and a 64×64 canvas (CPU-only isolation, see 6.4). | CPU work p95 ≤ 8 ms, p99 ≤ 12 ms at 4× |
| 3b | **Real device** | Same build on one physical Snapdragon 680 / Helio G85 class phone: Chrome (PWA) and the APK. Frame deltas logged in-game and exported; 5 minutes to catch thermal throttling. | p95 ≤ 16.7 ms, p99 ≤ 25 ms |
| 4 | **Determinism** | Headless sim entry point: run N = 100,000 steps with the fixed input script; hash the raw state bytes (FNV-1a 64 or SHA-256) every 10,000 steps. Web stack: Node 22 (Vitest), Playwright Chromium, Firefox and WebKit, and the Android WebView if a device is available. Godot: Linux headless editor binary, web export in Chromium and Firefox, Android APK. All hashes must be identical within a stack. Run each 3× to exclude run-to-run variation. | Bit-identical everywhere |
| 5 | **Arabic rendering** | Playwright `page.screenshot()` of the label region at DPR 2.6; compare against a reference produced by plain DOM text in the same font (visual diff plus human review by an Arabic reader): joined forms, shadda placement, lam-alef ligature, right-to-left order, digits, number+unit order. Also one screenshot with the font deliberately not loaded, to prove the font-loading guard works. | Human sign-off |
| 6 | **Offline** | Load once, wait for service worker `activated`, `context.setOffline(true)`, reload → game starts; for the APK: install with network disabled (`adb install`, airplane mode) and launch. | Works |
| 7 | **Effort notes** | Hours spent, lines of code, pain points (art pipeline, text, build). | — |

---

## 8. Open questions

1. **Real-device numbers.** No physical Snapdragon 680 / Helio G85 device was available to me; all performance statements are projections. Who can run 3b?
2. **Godot custom web template size** with 3D disabled, `size_extra`, build profile, and the advanced text server kept — is ≤ 4 MB brotli reachable? Requires an Emscripten build (≥ 8–12 GB RAM for LTO); reachability of the Emscripten SDK downloads from this container is untested.
3. **Godot cold-start time** on a mid-range phone for the stock 39.5 MB wasm — unmeasured.
4. **Godot web vs. Android bit-exactness** for GDScript float math — unverified; decides whether a fixed-point sim would be mandatory in Godot.
5. **Godot Arabic line-breaking without the ICU data file** — acceptable or not?
6. **Godot polygon antialiasing** in the Compatibility renderer on WebGL2 (MSAA 2D availability) — not verified today.
7. **PixiJS cost** on a mid-range phone for the dynamic parts (water mesh, moving mechanisms) and MSAA edge quality — the docs only say "do not rebuild Graphics per frame"; the prototype's stress scene must quantify it.
8. **Planck.js determinism across engines** — only 8 transcendental call sites to patch, but is there a supported hook, and does bit-exactness then actually hold on V8/SpiderMonkey/JavaScriptCore? Test by hash.
9. **Maven Central 429** from this container — transient or permanent? The Google-hosted mirror worked; the init script in 7.3 is untested.
10. **GitHub release downloads** returned 206 in my test although the brief says they are blocked. Worth one re-test by the coordinator; if they work, `./gradlew` and GitHub-hosted Godot builds become usable too.
11. **Playwright browser download** and whether headless Chromium in this container obtains a WebGL2 context with the SwiftShader opt-in flags — untested.
12. **TWA first-run offline behaviour** — the Custom-Tab fallback on failed verification is confirmed; "no content without network on first run" is from prior knowledge. It does not change the recommendation (Capacitor).
13. **Android WebView vs. Chrome performance gap** on low-end devices with outdated WebView — unquantified.
14. **Defold** text shaping (1.12.x) quality for Arabic and its licence fit — only forum evidence; not pursued.
15. **iOS** — is an iPhone PWA in scope? It affects audio formats, Safari WebGL2 quirks (Godot docs warn about them) and the install flow.
16. **Capacitor 9** (released today): when to migrate (Node 24, Gradle 9.8.2, AGP 9.4.1, minSdk 26, compileSdk 37)?
17. **Digits policy** — Arabic-Indic or Western digits in the UI? A design decision, needed before the text layer is written.

---

## 9. Sources

Official documentation and registries (read today):
- Godot — Exporting for the Web (4.7): https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html
- Godot — Exporting for Android (4.7): https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_android.html
- Godot — Optimizing a build for size: https://docs.godotengine.org/en/stable/engine_details/development/compiling/optimizing_for_size.html
- Godot — Internationalizing games: https://docs.godotengine.org/en/stable/tutorials/i18n/internationalizing_games.html
- Godot — download archive (version list): https://godotengine.org/download/archive/
- Godot — 4.7.1 maintenance release note: https://godotengine.org/article/maintenance-release-godot-4-7-1/
- Godot downloads: https://downloads.godotengine.org/?version=4.7.2&flavor=stable&slug=linux.x86_64.zip&platform=linux.64 and https://godot-releases.nbg1.your-objectstorage.com/4.7.2-stable/Godot_v4.7.2-stable_export_templates.tpz
- Capacitor — Updating to 9.0: https://capacitorjs.com/docs/next/updating/9-0
- Capacitor Android 8.6.3 build file: https://cdn.jsdelivr.net/npm/@capacitor/android@8.6.3/capacitor/build.gradle
- Android SDK repository index: https://dl.google.com/android/repository/repository2-3.xml
- npm registry (`npm view`) for: pixi.js, phaser, three, canvaskit-wasm, planck, matter-js, @dimforge/rapier2d, @dimforge/rapier2d-deterministic, box2d3-wasm, vite, vite-plugin-pwa, workbox-build, workbox-window, @capacitor/core, @capacitor/cli, @capacitor/android, @bubblewrap/cli, vitest, playwright, typescript, lighthouse
- jsDelivr file copies used for size measurement, e.g. https://cdn.jsdelivr.net/npm/pixi.js@8.23.0/dist/pixi.min.mjs , https://cdn.jsdelivr.net/npm/canvaskit-wasm@0.42.0/bin/canvaskit.wasm , https://cdn.jsdelivr.net/npm/@dimforge/rapier2d-deterministic@0.21.0/rapier_wasm2d_bg.wasm , https://cdn.jsdelivr.net/npm/planck@1.5.1/dist/planck.min.js

Found through web search today (secondary):
- PixiJS v8 Graphics guide and performance tips: https://pixijs.com/8.x/guides/components/scene-objects/graphics , https://pixijs.com/8.x/guides/concepts/performance-tips
- Trusted Web Activity: https://developer.chrome.com/docs/android/trusted-web-activity/quick-start , https://developer.chrome.com/docs/android/trusted-web-activity/whats-new , https://developer.android.com/develop/ui/views/layout/webapps/guide-trusted-web-activities-version2
- SwiftShader fallback removal: https://chromium.googlesource.com/chromium/src.git/+/lkgr-ios-internal/docs/gpu/swiftshader.md , https://groups.google.com/a/chromium.org/g/blink-dev/c/yhFguWS_3pM , https://developer.chrome.com/blog/supercharge-web-ai-testing
- Godot determinism (third party): https://www.gdquest.com/library/glossary/deterministic_simulation , https://godot.rapier.rs/docs/documentation/determinism , https://forum.godotengine.org/t/gdscript-determinism/108246
- Rapier determinism guide: https://rapier.rs/docs/user_guides/templates/determinism/ and https://www.rapier.rs/docs/user_guides/rust/determinism
- PixiJS v8 launch / migration / 8.16.0: https://pixijs.com/blog/pixi-v8-launches , https://pixijs.com/8.x/guides/migrations/v8 , https://pixijs.com/blog/8.16.0
- Lighthouse releases (PWA category removal): https://github.com/GoogleChrome/lighthouse/releases ; Chrome installability criteria: https://developer.chrome.com/blog/update-install-criteria ; Lighthouse PWA docs (deprecated): https://developer.chrome.com/docs/lighthouse/pwa/installable-manifest
- JS math accuracy: https://dev.to/stdlib/whose-maths-is-it-knc , https://esdiscuss.org/topic/es6-accuracy-of-special-functions , https://bugzilla.mozilla.org/show_bug.cgi?id=1823880 , https://bugzilla.mozilla.org/show_bug.cgi?id=967709 , https://groups.google.com/a/mozilla.org/g/dev-platform/c/0dxAO-JsoXI , https://codeberg.org/perplexdotgg/bounce/issues/8 , https://macwright.com/2020/02/14/math-keeps-changing
- Godot web on mobile (forum, anecdotal): https://forum.godotengine.org/t/godot-4-web-export-stutters-on-mobile-its-probably-your-art-pipeline-not-your-code-31fps-to-60fps-benchmarks-inside/143268 , https://forum.godotengine.org/t/handling-particle-shader-compilation-lag-in-godot-4-web-compatibility-renderer/36170 , https://forum.godotengine.org/t/godot-3-x-vs-4-x-for-web-and-mobile-exports-in-2026/138990
- Defold RTL: https://forum.defold.com/t/rtl-persian-arabic-text-support-for-defold/82091 , https://forum.defold.com/t/arabic-rtl-i18n-support/23626
- Capacitor 9 preparation (third party): https://capgo.app/blog/preparing-for-capacitor-9/
