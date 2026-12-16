# Rendering complexity: keeping UI work per interaction at O(1) or O(log N)

Research date: 2026-12-16. Scope: algorithms and browser primitives (plain HTML, CSS, JavaScript, no build step) that bound per-interaction work, and the costs that cannot be avoided.

How the sources were read (so the report writer can judge them):

- Library source was read from the npm tarballs, not from memory: `@tanstack/virtual-core` 3.21.1 (published 2026-12-16), `react-window` 2.5.6 (TypeScript recovered from its shipped source map), `virtua` 0.56.0 (source map), `react-virtuoso` 4.18.26. GitHub `main` copies were also fetched so line links resolve. Line numbers are given for both where they differ.
- Browser support comes from `@mdn/browser-compat-data` (BCD) 8.1.13 (data timestamp 2026-12-10) and the Baseline status from `web-features` 3.50.0, both downloaded from npm on 2026-12-16 and queried directly.
- MDN pages were read as Markdown source from `github.com/mdn/content` (main). Canonical developer.mozilla.org URLs are cited.
- web.dev and developer.chrome.com articles were read from the archived GitHub sources (`GoogleChrome/web.dev`, `GoogleChrome/developer.chrome.com`), because web.dev, webkit.org and blogs.igalia.com do not resolve from this session. Those archived copies may be older than the live pages; dates are given.
- Specs read from source: WHATWG HTML (`whatwg/html` `source`), CSS Containment 2 (`w3c/csswg-drafts`), Intersection Observer (`w3c/IntersectionObserver`), Resize Observer (`csswg-drafts/resize-observer-1`), requestIdleCallback (`w3c/requestidlecallback` gh-pages).
- Blink internals read from the Chromium GitHub mirror: `style-invalidation.md`, `selector_filter.h`, `check_pseudo_has_argument_context.h`, `check_pseudo_has_cache_scope.h`, `platform/fonts/README.md`, `docs/how_cc_works.md`.
- Claims marked [snippet] come only from search-result snippets; the page itself was not readable here.
- Every code excerpt below was written for these notes. The Fenwick tree, prefix-sum binary search and ring buffer excerpts were run in Node against a brute-force check (random sizes, n = 1 to 1000, all offsets) and passed.

Symbols used for big-O claims throughout:

- N = items in the data list (rows, cards), whether or not they are in the DOM.
- V = rows actually mounted in the DOM (visible window plus overscan). V is set by viewport height / row height, not by N.
- D = DOM depth from an event target up to the delegating container.
- L = event listeners registered.
- T = elements observed by an IntersectionObserver or ResizeObserver.
- S = size of the subtree a selector or layout change must examine.
- C = elements carrying `content-visibility: auto`.

---

## Objective: the catalog at a glance (17 techniques)

### Takeaway
Seventeen techniques, each verified against a primary source, bound per-interaction work. Most of them do not make work O(1) in an absolute sense. They make it independent of N (proportional to what is visible, V) or move it off the main thread, so the cost stops growing with the size of the data. The table gives the problem, the naive and improved cost, support as of December 2026, and the main catch. Code excerpts and full citations follow in the per-question sections.

### Cited Findings

| # | Technique | Naive cost | Improved cost | Support, Dec 2026 (BCD 8.1.13 / web-features 3.50.0) | Main catch |
|---|---|---|---|---|---|
| 1 | Fixed-height windowing: `floor(scrollTop / rowHeight)` | Mount N rows: O(N) DOM, style, layout | O(1) range math + O(V) DOM work per scroll | Plain JS, all browsers | Rows not in DOM: find-in-page, screen readers and anchor links cannot reach them |
| 2 | Variable-height windowing: prefix-sum array + binary search | Linear scan of sizes: O(N) per scroll | O(log N) lookup + O(V) walk; O(N - i) rebuild after a size change at i | Plain JS | Estimated sizes cause scroll jumps; needs scroll correction |
| 3 | Fenwick (binary indexed) tree of row sizes | O(N) prefix rebuild per measured row | O(log N) update and O(log N) offset query | Plain JS | More code; `virtua` uses it, TanStack does not |
| 4 | Event delegation + `closest()` | L = N listeners, O(N) setup and memory | 1 listener; O(D) per event for `closest()` | `closest()`: Chrome 41, Firefox 35, Safari 6 | Non-bubbling events; `stopPropagation()` in children |
| 5 | Passive touch and wheel listeners | Scroll waits for the JS listener | Scroll starts at once (compositor) | Chrome 51, Firefox 49, Safari 10 | Cannot `preventDefault()` |
| 6 | IntersectionObserver instead of scroll + `getBoundingClientRect()` | Up to N forced layouts per scroll event | One engine pass, O(T), once per rendering update, no forced layout | Baseline widely available since 2021-09-25 | Callback is async and coarse (thresholds, not pixels) |
| 7 | ResizeObserver instead of resize + measuring | Forced layout per measurement | Sizes delivered after layout, O(T) per frame | Baseline widely available since 2023-01-28 | Loop error if the callback resizes observed elements |
| 8 | Read/write batching (FastDOM, rAF) | k interleaved read/write pairs = k forced layouts | 1 layout per frame | `requestAnimationFrame`: universal | All modules must cooperate; reads see last frame's state |
| 9 | CSS containment (`contain`) | A change may dirty layout of the whole document | Dirty propagation stops at a size + layout contained box | Baseline widely available since 2024-09-14 | `size` containment can collapse a box to 0 |
| 10 | `content-visibility: auto` + `contain-intrinsic-size` | Style, layout, paint of all N sections | Off-screen sections skipped; O(C) per frame proximity checks | BCD: Chrome 85, Firefox 125, Safari 18 (full `auto` in Safari 26); web-features: Baseline newly available since 2025-09-15 | Scrollbar jumps without `auto` intrinsic size; forced-layout APIs undo the skip |
| 11 | Compositor-only animation (`transform`, `opacity`) + sparing `will-change` | Layout + paint every frame (`left`, `width`, `margin`) | Style recalc only; can run on the compositor thread | `will-change`: Baseline widely available since 2022-07-15 | Layers cost GPU memory |
| 12 | Scoped selectors and tightly anchored `:has()` | `:has()` on `body`: any mutation re-checks the whole subtree | Child or sibling combinators bound traversal to fixed depth | `:has()` Baseline widely available since 2026-06-19 | Engine-specific heuristics |
| 13 | `Map` / `Set` keyed state; ring buffers | `array.find()` O(N); `shift()` O(N) | O(1) average lookup (spec: sublinear); O(1) ring push | Universal | Memory for the index; keys must be stable |
| 14 | Debounce / throttle / rAF coalescing | Handler per event (scroll may fire per pixel) | At most one run per interval or per frame | Plain JS | Debounce adds latency; throttle drops intermediate values |
| 15 | Yielding: `scheduler.yield()`, `postTask()`, `requestIdleCallback()` | One long task blocks input | Chunks with input able to run between them | `scheduler`: Chrome 129, Firefox 142, no Safari; rIC: no Safari | Needs a `setTimeout` fallback on Safari |
| 16 | Web Workers (transfer) and OffscreenCanvas | Main-thread compute or drawing | Off main thread; transfer is zero-copy | Workers universal; OffscreenCanvas Baseline widely available since 2025-09-27 | Copying large messages is O(bytes); no DOM in workers |
| 17 | Bound N: pagination, `<details>`, `hidden="until-found"` | First layout of everything: O(N) | O(page size) | `details` universal; `until-found`: Chrome 102, Firefox 148, Safari 26.2 (partial) | Hidden content must stay findable and reachable |

Sources for every row are given in the matching per-question section below.

### Inferences
- The recurring move is to change the variable that cost depends on: from N (data size) to V (visible rows) for windowing and `content-visibility`, from N listeners to 1 for delegation, from k forced layouts to 1 for batching, from main thread to compositor or worker thread for animation and compute.
- None of these removes the first full layout of whatever is actually rendered. They work by rendering less (windowing, `content-visibility`, pagination) or by isolating change (containment, compositor-only properties).

