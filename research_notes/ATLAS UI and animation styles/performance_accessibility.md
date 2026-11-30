# Performance, accessibility and implementation constraints on rich animation for ATLAS (as of Nov 2026)

Method note for the report writer: in this session web.dev, developer.chrome.com, www.w3.org, gsap.com and cdn.jsdelivr.net could NOT be fetched (network policy blocked the hosts). Support data therefore comes from the `web-features` npm package v3.48.0 (the dataset behind webstatus.dev and Baseline, downloaded from registry.npmjs.org on 2026-11-30), and library sizes were MEASURED locally from the npm tarballs of the latest published versions (gzip -9; esbuild 0.24 for tree-shaken entry points). Claims from pages I could not open are cited to search-result summaries and flagged. Anything older than 2024 is flagged "[pre-2024]".

---

## 1. Rendering cost: what is cheap vs expensive on real devices

### Takeaway
Only `transform` and `opacity` (plus, in Chromium, `filter`, `clip-path` and scroll/view timelines) can animate entirely on the compositor thread; everything else (width/height/top/left, box-shadow, background, gradients, most SVG attributes) re-runs layout and/or paint every frame on the main thread. Blur is the most hardware-sensitive effect: `backdrop-filter` over scrolling content is a well-documented source of scroll jank on some Android GPUs, and every promoted layer costs GPU memory of roughly width x height x DPR^2 x 4 bytes. No controlled, published, cross-device benchmark of backdrop-filter or box-shadow cost on mid-range Android was found.

