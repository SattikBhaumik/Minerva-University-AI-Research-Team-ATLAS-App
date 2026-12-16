# Motion and interaction code on the web: techniques, real source, and per-frame cost (as of 2026-12-16)

Method note for the report writer. Library source was read from npm tarballs unpacked in the scratch folder (versions: sonner 2.0.8, vaul 1.1.2, cmdk 1.1.1, motion / motion-dom / framer-motion 15.0.3, @radix-ui/react-presence 1.1.13, @radix-ui/react-focus-scope 1.3.4, @react-spring/core 10.1.2, popmotion 11.0.5, @formkit/auto-animate 0.11.0, @floating-ui/dom and core 1.8.0, @carbon/motion 11.59.0) and from raw.githubusercontent.com main branches. Motion line numbers come from the original TypeScript embedded in the motion-dom@15.0.3 sourcemaps (`sourcesContent`), so they match that release, not necessarily today's GitHub main. Browser support comes from the `web-features` 3.50.0 and `@mdn/browser-compat-data` 8.1.13 npm packages (the data behind Baseline and webstatus.dev), downloaded 2026-12-16. Claims marked [snippet] come only from search-result summaries because the host was blocked here (bram.us, emilkowal.ski, rauno.me, aerotwist.com were unreachable).

Notation used for cost: "per frame" means work done for each displayed frame (16.7 ms budget at 60 Hz, 8.3 ms at 120 Hz). "Main thread" means style, layout, paint and script; "compositor" means the browser's compositor thread or process that moves and blends already-rasterized layers. Where a cost depends on browser internals, that is stated; no browser publishes a formal complexity guarantee.

## Q1. What do the popular libraries do in their source to stay smooth?

### Takeaway
Every library that feels smooth confines per-frame work to `transform` and `opacity` (Sonner, Vaul, auto-animate's add/remove, Motion's accelerated path), takes measurements once per interaction rather than per frame, and decides gestures by velocity as well as distance (Sonner: 45 px or 0.11 px/ms; Vaul: 0.4 px/ms, else 25% of the drawer). The real differences are in interruption: Motion samples a running WAAPI animation at "now" and "now minus 10 ms" to hand velocity to the next animation, while Sonner and Vaul retarget with plain CSS transitions on a fixed curve, which keeps position but not velocity.

### Cited Findings