### Gaps
- No independent, current benchmark comparing these techniques side by side on the same page was found. The only measured numbers found are the web.dev `content-visibility` demo (232 ms to 30 ms) and the Blink selector-filter rejection rate (60 to 70 percent of rules).

---

## The rendering pipeline (style, layout, paint, composite), what each stage costs, and the frame budget

### Takeaway
Chromium's RenderingNG pipeline runs animate, style, layout, pre-paint, scroll, paint, commit, layerize, raster, activate, aggregate and draw; visual-effect animations and scrolling can skip layout, pre-paint and paint and run entirely on the compositor thread. At 60 Hz the whole main-thread share (script, style, layout, paint) must fit in about 16.7 ms; at 120 Hz the arithmetic budget is 8.3 ms, before browser overhead. The HTML event loop fixes the order inside a frame: animation frame callbacks, then a style-and-layout loop that delivers ResizeObserver notifications, then IntersectionObserver updates, then paint.

### Cited Findings

Pipeline stages:
- RenderingNG lists the pipeline stages: "Animate: change computed styles and mutate property trees over time based on declarative timelines. Style: apply CSS to the DOM, and create computed styles. Layout: determine the size and position of DOM elements on the screen... Pre-paint: compute property trees... Scroll... Paint: compute a display list that describes how to raster GPU texture tiles from the DOM. Commit: copy property trees and the display list to the compositor thread. Layerize... Raster, decode and paint worklets... Activate... Aggregate... Draw: execute the aggregated compositor frame on the GPU to create pixels on-screen." (Chris Harrelson, 2021-07-26) [RenderingNG architecture](https://developer.chrome.com/docs/chromium/renderingng-architecture) (source: [GitHub archive](https://github.com/GoogleChrome/developer.chrome.com/blob/main/site/en/articles/renderingng-architecture/index.md))
- Same article: "animations of visual effects, and scroll, can skip layout, pre-paint and paint... If layout, pre-paint, and paint can be skipped for visual effects, they can be run entirely on the compositor thread and skip the main thread." It also says separating the main and compositor threads "is critically important for" isolating animation and scrolling from main thread work. [RenderingNG architecture](https://developer.chrome.com/docs/chromium/renderingng-architecture)
- Property trees hold "scroll, transform, clip, filter, opacity, or blend" effects. [RenderingNG architecture](https://developer.chrome.com/docs/chromium/renderingng-architecture); Chromium's compositor doc says cc gets "separate trees of properties: a transform tree, a clip tree, an effect tree" and that an effect can be "a blur filter, or a mask, or an opacity". [how_cc_works.md](https://github.com/chromium/chromium/blob/main/docs/how_cc_works.md)
- Commit "is done by blocking the main thread and copying data over", and some input "can't be handled by the compositor thread (e.g. there's a synchronous Javascript touch or wheel handler) and so that input is forwarded along to Blink". [how_cc_works.md](https://github.com/chromium/chromium/blob/main/docs/how_cc_works.md)
- MDN's three cost classes: properties that change geometry or position (`left`, `max-width`, `border-width`, `margin-left`, `font-size`) trigger style recalculation, layout and repaint; properties that do not change geometry and are not on their own layer (`color`) trigger style recalculation and repaint; properties rendered in their own layer (`transform`, `opacity`) trigger only style recalculation because "the update is handled in composition". [MDN: Animation performance and frame rate](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Animation_performance_and_frame_rate)
- Layout is "the process by which the dimensions and location of all the nodes in the render tree are determined"; "The first time the size and position of each node is determined is called layout. Subsequent recalculations of layout are called reflows." [MDN: How browsers work](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work)
- "Layers improve performance but are expensive in terms of memory management; they shouldn't be overused." [MDN: How browsers work](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work)

Order of work inside one frame (normative):
- The HTML "update the rendering" steps run, per document: resize steps, scroll steps, media queries, update animations, fullscreen, then "run the animation frame callbacks"; then a loop: "Recalculate styles and update layout", determine proximity to the viewport for every element with `content-visibility: auto`, "Gather active resize observations at depth", broadcast them and repeat while any remain (a deeper depth each pass); then focus fixup, view transitions, "run the update intersection observations steps", then record rendering time and paint. [WHATWG HTML: update the rendering](https://html.spec.whatwg.org/multipage/webappapis.html#update-the-rendering) (read from [whatwg/html source](https://github.com/whatwg/html/blob/main/source))

Frame budget:
- "For a rate of 60 frames per second, the browser has 16.7 milliseconds to execute scripts, recalculate styles and layout if needed, and repaint the area being updated." [MDN: Animation performance and frame rate](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Animation_performance_and_frame_rate)
- "To ensure smooth scrolling and animation, everything occurring on the main thread, including calculating styles and reflow and paint, must take the browser less than 16.67ms." (dash replaced with commas) [MDN: How browsers work](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work)
- `requestAnimationFrame` callbacks match the display: "The most common refresh rate is 60hz... though 75hz, 120hz, and 144hz are also widely used", and animations must use the timestamp "otherwise, the animation will run faster on high refresh-rate screens". [MDN: requestAnimationFrame](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame)
- 120 Hz gives about 8.3 ms per frame (1000 / 120 = 8.33). Secondary sources state the same and advise designing against the smaller number [snippet]: [MDN frame-rate page via search](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Animation_performance_and_frame_rate), [Emil Kowalski animation-performance skill](https://www.ui-skills.com/skills/emilkowalski/animation-performance) [snippet]. A Medium author estimates browser overhead "can take up to 4ms away from the frame budget" (one author's estimate, not a measurement) [snippet] [Frontend Web Performance: The Essentials](https://medium.com/@matthew.costello/frontend-web-performance-the-essentials-0-61fea500b180).
- A WebKit bug reports a 120 Hz iPad running test pages at 60 fps [snippet] [WebKit bug 173434](https://bugs.webkit.org/show_bug.cgi?id=173434), so 120 Hz is not guaranteed in every browser.
- Tasks over 50 ms are "long tasks"; while one runs, input and rendering updates wait. [web.dev: Optimize long tasks](https://web.dev/articles/optimize-long-tasks) (archived source dated 2023-08-28: [GitHub](https://github.com/GoogleChrome/web.dev/blob/main/src/site/content/en/blog/optimize-long-tasks/index.md))
- Long Animation Frames API (to measure frames, not just tasks): Chrome 123, not in Firefox or Safari (BCD 8.1.13, marked experimental). [MDN: Long animation frame timing](https://developer.mozilla.org/en-US/docs/Web/API/Performance_API/Long_animation_frame_timing)

### Inferences
Cost model per stage (engine-dependent; these are the assumptions under every big-O claim in these notes):
- Style: roughly O(invalidated elements x candidate rules after filtering). Blink narrows the invalidated set with invalidation sets and narrows candidate rules with a Bloom filter (see the selector section). A class change on a high ancestor with a descendant selector can invalidate a whole subtree.
- Layout: O(nodes inside the dirty layout scope). LayoutNG keeps single-pass layout linear and caches two-pass (flex, grid) measure results to stay linear (see the "cannot be O(1)" section). Without containment the dirty scope can climb to the root.
- Paint: O(display items in the invalidated region). Pre-paint walks property trees.
- Composite / raster / draw: proportional to layers, tiles and pixels, not to DOM node count. That is why a `transform` or `opacity` animation cost does not grow with N.
- At 120 Hz the arithmetic budget is 8.3 ms; subtracting browser overhead (unmeasured here) leaves less. Any per-frame JavaScript that is O(N) with N in the thousands is at risk on mid-range phones.

### Gaps
- No primary Chrome or WebKit document read here gives a current per-frame overhead number for 120 Hz; the 4 ms figure is one author's estimate [snippet].
- Whether Safari in December 2026 runs `requestAnimationFrame` at 120 Hz by default on ProMotion devices could not be confirmed from a primary source.
- Firefox (WebRender) and WebKit pipeline documents were not readable from this session; the stage names above are Chromium's.

---

## Virtualization (windowing): O(1) for fixed heights, O(log N) for variable heights, and the Fenwick tree

### Takeaway
Fixed-height windowing finds the visible range with one division (react-window's `getStartStopIndices`, lines 36 to 48). Variable-height libraries keep a prefix-sum (cumulative offset) array and binary search it: TanStack Virtual (`findNearestBinarySearchFlat`, `calculateRangeImpl`) and react-window (lines 55 to 86) do O(log N) lookups but rebuild offsets linearly from the first changed index. `virtua` 0.56.0 is the one library found that stores sizes in a Fenwick tree, giving O(log N) size updates; its lookup is a binary search over Fenwick prefix sums, O(log^2 N), which a Fenwick descent can cut to O(log N). In every case DOM work per scroll is O(V), independent of N.

### Cited Findings

Technique 1: fixed height, O(1) range.
- react-window 2.5.6 `lib/core/getStartStopIndices.ts` lines 36 to 48: when `itemSize` is a number, `startIndexVisible = Math.max(0, Math.min(maxIndex, Math.floor(containerScrollOffset / itemSize)))` and `stopIndexVisible = ... Math.ceil((containerScrollOffset + containerSize) / itemSize) - 1`; overscan is added at lines 89 to 94. [react-window getStartStopIndices.ts#L36-L48](https://github.com/bvaughn/react-window/blob/main/lib/core/getStartStopIndices.ts#L36-L48) (verified in the npm 2.5.6 tarball's source map)
- react-window `createCachedBounds.ts`: for a numeric size, `get(index)` returns `{ size: itemSize, scrollOffset: index * itemSize }` in O(1) (lines 20 to 23), and total height is `itemCount * itemSize` (`getEstimatedSize.ts` line 16). [createCachedBounds.ts#L20-L23](https://github.com/bvaughn/react-window/blob/main/lib/core/createCachedBounds.ts#L20-L23)

```js
// Technique 1: fixed-height window. O(1) range; O(V) rows rendered.
const ROW = 32, OVERSCAN = 4;
function visibleRange(scrollTop, viewportH, count) {
  const first = Math.max(0, Math.floor(scrollTop / ROW) - OVERSCAN);
  const last = Math.min(count - 1, Math.ceil((scrollTop + viewportH) / ROW) - 1 + OVERSCAN);
  return [first, last];
}
// spacer.style.height = count * ROW + 'px';   // full scroll height in O(1)
// row i: style.transform = `translateY(${i * ROW}px)`; reuse row nodes (pool of V)
```

Technique 2: variable height, prefix sums + binary search, O(log N) lookup.
- react-window variable sizes: "Binary search the measured prefix" (`getStartStopIndices.ts` lines 55 to 67, `while (low < high)` on `bounds.scrollOffset + bounds.size > containerScrollOffset`), then a sequential walk to the end of the viewport (lines 70 to 86). Offsets are built lazily: `createCachedBounds` fills a `Map` of `{scrollOffset, size}` from index 0 up to the requested index (lines 25 to 48), each `scrollOffset = previous.scrollOffset + previous.size`. [getStartStopIndices.ts#L55-L86](https://github.com/bvaughn/react-window/blob/main/lib/core/getStartStopIndices.ts#L55-L86), [createCachedBounds.ts#L25-L48](https://github.com/bvaughn/react-window/blob/main/lib/core/createCachedBounds.ts#L25-L48)
- TanStack Virtual (`@tanstack/virtual-core` 3.21.1, `packages/virtual-core/src/index.ts`): `getMeasurements` (npm line 1973, GitHub main line 2026) has a "Fast path: single-lane lazy materialization" (npm line 2057) that writes `start, size` pairs into a `Float64Array` in a loop `for (let i = min; i < count; i++)` (npm line 2087, main line 2204), with `runningStart += size + gap`. It restarts from `min = pendingMin`, the lowest index resized since the last build (`resizeItem` sets `this.pendingMin = index`, npm line 2568, main line 2723). So a resize at index i costs O(N - i) on the next read. [TanStack virtual-core index.ts#L2026](https://github.com/TanStack/virtual/blob/main/packages/virtual-core/src/index.ts#L2026), [npm tarball 3.21.1](https://registry.npmjs.org/@tanstack/virtual-core/-/virtual-core-3.21.1.tgz)
- TanStack lookup: `findNearestBinarySearchFlat(flat, high, value)` reads `flat[middle * 2]` (the start of item `middle`) in a standard binary search (npm lines 3426 to 3445, main line 3623), commented "Monomorphic Float64Array variant... JITs the inner load to a typed-array bounds-check + load with no indirect call". `calculateRangeImpl` (npm line 3447, main line 3644) uses it for `startIndex`, then walks `endIndex++` while `flat[endIndex*2] + flat[endIndex*2+1] < scrollOffset + outerSize` (npm lines 3463 to 3477, "Hot single-lane path: typed-array reads, no closures, no Proxy traps"). With multiple lanes (masonry) it falls back to closure reads plus forward and backward walks with `endPerLane.some(...)`. [index.ts#L3594-L3700](https://github.com/TanStack/virtual/blob/main/packages/virtual-core/src/index.ts#L3594-L3700)
- TanStack also exposes `shouldAdjustScrollPositionOnItemSizeChange` (npm line 720), used in `resizeItem` to shift `scrollOffset` when a row above the viewport changes size, so visible content does not jump. [index.ts#L726](https://github.com/TanStack/virtual/blob/main/packages/virtual-core/src/index.ts#L726)
- react-virtuoso stores sizes as run-length ranges in an AA tree (`AATree.ts`: `insert`, `remove`, `findMaxKeyValue`, `rangesWithin`) and keeps an `offsetTree` array of range boundaries searched with `findIndexOfClosestSmallerOrEqual` (binary search) and rebuilt from the first changed range (`createOffsetTree`, `sizeSystem.ts` lines 228 to 256). Cost scales with R, the number of distinct size runs, not N. [AATree.ts](https://github.com/petyosi/react-virtuoso/blob/master/packages/react-virtuoso/src/AATree.ts), [sizeSystem.ts#L228-L256](https://github.com/petyosi/react-virtuoso/blob/master/packages/react-virtuoso/src/sizeSystem.ts#L228-L256)

```js
// Technique 2: starts[i] = sum of sizes[0..i-1]. Rebuild O(N - i) after sizes[i] changes.
function findStart(starts, offset) {          // O(log N): last row whose start <= offset
  let lo = 0, hi = starts.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (starts[mid] <= offset) lo = mid; else hi = mid - 1;
  }
  return lo;
}
// then walk forward while starts[end] < scrollTop + viewportH: O(V)
```

Technique 3: Fenwick tree, O(log N) updates.
- virtua 0.56.0 `src/core/layouts/list.ts`: "A 1-indexed tree of the sizes, which offsets[0] only pads. https://en.wikipedia.org/wiki/Fenwick_tree" (line 30). `buildOffsets` builds it (lines 34 to 49); `getOffset` sums `for (; index > 0; index -= index & -index)` (lines 57 to 64, O(log N)); `$setItemSizes` applies each measured size with `for (let i = index + 1; i < offsets.length; i += i & -i) offsets[i] += diff` (lines 74 to 83, O(log N) per resize). The range lookup `find(offset)` is `findIndex(getOffset, length, offset)`, a binary search in `src/core/cache.ts` (lines 26 to 45) that calls `getOffset` each step, so O(log^2 N). Adding or removing items calls `buildOffsets` from the change point (lines 111 to 124). [virtua list.ts#L30-L83](https://github.com/inokawa/virtua/blob/main/src/core/layouts/list.ts#L30-L83), [virtua cache.ts](https://github.com/inokawa/virtua/blob/main/src/core/cache.ts)

```js
// Technique 3: Fenwick tree of row sizes. add O(log N); prefix O(log N); find O(log N).
class Fenwick {
  constructor(n) { this.n = n; this.t = new Float64Array(n + 1); }
  add(i, d) { for (i++; i <= this.n; i += i & -i) this.t[i] += d; }   // size of row i changed by d
  prefix(i) { let s = 0; for (; i > 0; i -= i & -i) s += this.t[i]; return s; } // start of row i
  find(offset) {                                   // row containing offset, by descent
    let pos = 0;
    for (let step = 1 << Math.floor(Math.log2(this.n || 1)); step; step >>= 1)
      if (pos + step <= this.n && this.t[pos + step] <= offset) { pos += step; offset -= this.t[pos]; }
    return Math.min(pos, this.n - 1);
  }
}
```
(Tested in Node against brute force for n = 1 to 1000 with random positive sizes and random updates.)

Catches:
- Find-in-page: rows that are not mounted do not exist in the DOM, so the browser cannot find their text. Contrast `content-visibility: auto`, whose skipped content "must still be available as normal to user-agent features such as find-in-page, tab order navigation". [CSS Containment 2](https://drafts.csswg.org/css-contain-2/#content-visibility)
- Scroll anchoring: browsers anchor scroll position to compensate for layout changes outside the viewport, which can fight a library's own scroll correction; `overflow-anchor: none` opts out. "Scroll anchoring only compensates for layout changes." [MDN: Scroll anchoring overview](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll_anchoring/Overview). `overflow-anchor` support: Chrome 56, Firefox 66, Safari 27; Baseline newly available since 2026-09-14 (BCD 8.1.13, web-features 3.50.0).

### Inferences
- Fixed-height: O(1) to find the range, O(V) to render it, O(1) memory for positions. Assumes uniform height and a single column; a grid with C columns is `floor(scrollTop / rowHeight) * C`.
- Variable-height with a flat prefix array: O(log N) per scroll, O(N) memory, O(N - i) per size change. If measurement reports K new sizes per frame and the library rebuilds once from the minimum index (TanStack's `pendingMin`), the frame costs O(N - min) not O(K x N).
- Fenwick: O(log N) per size change and O(log N) per lookup with descent; virtua's binary search over `getOffset` is O(log^2 N), still tiny (N = 1,000,000 gives about 400 additions). Fenwick does not help insertion at the top (all indices shift), which is O(N) in virtua (`buildOffsets(1)` when `isShift`).
- The libraries differ in what they optimize: TanStack optimizes constant factors (typed arrays, no allocation per item, memoized rebuild); virtua optimizes asymptotic update cost; react-virtuoso compresses runs of equal sizes.
- Accessibility catch for all windowing: a screen reader sees only V rows; setting `aria-setsize` and `aria-posinset` on rows is the usual mitigation (not verified against a source in this session).

### Gaps
- Browsers cap element height (commonly cited as about 33.5 million px in Chrome and about 17.9 million px in Firefox), which limits `count * rowHeight` spacers for very large N; no primary source was read to confirm current values.
- No source was found showing a browser-native virtual list primitive shipping in December 2026; `content-visibility` is the closest built-in.

---

## Event delegation: one listener versus N, and the O(depth) cost of closest()

### Takeaway
One listener on a container replaces N per-row listeners: setup and memory go from O(N) to O(1), and rows can be added or removed without listener bookkeeping. Each event then pays O(D) to walk from the target to the matching ancestor with `closest()`, where D is DOM depth, typically under 20. Passive listeners are the related fix for scroll: they let the compositor start scrolling without waiting for JavaScript.

### Cited Findings
- Event delegation: "when we want some code to run when the user interacts with any one of a large number of child elements, we set the event listener on their parent and have events that happen on them bubble up to their parent rather than having to set the event listener on every child individually." Delegation uses `event.target`, not `event.currentTarget`. [MDN: Event bubbling](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Event_bubbling)
- `closest()` "traverses the element and its parents (heading toward the document root) until it finds a node that matches the specified CSS selector". Support: Chrome 41, Edge 15, Firefox 35, Safari 6, Safari iOS 9 (BCD 8.1.13). [MDN: Element.closest()](https://developer.mozilla.org/en-US/docs/Web/API/Element/closest)
- Passive listeners: "By setting the passive option to true, an event listener declares that it will not cancel the default action, so the browser can start the default action immediately, without waiting for the listener to finish." The default is already `true` for `wheel`, `mousewheel`, `touchstart` and `touchmove` on `Window`, `Document` and `Document.body`. "You don't need to worry about the value of passive for the basic scroll event." Support for the `passive` option: Chrome 51, Firefox 49, Safari 10 (BCD 8.1.13). [MDN: addEventListener](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener)
- Chromium compositor: input with "a synchronous Javascript touch or wheel handler" cannot be handled on the compositor thread and is forwarded to Blink. [how_cc_works.md](https://github.com/chromium/chromium/blob/main/docs/how_cc_works.md)

```js
// Technique 4: one listener for any number of rows. Setup O(1); per click O(D).
list.addEventListener('click', (e) => {
  const row = e.target.closest('[data-id]');
  if (!row || !list.contains(row)) return;   // ignore matches outside the list
  select(row.dataset.id);
});
// Technique 5: passive listener; the browser need not wait for it before scrolling.
el.addEventListener('touchstart', onTouch, { passive: true });
```

### Inferences
- Per-event cost: the browser already builds the propagation path, O(D), for every event; `closest()` adds O(D x selector-match cost). With an attribute or class selector the match is cheap, so per-event cost is effectively constant for real pages.
- Delegation pairs naturally with windowing: recycled row nodes need no listener rewiring.
- Catches (from general DOM knowledge, not verified against a source here): `focus`, `blur`, `mouseenter` and `mouseleave` do not bubble (use `focusin`, `focusout`, `pointerover`, `pointerout`); a child calling `stopPropagation()` hides events from the delegate; a clickable `div` row still needs a real `<button>` or link inside for keyboard and screen-reader access.

### Gaps
- No primary-source measurement of per-listener memory in current engines was found, so the O(N) memory claim for N listeners is structural, not quantified.

---

## IntersectionObserver and ResizeObserver versus scroll/resize listeners; layout thrashing and read/write batching

### Takeaway
A scroll handler that calls `getBoundingClientRect()` on many elements runs on the main thread on every scroll event and can force synchronous layout; mixing reads and writes forces one layout per read. IntersectionObserver and ResizeObserver move the geometry checks into the engine's own rendering step, after layout, once per frame, without forcing extra layout. The work is still O(T) per frame over observed targets, but it is batched, native, and never interleaved with writes. Where code must read layout, batch all reads before all writes (FastDOM, `requestAnimationFrame`).

### Cited Findings
- "Implementing intersection detection in the past involved event handlers and loops calling methods like Element.getBoundingClientRect() to build up the needed information for every element affected. Since all this code runs on the main thread, even one of these can cause performance problems." The API "lets code register a callback function that is executed whenever a particular element enters or exits an intersection". Limit: it "can't... trigger logic based on the exact number of pixels that overlap". The callback "is executed on the main thread. It should operate as quickly as possible". [MDN: Intersection Observer API](https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API)
- The spec's "run the update intersection observations steps" iterate "For each observer in observer list" and "For each target in observer's internal [[ObservationTargets]] slot", so the engine does O(T) work per rendering update. The spec also says developers "may choose to use a single observer to track multiple targets using the same set of options". [Intersection Observer spec](https://w3c.github.io/IntersectionObserver/#run-the-update-intersection-observations-steps)
- IntersectionObserver support: Baseline widely available since 2021-09-25 (Chrome 58, Firefox 55, Safari 12.1 per web-features 3.50.0; BCD lists the interface from Chrome 51).
- ResizeObserver: "Implementations following the specification invoke resize events before paint... If there was any resize event, style and layout are re-evaluated, which in turn may trigger more resize events. Infinite loops from cyclic dependencies are addressed by only processing elements deeper in the DOM during each iteration." Otherwise the browser reports "ResizeObserver loop completed with undelivered notifications." (dash replaced with a comma) [MDN: ResizeObserver](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver). The spec gathers observations with "For each observation in observer.[[observationTargets]]", O(T) per pass. [Resize Observer spec](https://drafts.csswg.org/resize-observer-1/)
- ResizeObserver support: Baseline widely available since 2023-01-28 (Chrome 64, Firefox 69, Safari 13.1).
- Forced layout: Paul Irish's list "What forces layout/reflow" includes `offsetLeft/Top/Width/Height`, `clientLeft/Top/Width/Height`, `getClientRects()`, `getBoundingClientRect()`, `window.innerWidth/innerHeight`, `focus()`, `document.elementFromPoint`, and notes `getComputedStyle()` typically forces style recalc; reflow only costs something when style or layout was invalidated since the last one [snippet]. [gist: What forces layout/reflow](https://gist.github.com/paulirish/5d52fb081b3570c81e3a)
- web.dev warns that `content-visibility` skipping only works "if you are also careful not to call any DOM API that forces some of rendering to occur on one of the skipped subtrees" and links the same gist. [web.dev: content-visibility](https://web.dev/articles/content-visibility)
- FastDOM "Eliminates layout thrashing by batching DOM read/write operations (~600 bytes minified gzipped)... Each measure/mutate job is added to a corresponding measure/mutate queue. The queues are emptied (reads, then writes) at the turn of the next frame using window.requestAnimationFrame." It is meant to act "like a singleton across all modules". [wilsonpage/fastdom README](https://github.com/wilsonpage/fastdom)
- BlinkNG describes the old problem of "many on-ramps into the rendering pipeline sprinkled throughout the code: forced layouts triggered by JavaScript", among others. [BlinkNG](https://developer.chrome.com/docs/chromium/blinkng) (source: [GitHub archive](https://github.com/GoogleChrome/developer.chrome.com/blob/main/site/en/articles/blinkng/index.md))

```js
// Technique 6: one IntersectionObserver, many targets; no per-scroll geometry reads.
const io = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) loadMore(e.target);
}, { rootMargin: '600px 0px' });                  // start before it is visible
io.observe(sentinel);
// Technique 7: sizes arrive after layout, in the engine's batch.
const ro = new ResizeObserver((entries) => {
  for (const e of entries) sizes.set(e.target.dataset.i, e.borderBoxSize[0].blockSize);
});
rows.forEach((r) => ro.observe(r));
```

```js
// Technique 8: layout thrashing. Bad: each read after a write forces a new layout (k layouts).
for (const el of els) el.style.width = el.parentNode.offsetWidth + 'px';
// Good: all reads, then all writes: at most one forced layout, then one normal layout.
const widths = els.map((el) => el.parentNode.offsetWidth);
requestAnimationFrame(() => els.forEach((el, i) => { el.style.width = widths[i] + 'px'; }));
```

### Inferences
- Scroll handler + `getBoundingClientRect()` on N elements: up to N forced layouts per event if the handler also writes, each layout O(dirty scope), and scroll events can fire many times per frame. IntersectionObserver: O(T) geometry checks once per frame inside the engine, plus O(changed) callback entries. The callback cost is proportional to crossings, not to scroll distance.
- Observing T = N rows is still O(N) per frame in the engine. With windowing, observe only mounted rows (T = V) or a single sentinel (T = 1).
- In the batched version the reads still force one layout if the DOM was dirty; the gain is going from k layouts to 1.
- A ResizeObserver callback that writes sizes which change observed elements is the observer form of thrashing; the depth rule only prevents lockup.

### Gaps
- The Paul Irish gist could not be fetched (gist.githubusercontent.com is blocked); its list is from search snippets only.
- No primary source quantifying IntersectionObserver per-target engine cost was found.

---

## CSS containment and content-visibility: bounding the scope of style, layout and paint

### Takeaway
`contain: layout paint style` (shorthand `contain: content`) tells the engine a subtree cannot affect the outside; with `size` added, the spec says dirty-layout propagation "can stop at the containment box", so a change inside costs O(subtree) instead of potentially O(document). `content-visibility: auto` applies layout, style and paint containment and, when the element is not relevant to the user, skips its contents entirely, keeping them in the DOM, the accessibility tree and find-in-page. Pair it with `contain-intrinsic-size: auto <length>` so skipped sections keep a remembered size and the scrollbar does not jump.

### Cited Findings
- Containment shorthand and meaning: "`contain: content` turns on layout, paint, and style containment. As it omits size, it is a safe value to apply widely." `contain: strict` adds size and "is riskier... the risk exists that a box could end up zero-sized". "Layout is normally scoped to the entire document, which means that if you move one element the entire document needs to be treated as if things could have moved anywhere. By using `contain: layout` you can tell the browser it only needs to check this element." [MDN: Using CSS containment](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Using)
- Spec, size + layout containment: "When the style or contents of a descendant of the containment box is changed, calculating what part of the DOM tree is 'dirtied' and might need to be re-laid out can stop at the containment box", and "if the containment box is off-screen or obscured, the layout of its contents... can be delayed or done at a lower priority." Layout containment alone allows separate boxes to "be laid out in parallel". Paint containment: "If the containment box is off-screen or obscured, the UA can usually skip trying to paint its contents", except filters with non-local effects. (All non-normative "possible optimizations".) [CSS Containment Level 2](https://drafts.csswg.org/css-contain-2/#containment-layout)
- `content-visibility: auto`: "The element turns on layout containment, style containment, and paint containment. If the element is not relevant to the user, it also skips its contents. Unlike hidden, the skipped contents must still be available as normal to user-agent features such as find-in-page, tab order navigation, etc., and must be focusable and selectable as normal." [MDN: content-visibility](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/content-visibility); [spec](https://drafts.csswg.org/css-contain-2/#content-visibility)
- Relevant to the user: on screen or within a UA margin ("A margin of 50% is suggested as a reasonable default"), focused, selected, or in the top layer. [CSS Containment 2](https://drafts.csswg.org/css-contain-2/#relevant-to-the-user); [MDN: Using CSS containment](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Using)
- The HTML rendering loop runs "For each element element with 'auto' used value of 'content-visibility'... Determine proximity to the viewport for element" inside every style-and-layout pass. [WHATWG HTML: update the rendering](https://html.spec.whatwg.org/multipage/webappapis.html#update-the-rendering)
- Measured effect (Chromium 85 era demo): "applying content-visibility: auto to chunked content areas gives a 7x rendering performance boost on initial load"; "rendering times going from 232ms to 30ms". Facebook engineers saw "up to 250ms improvement in navigation times when going back to previously cached views" using `content-visibility: hidden`. (web.dev, 2020-08-05, updated 2022-12-05) [web.dev: content-visibility](https://web.dev/articles/content-visibility) (source: [GitHub archive](https://github.com/GoogleChrome/web.dev/blob/main/src/site/content/en/blog/content-visibility/index.md))
- Off-screen behavior: the element "also gains size containment (and it stops painting and hit-testing its contents)... The browser determines the size of the element without considering any of its contents". [web.dev: content-visibility](https://web.dev/articles/content-visibility)
- Intrinsic size: with `contain-intrinsic-size: auto 300px` "the element will start out with a 300px intrinsic sizing in each dimension, but once the element's contents are rendered, it will retain the rendered intrinsic size", which helps infinite scrollers. [web.dev: content-visibility](https://web.dev/articles/content-visibility); MDN example: `contain-intrinsic-size: auto 500px`. [MDN: content-visibility](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/content-visibility)
- Accessibility: "Off-screen content within a content-visibility: auto property remains in the document object model and the accessibility tree." But elements hidden with `display: none` or `visibility: hidden` inside skipped content "will still appear in the accessibility tree"; use `aria-hidden="true"`. [MDN: content-visibility](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/content-visibility). In Chromium 85 to 89 headings and landmarks in skipped content were not exposed; fixed in Chromium 90. [web.dev: content-visibility](https://web.dev/articles/content-visibility)
- `contentvisibilityautostatechange` event fires when skipping starts or stops (useful to pause canvas work). [MDN: content-visibility](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/content-visibility)
- Support (BCD 8.1.13): `content-visibility` Chrome 85, Firefox 125, Safari 18; the `auto` value is partial in Safari 18 to 25 with the note "Skipped content is not findable via find-in-page", full from Safari 26. web-features 3.50.0 rates `content-visibility` Baseline newly available since 2025-09-15 (its feature includes the state-change event, so it counts Chrome 108, Firefox 130, Safari 26). `contain`: Baseline widely available since 2024-09-14 (Chrome 52, Firefox 69, Safari 15.4). `contain-intrinsic-size`: Baseline widely available since 2026-03-18; its `auto` keyword: Chrome 117, Firefox 117, Safari 17. Container queries (`container-type`, which applies style and layout containment automatically) are Baseline widely available since 2025-08-14.

```css
/* Technique 9: isolate independent cards; changes inside stay inside. */
.card   { contain: content; }                       /* layout paint style */
.widget { contain: strict; contain-intrinsic-size: auto 320px; } /* + size: dirtying stops here */
/* Technique 10: skip off-screen sections but keep them findable and focusable. */
.feed > section {
  content-visibility: auto;
  contain-intrinsic-size: auto 600px;               /* placeholder, then remembered size */
}
```

### Inferences
- `content-visibility: auto` changes initial render from O(all section content) to O(C + content of near-viewport sections), and per-frame cost to O(C) proximity checks plus visible work. For thousands of tiny sections, C itself dominates; apply it to coarse chunks (sections, articles), not to every row.
- Compared with JS windowing: `content-visibility` keeps all N nodes in the DOM (memory O(N), DOM queries over N, style for section roots) but wins on find-in-page, tab order and accessibility, with no JS. JS windowing wins on memory and DOM size for very large N.
- Calling forced-layout APIs on skipped content (for example measuring every section) silently renders it and removes the benefit.

### Gaps
- No 2025 or 2026 benchmark of `content-visibility` in Firefox or Safari was found.
- How each engine implements the `size` containment "stop dirtying here" optimization is not documented in sources read here; the spec lists it as a possible optimization, not a requirement.

---

## Compositor-only properties versus layout-triggering ones; will-change and its memory cost

### Takeaway
Animating `transform` and `opacity` costs a style recalculation per frame but no layout and no paint, and Chromium can run such animations on the compositor thread even while the main thread is busy. `filter` is handled by the same effect property tree in Chromium. Animating `width`, `height`, `top`, `left` or `margin` runs layout and paint every frame, scaling with the dirty layout scope. `will-change` pre-creates layers; each costs memory, so add it just before a change and remove it after.

### Cited Findings
- Cost classes: geometry or position properties (`left`, `max-width`, `border-width`, `margin-left`, `font-size`) trigger style, layout, repaint; `transform` and `opacity` "don't even trigger a repaint, because the update is handled in composition. These do trigger: style recalculation". [MDN: Animation performance and frame rate](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Animation_performance_and_frame_rate)
- Chromium: visual-effect animations and scroll "can be run entirely on the compositor thread and skip the main thread"; property trees cover "scroll, transform, clip, filter, opacity, or blend". [RenderingNG architecture](https://developer.chrome.com/docs/chromium/renderingng-architecture)
- `will-change`: "Use the will-change property as a last resort"; "Don't apply will-change to too many elements"; "Excessive use of will-change will result in excessive memory use"; set it from script before the change and remove it after, because in a stylesheet "the browser will keep the optimizations for a much longer time". Values that create a stacking context (for example `will-change: opacity`) create it up front, which can change appearance. [MDN: will-change](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/will-change)
- Layers "are expensive in terms of memory management; they shouldn't be overused". [MDN: How browsers work](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work)
- Support: `will-change` Baseline widely available since 2022-07-15 (Chrome 36, Firefox 36, Safari 9.1).

```css
/* Technique 11: compositor-friendly drawer. Avoid transitioning left/width/margin. */
.drawer      { transform: translateX(-100%); transition: transform 200ms ease-out; }
.drawer.open { transform: none; }
```
```js
// will-change only around the change, so the layer is not kept forever.
btn.addEventListener('pointerenter', () => { drawer.style.willChange = 'transform'; });
drawer.addEventListener('transitionend', () => { drawer.style.willChange = 'auto'; });
```

### Inferences
- Per-frame main-thread cost of a `transform` animation does not depend on DOM size N (only style recalc for the animated element); a `left` animation's layout cost depends on how much layout it dirties, which can be O(document) without containment.
- Memory cost scales with layer pixel area, not element count; one full-screen layer can cost more than many small ones. Layer count also adds compositor work per frame.
- Whether `filter` animates without main-thread paint in Firefox and Safari was not verified; only Chromium's property-tree design was read. MDN lists only `transform` and `opacity` as composition-only.

### Gaps
- Exact per-layer memory accounting (for example bytes per pixel, tiling) was not found in a primary source read here.
- web.dev's "Stick to compositor-only properties and manage layer count" could not be read (web.dev blocked; not in the archived GitHub repo).

---

## Selector matching cost, :has() invalidation and the scope of style recalculation

### Takeaway
Engines match selectors right to left from the subject (key) compound, reject most rules cheaply (Blink's ancestor Bloom filter discards 60 to 70 percent of rules on typical pages), and recalculate style only for elements marked by invalidation sets. `:has()` inverts the direction: a mutation inside a subtree can change an ancestor's match, so Blink must find possible anchors and traverse their subtrees. Blink's traversal scope depends on the argument: `:has(.a)` traverses all descendants of the anchor, `:has(> .a)` only children. Keep the anchor narrow and the argument constrained.

### Cited Findings
- Right-to-left matching: WebKit's CSS JIT article and related slides say selectors are evaluated from right to left, which allows quick rejection without traversing the DOM; engines also group rules by the rightmost selector [snippet]. [WebKit: Overview of WebKit's CSS JIT Compiler](https://webkit.org/blog/3271/webkit-css-selector-jit-compiler/) [snippet]
- Blink's `SelectorFilter` "is a bitset filter (essentially a Bloom filter with only one hash function, for cheaper lookups) for rapidly discarding style rules that have ancestor requirements"; for a rule like "article #b", "we can look up <article> in the bloom filter and get a negative result... discarding it right away". "For practical web pages as of 2022, we've seen SelectorFilter discard 60-70% of rules in early processing, which makes the 1 kB of RAM/cache it uses worthwhile." [selector_filter.h](https://github.com/chromium/chromium/blob/main/third_party/blink/renderer/core/css/selector_filter.h)
- Invalidation sets: "The simplest possible approach is to invalidate everything in response to every change. Invalidation sets give us a way to find a smaller set of elements which need recalculation... they err on the side of correctness". For `.c1 div.c2`, adding `c1` marks the element with a pending set that "matches against c2 and descends into all light-descendants"; "We never search up the tree at this point or during style invalidation, we only do that during recalculation". Criteria are ids, classes, tag names, attribute names and focus state; `:hover`, `:active` and `:focus-within` changes rely on `AffectedBy*` flags instead. [Blink style-invalidation.md](https://github.com/chromium/chromium/blob/main/third_party/blink/renderer/core/css/style-invalidation.md)
- `:has()` traversal scope in Blink: "Case 1: (kDescendant, 0, max)... E.g. ':has(.a)'... Traverse all descendants of the :has() anchor element", while a child-combinator argument with fixed depth (Case 6, e.g. `:has(> .a)`) needs only fixed-depth traversal; there are eleven cases by combinator, adjacent distance and depth. [check_pseudo_has_argument_context.h](https://github.com/chromium/chromium/blob/main/third_party/blink/renderer/core/css/check_pseudo_has_argument_context.h)
- Blink caches `:has()` results per element with four flags because "Caching the results on all elements in the subtree is a very memory-consuming approach". [check_pseudo_has_cache_scope.h](https://github.com/chromium/chromium/blob/main/third_party/blink/renderer/core/css/check_pseudo_has_cache_scope.h)
- MDN performance guidance: "Browser engines must re-evaluate :has() selectors when the DOM changes"; the anchor "should not be an element that has too many children, like body, :root, or *"; the inner selector "should use combinators like > or + to limit traversal"; some inner selectors "force the browser to traverse up the ancestor chain for every DOM mutation". "`:has()` needs to traverse a whole subtree, so you need to minimize the subtree's size." [MDN: :has()](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:has)
- Byungwoo Lee (Igalia) implemented Blink's `:has()` invalidation and documented it in "How Blink invalidates styles when :has() in use?" (2023-05-31) and "How blink tests :has() pseudo class?" (2022) [snippet; pages not readable here]. [Igalia blog](https://blogs.igalia.com/blee/posts/2023/05/31/how-blink-invalidates-styles-when-has-in-use.html)
- Support: `:has()` Baseline widely available since 2026-06-19 (Chrome 105, Firefox 121, Safari 15.4).

```css
/* Technique 12: broad anchor: any mutation under body may re-check the whole page. */
body:has(.modal.open) { overflow: hidden; }
/* Narrow anchor + fixed-depth argument: Blink checks only direct children. */
.gallery:has(> .item.selected) { outline: 2px solid var(--accent); }
/* Cheaper still: toggle a class on the element that needs the style (no :has). */
```

### Inferences
- Style recalc cost per interaction is roughly O(elements invalidated x rules surviving the Bloom filter and rule-bucket lookup). Class toggles on a deep, specific element invalidate little; toggling a class on `body` or `html` that appears as the left part of descendant selectors can invalidate the whole document.
- `:has(.x)` anchored on `body` makes a mutation anywhere potentially O(S) where S is the anchor's subtree; `:has(> .x)` on a narrow container makes it O(children).
- "Right to left" is the classic description; modern engines add JIT compilation (WebKit), Bloom filters and rule hashing, so absolute costs vary by engine. Treat these as relative guidance.

### Gaps
- The WebKit JIT article and the Igalia posts could not be read in full (hosts blocked); claims from them are snippet-level.
- Firefox (Stylo) `:has()` invalidation design was not read; Mozilla bug threads appeared only in search results.
- Chrome DevTools "selector stats" guidance (web.dev "Reduce the scope and complexity of style calculations") could not be read.

---

## Other O(1) and O(log N) structures and scheduling: Map/Set, ring buffers, debounce/throttle, requestIdleCallback, scheduler.yield/postTask, Web Workers, OffscreenCanvas

### Takeaway
Keyed `Map`/`Set` lookups replace O(N) array searches (the spec requires sublinear average access). Ring buffers give O(1) bounded history. Debounce, throttle and rAF coalescing cap how often handlers run. For work that must be O(N), split it: `scheduler.yield()` (Chrome 129, Firefox 142, not Safari) lets input run between chunks and resumes ahead of other tasks; `requestIdleCallback` (not Safari) runs low-priority work in idle periods capped at 50 ms. Workers move compute off the main thread; transferring an `ArrayBuffer` is zero-copy, copying is not; OffscreenCanvas moves drawing to a worker.

### Cited Findings
- Map: "The specification requires maps to be implemented 'that, on average, provide access times that are sublinear on the number of elements in the collection'. Therefore, it could be represented internally as a hash table (with O(1) lookup), a search tree (with O(log(N)) lookup), or any other data structure". `Map` "Performs better in scenarios involving frequent additions and removals" than a plain object. [MDN: Map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map)
- Debounce: "discard operations that occur too close together during a specific interval, and consolidate them into a single invocation"; throttle "ensures that the operation is still performed at a certain maximum rate, while debouncing waits indefinitely until the invocations stop". "The scroll event may fire as often as every pixel scrolled". [MDN Glossary: Debounce](https://developer.mozilla.org/en-US/docs/Glossary/Debounce); [MDN Glossary: Throttle](https://developer.mozilla.org/en-US/docs/Glossary/Throttle)
- `requestIdleCallback()` "queues a function to be called during a browser's idle periods... without impacting latency-critical events such as animation and input response". [MDN: requestIdleCallback](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestIdleCallback). Idle periods are capped "to a maximum value of 50ms" because input "within 100ms is generally perceived as instantaneous", leaving 50 ms to respond. [requestIdleCallback spec](https://w3c.github.io/requestidlecallback/#why50). web.dev warns it runs "at the lowest possible priority... When the main thread is congested, tasks scheduled with requestIdleCallback() may never get to run." [web.dev: Optimize long tasks](https://web.dev/articles/optimize-long-tasks). Support: Chrome 47, Firefox 55; Safari only behind a flag in Technology Preview (BCD 8.1.13); web-features: not Baseline.
- `scheduler.yield()`: continuation is "scheduled as a prioritized task", default priority "user-visible", inherited inside `postTask()` callbacks; it "enqueues its task in a boosted task queue compared to a scheduler.postTask() of the same priority level... sometimes described as scheduler.yield() enqueuing its task at the front of a priority level's queue". [MDN: Scheduler.yield()](https://developer.mozilla.org/en-US/docs/Web/API/Scheduler/yield). Support: `Scheduler.yield` Chrome 129, Firefox 142, Safari none; `Scheduler.postTask` Chrome 94, Firefox 142, Safari none (BCD 8.1.13); web-features `scheduler`: not Baseline.
- Older fallback: a Promise around `setTimeout(resolve, 0)`; "it's not the Promise that is responsible for running the rest of the code in a new task, it's the setTimeout() call. Promise callbacks run as microtasks... and therefore don't yield to the main thread." [web.dev: Optimize long tasks](https://web.dev/articles/optimize-long-tasks) (archived 2023-08-28 version; it also describes `navigator.scheduling.isInputPending()`)
- Workers: "Data passed between the main page and workers is copied, not shared... Objects are serialized as they're handed to the worker, and subsequently, de-serialized on the other end." "Transferable objects are transferred from one context to another with a zero-copy operation". [MDN: Using Web Workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers)
- OffscreenCanvas "decoupl[es] the DOM and the Canvas API"; "Rendering operations can also be run inside a worker context... avoid heavy work on the main thread"; it is transferable; `transferControlToOffscreen()` hands a page canvas to a worker. Support: Baseline widely available since 2025-09-27 (Chrome 69, Firefox 105, Safari 16.4). [MDN: OffscreenCanvas](https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas)

```js
// Technique 13: keyed state. Build O(N) once; then O(1) average per lookup.
const byId = new Map(items.map((it) => [it.id, it]));
const selected = new Set();
const isSelected = (id) => selected.has(id);       // not items.find(...)
// Bounded history (undo, recent searches): O(1) push, fixed memory.
class Ring {
  constructor(cap) { this.buf = new Array(cap); this.cap = cap; this.start = 0; this.len = 0; }
  push(x) { this.buf[(this.start + this.len) % this.cap] = x;
    if (this.len < this.cap) this.len++; else this.start = (this.start + 1) % this.cap; }
  at(i) { return this.buf[(this.start + i) % this.cap]; }   // 0 = oldest
}
```

```js
// Technique 14: debounce (search box) and one-run-per-frame coalescing (scroll, pointermove).
const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
const perFrame = (fn) => { let queued = false, last;
  return (...a) => { last = a; if (queued) return; queued = true;
    requestAnimationFrame(() => { queued = false; fn(...last); }); }; };
input.addEventListener('input', debounce(runSearch, 150));
scroller.addEventListener('scroll', perFrame(updateHeader), { passive: true });
```

```js
// Technique 15: chunk O(N) work; let input run between chunks. Safari falls back to setTimeout.
const yieldToMain = () => globalThis.scheduler?.yield
  ? scheduler.yield() : new Promise((r) => setTimeout(r, 0));
async function processAll(items) {
  let deadline = performance.now() + 8;               // stay under a 120 Hz frame
  for (const it of items) {
    process(it);
    if (performance.now() > deadline) { await yieldToMain(); deadline = performance.now() + 8; }
  }
}
```

```js
// Technique 16: transfer, do not copy; draw off the main thread.
const worker = new Worker('worker.js', { type: 'module' });
const buf = new Float64Array(1_000_000).buffer;
worker.postMessage({ buf }, [buf]);                    // zero-copy; buf is now detached here
const off = canvas.transferControlToOffscreen();
worker.postMessage({ canvas: off }, [off]);           // worker calls off.getContext('2d')
```

### Inferences
- `Array.prototype.shift()` on a queue is O(N) per call in the spec's algorithm (it moves every element), so a queue drained with `shift()` in a loop is O(N^2); a ring buffer or a head index makes it O(N) total. Engines may optimize some cases; not verified here.
- Debounce and throttle do not change the per-run cost; they change the run count from "per event" to "per interval". Coalescing to one run per animation frame aligns work with the frame budget.
- Yielding keeps total work O(N) but bounds the longest uninterrupted main-thread slice, which is what input latency depends on. The 8 ms chunk in the excerpt is a judgment call derived from the 120 Hz budget, not a sourced number.
- Copying a large message to a worker is O(bytes) on both sides (serialize and deserialize); for large numeric data use transferables or `SharedArrayBuffer` (the latter needs cross-origin isolation; not researched here).

### Gaps
- No source was read on current Safari plans for `scheduler.yield()` or `requestIdleCallback`; as of BCD 8.1.13 neither ships in Safari stable.
- Dedicated-worker `requestAnimationFrame` support for OffscreenCanvas animation loops was not checked against BCD.

---

## What cannot be O(1): first layout of N nodes, text shaping, and how to bound N instead

### Takeaway
The first style, layout and paint of N rendered nodes is at least linear in N: LayoutNG keeps block layout O(n) and uses caches to bring two-pass flex and grid layout back from a worst case of O(2^n) to O(n), but nothing makes it sublinear. Text shaping is costly enough that Blink caches it per word. Lighthouse warns at about 800 body nodes and errors at about 1,400. Since the cost per node cannot be removed, bound N: paginate, disclose progressively (`<details>`, `hidden="until-found"`), window, or skip off-screen rendering.

### Cited Findings
- LayoutNG: "A simple one-pass layout (like block layout) will visit three layout nodes (complexity O(n)). However for a two-pass layout (like flex or grid), this can potentially result in complexity of O(2^n) visits" (recurrence layout(div) = 2^n where n is tree depth). "LayoutNG lets us create explicit data structures for both the input and output of layout, and on top of that we have built caches of the measure and layout passes. This brings the complexity back to O(n), resulting in predictably linear performance". Grid's exponential case was "fixed in Chrome 93". "If a small incremental change (one element changing a single css property) results in a 50-100ms layout, this is likely an exponential layout bug." (Ian Kilpatrick, 2021-10-08) [RenderingNG deep-dive: LayoutNG](https://developer.chrome.com/docs/chromium/layoutng) (source: [GitHub archive](https://github.com/GoogleChrome/developer.chrome.com/blob/main/site/en/articles/layoutng/index.md))
- LayoutNG outputs an immutable fragment tree and stores the parent constraints as "a cache key", designed "to reuse large portions of the previous tree for incremental layouts". [LayoutNG](https://developer.chrome.com/docs/chromium/layoutng)
- Text shaping "is the process of mapping a unicode string to a sequence of glyph IDs from a font plus their exact geometrical positions through performing OpenType layout operations defined in the font"; "Because text shaping and font fallback are costly operations and geometric operations on text runs are performed over and over again during layout, a word cache is used"; the cache unit is a space-separated word, and each CJK character is treated as a word. [Blink platform/fonts README](https://github.com/chromium/chromium/blob/main/third_party/blink/renderer/platform/fonts/README.md)
- DOM size: Lighthouse "Warns when the body element has more than ~800 nodes" and "Errors when the body element has more than ~1,400 nodes"; "A large DOM tree in combination with complicated style rules can severely slow down rendering", and broad `querySelectorAll` calls hold references to many nodes. [Lighthouse: Avoid an excessive DOM size](https://developer.chrome.com/docs/lighthouse/performance/dom-size) (source: [GitHub archive](https://github.com/GoogleChrome/developer.chrome.com/blob/main/site/en/docs/lighthouse/performance/dom-size/index.md))
- `hidden="until-found"`: the element is hidden but searchable; on a find-in-page or fragment match the browser fires `beforematch` and reveals it; "Browsers typically implement hidden until found using content-visibility: hidden". [MDN: hidden](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/hidden). The HTML spec says browsers will use `content-visibility: hidden` for the Hidden Until Found state. [WHATWG HTML source](https://github.com/whatwg/html/blob/main/source). Support (BCD 8.1.13): Chrome 102, Firefox 148 (partial 139 to 147), Safari 26.2 partial ("does not correctly scroll to the matching text", WebKit bug 304174); web-features: not Baseline.
- `content-visibility: hidden` "skips its contents" and keeps rendering state so it is "quick to render when it becomes active again", suggested for virtual scrollers and cached views. [web.dev: content-visibility](https://web.dev/articles/content-visibility)
- `<details>`: Baseline widely available since 2022-07-15 (Chrome 12, Firefox 49, Safari 6).

```html
<!-- Technique 17: bound N. Render the first page; build the rest only when asked. -->
<ul id="page"></ul>
<details id="more"><summary>Older items</summary><ul id="older"></ul></details>
<section hidden="until-found">Archived notes stay findable by Ctrl+F</section>
<script type="module">
  more.addEventListener('toggle', () => {
    if (more.open && !older.childElementCount) renderOlder(older);   // O(page) on demand
  });
</script>
```

### Inferences
- Lower bounds per interaction: anything that changes what is rendered must at least style, lay out and paint the changed nodes and whatever their change affects; containment bounds the "affects" part, not the changed part.
- First render is Omega(rendered nodes) for style and layout, and Omega(text runs not in the word cache) for shaping; on first load the cache is empty, so shaping is roughly linear in text length. Long unique strings (URLs, IDs, CJK text with many distinct characters) cache poorly.
- Practical ceiling: with Lighthouse's 1,400-node error threshold as a guide, a list of 10,000 items must be windowed, paginated or chunked with `content-visibility`; at 120 Hz and about 8 ms per frame there is no room for per-frame work linear in thousands of nodes.
- Progressive disclosure is also a learning-orientation choice: showing less at once, with an explicit "older items" control, keeps the user in charge of what expands, while `hidden="until-found"` keeps hidden text discoverable through search.

### Gaps
- No primary source gives a per-node layout cost (for example microseconds per node) for current engines; the linear claim is from LayoutNG's complexity statement, not a measurement.
- HarfBuzz shaping cost per glyph and the word-cache hit rate on real pages were not found.
- Firefox and WebKit equivalents of LayoutNG's caching (and whether they share the O(2^n) flex and grid risk) were not researched; WebKit and Mozilla engineering blogs were not reachable from this session.