### Cited Findings
- Compositor-only guidance: Google's web.dev article "Stick to compositor-only properties and manage layer count" (Paul Lewis, [pre-2024] original) says to animate only transform and opacity and warns against overusing layer promotion because "layers require memory and management" — [web.dev](https://web.dev/articles/stick-to-compositor-only-properties-and-manage-layer-count) (host blocked; content via search summary).
- Motion's "Web Animation Performance Tier List" (dated Nov 5, 2025): S-tier = runs entirely on the compositor thread, "Heavy main thread work won't affect an S-Tier animation - it'll stay a smooth 60 or 120fps"; S-tier properties listed as transform, opacity, filter, clip-path and ScrollTimeline; A-tier = same properties set from JavaScript each frame; "S-Tier animations always require the creation of a layer" — [motion.dev blog](https://motion.dev/blog/web-animation-performance-tier-list) (via search summary; placement of backdrop-filter and box-shadow not confirmed).
- WebKit power guidance: animating properties other than transform, opacity and filter can trigger layout and paint, which costs CPU; prefer declarative CSS animations over script because the browser can skip them when not visible — [WebKit blog, "How Web Content Can Affect Power Usage"](https://webkit.org/blog/8970/how-web-content-can-affect-power-usage/) [pre-2024, 2019].
- Layer memory formula widely cited: a composited layer stores a bitmap of roughly width x height x DPR^2 x 4 bytes, so a 1000x1000 CSS px element at DPR 2 is about 8 MB of GPU memory — [mspk substack, "What will-change actually does to your GPU memory"](https://mspk.substack.com/p/what-will-change-actually-does-to); [dev.to "The will-change tax"](https://dev.to/ouvarov/the-will-change-tax-how-a-600-kb-transform-hint-cost-me-5-mb-n26). Worked for ATLAS: a full-screen 412x915 CSS px layer on a DPR 2.625 phone = 1082x2402 device px x 4 B ≈ 10.4 MB per layer (my arithmetic from the formula).
- "Layer explosion" / overlap cascade: promoting one element can force overlapping siblings into their own layers; one developer measured a 680x1491 wrapper costing 4.1 MB only because it overlapped composited content (the cost fell on the "victim", not the element with will-change) — [dev.to, "The will-change tax: how a 600 KB transform hint cost me 5 MB"](https://dev.to/ouvarov/the-will-change-tax-how-a-600-kb-transform-hint-cost-me-5-mb-n26).
- Layer-count rules of thumb (blog heuristics, not browser thresholds): "healthy pages have 5-20 compositing layers; above 50 investigate; above 100 almost certainly a layer explosion"; another says mobile handles 30-50 layers well, hundreds cause problems; some browsers crash the tab under GPU memory pressure — [loke.dev "The layer explosion"](https://loke-dev-lokedevs-projects.vercel.app/blog/the-layer-explosion-gpu-memory); [Opera dev, "Everything you need to know about will-change"](https://dev.opera.com/articles/css-will-change-property) [pre-2024].
- will-change best practice: set it shortly before the animation and remove it after; never blanket selectors like `* { will-change: transform }` — [Opera dev](https://dev.opera.com/articles/css-will-change-property) [pre-2024]; [GSAP community note on will-change](https://gsap.com/community/will-change).
- backdrop-filter jank is real but GPU/engine-specific (bug reports, not benchmarks):
  - Firefox for Android: scrolling on apple.com much less smooth than Chrome because of backdrop-filter — [Mozilla bug 1732817](https://bugzilla.mozilla.org/show_bug.cgi?id=1732817); turning off the backdrop filter on m.youtube.com "immediately relieves the lag"; Mali-G710 (Pixel 7) blur used several intermediate render targets and a scissored clear caused "noticeable stutter"; Mozilla engineers note "we really get hurt by the presence of multiple backdrop filter items on the same tile" — [Bugzilla search summary incl. bugs 1891831, 1779085](https://bugzilla.mozilla.org/show_bug.cgi?id=1891831).
  - Reports say Chrome on Android generally does not show the same issue on those test pages — [Mozilla bug 1779085](https://bugzilla.mozilla.org/show_bug.cgi?id=1779085).
  - "css backdrop filter slow on android chrome" (Stack Overflow, 2022) [pre-2024] — [kiwix mirror](https://kiwix.lema.org/stackoverflow.com_en_all_2023-11/questions/74035280/css-backdrop-filter-slow-on-android-chrome).
  - Flutter (not web, same GPU class): poor blur fluidity on a Motorola Edge 30 with Impeller/Vulkan — [flutter issue 148493](https://github.com/flutter/flutter/issues/148493).
- Mozilla's measurement method for such bugs: a test page logging the delta time of the first 10 requestAnimationFrame callbacks — a cheap DIY frame-time probe — [Bugzilla summary](https://bugzilla.mozilla.org/show_bug.cgi?id=1732817).
- `backdrop-filter` became Baseline (newly available) only on 2024-09-16 (Safari 18 dropped the -webkit- prefix requirement; Chrome 76, Firefox 103) — [web-features 3.48.0 data, as on webstatus.dev](https://webstatus.dev/features/backdrop-filter).
- Unthrottled small animations can repaint far more than they show: a 5x20 px CSS animation in Firefox OS invalidated the whole viewport and drove the process to ~30-40% CPU — [Mozilla bug 708524](https://bugzilla.mozilla.org/show_bug.cgi?id=708524) [pre-2024, 2011].

### Inferences
- Cheap tier for ATLAS (safe on mid-range Android): transform/opacity transitions and keyframes, short WAAPI animations, View Transitions cross-fades, scroll-driven animations of transform/opacity (where supported).
- Medium tier (fine if static or small): static gradients, static box-shadows, a static (non-animated) `filter`, small SVG icons with CSS transform animation.
- Expensive tier (avoid or gate): animating box-shadow/blur radius/gradients/width/height/top/left; `backdrop-filter` on large or multiple elements over scrolling content (e.g., a sticky glass header over a scrolling list is the textbook jank case); animating SVG path `d`/filters; large always-on layers; many concurrent `will-change` hints.
- Cheap substitutes: fake "glass" with a semi-transparent solid background (rgba/`color-mix`) and no blur; animate a box-shadow by cross-fading the opacity of a pseudo-element that carries a static shadow; blur a pre-rendered image asset instead of blurring live.
- If glass is used, limit it to one small fixed element, and drop the blur under `prefers-reduced-transparency` (Chromium) and a low-end heuristic (e.g., `navigator.hardwareConcurrency <= 4` or `navigator.deviceMemory <= 4`, Chromium-only) — heuristic choice is my suggestion, not a sourced threshold.

### Gaps
- No credible controlled benchmark (ms/frame or fps) for backdrop-filter, filter: blur, large box-shadow or SVG animation on specific mid-range Android devices was found; the evidence is bug reports and rules of thumb. ATLAS should measure on its own target devices (see section 6).
- Could not open the motion.dev tier list to confirm where backdrop-filter and box-shadow sit.

---

## 2. Core Web Vitals in 2026 and how animation affects them

### Takeaway
Thresholds are unchanged: LCP <= 2.5 s, INP <= 200 ms, CLS <= 0.1, judged at the 75th percentile of real page loads (poor: LCP > 4 s, INP > 500 ms, CLS > 0.25). Animation hurts INP when JavaScript animation or animation setup runs on the main thread during interactions (long tasks > 50 ms), hurts CLS when it animates layout properties, and hurts LCP when the hero is hidden behind an entrance animation or heavy script/WASM is loaded before it.

### Cited Findings
- Good thresholds LCP <= 2.5 s, INP <= 200 ms, CLS <= 0.1, assessed at the 75th percentile of real users in CrUX; INP replaced FID as a Core Web Vital on 12 March 2024; "poor" INP > 500 ms, "poor" LCP > 4.0 s — [corewebvitals.io (2026)](https://corewebvitals.io/core-web-vitals); [digitalapplied.com CWV 2026](https://www.digitalapplied.com/blog/core-web-vitals-2026); canonical source [web.dev/articles/vitals](https://web.dev/articles/vitals) (blocked in this session).
- Some 2026 articles describe an "INP tightening" update, but at least one frames it as a measurement change rather than a threshold change; no evidence the numeric thresholds changed — [dev.to (monstermegs)](https://dev.to/monstermegs/core-web-vitals-update-tightens-inp-for-faster-sites-3joi). Treat "tightened INP" claims as unverified.
- Compositor-thread (S-tier) animations stay smooth even when the main thread is busy, while JS-driven per-frame animations (A-tier and below) compete with input handling — [motion.dev tier list](https://motion.dev/blog/web-animation-performance-tier-list).
- WebKit: declarative CSS animations can be optimized away when not visible; script-driven ones cannot — [WebKit blog](https://webkit.org/blog/8970/how-web-content-can-affect-power-usage/) [pre-2024].

### Inferences
- INP: a click handler that starts a CSS class change or `element.animate()` is cheap; a handler that synchronously measures and writes layout in a loop (layout thrash: read offsetHeight, write style, read again) or boots a library/WASM runtime is not. Start animations after the state change is painted (e.g., toggle a class; avoid heavy work in the same task). The View Transitions API's `startViewTransition` callback must be fast, because the page is frozen until the new state is captured.
- CLS: animations using `transform` do not cause layout shifts; animating `top`/`height`/`margin` or inserting content above the fold does. Entrance animations should use transform/opacity on content whose space is already reserved.
- LCP: do not fade the hero heading/image in from `opacity: 0` with JS that runs late; do not put a Lottie/Rive/Three.js canvas as the LCP element; lazy-load any heavy runtime after first render and only when in view.
- Long tasks: a 50 ms main-thread task is the standard "long task" boundary (my background knowledge; see Gaps) — a 300-500 KB JS library parse/compile on a mid-range Android can itself be a long task.

### Gaps
- Could not fetch web.dev to quote the official threshold table, the INP "presentation delay" breakdown, or the View Transitions performance guidance directly; thresholds above are corroborated by several 2026 secondary sources only.
- No measured data on how much a given animation library's parse/compile time adds to INP/LCP on a mid-range Android was found.

---

## 3. Accessibility requirements for motion (WCAG 2.2, vestibular, media queries)

### Takeaway
At WCAG 2.2 AA, the binding rules are 2.2.2 Pause, Stop, Hide (any auto-starting motion lasting > 5 s, running in parallel with other content, needs a pause/stop/hide control) and 2.3.1 Three Flashes or Below Threshold (Level A). 2.3.3 Animation from Interactions is AAA but is the one that maps to vestibular safety, and its sufficient technique is honoring `prefers-reduced-motion`. Large-scale movement (parallax, zoom, large translations, multi-speed/multi-direction motion) is the trigger class; opacity, color and blur changes are generally safe, which is why "reduce, don't remove" (swap motion for fades) is the consensus. `prefers-reduced-motion` and `prefers-contrast` are Baseline widely available; `prefers-reduced-transparency` is Chromium-only (Chrome 119+); `prefers-reduced-data` ships in no browser.

### Cited Findings
- 2.3.3 Animation from Interactions is Level AAA: motion animation triggered by interaction can be disabled unless essential. W3C names parallax scrolling (background and foreground moving at different rates) as a typical non-essential animation; vestibular reactions can include nausea, migraines and sometimes needing bed rest. Content triggered indirectly (hover, scrolling into view) can also fail 2.3.3; auto-starting content is handled by 2.2.2 instead. Sufficient technique: C39 (CSS `prefers-reduced-motion`); SCR40 covers JS-driven animation; a site toggle is also acceptable — [W3C Understanding 2.3.3](https://w3c.github.io/wcag/understanding/animation-from-interactions.html); [C39](https://w3c.github.io/wcag/techniques/css/C39); [SCR40](https://w3c.github.io/wcag/techniques/client-side-script/SCR40).
- A Jan 2025 public comment proposes extending 2.3.3 to non-interaction animation (e.g., rolling counters); this is a proposal, not a requirement — [public-comments-wcag20 Jan 2025](https://lists.w3.org/Archives/Public/public-comments-wcag20/2025Jan/0001.html).
- 2.2.2 Pause, Stop, Hide (Level A): for moving, blinking or scrolling information that starts automatically, lasts more than five seconds and is presented in parallel with other content, there must be a mechanism to pause, stop or hide it unless essential — [W3C Understanding 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide) (page not fetched; criterion text from the standard).
- 2.3.1 Three Flashes or Below Threshold (Level A): nothing flashes more than three times in any one-second period, or the flash is below the general and red flash thresholds — [W3C Understanding 2.3.1](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold) (not fetched in this session; criterion text from the standard — verify wording).
- Trigger taxonomy: "animations that move an object across a large amount of space are most apt to trigger a negative response," while animations of "non-moving properties, like opacity, color, and blurs, are unlikely to be problematic" — [A List Apart, "Designing Safer Web Animation for Motion Sensitivity"](https://alistapart.com/article/designing-safer-web-animation-for-motion-sensitivity) [pre-2024, 2015]. WebKit adds that multi-speed or multi-directional movement beyond classic parallax can trigger vestibular responses, and recommends "disabling or using variants" under the media query — [WebKit, "Responsive Design for Motion"](https://webkit.org/blog/7551/responsive-design-for-motion/) [pre-2024, 2017].
- Reduce vs remove: IBM recommends two motion variants via the media query (one for reduced, one for no preference), but says bounce effects are better with no motion at all — [IBM Design on Medium](https://medium.com/design-ibm/accessible-motion-why-its-essential-and-how-to-do-it-right-ff38afcbc7a9); web.dev's Learn Accessibility "Animation and motion" module covers the same — [web.dev/learn/accessibility/motion](https://web.dev/learn/accessibility/motion). No authoritative rule requires reduced = zero motion.
- Browser support (web-features 3.48.0, webstatus.dev data, Nov 2026) — [webstatus.dev](https://webstatus.dev/):
  - `prefers-reduced-motion`: Baseline widely available (Chrome 74, Firefox 63, Safari 10.1 / iOS 10.3).
  - `prefers-contrast`: Baseline widely available since 2024-11-30 (Chrome 96, Firefox 101, Safari 14.1).
  - `prefers-reduced-transparency`: NOT Baseline; Chrome/Edge/Chrome Android 119 only (no Firefox, no Safari).
  - `prefers-reduced-data`: no shipping browser support at all.
  - `prefers-color-scheme`: Baseline widely available.

### Inferences
- ATLAS's existing global reduced-motion rule likely satisfies C39, but a blanket `animation: none; transition: none` can break things that rely on `animationend`/`transitionend` events and removes helpful non-vestibular feedback. Better pattern: under `reduce`, set durations to ~0.01ms only for movement (translate/scale/parallax/zoom/page slides) and keep short opacity/color cross-fades. Also gate JS (WAAPI, View Transitions, any library) with `matchMedia('(prefers-reduced-motion: reduce)')`, since CSS rules do not stop `element.animate()` or a library loop.
- Because many teens on shared/older Android phones may not know about the OS setting, an in-app "Reduce motion" toggle (stored locally, no data collection) would meet 2.3.3 and the W3C "always give users the ability to turn off unnecessary movement" guidance.
- Animated mascots/characters that loop more than 5 s alongside content need a pause control (2.2.2) or must stop after <= 5 s.
- Glass/blur effects: provide a solid fallback under `prefers-reduced-transparency: reduce` (Chromium) and `prefers-contrast: more` (all engines), and always verify text contrast over the worst-case background (blur does not guarantee contrast).
- Never build flashing celebration effects (confetti strobe, rapid color flashes) faster than 3 per second.

### Gaps
- vestibular.org and the A11y Project pages were not reached; no prevalence statistics for vestibular disorders among teens were gathered.
- Could not open the W3C pages to quote 2.2.2/2.3.1 verbatim.

---

## 4. Library options for a no-build, self-hosted static site: size, license, necessity

### Takeaway
For ATLAS's needs, native CSS + WAAPI + View Transitions + scroll-driven animations cover most effects at 0 KB. If a library is needed, Motion's `mini` animate (~3.3 KB gz) or anime.js v4's `waapi` (~4.7 KB gz) are the lightest; GSAP core is ~28 KB gz (+18 KB for ScrollTrigger) and is free but under a proprietary non-OSI license. Lottie/dotLottie, Rive and Three.js are an order of magnitude heavier (46 KB to ~1.1 MB gz) and Rive/dotLottie fetch their WASM from public CDNs by default, which would violate the no-third-party-request policy unless reconfigured.

### Cited Findings
Measured sizes (latest npm versions on 2026-11-30; "gz" = gzip -9 of the shipped file; tree-shaken rows built with esbuild --bundle --minify, ESM). Versions/licenses from [registry.npmjs.org](https://registry.npmjs.org/):

| Library (version, license) | File / entry | Minified raw | gzip -9 |
|---|---|---|---|
| Motion 14.14.0 (MIT) | `animate` from `motion/mini` (WAAPI-only) | 8.6 KB | **3.3 KB** |
| Motion 14.14.0 | `animate` from `motion` (hybrid JS+WAAPI) | 72.4 KB | 26.4 KB |
| Motion 14.14.0 | `animate, scroll, inView, stagger` | 80.3 KB | 29.6 KB |
| Motion 14.14.0 | `dist/motion.js` UMD (everything vanilla) | 191.6 KB | 64.5 KB |
| GSAP 3.15.1 ("Standard 'no charge' license") | `gsap.min.js` core | 73.4 KB | **28.4 KB** |
| GSAP 3.15.1 | `ScrollTrigger.min.js` | 44.7 KB | 18.0 KB |
| GSAP 3.15.1 | `SplitText.min.js` | 8.0 KB | 3.7 KB |
| GSAP 3.15.1 | `MorphSVGPlugin.min.js` | 21.2 KB | 9.6 KB |
| GSAP 3.15.1 | `Flip.min.js` | 25.6 KB | 9.7 KB |
| anime.js 4.5.0 (MIT) | `waapi` only (tree-shaken) | 10.5 KB | **4.7 KB** |
| anime.js 4.5.0 | `animate` only (JS engine) | 31.5 KB | 12.5 KB |
| anime.js 4.5.0 | full `anime.umd.min.js` | 118.0 KB | 40.6 KB |
| lottie-web 5.13.0 (MIT) | `lottie_light.min.js` (SVG renderer, no expressions) | 168.4 KB | 46.4 KB |
| lottie-web 5.13.0 | `lottie_svg.min.js` | 242.6 KB | 62.3 KB |
| lottie-web 5.13.0 | `lottie.min.js` (all renderers) | 305.7 KB | 76.1 KB |
| @lottiefiles/dotlottie-web 0.83.2 (MIT) | `dist/index.js` + `dotlottie-player.wasm` | 161.0 KB + 1,225.7 KB | 31.3 KB + 492.2 KB = **~524 KB** |
| @rive-app/canvas-lite 2.55.1 (MIT) | `rive.js` + `rive.wasm` | 574.0 KB + 906.4 KB | 128.9 KB + 373.6 KB = **~503 KB** |
| @rive-app/canvas 2.55.1 (MIT) | `rive.js` + `rive.wasm` | 721.3 KB + 2,356.1 KB | 160.3 KB + 981.6 KB = **~1.14 MB** |
| three 0.187.0 (MIT) | minimal tree-shaken (Scene, Camera, WebGLRenderer, Mesh, Box, StandardMaterial, Light) | 536.8 KB | **133.0 KB** |
| three 0.187.0 | everything (`export * from "three"`) | 748.7 KB | 189.6 KB |
| @theatre/core 0.7.2 (Apache-2.0) | `dist/index.js` (runtime; editor `@theatre/studio` is separate) | 225.0 KB | 50.0 KB |

(Notes: the `rive.js` files appear unminified in the package, so a minifier would shrink the JS portion. three 0.187 ships no `.min.js` in `build/`, so the table uses esbuild-minified output. Brotli would be ~10-20% smaller, but see Gaps on whether GitHub Pages serves Brotli.)

- GSAP: npm `license` field is "Standard 'no charge' license: https://gsap.com/standard-license" (not an OSI license); the package README says "Thanks to Webflow, GSAP is now 100% FREE including ALL of the bonus plugins like SplitText, MorphSVG ... even for commercial use" and banners read "Copyright 2026, GreenSock. All rights reserved." — [GSAP README in npm tarball](https://raw.githubusercontent.com/greensock/GSAP/master/README.md); [Webflow announcement](https://webflow.com/blog/gsap-becomes-free).
- GSAP license restriction: "Prohibited Uses" include use in tools that let users build visual animations without code that "competes with Webflow's visual animation building capabilities"; using GSAP in ordinary code is fine; interpretation for builder-like tools is disputed — [ScanCode LicenseDB, gsap-standard-no-charge-2025](https://scancode-licensedb.aboutcode.org/gsap-standard-no-charge-2025.html); [Wind River license list](https://open.windriver.com/info/uni-license-list/licenses/gsap-standard-no-charge-2025.html); [Pinegrow forum discussion](https://forum.pinegrow.com/t/gsap-has-been-acquired-by-webflow/9906). (gsap.com itself was blocked; verify against [gsap.com/standard-license](https://gsap.com/standard-license).)
- Third-party runtime requests (verified by reading the npm packages): `@lottiefiles/dotlottie-web@0.83.2` hard-codes default WASM URLs `https://cdn.jsdelivr.net/npm/@lottiefiles/dotlottie-web@0.83.2/dist/dotlottie-player.wasm` with an `unpkg.com` fallback, and exposes `setWasmUrl`; `@rive-app/canvas@2.55.1` `rive.js` references `unpkg.com` and `cdn.jsdelivr.net/npm/` as WASM sources and exposes `RuntimeLoader.setWasmUrl(...)` — [npm: @lottiefiles/dotlottie-web](https://www.npmjs.com/package/@lottiefiles/dotlottie-web); [npm: @rive-app/canvas](https://www.npmjs.com/package/@rive-app/canvas).
- Native platform coverage (web-features 3.48.0 / webstatus.dev, Nov 2026) — [webstatus.dev](https://webstatus.dev/):
  - Web Animations API (`element.animate`): Baseline widely available since 2023.
  - `linear()` easing (enables spring/bounce curves in pure CSS/WAAPI): Baseline widely available (low 2023-12-11, high 2026-06-11).
  - Individual transforms (`translate`, `scale`, `rotate` properties): widely available.
  - `@starting-style` and `transition-behavior: allow-discrete` (enter/exit animations for display:none, popovers, dialogs): Baseline newly available 2024-08.
  - Same-document View Transitions: Baseline newly available 2025-10-14 (Chrome 111, Firefox 144, Safari 18); `view-transition-class` 2025-10-14; `:active-view-transition` 2026-01-13.
  - Cross-document (MPA) View Transitions (`@view-transition { navigation: auto }`): NOT Baseline — Chrome 126, Safari 18.2, no Firefox.
  - Scroll-driven animations (`animation-timeline: scroll()/view()`): Baseline newly available 2026-10-27 (Chrome 115, Safari 26, Firefox 159).
  - Scroll-triggered animations: Chrome 146 only. `interpolate-size`/`calc-size` (animate to `height: auto`): Chromium 129 only.
  - Registered custom properties (`@property`, animatable gradients/variables): Baseline newly available 2024-07.
  - Motion path (`offset-path`): widely available. `animation-composition`: widely available (2026-01-04).

### Inferences
- Unnecessary for ATLAS given native features: Motion's full bundle, anime.js full, GSAP core for simple tweens/staggers (WAAPI + `linear()` springs + `@starting-style` cover them), GSAP ScrollTrigger for simple reveal/progress effects (CSS scroll-driven animations are now Baseline; fall back to IntersectionObserver + class toggle for older Firefox/Safari), Flip (View Transitions handles most shared-element transitions within a page), Theatre.js (an authoring/sequencing tool aimed at complex cinematic scenes; overkill).
- Possibly justified: a tiny helper (Motion mini 3.3 KB or anime.js waapi 4.7 KB) if the team wants a nicer API with promises and staggers; GSAP only if complex timelines/SVG morphing become central — and its non-OSI license should be noted in ATLAS's license docs.
- Characters: lottie_light (46 KB gz + JSON per animation, SVG-rendered, main-thread) is the cheapest vector-character route; Rive (~0.5-1.1 MB gz) and dotLottie (~0.5 MB gz) carry WASM costs too large for slow networks unless loaded on demand, cached by the service worker, and reconfigured with `setWasmUrl` to self-hosted files. Consider hand-authored SVG + CSS animation or sprite sheets (CSS `steps()`) as the 0 KB runtime alternative.
- 3D: Three.js minimal is ~133 KB gz before any models/textures and keeps the GPU busy continuously; inconsistent with ATLAS's audience unless strictly opt-in. CSS 3D transforms (`perspective`, `rotateY`) give card-flip depth at 0 KB.
- No-build delivery: all of the above ship ESM or UMD files that can be vendored into the repo and loaded with `<script type="module">` or import maps (import maps are Baseline; not re-verified this session), satisfying "no CDN at runtime."

### Gaps
- Could not reach motion.dev, anime.js, rive.app or lottiefiles.com docs to compare their advertised sizes against these measurements (Motion historically advertises smaller numbers for `animate` than measured here; difference likely due to measurement method — unverified).
- GitHub Pages compression (gzip vs Brotli) was not verified this session.
- Rive/dotLottie animation file sizes (`.riv`, `.lottie`) per character were not measured.

---

## 5. Battery and data costs on phones; reduced-data media query

### Takeaway
No controlled phone battery measurement for web animations was found; evidence is CPU/power bug reports showing that a poorly implemented or invisible infinite animation can burn 10-50% CPU. The practical rules: prefer declarative CSS/WAAPI on compositor properties, stop loops when off-screen or the tab is hidden, and avoid shipping heavy runtimes/assets. `prefers-reduced-data` is unusable (no browser ships it); the Network Information API's `saveData` is the only signal and it is Chromium-only (background knowledge, not re-verified).

### Cited Findings
- A small infinite CSS image-loader animation caused ~50% CPU load in Firefox 88 (about 10% more than Safari) even though "no animation is visually recognizable" — [Mozilla bug 1698644](https://bugzilla.mozilla.org/show_bug.cgi?id=1698644) [pre-2024, 2021].
- 163.com homepage animation measured on a Mac: ~15.5 W in Firefox vs ~6.7 W in Safari (single desktop sample) — [Mozilla bug 984961](https://bugzilla.mozilla.org/show_bug.cgi?id=984961) [pre-2024].
- WebKit kept repainting/recalculating styles during a hardware-accelerated animation, linked by the reporter to faster battery drain — [WebKit bug 228833](https://bugs.webkit.org/show_bug.cgi?id=228833) [pre-2024, 2021].
- WebKit guidance: prefer CSS animations; the engine can avoid work for content that is not visible; avoid animating properties that trigger layout/paint — [WebKit blog](https://webkit.org/blog/8970/how-web-content-can-affect-power-usage/) [pre-2024, 2019].
- `prefers-reduced-data`: no browser support in the web-features dataset (Nov 2026) — [webstatus.dev](https://webstatus.dev/).

### Inferences
- Data budget, concretely: Rive full (~1.14 MB gz) is larger than many entire educational pages; on a 2G/3G-class connection that is seconds of download and real money for prepaid users. Lottie light + a small JSON or inline SVG is ~50 KB; native CSS is 0 KB.
- Pause continuous animations (characters, ambient backgrounds, canvases) via IntersectionObserver when off-screen and `document.visibilitychange` when hidden; requestAnimationFrame already pauses in background tabs, but `setInterval`-driven loops do not.
- Avoid infinite decorative loops entirely; a one-shot animation on interaction costs battery only while running.
- Service-worker caching amortizes library/WASM cost after first visit but does not remove first-visit cost or parse/compile cost on each load.

### Gaps
- No measured mAh/percent battery data for web animations on Android phones was found.
- Did not verify `navigator.connection.saveData` / `Save-Data` header current support this session.

---

## 6. Testing tools and measuring smoothness

### Takeaway
Use Chrome DevTools (Performance panel with CPU throttling, Rendering panel's Paint flashing / Layer borders / Frame Rendering Stats, Layers panel), remote debugging on a real mid-range Android via `chrome://inspect`, and Lighthouse for load metrics (Lighthouse cannot measure INP directly; it uses Total Blocking Time as a lab proxy). Field data comes from CrUX/PageSpeed Insights, which require no data collection by ATLAS itself. A DIY rAF frame-delta probe is a privacy-safe local tool.

### Cited Findings
- Chrome DevTools' Layers panel shows each layer's memory usage and the reason it was promoted, which is the way to find unexpected layers — [web.dev compositor/layer article (via search summary)](https://web.dev/articles/stick-to-compositor-only-properties-and-manage-layer-count).
- Motion offers MotionScore / "Performance Doctor" tooling that detects running animations and grades them against its tier list — [motion.dev/docs/motionscore](https://motion.dev/docs/motionscore); [score.motion.dev](https://score.motion.dev/). (Third-party hosted; would send ATLAS URLs to an external service — use only on public pages.)
- Frame-time probe used by Mozilla engineers: log delta times between requestAnimationFrame callbacks to quantify stutter — [Mozilla bug 1732817](https://bugzilla.mozilla.org/show_bug.cgi?id=1732817).
- CWV field assessment uses CrUX at the 75th percentile — [corewebvitals.io](https://corewebvitals.io/core-web-vitals).

### Inferences
- Practical protocol for ATLAS: (1) test on one real mid-range Android (e.g., 4 GB RAM, Mali/Adreno mid-tier GPU) over remote DevTools, plus DevTools CPU 4x/6x throttle on desktop; (2) record a Performance trace while scrolling and triggering each animation; look for red frames/dropped frames in the Frames track and long tasks > 50 ms; (3) turn on Paint flashing (green = repaint) — compositor-only animations should show none; (4) Layer borders + Layers panel to count layers and memory (aim for well under ~50 layers / tens of MB); (5) Lighthouse mobile for LCP/CLS/TBT; (6) test with OS reduced-motion on, and with `prefers-reduced-transparency`/`prefers-contrast` emulated in Rendering panel.
- A permanent, env-gated (`?diag=1`) on-screen frame-time overlay using rAF deltas fits ATLAS's privacy policy (no data leaves the device) and the repo's debugging philosophy.

### Gaps
- Could not fetch developer.chrome.com to cite current DevTools feature names (e.g., the Performance panel's live metrics view, "Frame Rendering Stats" naming, Rendering-panel emulation of `prefers-reduced-transparency`), so these are from background knowledge and should be verified.
- No source gathered on Firefox/Safari equivalent tooling.