#### 1. Sonner (toasts) by Emil Kowalski
- Link: https://github.com/emilkowalski/sonner (read: `src/index.tsx`, `src/styles.css`; npm sonner@2.0.8).
- What it does: a stack of toasts; each toast is `position: absolute` and is placed with a CSS custom property `--y` that resolves to a `transform`, animated with CSS transitions (retargetable when interrupted).
- Constants: `TOAST_LIFETIME = 4000` ms, `GAP = 14` px, `SWIPE_THRESHOLD = 45` px, `TIME_BEFORE_UNMOUNT = 200` ms (src/index.tsx L31 to L43); `VISIBLE_TOASTS_AMOUNT = 3`, `TOAST_WIDTH = 356` px (sonner@2.0.8 dist/index.mjs L464, L472). Source: [sonner src/index.tsx](https://github.com/emilkowalski/sonner/blob/main/src/index.tsx#L31-L43)
- Published motion numbers: toast `transition: transform 400ms, opacity 400ms, height 400ms, box-shadow 200ms` (styles.css L89); toaster `transition: transform 400ms ease` (L51); swipe-out keyframes `0.2s ease-out`; collapsed stack scales each older toast by `toasts-before * 0.05`; `@media (prefers-reduced-motion)` sets `transition: none !important; animation: none !important` (L708). Source: [sonner src/styles.css](https://github.com/emilkowalski/sonner/blob/main/src/styles.css#L89)
- Gesture rule (excerpt, src/index.tsx L339 to L348):
  ```ts
  const velocity = Math.abs(swipeAmount) / timeTaken;
  // Movement towards a direction that isn't allowed is dampened, not blocked, so a fast
  // flick can still pass the velocity check. Only dismiss if the direction is allowed.
  if (isAllowedDirection && (Math.abs(swipeAmount) >= SWIPE_THRESHOLD || velocity > 0.11)) {
  ```
  Source: [sonner src/index.tsx L339-L348](https://github.com/emilkowalski/sonner/blob/main/src/index.tsx#L339-L348). Resistance in a disallowed direction is `delta * 1 / (1.5 + |delta| / 20)` (getDampening, L387 to L401).
- Measurement: height is read with `getBoundingClientRect()` once on mount (L163) and again in a `useLayoutEffect` that sets `height: auto`, reads, and restores (L177). Source: [sonner src/index.tsx L163-L177](https://github.com/emilkowalski/sonner/blob/main/src/index.tsx#L163-L177)
- Browser stage: transform and opacity transitions are compositor-eligible; the `height 400ms` transition is a layout property, so the frames in which the front toast's height changes (expanding a collapsed stack) run layout on the main thread. During a drag, each pointermove writes `--swipe-amount-x/y` with `style.setProperty` and the CSS sets `transition: none` while `data-swiping=true`.

#### 2. Vaul (drawer) by Emil Kowalski
- Link: https://github.com/emilkowalski/vaul (read: `src/constants.ts`, `src/index.tsx`, `src/use-snap-points.ts`; npm vaul@1.1.2).
- Constants (entire file):
  ```ts
  export const TRANSITIONS = { DURATION: 0.5, EASE: [0.32, 0.72, 0, 1] };
  export const VELOCITY_THRESHOLD = 0.4;
  export const CLOSE_THRESHOLD = 0.25;
  export const SCROLL_LOCK_TIMEOUT = 100;
  export const BORDER_RADIUS = 8;
  export const NESTED_DISPLACEMENT = 16;
  export const WINDOW_TOP_OFFSET = 26;
  ```
  Source: [vaul src/constants.ts](https://github.com/emilkowalski/vaul/blob/main/src/constants.ts) (lines condensed).
- Release logic: `velocity = |distMoved| / timeTaken` (px/ms); close if `velocity > 0.4`, else close if dragged at least `closeThreshold` (25%) of the visible drawer height or width, else spring back (src/index.tsx L600 to L650). With snap points, `velocity > 2` jumps to the first or last snap point and `velocity > 0.4` with less than 40% of the dimension dragged moves one point (use-snap-points.ts L205). Source: [vaul src/index.tsx L600-L650](https://github.com/emilkowalski/vaul/blob/main/src/index.tsx#L600-L650)
- Overdrag past fully open is logarithmic: `dampenValue(v) = 8 * (Math.log(v + 1) - 2)` (vaul@1.1.2 dist/index.mjs L413 to L415). Source: [npm vaul@1.1.2](https://www.npmjs.com/package/vaul/v/1.1.2)
- Stage: the drawer CSS is `will-change: transform; transition: transform .5s cubic-bezier(.32,.72,0,1)`, and every drag frame writes `transform: translate3d(0, Npx, 0)` inline. The background "iOS sheet" effect is `scale((innerWidth - 26) / innerWidth)` plus an 8 px radius. Source: [vaul@1.1.2 dist/index.mjs L62, L1073-L1102](https://www.npmjs.com/package/vaul/v/1.1.2)
- Scroll versus drag arbitration: `shouldDrag` refuses for 500 ms after open, when text is selected, within 100 ms of a scroll, and walks up the DOM reading `scrollHeight`, `clientHeight` and `scrollTop` of each ancestor until a `role="dialog"` (src/index.tsx L281 to L345). It is only called until the drag is allowed (`if (!isAllowedToDrag.current && !shouldDrag(...))`). `getTranslate` reads `getComputedStyle(element).transform` and parses the matrix. Source: [vaul src/index.tsx L281-L345](https://github.com/emilkowalski/vaul/blob/main/src/index.tsx#L281-L345)

#### 3. cmdk (command menu) by Paco Coursey
- Link: https://github.com/pacocoursey/cmdk (read `cmdk/src/index.tsx`, `cmdk/src/command-score.ts`).
- What it does: on each keystroke, scores every item with `commandScore` (a memoized recursive fuzzy matcher), then re-sorts by moving existing DOM nodes with `appendChild` rather than re-rendering, then scrolls the selection into view with `scrollIntoView({ block: 'nearest' })` (L478 to L482).
- Excerpt (src/index.tsx L400 to L416, condensed):
  ```ts
  getValidItems()
    .sort((a, b) => (scores.get(b.getAttribute('id')) ?? 0) - (scores.get(a.getAttribute('id')) ?? 0))
    .forEach((item) => {
      const group = item.closest(GROUP_ITEMS_SELECTOR)
      if (group) group.appendChild(item.parentElement === group ? item : item.closest(`${GROUP_ITEMS_SELECTOR} > *`))
      else listInsertionElement.appendChild(/* same */)
    })
  ```
  Source: [cmdk index.tsx L368-L426](https://github.com/pacocoursey/cmdk/blob/main/cmdk/src/index.tsx#L368-L426)
- Memo key is `${stringIndex},${abbreviationIndex}` and each state loops over every later occurrence of the next query character (command-score.ts L70 to L100). Source: [cmdk command-score.ts](https://github.com/pacocoursey/cmdk/blob/main/cmdk/src/command-score.ts#L54-L100)
- Height animation hook: a `ResizeObserver` on the list, debounced to one `requestAnimationFrame`, writes `--cmdk-list-height` (L840 to L850) so the app can transition `height`. Source: [cmdk index.tsx L831-L850](https://github.com/pacocoursey/cmdk/blob/main/cmdk/src/index.tsx#L831-L850)

#### 4. Motion (motion.dev, formerly Framer Motion), including the WAAPI path and springs
- Link: https://github.com/motiondivision/motion (package `motion-dom`, read from motion-dom@15.0.3 sourcemaps).
- Which values go to the compositor via WAAPI (src/animation/waapi/utils/accelerated-values.ts L1 to L13):
  ```ts
  /**
   * A list of values that can be hardware-accelerated.
   * Colors aren't included: WAAPI mixes them in sRGB, but JS animations
   * (and the sampler that estimates a WAAPI value on interrupt) mix them
   * in linear color space, so interrupting one would visibly jump.
   */
  export const acceleratedValues = new Set<string>([
      "opacity", "clipPath", "filter", "transform",
  ])
  ```
  Source: [motion-dom src/animation/waapi/utils/accelerated-values.ts](https://github.com/motiondivision/motion/blob/main/packages/motion-dom/src/animation/waapi/utils/accelerated-values.ts) (motion-dom@15.0.3)
- Gate: `supportsBrowserAnimation` requires an accelerated name, a real `HTMLElement`/`SVGElement` in the main window (popups excluded "as it's not possible to sync these animations"), no `onUpdate`, no `repeatDelay`, no `repeatType: "mirror"`, `damping !== 0`, and not `type: "inertia"` (src/animation/waapi/supports/waapi.ts L48 to L89). Source: [motion-dom waapi.ts](https://github.com/motiondivision/motion/blob/main/packages/motion-dom/src/animation/waapi/supports/waapi.ts)
- Springs on the compositor: when `linear()` is supported, a spring generator is converted to WAAPI options (`applyGeneratorOptions`, apply-generator.ts L5 to L17); otherwise WAAPI falls back to `duration 300, ease "easeOut"`. The conversion samples the easing every 10 ms:
  ```ts
  export const generateLinearEasing = (easing, duration, resolution = 10) => {
      let points = ""
      const numPoints = Math.max(Math.round(duration / resolution), 2)
      for (let i = 0; i < numPoints; i++) {
          points += Math.round(easing(i / (numPoints - 1)) * 10000) / 10000 + ", "
      }
      return `linear(${points.substring(0, points.length - 2)})`
  }
  ```
  Source: [motion-dom src/animation/waapi/utils/linear.ts L3-L16](https://github.com/motiondivision/motion/blob/main/packages/motion-dom/src/animation/waapi/utils/linear.ts) (types removed)
- Independent transforms (`x`, `y`, `scale`, `rotate`) all write one `transform` property, so Motion 15 groups them: "every transform animation on an element joins a group ... the group composes them into a single `transform` WAAPI animation ... Values with different timing ... run on the main thread until the timing is shared" (src/animation/waapi/transforms/TransformAnimation.ts L47 to L59). Emil Kowalski's standards state shorthands are hardware-accelerated from motion 14.2 and that `layout`/`layoutId` animations run on the main thread in every version. Sources: [motion-dom TransformAnimation.ts](https://github.com/motiondivision/motion/blob/main/packages/motion-dom/src/animation/waapi/transforms/TransformAnimation.ts); [emilkowalski/skills STANDARDS.md L118-L121](https://github.com/emilkowalski/skills/blob/main/skills/review-animations/STANDARDS.md)
- Interruption with velocity handoff: "WAAPI doesn't natively have any interruption capabilities", so Motion calls `animation.commitStyles()` then cancels (NativeAnimation.ts L189 to L199), and seeds the next animation's velocity by sampling the curve twice, 10 ms apart (`sampleDelta = 10`, "more than one keyframe per frame at 60fps"):
  ```ts
  function setNow(track, sample) {
      const now = time.now()
      const { state, playbackSpeed } = track.parent
      const current = sample(now)
      track.value.setWithVelocity(
          state === "running" && playbackSpeed ? sample(now - sampleDelta) : current,
          current,
          sampleDelta
      )
  ```
  Source: [motion-dom src/animation/MultiValueAnimation.ts L904-L915](https://github.com/motiondivision/motion/blob/main/packages/motion-dom/src/animation/MultiValueAnimation.ts); [sample-delta.ts](https://github.com/motiondivision/motion/blob/main/packages/motion-dom/src/animation/utils/sample-delta.ts)
- Spring defaults (src/animation/generators/spring.ts L21 to L40): physics `stiffness 100`, `damping 10`, `mass 1.0`; duration-based `duration 800 ms`, `bounce 0.3`, `visualDuration 0.3 s`; `restSpeed` 2 (0.01 granular), `restDelta` 0.5 (0.005 granular); duration clamped to 0.01 to 10 s; `bounce` maps to damping ratio "as SwiftUI does": `ratio = max(1 - bounce, 0.05)` (L43 to L50). Source: [motion-dom spring.ts](https://github.com/motiondivision/motion/blob/main/packages/motion-dom/src/animation/generators/spring.ts)
- Default transitions when none is given (src/animation/utils/default-transitions.ts): `x`, `y`, `rotate` and other transforms use a spring `stiffness 500, damping 25, restSpeed 10`; `scale` uses `stiffness 550, damping 30` (critically damped `2 * sqrt(550)` when animating to 0); everything else (opacity, colors) uses `0.3 s` with `ease: [0.25, 0.1, 0.35, 1]`; more than 2 keyframes use `0.8 s`. Source: [motion-dom default-transitions.ts](https://github.com/motiondivision/motion/blob/main/packages/motion-dom/src/animation/utils/default-transitions.ts)
- Frame loop batching: each frame runs ordered steps `setup, read, resolveKeyframes, preUpdate, update, preRender, render, postRender`, so all DOM reads happen before all writes, and `delta` is clamped to `maxElapsed = 40` ms (src/frameloop/batcher.ts L6, L46 to L69). Source: [motion-dom batcher.ts](https://github.com/motiondivision/motion/blob/main/packages/motion-dom/src/frameloop/batcher.ts)
- Layout animations (Motion's FLIP): `measure()` reads `measureViewportBox()` (getBoundingClientRect) per projection node (create-projection-node.ts L1370 to L1399), applies `scaleCorrectors` so border-radius and box-shadow do not distort, and writes `will-change: transform` only on nodes that are layers (L2658 to L2662). Source: [motion-dom create-projection-node.ts](https://github.com/motiondivision/motion/blob/main/packages/motion-dom/src/projection/node/create-projection-node.ts)

#### 5. Radix Primitives: Presence (exit animations) and FocusScope (focus trap)
- Links: https://github.com/radix-ui/primitives/blob/main/packages/react/presence/src/presence.tsx and .../focus-scope/src/focus-scope.tsx
- Presence keeps an element mounted through a CSS exit animation by comparing `getComputedStyle(node).animationName` before and after `present` flips: if it is `'none'` or `display` is `'none'`, unmount at once (L84); if the name changed, enter `unmountSuspended` (`send('ANIMATION_OUT')`, L98) and wait for `animationend`/`animationcancel` on that node (L157); on end it briefly forces `animationFillMode = 'forwards'` to avoid a one-frame flash (L136). `getAnimationName` is `styles?.animationName || 'none'` (L249). Source: [radix presence.tsx L84-L157](https://github.com/radix-ui/primitives/blob/main/packages/react/presence/src/presence.tsx#L84-L157)
- FocusScope traps Tab by finding the first and last tabbable element with a TreeWalker over the whole container on each Tab at an edge:
  ```ts
  function getTabbableCandidates(container: HTMLElement) {
    const nodes: HTMLElement[] = [];
    const walker = document.createTreeWalker(container, NodeFilter.SHOW_ELEMENT, {
      acceptNode: (node: any) => {
        const isHiddenInput = node.tagName === 'INPUT' && node.type === 'hidden';
        if (node.disabled || node.hidden || isHiddenInput) return NodeFilter.FILTER_SKIP;
        return node.tabIndex >= 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      },
    });
    while (walker.nextNode()) nodes.push(walker.currentNode as HTMLElement);
    return nodes;
  }
  ```
  Then `isHidden` calls `getComputedStyle` on the candidate and each ancestor up to the container (L443). Focus moves use `element.focus({ preventScroll: true })`. Source: [radix focus-scope.tsx L375-L443](https://github.com/radix-ui/primitives/blob/main/packages/react/focus-scope/src/focus-scope.tsx#L375-L443) (comment lines removed)

#### 6. react-spring and popmotion springs
- react-spring presets, mass defaults to 1: `default { tension: 170, friction: 26 }`, `gentle 120/14`, `wobbly 180/12`, `stiff 210/20`, `slow 280/60`, `molasses 280/120`. Source: [react-spring packages/core/src/constants.ts](https://github.com/pmndrs/react-spring/blob/main/packages/core/src/constants.ts)
- react-spring integrates numerically with fixed 1 ms semi-implicit Euler steps inside each requestAnimationFrame:
  ```ts
  const step = 1 // 1ms
  const numSteps = Math.ceil(dt / step)
  for (let n = 0; n < numSteps; ++n) {
    isMoving = Math.abs(velocity) > restVelocity
    if (!isMoving) { finished = Math.abs(to - position) <= precision; if (finished) break }
    const springForce = -config.tension * 0.000001 * (position - to)
    const dampingForce = -config.friction * 0.001 * velocity
    const acceleration = (springForce + dampingForce) / config.mass // pt/ms^2
    velocity = velocity + acceleration * step // pt/ms
    position = position + velocity * step
  }
  ```
  Source: [react-spring SpringValue.ts L296-L326](https://github.com/pmndrs/react-spring/blob/main/packages/core/src/SpringValue.ts#L296-L326) (bounce branch removed)
- popmotion (Motion's predecessor) uses a closed-form spring with `restSpeed = 2` and, by default, `restDelta = min(|to - from| / 100, 0.4)`. Source: [popmotion spring.ts L56-L90](https://github.com/Popmotion/popmotion/blob/master/packages/popmotion/src/animations/generators/spring.ts#L56-L90)

#### 7. auto-animate (FormKit), a drop-in FLIP for lists, no framework needed
- Link: https://github.com/formkit/auto-animate (src/index.ts). Works in plain JS: `autoAnimate(parentEl)`.
- Defaults `{ duration: 250, easing: "ease-in-out" }` (L569). Watches children with one `MutationObserver` and one `ResizeObserver` (L323 to L324); disables itself when `(prefers-reduced-motion: reduce)` matches unless a plugin is passed (L1167). Source: [auto-animate src/index.ts](https://github.com/formkit/auto-animate/blob/master/src/index.ts#L562-L570)
- Move ("remain") is FLIP via WAAPI, but it also animates `width`/`height` when size changed:
  ```ts
  const start: Record<string, any> = { transform: `translate(${deltaLeft}px, ${deltaTop}px)` }
  const end: Record<string, any> = { transform: `translate(0, 0)` }
  if (widthFrom !== widthTo) { start.width = `${widthFrom}px`; end.width = `${widthTo}px` }
  if (heightFrom !== heightTo) { start.height = `${heightFrom}px`; end.height = `${heightTo}px` }
  animation = el.animate([start, end], {
    duration: (pluginOrOptions as AutoAnimateOptions).duration,
    easing: (pluginOrOptions as AutoAnimateOptions).easing,
  })
  ```
  Source: [auto-animate src/index.ts L651-L697](https://github.com/formkit/auto-animate/blob/master/src/index.ts#L651-L697) (condensed)
- Enter is `scale(.98)` plus opacity 0 to 1 over `duration * 1.5` (375 ms by default) `ease-in` (L735 to L743); exit is `ease-out` (L955 to L968); off-screen elements skip the animation (L655, L728). Source: [auto-animate src/index.ts L722-L745](https://github.com/formkit/auto-animate/blob/master/src/index.ts#L722-L745)

#### 8. Floating UI (tooltips, popovers, menus positioning)
- Link: https://github.com/floating-ui/floating-ui (packages/dom/src/autoUpdate.ts, packages/core/src/computePosition.ts).
- `autoUpdate` defaults: `ancestorScroll: true`, `ancestorResize: true`, `elementResize` (ResizeObserver), `layoutShift` (IntersectionObserver whose rootMargin is the reference rect), `animationFrame: false` (L174 to L178). It adds a scroll and resize listener on every overflow ancestor (L192 to L193). Source: [floating-ui autoUpdate.ts L174-L198](https://github.com/floating-ui/floating-ui/blob/master/packages/dom/src/autoUpdate.ts#L174-L198)
- Opt-in per-frame polling:
  ```ts
  function frameLoop() {
    const nextRefRect = getBoundingClientRect(reference);
    if (prevRefRect && !rectsAreEqual(prevRefRect, nextRefRect)) {
      update();
    }
    prevRefRect = nextRefRect;
    frameId = requestAnimationFrame(frameLoop);
  }
  ```
  Source: [floating-ui autoUpdate.ts L275-L283](https://github.com/floating-ui/floating-ui/blob/master/packages/dom/src/autoUpdate.ts#L275-L283)
- `computePosition` runs the middleware list and may restart it (for `flip`/`size`) up to `MAX_RESET_COUNT = 50` times (L11). Source: [floating-ui computePosition.ts](https://github.com/floating-ui/floating-ui/blob/master/packages/core/src/computePosition.ts)

### Inferences
Complexity per technique, with n defined each time. These are my derivations from the code above plus the cited browser-pipeline facts in Q2; they are not published by the libraries.

- Sonner. Per drag frame: O(1) script plus a style recalc of the toast. Because the value travels through an inherited custom property set on the toast, a recalc can also touch the toast's d descendants, O(d). Emil Kowalski's own standards warn against driving transforms through a parent's CSS variable for this reason ([STANDARDS.md L113](https://github.com/emilkowalski/skills/blob/main/skills/review-animations/STANDARDS.md)). Per enter or stack change: one forced layout per toast measured, O(1) toasts, with layout cost O(b) for b boxes in that toast. Per animation frame: O(1) compositor work for transform and opacity. Height frames run layout of the toast subtree, O(b). The toast is absolutely positioned, so the layout should not spread to siblings (browser-dependent). Space: O(t) for t toasts, at most 3 visible.
- Vaul. Per drag frame: O(1) inline transform write and composite. Until the drag is "allowed", each pointermove also does an ancestor walk, O(h) for DOM depth h, which reads `scrollHeight` (a forced layout if anything is dirty), plus one `getComputedStyle` read. On release, the CSS transition is a fixed 500 ms curve whatever the flick speed. So Vaul keeps position on interruption but not velocity: there is no velocity handoff.
- cmdk. Per keystroke, scoring is O(n * s * q) states in the typical case, for n items, item text length s and query length q. The worst case is O(n * s^2 * q), because each memoized state can scan up to s later occurrences. Then O(n log n) comparisons, which read attributes, and up to n `appendChild` moves, which dirty the list. So the next frame does one layout of the list, O(n) boxes. Nothing here is per frame unless the app animates `--cmdk-list-height`, which is a layout transition. With large n, virtualization or `content-visibility` matters more than motion.
- Motion, accelerated path. After the first frame: zero main-thread work per frame for opacity, transform, filter and clip-path. Per interruption: O(1), two curve samples and one `commitStyles`, which writes style and triggers one style recalc. Creating a spring: O(k) to build the `linear()` string, with k = duration / 10 ms; a 500 ms spring gives 50 stops. Space: O(k) characters per animation. JS path (layout animations, non-accelerated values, inertia): per frame O(v) for v animated values. Each spring sample is closed-form, so O(1) per value. Plus one style write and recalc per element, plus layout if the value is a layout property.
- react-spring. Per frame: O(dt / 1 ms) integration steps per value. That is about 17 steps at 60 Hz and about 8 at 120 Hz; a long frame of 100 ms runs 100 steps, which compounds jank. Then a main-thread style write every frame, because it does not hand off to WAAPI.
- Radix Presence. O(1) per open or close: one `getComputedStyle().animationName` read, which may flush style, plus listeners. Per frame: whatever the CSS keyframes cost. Note that it relies on `@keyframes`, which restart rather than retarget when interrupted.
- Radix FocusScope. Per Tab press at an edge: O(N) TreeWalker over the N elements in the scope, plus O(h) `getComputedStyle` calls per candidate tested. Never per frame.
- auto-animate. Per DOM mutation: O(c) rect reads for the c children of the watched parent. They are batched after one layout, so the cost is O(c) plus one layout. Per frame: compositor-only if an element only moved. If its width or height changed, the WAAPI `width`/`height` keyframes cause layout every frame for 250 ms, O(b) for b affected boxes, which can include siblings and ancestors in normal flow.
- Floating UI. Per update: O(m) middleware times O(a) clipping ancestors for overflow detection, times up to 50 resets in a worst case. Each update reads `getBoundingClientRect` on reference and floating; this is a forced layout only if layout is dirty. With `animationFrame: true`: one rect read per frame, O(1) if clean, or a full forced layout O(dirty boxes) if the app wrote to the DOM earlier in the frame.

### Gaps
- I did not find a published benchmark for any of these libraries' frame times; costs above are derived from source, not measured.
- Vaul's `getTranslate` and `dampenValue` were read from the dist bundle (vaul@1.1.2), not from a GitHub source file, because `src/helpers.ts` was not fetched.
- I did not verify that the motion-dom@15.0.3 line numbers match GitHub main today.

## Q2. Which native platform features replace JavaScript, how well are they supported (December 2026), and which run on the compositor?

### Takeaway
By December 2026 the native kit covers most of what the libraries did. View Transitions (same-document and cross-document), `@starting-style` with `transition-behavior: allow-discrete`, Popover and `<dialog>`, anchor positioning, scroll-driven animations and `linear()` easing are all Baseline. Cross-document view transitions and anchor positioning became Baseline on 2026-12-08, eight days ago. `interpolate-size`/`calc-size` are still Chromium-only. Compositor execution is a property of what you animate, not of the API: transform, opacity and filter (and in Chromium increasingly background-color and clip-path) can run off the main thread. Width, height and other layout properties cannot. The default view-transition group animation includes width and height, which is the main gotcha.

### Cited Findings

#### Support table (from web-features 3.50.0 status and BCD 8.1.13, fetched 2026-12-16)
| Feature | Baseline | Chrome | Firefox | Safari |
|---|---|---|---|---|
| Same-document View Transitions (`document.startViewTransition`) | Newly available 2025-10-14 | 111 | 144 | 18 |
| Cross-document View Transitions (`@view-transition { navigation: auto }`) | Newly available 2026-12-08 | 126 | 162 | 18.2 |
| `view-transition-class` | Newly available 2025-10-14 | 125 | 144 | 18.2 |
| Element-scoped view transitions (`element.startViewTransition`) | No | 147 | no | no |
| `@starting-style` | Newly available 2024-08-06 | 117 | 129 | 17.5 |
| `transition-behavior: allow-discrete` | Newly available 2024-08-06 | 117 | 129 (BCD: partial) | 17.4 |
| `overlay` property (keeps top layer during exit) | No | 117 | no | no |
| Popover API | Newly available 2025-01-27 | 116 (attr 114) | 125 | 17 (iOS 18.3) |
| `popover="hint"` | No | 151 | 153 | no |
| `<dialog>` | Widely available (2024-09-14) | 37 | 98 | 15.4 |
| `dialog closedby` | No | 134 | 141 | BCD lists 27.3 |
| Invoker commands (`commandfor`) | Newly available 2025-12-12 | 135 | 144 | 26.2 |
| CSS anchor positioning | Newly available 2026-12-08 | core 125, all sub-features 157 | core 147, all 162 | core 26, all 27 |
| Scroll-driven animations (`scroll()`, `view()`) | Newly available 2026-10-27 | 115 | 159 | 26 |
| `linear()` easing | Widely available (2026-06-11) | 113 | 112 | 17.2 |
| `interpolate-size` / `calc-size()` | No | 129 | no | Technology Preview only (interpolate-size) |
| `::details-content` | Newly available 2025-09-16 | 131 | 143 | 18.4 |
| `prefers-reduced-motion` | Widely available | 74 | 63 | 10.1 |
| Web Animations API | Widely available | 84 | 75 | 14 |
| Individual transforms (`translate`, `scale`, `rotate`) | Widely available | 104 | 72 | 14.1 |

Sources: [web-features package (npm)](https://www.npmjs.com/package/web-features), [web-platform-dx/web-features](https://github.com/web-platform-dx/web-features), [@mdn/browser-compat-data (npm)](https://www.npmjs.com/package/@mdn/browser-compat-data); per-feature pages such as [webstatus.dev/features/view-transitions](https://webstatus.dev/features/view-transitions) and [webstatus.dev/features/anchor-positioning](https://webstatus.dev/features/anchor-positioning). Note: the anchor-positioning "support" versions in web-features are when every sub-feature landed. BCD shows `anchor-name` in Chrome 125, Firefox 147 and Safari 26.

#### 9. View Transitions API (same-document and cross-document)
- What it does: the browser snapshots elements that have a `view-transition-name`, runs your DOM update, then animates a pseudo-element tree (`::view-transition-group/old/new`) between the snapshots. Snapshots are "static image snapshots". Source: [MDN Using the View Transition API (GitHub)](https://github.com/mdn/content/blob/main/files/en-us/web/api/view_transition_api/using/index.md)
- Excerpt (MDN):
  ```js
  // Fallback for browsers that don't support View Transitions:
  if (!document.startViewTransition) {
    displayNewImage();
    return;
  }
  // With View Transitions:
  const transition = document.startViewTransition(() => displayNewImage());
  ```
  Cross-document needs no JS, only `@view-transition { navigation: auto; }` in both same-origin documents. Source: [MDN view_transition_api/using](https://github.com/mdn/content/blob/main/files/en-us/web/api/view_transition_api/using/index.md)
- The spec generates per-name group keyframes that animate `transform`, `width`, `height` and `backdrop-filter`; old and new images cross-fade with opacity plus `mix-blend-mode: plus-lighter`:
  ```css
  @keyframes -ua-view-transition-group-anim-transitionName {
    from {
      transform: transform;
      width: width;
      height: height;
      backdrop-filter: backdropFilter;
    }
  }
  ```
  Source: [css-view-transitions-1 Overview.bs L1550-L1575](https://github.com/w3c/csswg-drafts/blob/main/css-view-transitions-1/Overview.bs) (variables shown as names)
- Because `width`/`height` are in those keyframes, Chrome has run the group animation on the main thread. From Chrome 144, width and height animations whose values do not change "may run on the Compositor". A CSSWG issue (#11657) asks to let browsers drop no-op width and height, and Firefox has bug 2000047 for the same. [snippet] Sources: [bram.us, 2025-11-13](https://bram.us/2025/11/13/animating-css-width-or-height-no-longer-force-a-main-thread-animation-in-chrome-under-the-right-conditions); [bram.us, more performant group animations](https://www.bram.us/2025/02/07/view-transitions-applied-more-performant-view-transition-group-animations); [CSSWG issue 11657 archive](https://lists.w3.org/Archives/Public/public-css-archive/2025Feb/0120.html); [Mozilla bug 2000047](https://bugzilla.mozilla.org/show_bug.cgi?id=2000047)
- The transition is skipped entirely if the page is hidden when `startViewTransition` is called. Source: [MDN using, L36](https://github.com/mdn/content/blob/main/files/en-us/web/api/view_transition_api/using/index.md)

#### 10. `@starting-style` plus `transition-behavior: allow-discrete` (entry and exit without JS)
- What it does: gives an element a "before" style for its first render or when it leaves `display: none`, so a normal, interruptible transition plays on insertion. `allow-discrete` lets `display` and `overlay` flip at the right end of the transition, so exits stay visible.
- Excerpt (MDN):
  ```css
  [popover]:popover-open {
    opacity: 1;
    transform: scaleX(1);
    @starting-style {
      opacity: 0;
      transform: scaleX(0);
    }
  }
  ```
  MDN: "`display` is added to the list of transitioned elements ... the `transition-behavior: allow-discrete` value is also set in the shorthand to activate the animation", and `overlay` is transitioned "to ensure that the removal of the element from the top layer is deferred until the animation ends". Source: [MDN @starting-style (GitHub)](https://github.com/mdn/content/blob/main/files/en-us/web/css/reference/at-rules/@starting-style/index.md)

#### 11. Popover API and `<dialog>` (top layer, light dismiss, focus, no z-index wars)
- `<button popovertarget="mypopover">` toggles an element with the `popover` attribute, which is hidden with `display: none` until shown; `popover` with no value equals `popover="auto"` (light dismiss). Source: [MDN Using the Popover API (GitHub)](https://github.com/mdn/content/blob/main/files/en-us/web/api/popover_api/using/index.md)
- These replace the JS parts of Radix-style primitives: the top layer replaces portals and z-index, `showModal()` makes the rest of the page inert (replacing a FocusScope TreeWalker), and `@starting-style` replaces Presence's mount-until-animationend logic. Support is in the table above.

#### 12. CSS anchor positioning (replaces Floating UI for most cases)
- Excerpt (MDN):
  ```css
  .anchor { anchor-name: --my-anchor; }
  .infobox {
    position: fixed;
    position-anchor: --my-anchor;
  }
  ```
  Fallbacks use `position-try-fallbacks` and placement uses `position-area`. Source: [MDN Using CSS anchor positioning (GitHub)](https://github.com/mdn/content/blob/main/files/en-us/web/css/guides/anchor_positioning/using/index.md)

#### 13. Scroll-driven animations (`animation-timeline: scroll()` and `view()`)
- Excerpt (Chrome case study):
  ```css
  @keyframes grow-progress {
    from { transform: scaleX(0); }
    to { transform: scaleX(1); }
  }
  #progress {
    animation: grow-progress auto linear forwards;
    animation-timeline: scroll(block root);
  }
  ```
  In that case study, with a heavy main-thread load added to both versions, "the classic JavaScript version becomes janky and sluggish ... the CSS version is completely unaffected by the heavy JavaScript work". Source: [developer.chrome.com scroll-animation-performance-case-study (GitHub)](https://github.com/GoogleChrome/developer.chrome.com/blob/main/site/en/blog/scroll-animation-performance-case-study/index.md)

#### 14. `linear()` easing: springs and bounces in pure CSS
- `linear(0, 0.25 75%, 1)` is a piecewise-linear curve through the given stops; e.g. over 100 s and 100 px it moves 25 px in the first 75 s. Source: [MDN linear() (GitHub)](https://github.com/mdn/content/blob/main/files/en-us/web/css/reference/values/easing-function/linear/index.md)
- Motion's generator (excerpt in item 4) shows the practical recipe: sample a spring every 10 ms and emit the stops. A spring in plain CSS is therefore a precomputed constant, and it runs wherever the animated property runs. For transform and opacity, that is the compositor.

#### 15. `interpolate-size` and `calc-size()` (animate to `height: auto`)
- Excerpt (MDN):
  ```css
  :root {
    interpolate-size: allow-keywords;
  }
  ```
  "it does not enable animating between two intrinsic size values. One end of the animation must be a `<length-percentage>`". MDN prefers `interpolate-size` because it is inherited, and suggests `calc-size()` only when a calculation is needed. Source: [MDN interpolate-size (GitHub)](https://github.com/mdn/content/blob/main/files/en-us/web/css/reference/properties/interpolate-size/index.md)

#### 16. `prefers-reduced-motion`
- Widely available. Sonner turns off all transitions and animations under it; auto-animate disables itself unless a plugin is used. Emil Kowalski's standards say that under reduced motion you keep opacity and color fades and drop movement. Sources: [sonner styles.css L708](https://github.com/emilkowalski/sonner/blob/main/src/styles.css); [auto-animate index.ts L1167](https://github.com/formkit/auto-animate/blob/master/src/index.ts); [STANDARDS.md L163-L177](https://github.com/emilkowalski/skills/blob/main/skills/review-animations/STANDARDS.md)

#### What runs on the compositor (sources)
- MDN: CSS animations and rAF animations cost about the same when both are on the main thread. The win comes when "the properties we want to animate do not trigger reflow/repaint ... we can move those sampling operations out of the main thread. The most common property is the CSS transform." Source: [MDN CSS and JavaScript animation performance (GitHub)](https://github.com/mdn/content/blob/main/files/en-us/web/performance/guides/css_javascript_animation_performance/index.md)
- Chrome (2021-02-22): hardware-accelerated animations "are not affected by the main thread"; Chromium was extending acceleration to SVG animations, percentage transforms, and "soon, background-color and clip-path". Source: [developer.chrome.com hardware-accelerated-animations (GitHub)](https://github.com/GoogleChrome/developer.chrome.com/blob/main/site/en/blog/hardware-accelerated-animations/index.md)
- Motion deliberately does not accelerate colors, because WAAPI mixes in sRGB while its JS sampler mixes in linear space, so an interruption would jump (accelerated-values.ts comment, item 4).

### Inferences
- View Transitions. Per interaction (one transition): snapshot capture is O(P) raster work, where P is the total pixels of the k named elements plus the root. GPU memory is O(P) for old images plus live new content, at roughly 4 bytes per pixel (browser-dependent). There is also one layout of the new DOM. Per frame: the cross-fade (opacity) and the group's transform are compositor-eligible. When a group's size changes, the width and height keyframes force main-thread style and layout of that group's pseudo-elements, O(k) pseudo boxes; this is small, but it is on the main thread, so it janks if the main thread is busy. Mitigation: give same-size elements the same box, or override the group keyframes to animate transform only.
- `@starting-style` and `allow-discrete` transitions. Per show or hide: one style recalc, O(1) per element. Per frame: O(1) on the compositor for opacity and transform; `display` and `overlay` are discrete, so they flip once. Because these are transitions, a reversal mid-flight retargets from the current value, the interruptibility Emil Kowalski recommends. Velocity is not preserved.
- Popover and dialog. Per open: O(1) top-layer insertion and focus handling inside the browser, with no per-frame cost of their own.
- Anchor positioning. Position is solved as part of layout, so it adds no JS and no extra frame. Cost per layout is roughly O(a * f) for a anchored elements and f fallbacks tried. That is an inference about engine internals; I found no published figure. Compared with Floating UI it removes the listeners, observers and forced rect reads.
- Scroll-driven animations. Per scroll frame: O(1) per animation on the compositor when the property is compositor-eligible, so they stay smooth under main-thread load. Animating layout properties on a scroll timeline brings back per-frame layout, O(affected boxes).
- `linear()` springs. Per frame: evaluating the easing is O(log k) or O(k) for k stops (unspecified; depends on the engine). Space is O(k). The limit is that a CSS spring has a fixed duration and no velocity handoff. An interrupted transition restarts with zero initial velocity, unlike Motion's `setWithVelocity`.
- `interpolate-size` and `calc-size`. Height animation is layout every frame, O(b) for the boxes whose geometry depends on that height (the subtree, later siblings and ancestors in flow). It is never compositor work. Chromium-only today, so use it only as progressive enhancement. A height-free alternative is to animate `transform: scaleY` plus opacity, or clip-path, accepting distortion.

### Gaps
- I could not open bram.us or developer.chrome.com's current view-transitions pages, so the Chrome 144 width and height compositor claim is [snippet] only.
- I found no primary source stating which of these features Safari or Firefox run on the compositor. WebKit and Gecko internals are not documented in the sources reached.
- No published per-frame cost exists for anchor positioning or for `linear()` evaluation; the complexity notes above are inferences.
- `dialog closedby` in Safari: BCD lists 27.3 while web-features marks the feature as not Baseline. 27.3 may be a not-yet-stable release; I did not verify Safari release dates.

## Q3. What published guidance with numbers exists (durations, easing curves, springs)?

### Takeaway
The published numbers cluster tightly. Micro-interactions take 70 to 200 ms; dropdowns and popovers 150 to 250 ms; modals, drawers and toasts 240 to 500 ms; full-screen moves up to 700 to 1000 ms. Entering motion uses ease-out-shaped curves that start fast. Springs are near-critically damped for spatial moves (damping ratio 0.8 to 1.0). Emil Kowalski's rule is "under 300 ms" with documented exceptions for modals, drawers and toasts, and no animation at all for keyboard actions used 100+ times a day.

### Cited Findings
- Emil Kowalski (his own GitHub standards file):
  - Durations: button press 100 to 160 ms; tooltips and small popovers 125 to 200 ms; dropdowns and selects 150 to 250 ms; modals and drawers 200 to 500 ms.
  - "UI animations stay under 300ms. Modals, drawers, sheets, and toasts are the documented exceptions"; toasts use Sonner's 400 ms `ease`.
  - Easing: enter and exit with ease-out; on-screen movement with ease-in-out; "Never `ease-in` on UI". Curves: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`, `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`.
  - Never `scale(0)`: start at 0.9 to 0.97 with opacity 0. Press feedback is `scale(0.97)` with a 160 ms ease-out.
  - Springs: bounce 0.1 to 0.3, e.g. `{ type: "spring", duration: 0.5, bounce: 0.2 }`.
  - Momentum dismissal: dismiss if velocity is above about 0.11 px/ms.
  - Stagger 30 to 80 ms between items; blur under 20 px.
  - "Never animate keyboard-initiated actions" (100+ times a day, e.g. a command palette toggle).
  - "CSS transitions can be interrupted and retargeted mid-animation; keyframes restart from zero."

  Source: [emilkowalski/skills review-animations/STANDARDS.md](https://github.com/emilkowalski/skills/blob/main/skills/review-animations/STANDARDS.md). His site says the same in brief: ease-out, and animations "usually shorter than 300ms" [snippet]. Source: [emilkowal.ski/ui/great-animations](https://emilkowal.ski/ui/great-animations)
- Material 3 (Jetpack Compose tokens, the canonical generated values):
  - Durations: short1 to short4 are 50/100/150/200 ms; medium1 to medium4 are 250/300/350/400; long1 to long4 are 450/500/550/600; extra-long1 to extra-long4 are 700/800/900/1000.
  - Easing:
    - emphasized `(0.2, 0, 0, 1)`
    - emphasized decelerate `(0.05, 0.7, 0.1, 1)`
    - emphasized accelerate `(0.3, 0, 0.8, 0.15)`
    - standard `(0.2, 0, 0, 1)`
    - standard decelerate `(0, 0, 0, 1)`
    - standard accelerate `(0.3, 0, 1, 1)`
    - legacy `(0.4, 0, 0.2, 1)`

  Source: [androidx MotionTokens.kt](https://github.com/androidx/androidx/blob/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/MotionTokens.kt)
- Material 3 motion-scheme springs, given as damping ratio and stiffness:
  - Standard, spatial: fast 0.9/1400, default 0.9/700, slow 0.9/300.
  - Standard, effects: fast 1.0/3800, default 1.0/1600, slow 1.0/800.
  - Expressive, spatial: fast 0.6/800, default 0.8/380, slow 0.8/200.
  - Expressive, effects: same as standard.

  Sources: [StandardMotionTokens.kt](https://github.com/androidx/androidx/blob/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/StandardMotionTokens.kt); [ExpressiveMotionTokens.kt](https://github.com/androidx/androidx/blob/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ExpressiveMotionTokens.kt)
- IBM Carbon (@carbon/motion 11.59.0 generated tokens):
  - Durations:
    - fast-01: 70 ms, "Micro-interactions such as button and toggle"
    - fast-02: 110 ms, fade in
    - moderate-01: 150 ms, "Default transition speed"
    - moderate-02: 240 ms, "Expansion, system communication, toast"
    - slow-01: 400 ms
    - slow-02: 700 ms, "Background dimming, large hero transitions"
  - Easing, standard: productive `(0.2, 0, 0.38, 0.9)`, expressive `(0.4, 0.14, 0.3, 1)`.
  - Easing, entrance: productive `(0, 0, 0.38, 0.9)`, expressive `(0, 0, 0.3, 1)`.
  - Easing, exit: productive `(0.2, 0, 1, 0.9)`, expressive `(0.4, 0.14, 1, 1)`.

  Source: [@carbon/motion on npm](https://www.npmjs.com/package/@carbon/motion), [carbon packages/motion](https://github.com/carbon-design-system/carbon/tree/main/packages/motion). Carbon's overview page has listed 240 ms against fast-01, which conflicts with the package; the package value of 70 ms is the code truth [snippet]. Source: [carbondesignsystem.com motion overview](https://carbondesignsystem.com/elements/motion/overview/)
- Apple (SwiftUI documentation, fetched): "The `default` animation is `spring(response:dampingFraction:blendDuration:)` with `response` equal to `0.55`, `dampingFraction` equal to `1.0`, `blendDuration` equal to `0.0`. Prior to iOS 17 ... the `default` animation is `easeInOut`." `spring` animations, "when mixed with other spring() ... animations on the same property ... will be replaced by their successor, preserving velocity from one animation to the next." Built-in presets: `.smooth` (no bounce), `.snappy` (small bounce), `.bouncy` (more bounce). Sources: [Apple Animation.default](https://developer.apple.com/documentation/swiftui/animation/default); [Apple Animation](https://developer.apple.com/documentation/swiftui/animation). A third-party guide gives the default as dampingFraction 0.825; that matches the older `.spring()` signature, not the current documented `.default` [snippet]. Source: [search summary](https://developer.apple.com/documentation/swiftui/spring.md)
- Rauno Freiberg, "Invisible Details of Interaction Design" (July 2023): "Great interactions are modeled after properties from the real world, like interruptibility" (a page turn you could not stop mid-way); iOS gestures are "fluid and interruptible"; a dismissal keeps "the momentum and angle at which it was thrown" [snippet]. Source: [rauno.me/craft/interaction-design](https://rauno.me/craft/interaction-design)

### Inferences
- A defensible token set for a vanilla app:
  - Durations: 120 to 160 ms (press, hover), 200 ms (popover, tooltip), 240 to 300 ms (dropdown, sheet content), 400 to 500 ms (drawer or toast travel).
  - Enter curve: `cubic-bezier(0.23, 1, 0.32, 1)` or M3 emphasized decelerate.
  - Exit curve: about 20 to 30% shorter, and accelerating.

  This matches Emil, Material and Carbon at once.
- Emil's ease-out curve, Material's emphasized decelerate and Vaul's `(0.32, 0.72, 0, 1)` all spend most of the travel in the first third. That is why they "feel fast" at the same duration.
- Springs with damping ratio 0.8 to 1.0 (Material spatial, SwiftUI default 1.0, Motion's `bounce: 0.2` = ratio 0.8) are the consensus for UI; real bounce (ratio 0.6) is reserved for expressive or playful contexts.

### Gaps
- Apple HIG's Motion page (developer.apple.com/design/human-interface-guidelines/motion) was not fetched; it does not, to my knowledge, publish millisecond values. I did not confirm that.
- Material 3's web token SCSS and the official m3.material.io motion page were not read; the Compose tokens are the generated source of the same values.
- I found no primary-source text from Rauno Freiberg with numbers (durations or thresholds); his contribution is qualitative.

## Q4. FLIP (First, Last, Invert, Play): how it turns a layout change into a transform, and what it costs

### Takeaway
FLIP measures the element's box before and after a layout change, applies the inverse transform so it still looks like the "before" box, then animates that transform back to none. The layout cost is paid once, two forced layouts per interaction for any number of elements if reads and writes are batched, and the per-frame cost becomes compositor-only. FLIP breaks down when the size changes (children and border-radius stretch under `scale`). The libraries patch this either with counter-scaling (Motion's scale correctors) or by falling back to layout animation (auto-animate animates real width and height, which is layout per frame).

### Cited Findings
- Paul Lewis coined FLIP in "FLIP your animations" (2015). It converts expensive-to-animate properties (top, left, width, height) to cheaper compositor-centric ones (transform, opacity), and the Play step sets the transform back to none [snippet]. Sources: [aerotwist.com/blog/flip-your-animations](https://aerotwist.com/blog/flip-your-animations/); [Google Developers, FLIP MicroTip](https://developers.google.com/web/shows/supercharged/season-2/flip-microtip-2-supercharged)
- A real vanilla FLIP implementation is auto-animate's `remain()` (excerpt in Q1 item 7). It takes old coordinates (First), reads new ones with `getBoundingClientRect` (Last), sets the start keyframe to `translate(deltaLeft, deltaTop)` (Invert), and plays to `translate(0, 0)` with WAAPI (Play). It also adds width and height keyframes if the size changed. Source: [auto-animate src/index.ts L651-L697](https://github.com/formkit/auto-animate/blob/master/src/index.ts#L651-L697)
- Motion's layout animations do FLIP per projection node. They `measure()` the box (getBoundingClientRect via `measureViewportBox`), animate transform, and apply `scaleCorrectors` so radius and shadow keep their look under scale. Its frame loop runs all reads before all writes in each frame. Sources: [create-projection-node.ts](https://github.com/motiondivision/motion/blob/main/packages/motion-dom/src/projection/node/create-projection-node.ts); [batcher.ts](https://github.com/motiondivision/motion/blob/main/packages/motion-dom/src/frameloop/batcher.ts)
- Emil Kowalski's standards: layout animations (`layout`, `layoutId`) "run on the main thread in every version" of Motion. Source: [STANDARDS.md L118-L121](https://github.com/emilkowalski/skills/blob/main/skills/review-animations/STANDARDS.md)
- View Transitions are a browser-native FLIP: snapshot (First), DOM update (Last), and a UA-generated group animation from the old transform, width and height to the new (Invert and Play). See Q2 item 9 and the spec keyframes. Source: [css-view-transitions-1 Overview.bs](https://github.com/w3c/csswg-drafts/blob/main/css-view-transitions-1/Overview.bs)

### Inferences
- Cost of FLIP for m elements in a layout tree where the change dirties b boxes:
  - First: m rect reads, which is one forced layout if the tree is dirty, else cached. O(m) reads plus at most one layout, O(b).
  - Mutate the DOM.
  - Last: m rect reads, which is exactly one forced layout, O(b), plus O(m).
  - Invert: m transform writes, O(m), and one style recalc.
  - Play: per frame, O(m) compositor transform updates and zero main-thread work.
  - Total per interaction: O(m + b) with two layouts. Space is O(m) for stored rects.
  - If reads and writes are interleaved per element (read, write, read, write), each read forces a new layout ("layout thrashing"): O(m * b). This is why Motion's frame loop separates read and render steps.
- When the box size changes, pure FLIP uses `scale(w0/w1, h0/h1)`, which stretches text and corners for the duration. The fixes cost more:
  - Counter-scale every child each frame, which is main-thread O(children) per frame (Motion's approach for layout animations).
  - Animate real width and height, which is layout per frame, O(b) (auto-animate's approach).
  - Cross-fade snapshots (View Transitions), whose group width and height are main-thread in Chrome except when unchanged.
- Practical rule for a vanilla app: use FLIP with WAAPI for reorders and position changes, which is cheap. Use View Transitions for page-level or card-to-detail morphs, where the snapshot raster is paid once. Avoid animating `height` except progressively with `interpolate-size` or `::details-content`, and keep those short (200 to 300 ms).

#### Consolidated per-frame cost ranking (all techniques above; my synthesis)
| Technique | Where frames run | Per-frame time | Per-interaction time | Space |
|---|---|---|---|---|
| CSS transition or animation, or WAAPI, on transform/opacity (Sonner travel, Vaul release, auto-animate add/remove, `@starting-style`, popover) | Compositor after start | O(1) per element, no main thread | One style recalc; one raster if the layer is new | One GPU layer per promoted element, about w*h*4 bytes |
| Motion accelerated (WAAPI plus `linear()` spring) | Compositor | O(1) per value | O(k) to build k = duration/10 ms stops; O(1) interrupt sample | O(k) string |
| Scroll-driven animation on transform/opacity | Compositor | O(1) per animation per scroll frame | none | none beyond the layer |
| View Transition | Compositor for opacity and transform; main thread for group width/height (Chrome, unless unchanged) | O(k) pseudo boxes when sizes change | O(P) snapshot raster for P pixels, plus one layout | O(P) GPU memory |
| FLIP (manual, auto-animate move, Motion layout) | Compositor for translate; main thread if counter-scaling or size keyframes | O(1) per element; O(children) for counter-scale; O(b) if width/height animate | Two forced layouts O(b) plus O(m) reads | O(m) rects |
| rAF JS spring (react-spring) | Main thread | O(dt/1 ms) steps per value plus a style write | O(1) | O(1) per value |
| Motion JS path (layout, inertia, non-accelerated) | Main thread | O(1) per value plus a style write (plus layout if a layout property) | O(1) | O(1) |
| Height animation (`interpolate-size`, Sonner height, cmdk list height) | Main thread layout | O(b) affected boxes | O(1) | none |
| Floating UI `autoUpdate` | Main thread on events (per frame only with `animationFrame`) | O(1) rect read per frame (a forced layout if dirty) | O(m middleware * a ancestors), up to 50 resets | O(a) listeners |
| Anchor positioning | Inside layout | No extra frame work | Part of layout, about O(anchored * fallbacks) (inferred) | none |
| cmdk filter | Main thread, per keystroke | none | O(n * s * q) typical score, O(n log n) sort, O(n) DOM moves, one layout | O(s * q) memo per item |
| Radix FocusScope Tab trap | Main thread, per key | none | O(N) TreeWalker plus O(h) computed-style reads | O(N) array |

### Gaps
- No primary-source text from Paul Lewis's original article could be fetched; its content is reported from search summaries [snippet]. I could not confirm any published duration from it.
- No measured numbers (ms per frame) were found for FLIP versus View Transitions on low-end devices; the ranking above is analytical, and a real-device trace (Chrome DevTools Performance panel, which flags non-composited animations) would be needed to confirm it.
