# Motion and micro-interaction patterns for ATLAS (late 2026)

Research note on method: this session could reach web search but could **not** fetch most primary pages. Fetches to carbondesignsystem.com, fluent2.microsoft.design, nngroup.com, developer.chrome.com, web.dev, polaris-react.shopify.com, hacks.mozilla.org and cdn.jsdelivr.net failed with DNS errors (those hosts are outside this session's allowed network). Only developer.apple.com could be fetched in full. Most findings below therefore rest on search-result excerpts of the primary pages, not full reads. Where a value comes from my prior knowledge and could not be confirmed this session, it sits in a **Gaps** section and is marked "unverified recall". The report writer should treat those values as leads to check, not facts.

## Which motion principles and tokens do respected design systems publish?

### Takeaway
The systems agree closely. Feedback motion runs about 50-150 ms and component transitions about 150-300 ms. Large moves across the screen get roughly 400-500 ms, and anything longer is reserved for rare, expressive moments. Entrances use ease-out (decelerate) and exits use ease-in (accelerate). Motion should be purposeful, brief, cancellable and optional. Material 3 Expressive and Atlassian have moved from fixed curves toward **spring** tokens, split into "spatial" (position and size) and "effects" (opacity and color).

### Cited Findings
**Apple HIG, Motion page (fetched in full; updated 9 Sept 2025 "Added guidance for Liquid Glass")**
- "Add motion purposefully, supporting the experience without overshadowing it. Don't add motion for the sake of adding motion. Gratuitous or excessive animation can distract people and may make them feel disconnected or physically uncomfortable." — [Apple HIG Motion](https://developer.apple.com/design/human-interface-guidelines/motion.md)
- "Make motion optional… avoid using it as the only way to communicate important information." — [Apple HIG Motion](https://developer.apple.com/design/human-interface-guidelines/motion.md)
- "Aim for brevity and precision in feedback animations. When animated feedback is brief and precise, it tends to feel lightweight and unobtrusive, and it can often convey information more effectively than prominent animation." — [Apple HIG Motion](https://developer.apple.com/design/human-interface-guidelines/motion.md)
- "In apps, generally avoid adding motion to UI interactions that occur frequently." — [Apple HIG Motion](https://developer.apple.com/design/human-interface-guidelines/motion.md)
- "Let people cancel motion. As much as possible, don't make people wait for an animation to complete before they can do anything, especially if they have to experience the animation more than once." — [Apple HIG Motion](https://developer.apple.com/design/human-interface-guidelines/motion.md)
- "Strive for realistic feedback motion that follows people's gestures and expectations… if someone reveals a view by sliding it down from the top, they don't expect to dismiss the view by sliding it to the side." — [Apple HIG Motion](https://developer.apple.com/design/human-interface-guidelines/motion.md)
- Liquid Glass motion is input-aware: it "responds to direct touch interaction with greater emphasis to reinforce the feeling of a tactile experience, but produces a more subdued effect when a person interacts using a trackpad." — [Apple HIG Motion](https://developer.apple.com/design/human-interface-guidelines/motion.md)
- Avoid sustained oscillation near 0.2 Hz, because people are very sensitive to that frequency (stated for visionOS). — [Apple HIG Motion](https://developer.apple.com/design/human-interface-guidelines/motion.md)
- Apple's Liquid Glass adoption guide notes that people can turn on reduce-transparency or reduce-motion settings, which remove or modify Liquid Glass effects. — [Apple, Adopting Liquid Glass](https://developer.apple.com/documentation/technologyoverviews/adopting-liquid-glass.md)
- App Store reduced-motion evaluation criteria say scaling, spinning or peripheral motion can trigger dizziness in motion-sensitive users. — [App Store Connect Help, Reduced motion criteria](https://developer.apple.com/help/app-store-connect/manage-app-accessibility/reduced-motion-evaluation-criteria)
- A TidBITS review reports that with Reduce Motion on, some parts of iOS 26 "may feel abrupt without their normal transitions". So reduced motion should mean *replacing* motion (for example with a cross-fade), not deleting all feedback. — [TidBITS, Oct 2025](https://tidbits.com/2025/10/09/how-to-turn-liquid-glass-into-a-solid-interface/)
- Apple publishes no millisecond duration tokens for custom web or app motion in the HIG Motion page. (Observed in the fetched page: no duration table exists.) — [Apple HIG Motion](https://developer.apple.com/design/human-interface-guidelines/motion.md)

**IBM Carbon**
- Carbon defines two motion styles. "Productive" is significantly faster than "expressive". Productive suits task-focused UI; expressive is reserved for significant moments. — [Carbon motion overview](https://carbondesignsystem.com/elements/motion/overview/) (search excerpt)
- Standard easing: productive `cubic-bezier(0.2, 0, 0.38, 0.9)`, expressive `cubic-bezier(0.4, 0.14, 0.3, 1)`. — [@carbon/motion source (npm)](https://www.npmjs.com/package/@carbon/motion); [@carbon/motion README on unpkg](https://unpkg.com/@carbon/motion@11.29.0/README.md)
- `$duration--fast-01: 70ms` for "micro-interactions such as button and toggle". — [OpenBMC copy of Carbon motion guidelines](https://grok.openbmc.org/raw/openbmc/webui-vue/docs/guide/guidelines/motion.md) (a downstream copy, not Carbon's own page)
- Carbon says there are "six static value tokens" for duration, recommends calling curves through the package (`motion('standard', 'productive')`) and offers a Motion Generator for custom durations that scale with element size. — [Carbon motion overview](https://carbondesignsystem.com/elements/motion/overview/)

**Atlassian Design System**
- Each motion event is defined by three attributes: duration, easing curve and property. The tokens are semantic and bundle all three (for example `motion.popup.enter`). — [Atlassian, Foundations: Motion](https://atlassian.design/foundations/motion)
- `motion.duration.xshort` = 100 ms ("subtle pressed states, quick exits"); `motion.duration.short` = 150 ms ("interactive highlights" such as emphasized hover and pressed states). Easing tokens follow an in/out-plus-style naming, for example `motion.easing.out.bold` and `motion.easing.in.practical`. The example pairing for a dropdown is `motion.duration.short` with `motion.easing.out.bold`. — [Atlassian, Applying motion](https://atlassian.design/foundations/motion/applying-motion)
- The token changelog includes `motion.duration.long/xlong/xxlong` and a `motion.easing.spring` token, which was moved to experimental state. The older motion "variables" are marked "soon be deprecated". — [@atlaskit/tokens changelog](https://app.unpkg.com/@atlaskit/tokens@14.0.0/files/CHANGELOG.md); [Atlassian motion variables](https://atlassian.design/components/motion/variables)

**Microsoft Fluent**
- The Fluent timing-and-easing page lists a "Fast Out, Slow In" curve `cubic-bezier(0, 0, 0, 1)` for UI entering the scene. — [Microsoft Learn, Timing and easing](https://learn.microsoft.com/en-us/windows/apps/design/motion/timing-and-easing)
- Fluent 2's motion page asks for short durations and natural movement (search excerpt only; tokens not visible). — [Fluent 2 Motion](https://fluent2.microsoft.design/motion)

**Material 3 / M3 Expressive**
- M3 Expressive motion uses springs split into **spatial** tokens (position, size, layout) and **effects** tokens (opacity, color), each with fast, default and slow variants. Springs are described by damping ratio (0 = endless bounce, 1 = critically damped, no overshoot) and stiffness (higher = faster). — [material_expressive Flutter docs](https://pub.dev/documentation/material_expressive/0.8.0/); [MaterialSpringMotion class](https://pub.dev/documentation/flutter_floating_bottom_bar/latest/flutter_floating_bottom_bar/MaterialSpringMotion-class.html)
- The example expressive values come from third-party Flutter ports, **and the two ports disagree**. One gives spatial default stiffness 380, damping 0.8; fast 800, 0.6; slow 200, 0.8; effects stiffness 1600 / 3800 / 800 at damping 1. Another gives the default spatial damping as 0.73. — [M3EMotion class](https://pub.dev/documentation/m3e_slider/0.0.2/common_m3e_common/M3EMotion-class.html); [material_expressive](https://pub.dev/documentation/material_expressive/0.7.0/). The official source (Jetpack Compose `MotionScheme`) was not reachable.
- M3 duration tokens run from Short1 (50 ms) to ExtraLong4 (1000 ms). — [Android Compose motion easing rule (third-party wiki)](https://skill-wiki.github.io/atom/android-compose/rule-motion-easing-tokens); [Flutter gen_defaults motion template](https://flutter.googlesource.com/mirrors/flutter/+/HEAD/dev/tools/gen_defaults/lib/motion_template.dart)
- Material's own Android docs on motion theming: [material-components-android Motion.md](https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md)

**Shopify Polaris**
- A motion token page exists at [Polaris Tokens → Motion](https://polaris-react.shopify.com/tokens/motion), but its values could not be fetched or seen in search excerpts.

### Inferences
- A plain-CSS token set for ATLAS consistent with every system above: `--dur-press: 100ms; --dur-micro: 150ms; --dur-component: 220-250ms; --dur-layer: 300ms; --dur-view: 350-400ms`. Use `--ease-out` for entrances, `--ease-in` for exits and `--ease-standard` for moves. Nothing in the core loop (tab, layer, check) should need more than 300 ms.
- Carbon's productive/expressive split maps neatly onto ATLAS. Tool views (tracker, calculators, cost table) should be "productive", meaning fast and nearly invisible. The pathway-completion pulse is the one legitimate "expressive" moment.
- Apple's "avoid motion on frequent interactions" and "let people cancel motion" apply to the tab-picking core loop. A visitor flicking between 3-6 tabs must never wait for a layer animation to finish before the next tap registers. Animations must be interruptible: CSS transitions retarget naturally, while keyframe animations and the View Transitions API do not.
- Springs (M3 Expressive, Atlassian `motion.easing.spring`) are now mainstream in design systems. On the web they are expressible without JS via `linear()` (see below).

### Gaps
- Could not read m3.material.io directly. Values below are **unverified recall**:
  - Durations: short1-4 = 50/100/150/200 ms; medium1-4 = 250/300/350/400; long1-4 = 450/500/550/600; extra-long1-4 = 700/800/900/1000.
  - Easings: standard `cubic-bezier(0.2, 0, 0, 1)`, standard-decelerate `(0, 0, 0, 1)`, standard-accelerate `(0.3, 0, 1, 1)`, emphasized-decelerate `(0.05, 0.7, 0.1, 1)`, emphasized-accelerate `(0.3, 0, 0.8, 0.15)`. "Emphasized" itself is a two-segment path that has no single cubic-bezier. Search results attach conflicting labels to `cubic-bezier(0.2,0,0,1)`.
- Carbon durations other than fast-01, **unverified recall**: fast-02 110 ms, moderate-01 150, moderate-02 240, slow-01 400, slow-02 700. Entrance and exit curves: productive entrance `(0, 0, 0.38, 0.9)`, productive exit `(0.2, 0, 1, 0.9)`, expressive entrance `(0, 0, 0.3, 1)`, expressive exit `(0.4, 0.14, 1, 1)`.
- Fluent 2 tokens, **unverified recall**:
  - Durations: `durationUltraFast` 50, Faster 100, Fast 150, Normal 200, Gentle 250, Slow 300, Slower 400, UltraSlow 500 ms.
  - Curves: `curveDecelerateMid (0,0,0,1)`, `curveDecelerateMax (0.1,0.9,0.2,1)`, `curveDecelerateMin (0.33,0,0.1,1)`, `curveAccelerateMid (1,0,1,1)`, `curveAccelerateMax (0.9,0.1,1,0.2)`, `curveAccelerateMin (0.8,0,0.78,1)`, `curveEasyEase (0.33,0,0.67,1)`, `curveEasyEaseMax (0.8,0,0.2,1)`.
  - Search could not confirm the names (a third-party table did confirm "ultra-fast" = 50 ms: [camoa motion tokens](https://camoa.github.io/dev-guides/css/css-craft/motion-design-tokens)).
- Polaris tokens, **unverified recall**:
  - Durations: `--p-motion-duration-0` through `-500` in 50 ms steps, plus `-5000`.
  - Easings: `--p-motion-ease: cubic-bezier(0.25,0.1,0.25,1)`, `-ease-in: (0.42,0,1,1)`, `-ease-out: (0.19,0.91,0.38,1)`, `-ease-in-out: (0.42,0,0.58,1)`.
- The Atlassian easing curve values (the cubic-bezier numbers behind `out.bold`, `in.practical`) and the spring parameters were not visible.
- Apple publishes spring parameters for SwiftUI (`.smooth`, `.snappy`, `.bouncy`: duration plus bounce) but nothing web-specific. Not researched this session.

## Which patterns make selection/choice UIs feel great?

### Takeaway
The best-regarded choice UIs share four traits. Feedback lands on pointer-down, within about 100 ms. The selection indicator *travels* between options (a single shared element) rather than blinking. Revealed content arrives with a short staggered ease-out, and every motion is interruptible so a fast chooser is never blocked. Momentum, origin-aware motion and "follow the finger" are the invisible details designers cite most.

### Cited Findings
- Rauno Freiberg's "Invisible Details of Interaction Design" (July 2023, republished by Every) defines interaction design as "an artform to make experiences that fluidly respond to human intent". It asks "Do gestures retain momentum?" and praises the "beautifully fluid, interruptible gestures of iOS". It argues that paging feels natural because paging a book is interruptible, while an animation you must wait for is not. — [rauno.me](https://rauno.me/craft/interaction-design); [Every](https://every.to/p/invisible-details-of-interaction-design)
- The same essay: lightweight actions such as showing overlays feel more natural when triggered *during* a gesture than only on release. — [rauno.me](https://rauno.me/craft/interaction-design)
- Emil Kowalski's design-engineering guidance (seen only through mirrors of his "emil-design-eng" agent skill; no primary page fetched). Actions seen 100+ times a day (keyboard shortcuts, command palette) get no animation. Keyboard-initiated actions should not animate. UI animations should stay under 300 ms: dropdowns 150-250 ms, tooltips 125-200 ms, button press feedback 100-160 ms. Default to ease-out; ease-in "makes the interface feel sluggish". The built-in CSS keywords are "too weak". — [emil-design-eng skill (tessl registry mirror)](https://tessl.io/registry/skills/github/emilkowalski/skill/emil-design-eng); [mcpservers.org mirror](https://mcpservers.org/agent-skills/emilkowalski/emilkowalski-skills/emil-design-eng). Mirrors differ slightly on exact thresholds.
- Apple: feedback should be "precisely tied to a successful action" so people "instantly get the message without being distracted". Avoid motion on frequent custom interactions. — [Apple HIG Motion](https://developer.apple.com/design/human-interface-guidelines/motion.md)
- Atlassian assigns 100 ms to pressed states and 150 ms to emphasized hover and pressed highlights, and uses out-easing for things that enter (dropdowns). — [Atlassian, Applying motion](https://atlassian.design/foundations/motion/applying-motion)
- Carbon assigns its fastest token (70 ms) to button and toggle micro-interactions. — [OpenBMC copy of Carbon guidelines](https://grok.openbmc.org/raw/openbmc/webui-vue/docs/guide/guidelines/motion.md)

### Pattern catalog (each built in plain CSS/JS, no framework)

Each pattern lists what it is, why it feels smooth, its values, how to build it, its support and its risk. Support details are under the next question.

1. **Sliding selection indicator (tab underline or pill that travels).** The current state is shown by a single element moving to the chosen tab, so the eye tracks one object. It feels smooth because there is one continuous object, ease-out, and about 200-250 ms.
   - *Build, option A:* one absolutely positioned indicator, set `translate` and `scale`/`width` from `getBoundingClientRect()` in JS, and use a CSS transition. This retargets mid-flight, so it is interruptible.
   - *Build, option B:* CSS anchor positioning (`anchor-name` on the active tab, `position-anchor` on the indicator, `left: anchor(left); width: anchor-size(width)`) plus a transition. No JS measurement is needed (Chrome; Safari 26+).
   - *Build, option C:* give the indicator `view-transition-name: tab-indicator` and swap which tab owns it inside `document.startViewTransition()`.
   - *Risk:* very low.
   - ATLAS already has a "directional tab underline". Moving it to a single traveling element (A or B) is the upgrade.
2. **Morphing / shared-element transition.** The picked tab's label or card visually becomes the header of the new layer. Via View Transitions, give both elements the same `view-transition-name` (one at a time), or use `view-transition-name: match-element` for lists (Chromium). About 250-350 ms, standard easing. *Risk:* a morph over a long distance on a small screen can feel like whole-screen motion, so keep it short.
3. **Staggered reveal.** Children enter in sequence, 30-60 ms apart, with total sequence time kept under about 400 ms. Build with a CSS custom property (`style="--i:2"`, `transition-delay: calc(var(--i) * 40ms)`) and `@starting-style`, so no JS animation loop is needed. *Risk:* long staggers make fast users wait; cap at 4-6 items.
4. **Enter/exit with `@starting-style` + `transition-behavior: allow-discrete`.** This animates elements as they are inserted, or move from `display:none` to shown, such as popovers and `<dialog>`, using only CSS. Exits should be faster than entrances (about 150 vs 200-250 ms).
5. **Height: auto expand/collapse (accordions, "show prerequisites").** `interpolate-size: allow-keywords` on `:root`, or `height: calc-size(auto, size)`. *Support:* Chromium-only (see below), so the fallback is an instant jump, which is acceptable. Alternative that works everywhere: animate `grid-template-rows: 0fr → 1fr`.
6. **Spring layout change (FLIP).** When a layer is inserted and the cards below move, measure First, Last, Invert, Play with the Web Animations API (`el.animate([{transform:'translateY(dy)'},{transform:'none'}], {duration:300, easing:'linear(...spring...)'})`). Transform only, so it is cheap. Or let View Transitions do the FLIP automatically.
7. **Press feedback.** `:active { scale: 0.97 }` (ATLAS has this), at about 100 ms, firing on pointer-down not click. Releasing with a slightly springy `linear()` curve reads as "haptic-like" on the web, where the Vibration API is unreliable (not supported in iOS Safari: recall, not verified this session).
8. **Optimistic UI for checkboxes and trackers.** Flip the checkmark immediately and persist in the background. In ATLAS the data is local, so this is natural. Pair with a 150 ms checkmark stroke draw (`stroke-dashoffset`).
9. **Skeleton vs spinner.** Use a skeleton for content whose layout is known (cards, the cost table), shown only if loading exceeds a threshold (commonly about 300 ms, to avoid flashing). Use no indicator for anything under that. *Gap:* no 2025-26 primary research fetched this session.
10. **Scroll-driven reveal / progress.** `animation-timeline: view()` to fade or rise layers as they scroll in, and `animation-timeline: scroll()` for a reading or progress bar. Off the main thread in Chromium. Wrap in `@supports (animation-timeline: view())`. *Risk:* scroll-linked motion is the classic vestibular trigger, so keep it to opacity and small translate, and disable under reduced motion.
11. **Abandoned-path fade (ATLAS has it) and completion pulse (ATLAS has it).** Keep the pulse a single pass with no loop. Apple warns against sustained oscillation, especially near 0.2 Hz.

### Inferences
- For a 16-19-year-old audience on mid-range Android, the strongest gains come from making the *existing* motion cheaper and interruptible, more than from adding motion. ATLAS's layer entrance uses **blur**. Animating `filter: blur()` is far costlier than opacity and transform, because it repaints every frame and can drop frames on low-end GPUs. Consider replacing the blur with opacity plus a 6-12 px translate, or limiting the blur to small elements. (Inference from general rendering knowledge; no 2026 source fetched.)
- The core choice interaction should feel like Rauno's "interruptible paging". Use CSS transitions, which retarget, for the tab indicator and press states. Reserve View Transitions, which snapshot and are not interruptible mid-flight, for layer and view swaps, and skip or shorten a transition if a new tap arrives (call `transition.skipTransition()`).

### Gaps
- Could not verify product-specific claims about Linear, Stripe, Vercel, Arc, Raycast, Apple.com, Duolingo or Brilliant: no fetchable primary write-ups were reached. Rauno Freiberg worked at Vercel, and his essay is the most-cited "smoothness" reference found. Duolingo's celebratory animation and Brilliant's interactive-lesson feedback are widely discussed, but no source was retrieved this session.
- No 2025-26 empirical research on skeleton screens vs spinners, or optimistic UI, was retrieved.

## What are the state-of-the-art techniques and their browser support in 2026?

### Takeaway
As of late 2026 the safe, framework-free core is all Baseline:
- same-document View Transitions (Baseline since Oct 2025)
- `linear()` easing (Baseline Newly Available Dec 2023; projected Widely Available June 2026)
- `@starting-style`
- CSS transitions, keyframes and the Web Animations API

Next tier, Chrome plus Safari 26 with Firefox lagging:
- scroll-driven animations and anchor positioning. Firefox status could not be confirmed.
- cross-document View Transitions, which Firefox is working on as an Interop 2026 focus area.

`interpolate-size` / `calc-size()` remain Chromium-only, and are usable as progressive enhancement because the fallback is an instant jump.

### Cited Findings
**View Transitions**
- Same-document View Transitions became Baseline Newly Available on 16 Oct 2025, when Firefox 144 shipped. Firefox's first implementation lacked view transition *types*. — [web.dev, Same-document view transitions are now Baseline](https://web.dev/blog/same-document-view-transitions-are-now-baseline-newly-available.md.txt)
- Firefox 147 (released 13 Jan 2026) added view transition types for same-document (SPA) transitions only, not cross-document. — [MDN Firefox 147 release notes](https://developer.mozilla.org/en-US/Firefox/Releases/147)
- Interop 2026's view transitions area covers improving same-document view transitions, `blocking="render"`, `<link rel="expect">`, `:active-view-transition-type()`, and **cross-document view transitions**. Cross-document support was therefore not yet interoperable at the start of 2026. — [web.dev, Interop 2026](https://web.dev/blog/interop-2026?hl=en); [Mozilla Hacks, Launching Interop 2026](https://hacks.mozilla.org/2026/02/launching-interop-2026/); [WebKit, Announcing Interop 2026](https://webkit.org/?p=17818)

**Scroll-driven animations and anchor positioning (Safari)**
- Safari 26.0 shipped scroll-driven animations, which tie CSS animations to scroll progress or to an element's progress through the viewport. — [WebKit Features in Safari 26.0](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/); [Safari 26 release notes](https://developer.apple.com/documentation/safari-release-notes/safari-26-release-notes.md)
- Safari 26.0 shipped CSS anchor positioning. 26.1 added remembering the last successful `position-try` fallback and fixed fallbacks on scroll. 26.2 added the `safe` keyword with `anchor-center`. — [WebKit Safari 26.0](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/); [WebKit Safari 26.1](https://webkit.org/blog/17541/webkit-features-for-safari-26-1/); [WebKit Safari 26.2](https://webkit.org/?p=17640)
- Safari 26.5 fixed scroll-driven animations that kept running when `animation-play-state: paused` was set. — [WebKit Features for Safari 26.5](https://webkit.org/?p=17938)

**`linear()` easing**
- `linear()` enables spring and bounce curves in pure CSS. Chrome's docs list support in Chrome 113, Edge 113, Firefox 112 and Safari 17.2 (one third-party page says Safari 17.4). It is Baseline Newly Available since 2023-12-11, projected Widely Available on 2026-06-11. Unsupported browsers drop the declaration and fall back to the previous valid one, and `CSS.supports()` can detect it. — [Chrome for Developers, linear() easing](https://developer.chrome.com/docs/css-ui/css-linear-easing-function); [web-features explorer: linear-easing](https://web-platform-dx.github.io/web-features-explorer/features/linear-easing)
- Jake Archibald and Adam Argyle built a generator that converts a JS easing function or SVG curve into `linear()`, with presets (Spring, Bounce, Simple elastic, Material emphasized). Chrome also has a newer "Physics based easing" guide. — [Chrome, linear() easing](https://developer.chrome.com/docs/css-ui/css-linear-easing-function); [Chrome, Physics based easing](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/physics-based-easing); [Smashing Magazine, Sept 2023](https://smashingmagazine.com/2023/09/path-css-easing-linear-function)

**`interpolate-size` / `calc-size()`**
- These animate to `height: auto` and other intrinsic sizes. Supported in Chrome and Edge 129+. Browsers without support "perform an instant jump to the target size", and older browsers discard the whole `calc-size()` declaration, so provide a keyword fallback. — [Chrome, Animate to height: auto](https://developer.chrome.com/docs/css-ui/animate-to-height-auto); [Chrome, Animate to intrinsic sizes](https://developer.chrome.com/docs/modern-web-guidance/guides/css/animate-to-intrinsic-sizes)
- caniuse excerpts show iOS Safari through 26.5 and Firefox for Android 152 as "Not supported", and the web-features explorer lists it as Limited availability. — [caniuse interpolate-size](https://caniuse.com/mdn-css_properties_interpolate-size); [web-features explorer: interpolate-size](https://web-platform-dx.github.io/web-features-explorer/features/interpolate-size)

### Inferences
- **ATLAS is a multi-page GitHub Pages site or a single page.** If its tool views are separate HTML files, cross-document View Transitions (`@view-transition { navigation: auto; }` in both pages' CSS) give app-like page changes with zero JS. Chrome and Safari get the animation; Firefox does a normal navigation. This is pure progressive enhancement.
- A recommended `linear()` spring for the layer settle could be generated with the Archibald/Argyle tool (`linear-easing-generator.netlify.app`, URL from recall). Keep a cubic-bezier fallback declared first.
- For indicators, anchor positioning now works in Chrome and Safari 26. The JS-measured transform approach remains the most universal and is cheap.
- Everything above should sit behind ATLAS's existing `prefers-reduced-motion` switch. Apple's guidance and TidBITS' observation suggest *swapping* to cross-fades rather than removing all transitions, because abrupt cuts lose orientation.

### Gaps
- Exact 2026 support, **unverified recall**, to check on webstatus.dev or caniuse:
  - `@starting-style`: Chrome 117, Safari 17.5, Firefox 129 (Baseline Aug 2024).
  - Cross-document View Transitions: Chrome 126, Safari 18.2, Firefox not shipped as of the Interop 2026 launch.
  - `view-transition-class`: Chrome 125, Safari 18.2, Firefox 144.
  - `view-transition-name: match-element`: Chrome 137, other engines uncertain.
  - Scroll-driven animations in Firefox: behind a flag; shipping status in late 2026 unknown.
  - Anchor positioning in Firefox: possibly shipped in 2026, unconfirmed.
- Interop 2026 dashboard pass rates were not retrievable.
- Nested view-transition groups and element-scoped view transitions (`element.startViewTransition`) are Chrome developments from 2025-26. Their status was not verified this session.

## What does the evidence say about ideal durations, and when does animation hurt?

### Takeaway
NN/g's guidance (100-500 ms; about 100 ms for simple feedback, 200-300 ms for larger transitions, around 400 ms only for big moves on large screens) agrees with every design system above and with practitioner rules (under 300 ms for UI). Animation hurts when it is long, frequent, blocking or non-cancellable, when it is the only carrier of information, or when it is large, scaling, spinning, peripheral or oscillating, which triggers vestibular discomfort.

### Cited Findings
- NN/g: typical UI animation durations are 100-500 ms, scaled to complexity and distance traveled. Use the shortest duration that isn't jarring, because too-long animation is the more common mistake. Simple feedback (checkbox, toggle) about 100 ms; modal-style changes 200-300 ms; up to about 400 ms for large movements on big screens. Entrances can run slightly longer than exits. The more frequent the animation, the shorter and subtler it should be. — [NN/g, Executing UX Animations: Duration and Motion Characteristics](https://nngroup.com/articles/animation-duration) (via search summary; page could not be fetched; the article dates from about 2020, so older guidance, still widely cited)
- Several secondary sites attribute a "200-500 ms" range to NN/g that could not be confirmed in the article. — [Val Head, How fast should your UI animations be?](https://valhead.com/?p=2978); [Fronteers, Dec 2024](https://www.fronteers.nl/en/blog/2024/12/microanimations) (Fronteers adds: a good reason is needed to go above 300 ms)
- Practitioner rule: keep UI animations under 300 ms, and give no animation at all to actions repeated 100+ times a day. — [emil-design-eng mirror](https://tessl.io/registry/skills/github/emilkowalski/skill/emil-design-eng)
- Apple: gratuitous motion "can distract people and may make them feel disconnected or physically uncomfortable". Don't make people wait. Don't use motion as the only information carrier. — [Apple HIG Motion](https://developer.apple.com/design/human-interface-guidelines/motion.md)
- Scaling, spinning and peripheral motion can trigger dizziness. — [App Store Connect, Reduced motion criteria](https://developer.apple.com/help/app-store-connect/manage-app-accessibility/reduced-motion-evaluation-criteria); a firsthand account of iOS 26 motion discomfort: [Revert to Saved, July 2025](https://reverttosaved.com/2025/07/13/accessibility-and-apple-dizziness-by-a-thousand-cuts/)
- Carbon and Atlassian put press and toggle feedback at 70-150 ms. — [OpenBMC/Carbon](https://grok.openbmc.org/raw/openbmc/webui-vue/docs/guide/guidelines/motion.md); [Atlassian](https://atlassian.design/foundations/motion/applying-motion)

### Inferences
- Recommended ATLAS budget:
  - press 100 ms
  - tab indicator 200-250 ms
  - new layer entrance 250-300 ms, with stagger children 40 ms apart and at most about 400 ms total
  - abandoned-path fade 150-200 ms (an exit, so faster)
  - view swap 250-350 ms
  - completion pulse up to about 500-600 ms, because it is rare and celebratory
  - tool-view interactions (checkbox, calculator) 100-150 ms or none
- Because tab picking is the most frequent action, its motion should be the subtlest and fully interruptible. Keyboard tab changes (arrow keys) arguably should not animate the layer at all.
- Reduced motion: replace translate, scale and blur with an opacity cross-fade of about 150 ms rather than `animation: none` everywhere, so orientation survives.

### Gaps
- No peer-reviewed 2025-26 study on optimal UI animation duration was found. NN/g's guidance is synthesis, not a controlled experiment. Its supporting research (for example, perception of 100 ms as "instantaneous") is older HCI literature not retrieved here.
- No published data was found on animation performance specifically on mid-range Android phones in 2026 (frame budgets for `filter: blur`, view-transition snapshot cost).
