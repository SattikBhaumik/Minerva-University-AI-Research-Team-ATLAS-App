# Measuring fast and smooth web UI, and the ATLAS web app measured

Scope: (1) a sourced measurement kit (Core Web Vitals INP, LCP, CLS, the frame budget, Event Timing, Long Animation Frames, PerformanceObserver, a Playwright recipe); (2) a read-only, measured, file:line-cited assessment of ATLAS (`/home/user/Minerva-University-AI-Research-Team-ATLAS-App`, vanilla HTML/CSS/JS on GitHub Pages). Current as of 2026-12-16.

How the ATLAS numbers were made (applies to every "measured" finding below):
- Harness: Playwright 1.63.0 driving its bundled headless Chromium 158.0.8127.36, Node 22.23.5, in a Linux cloud container of unknown CPU speed. Scripts and raw JSON results are in `/tmp/claude-0/-home-user-Minerva-University-AI-Research-Team-ATLAS-App/34c9fb66-01e9-5581-94db-63a856d46211/scratchpad/uiresearch/measure/` (`common.js` is the shared harness; `load.js`, `dom.js`, `inp.js`, `extra.js`, `extra2.js`, `forced.js`, `frames.js`, `trace.js`, `helpshift.js`, `navcls.js`, `loadpath.js`).
- An init script installed PerformanceObservers for `largest-contentful-paint`, `layout-shift`, `longtask`, `long-animation-frame`, `event` (durationThreshold 16) and `paint`, all `buffered: true`, and wrapped `addEventListener` and `ResizeObserver` to count them.
- CPU throttling: CDP `Emulation.setCPUThrottlingRate { rate: 4 }` (and rate 1 for baselines). Network throttling for load tests: CDP `Network.emulateNetworkConditions` with latency 150 ms, download 1.6 Mbit/s x 0.9, upload 750 kbit/s x 0.9 (my approximation of a "slow 4G" preset; see Gaps). Viewports 375x812 (deviceScaleFactor 2) and 1280x800. Service workers blocked so every run is a cold load.
- Servers: `python3 -m http.server 8701` from the repo as instructed, plus a read-only gzip static server on port 8702 (`gzserver.js`) because the live GitHub Pages site serves gzip (verified with curl: `content-encoding: gzip`, `cache-control: max-age=600`, `data/pathways.json` 51,159 bytes on the wire) and Python's server does not. Load numbers below use the gzip server unless marked. Both servers were stopped afterward; `git status` was clean.
- "Rich state" = localStorage seeded with 3 saved plans (paths walked from the live explorer), a tracker with majors CS and NS and the 8 Cornerstones ticked, and 3 Reflect criteria. The first-visit tour was suppressed unless stated.

---

## 1. What are the current Core Web Vitals definitions and thresholds, and did anything change in 2025 or 2026?

### Takeaway
The thresholds are unchanged: INP good at or under 200 ms (poor over 500 ms), LCP good at or under 2.5 s (poor over 4 s), CLS good at or under 0.1 (poor over 0.25), as encoded in the current web-vitals library (v5). The real 2025 to 2026 changes are about reach, not cutoffs: Safari 26.2 (Dec 2025) added LCP and Event Timing (so INP) support, CLS remains Chromium-only, and web-vitals can now report per soft navigation in Chromium 151+.

### Cited Findings
- web-vitals exports `INPThresholds = [200, 500]`, `LCPThresholds = [2500, 4000]`, `CLSThresholds = [0.1, 0.25]`; "Metric values up to and including [0] are rated 'good'"; the README advises using the metric's `rating` property rather than recomputing. CDN examples use `web-vitals@5`. [web-vitals README](https://github.com/GoogleChrome/web-vitals/blob/main/README.md); [onINP.ts](https://github.com/GoogleChrome/web-vitals/blob/main/src/onINP.ts); [onCLS.ts](https://github.com/GoogleChrome/web-vitals/blob/main/src/onCLS.ts)
- INP measures responsiveness to clicks, taps and custom JavaScript controls; "Scrolling and zooming are not included in this metric"; the value is "the worst length of time (minus some outliers)", and for pages with 50 or more interactions "the 98th percentile is used"; the interval runs from the input delay through event handler processing "until the browser has painted the next frame"; async network work "usually do[es] not delay INP". [MDN glossary: Interaction to Next Paint](https://github.com/mdn/content/blob/main/files/en-us/glossary/interaction_to_next_paint/index.md)
- web-vitals' p98 rule in code: it keeps the 10 longest interactions (`MAX_INTERACTIONS_TO_CONSIDER = 10`) and picks index `Math.floor(interactionCountForNavigation / 50)`, i.e., one outlier dropped per 50 interactions; Event Timing entries are grouped by `interactionId`, keeping the longest. [InteractionManager.ts](https://github.com/GoogleChrome/web-vitals/blob/main/src/lib/InteractionManager.ts)
- CLS in web-vitals is the largest session window: entries with `hadRecentInput` are skipped; a shift joins the current window if it is under 1,000 ms after the previous shift and under 5,000 ms after the window's first shift. [LayoutShiftManager.ts](https://github.com/GoogleChrome/web-vitals/blob/main/src/lib/LayoutShiftManager.ts)
- INP replaced FID as a Core Web Vital on March 12, 2024 (Search Central post of May 10, 2023 carries dated updates of Jan 31, 2024 and Mar 12, 2024) [snippet]. [Google Search Central blog](https://developers.google.com/search/blog/2023/05/introducing-inp); contradicted on the month by MDN, which says INP replaced FID "in May 2024". [MDN glossary](https://github.com/mdn/content/blob/main/files/en-us/glossary/interaction_to_next_paint/index.md). The dated Search Central update is the primary source.
- Safari 26.2 (released Dec 12, 2025) added the Largest Contentful Paint and Event Timing APIs as part of Interop 2025, making LCP and INP measurable in all major engines; CLS was not part of Interop 2025 and remains Chromium-only; DebugBear reports Safari's INP implementation still has bugs that sometimes give unreasonably high values; Firefox and Safari measure LCP to paint time rather than presentation time (a few ms difference) [snippet]. [web.dev: LCP and INP are now Baseline Newly available](https://web.dev/blog/lcp-and-inp-are-now-baseline-newly-available); [Search Engine Journal](https://www.searchenginejournal.com/apple-safari-update-enables-tracking-two-core-web-vitals-metrics/563465/); [DebugBear](https://debugbear.com/blog/firefox-safari-web-vitals)
- web-vitals README: "The Chrome team have added a feature from Chrome 151 to enable measuring these soft navigations", enabled with `reportSoftNavs: true`. [web-vitals README](https://github.com/GoogleChrome/web-vitals/blob/main/README.md)
- A December 2026 article says all three thresholds are unchanged for 2026 [snippet]. [eSEOspace](https://eseospace.com/blog/core-web-vitals-in-2026-what-changed-what-still-matters-and-how-to-pass/). A claim that the March 2026 core update lowered "good" LCP to 2.0 s appears on a statistics roundup [snippet] [bloggersideas](https://www.bloggersideas.com/es/page-speed-core-web-vitals-statistics/) and is contradicted by the web-vitals source above (still `[2500, 4000]`). A June 2026 host blog claims INP "is now sampled more strictly" without a primary source [snippet]. [MonsterMegs](https://monstermegs.com/blog/core-web-vitals-update/)

### Inferences
- Treat 200 ms / 2.5 s / 0.1 as current; the 2.0 s LCP claim is unsupported by Google's own library.
- For ATLAS, Safari 26.2+ visitors can now report INP and LCP from the field, but CLS can still only be observed in Chromium; a CLS regression on iPhone would be invisible to field data, so lab CLS checks (below) matter more for an iPhone-heavy student audience.
- ATLAS changes views with `history.pushState` (`js/app.js:142-146`), which is the kind of same-document navigation soft-navigation reporting targets; whether Chrome's heuristics classify ATLAS's view swaps as soft navigations was not tested.

### Gaps
- web.dev, developer.chrome.com, developers.google.com and chromedevtools.github.io do not resolve from this sandbox, so the Safari 26.2 and March 12, 2024 facts are from search snippets, not fetched pages.
- No primary Google source was found for any 2026 measurement change to INP.

---

## 2. How do Event Timing, Long Animation Frames, PerformanceObserver and the frame budget attribute slowness, and what browser code collects each?

### Takeaway
Event Timing gives each interaction's latency split into input delay, processing and presentation delay; LoAF tells you which script (file, function, invoker) and how much forced style/layout made a frame long. Join them by time overlap. The frame budget is 16.7 ms at 60 Hz, and anything that delays rendering past 50 ms is a long animation frame.

### Cited Findings
- Frame budget: "For a rate of 60 frames per second, the browser has 16.7 milliseconds to execute scripts", with the rest covering style, layout and repaint; geometry properties (left, max-width, margin-left) trigger style, layout and repaint; non-geometry ones (color) trigger style and repaint; properties on their own layer (transform, opacity) "don't even trigger a repaint, because the update is handled in composition". [MDN: Animation performance and frame rate](https://github.com/mdn/content/blob/main/files/en-us/web/performance/guides/animation_performance_and_frame_rate/index.md)
- `PerformanceEventTiming`: `duration` is "the time from startTime to the next rendering paint (rounded to the nearest 8ms)"; input delay is `processingStart - startTime`; handler time is `processingEnd - processingStart`; `interactionId` groups the events of one user interaction; entries are exposed at 104 ms by default and `durationThreshold` can lower that to a minimum of 16 ms; continuous events (mousemove, pointermove, wheel, drag) are excluded. [MDN: PerformanceEventTiming](https://github.com/mdn/content/blob/main/files/en-us/web/api/performanceeventtiming/index.md)
- web-vitals' INP uses `durationThreshold` 40 ms by default (`const DEFAULT_DURATION_THRESHOLD = 40`); its attribution build reports `interactionTarget`, `inputDelay`, `processingDuration`, `presentationDelay`, `longAnimationFrameEntries`, `longestScript`, `totalScriptDuration`, `totalStyleAndLayoutDuration`, `totalPaintDuration`, `totalUnattributedDuration`. [onINP.ts](https://github.com/GoogleChrome/web-vitals/blob/main/src/onINP.ts); [web-vitals README](https://github.com/GoogleChrome/web-vitals/blob/main/README.md)
- LoAF: a long animation frame is a rendering update delayed beyond 50 ms; entries carry `blockingDuration`, `renderStart`, `styleAndLayoutStart`, `firstUIEventTimestamp` and `scripts` (`PerformanceScriptTiming` with `invoker`, `invokerType`, `sourceURL`, `sourceFunctionName`, `sourceCharPosition`, `forcedStyleAndLayoutDuration`, `pauseDuration`, `executionStart`); observe with `{ type: "long-animation-frame", buffered: true }` and feature-detect with `PerformanceObserver.supportedEntryTypes.includes("long-animation-frame")`; the buffer holds 200 entries; unlike Long Tasks (single tasks of 50 ms or more, no script attribution), LoAF considers the whole frame and attributes scripts. [MDN: Long animation frame timing](https://github.com/mdn/content/blob/main/files/en-us/web/api/performance_api/long_animation_frame_timing/index.md)
- LoAF shipped in Chrome 123 (origin trial Chrome 116 to 122); Chrome's own tables list Firefox and Safari as not supported [snippet]. [Chrome for Developers: LoAF has shipped](https://developer.chrome.com/blog/loaf-has-shipped)
- Verified in this session: in Chromium 158 all six entry types above were delivered, and Playwright clicks and key presses produced Event Timing entries with `interactionId > 0` for every measured interaction (raw: `measure/inp-cpu4.json`).

### Snippets (vanilla JS; the same logic ran in `measure/common.js`)

INP-style interaction latency with its three subparts:
```js
const byInteraction = new Map(); // interactionId -> longest entry
new PerformanceObserver((list) => {
  for (const e of list.getEntries()) {
    if (!e.interactionId) continue;
    const prev = byInteraction.get(e.interactionId);
    if (!prev || e.duration > prev.duration) byInteraction.set(e.interactionId, e);
  }
}).observe({ type: 'event', durationThreshold: 16, buffered: true });

function inpEstimate() {
  const sorted = [...byInteraction.values()].sort((a, b) => b.duration - a.duration);
  const e = sorted[Math.min(sorted.length - 1, Math.floor(byInteraction.size / 50))];
  return e && {
    inp: e.duration, // ms, rounded to 8 by the browser
    inputDelay: e.processingStart - e.startTime,
    processing: e.processingEnd - e.processingStart,
    presentation: e.startTime + e.duration - e.processingEnd,
    target: e.target,
  };
}
```
(web-vitals counts every interaction on the page for the /50 rule; this sketch counts only entries above the threshold, so it is slightly pessimistic on busy pages.)

LCP (last candidate wins):
```js
let lcp = null;
new PerformanceObserver((l) => {
  const e = l.getEntries().at(-1);
  lcp = { time: e.startTime, element: e.element, url: e.url, size: e.size };
}).observe({ type: 'largest-contentful-paint', buffered: true });
```

CLS with web-vitals' session windows:
```js
let cls = 0, win = 0, first = 0, last = 0;
new PerformanceObserver((l) => {
  for (const e of l.getEntries()) {
    if (e.hadRecentInput) continue;
    if (win && e.startTime - last < 1000 && e.startTime - first < 5000) win += e.value;
    else { win = e.value; first = e.startTime; }
    last = e.startTime;
    cls = Math.max(cls, win);
    for (const s of e.sources || []) console.log('shift', e.value.toFixed(4), s.node, s.previousRect.y, '->', s.currentRect.y);
  }
}).observe({ type: 'layout-shift', buffered: true });
```

LoAF with script attribution, and joined to an interaction:
```js
const frames = [];
new PerformanceObserver((l) => {
  for (const f of l.getEntries()) {
    frames.push(f);
    const s = [...f.scripts].sort((a, b) => b.duration - a.duration)[0];
    console.log('LoAF', Math.round(f.duration), 'ms, blocking', Math.round(f.blockingDuration),
      s ? `${s.invokerType} ${s.invoker} ${s.sourceURL}:${s.sourceCharPosition} ${Math.round(s.duration)} ms, forced layout ${Math.round(s.forcedStyleAndLayoutDuration)} ms` : '(no script)');
  }
}).observe({ type: 'long-animation-frame', buffered: true });
const framesFor = (e) => frames.filter((f) => f.startTime < e.startTime + e.duration && f.startTime + f.duration > e.startTime);
```

Frame pacing during an animation (dropped frames show as deltas of about 33 ms or more):
```js
function sampleFrames(ms = 900) {
  return new Promise((done) => {
    const deltas = []; let last = performance.now(); const t0 = last;
    const tick = (t) => { deltas.push(t - last); last = t; if (t - t0 < ms) requestAnimationFrame(tick); else done(deltas.slice(1)); };
    requestAnimationFrame(tick);
  });
}
```

Dev-only forced-layout finder (what pinned ATLAS's worst interaction to one line; never ship it):
```js
const hits = {};
for (const p of ['offsetWidth', 'offsetHeight', 'offsetLeft', 'offsetTop']) {
  const d = Object.getOwnPropertyDescriptor(HTMLElement.prototype, p);
  Object.defineProperty(HTMLElement.prototype, p, { configurable: true, get() {
    const t0 = performance.now(); const v = d.get.call(this);
    const site = `${p} @ ${(new Error().stack.split('\n')[2] || '').trim()}`;
    (hits[site] ||= { n: 0, ms: 0 }).n++; hits[site].ms += performance.now() - t0; return v;
  } });
}
```

### Inferences
- For a no-build static site, these 40 lines replace a dependency; adopting `web-vitals@5` (pinned exact version) adds the attribution object for free if field reporting is ever wanted.
- Because CLS and LoAF are Chromium-only, a Chromium lab harness is the only place ATLAS can see both at once.

### Gaps
- I could not fetch the developer.chrome.com LoAF article (404 on the GitHub path tried; host blocked), so the minimum script duration that LoAF attributes (commonly said to be 5 ms) is unverified.

---

## 3. How do you measure these headlessly with Playwright (tracing, CPU throttling, network throttling)?

### Takeaway
Use a Chromium CDP session for `Emulation.setCPUThrottlingRate` and `Network.emulateNetworkConditions`, install the observers above with `addInitScript`, drive real clicks and key presses, and use `browser.startTracing` when you need main-thread Layout and Paint costs. All of this is Chromium-only.

### Cited Findings
- `Emulation.setCPUThrottlingRate`: "Enables CPU throttling to emulate slow CPUs"; `rate`: "Throttling rate as a slowdown factor (1 is no throttle, 2 is 2x slowdown, etc)". [devtools-protocol Emulation.pdl](https://github.com/ChromeDevTools/devtools-protocol/blob/master/pdl/domains/Emulation.pdl)
- Playwright: "CDP Sessions are only supported on Chromium-based browsers"; `browser.startTracing` is "a low-level chromium-specific debugging tool" that creates "a trace file that can be opened in Chrome DevTools performance panel", with options `page` (screenshots of that page), `path`, `screenshots`, `categories`; `stopTracing` "Returns the buffer with trace data". [Playwright class-browser.md](https://github.com/microsoft/playwright/blob/main/docs/src/api/class-browser.md)
- Lighthouse's default mobile emulation is 412x823 (`MOTOGPOWER_EMULATION_METRICS`) and its default throttling preset is `mobileSlow4G`, defined in its lantern library. [Lighthouse constants.js](https://github.com/GoogleChrome/lighthouse/blob/main/core/config/constants.js)
- Verified in this session (Chromium 158 / Playwright 1.63): both CDP commands were accepted; tracing with categories `devtools.timeline`, `disabled-by-default-devtools.timeline` produced 0.2 to 0.4 MB traces per interaction whose `CrRendererMain` thread had `Layout`, `UpdateLayoutTree`, `Paint`, `PrePaint` complete events (`measure/trace.js`).

### Recipe (condensed from `measure/common.js` and `measure/trace.js`; run with `NODE_PATH=$(npm root -g) node script.js`)
```js
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, serviceWorkers: 'block' });
  await context.addInitScript(() => { /* paste the observers from section 2, storing into window.__perf */ });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false, latency: 150,
    downloadThroughput: (1.6 * 1024 * 1024) / 8 * 0.9, uploadThroughput: (750 * 1024) / 8 * 0.9,
  });
  await page.goto('http://localhost:8701/?view=calendar', { waitUntil: 'load' });
  await page.waitForLoadState('networkidle');
  await browser.startTracing(page, { path: 'trace.json', categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline'] });
  await page.click('.cal-tabs .pw-tab:not(.is-selected)'); // real input: Event Timing sees it
  await page.waitForTimeout(800);
  await browser.stopTracing();
  console.log(JSON.stringify(await page.evaluate(() => window.__perf)));
  await browser.close();
})();
```
Trace parsing: find the `thread_name` event whose `args.name === 'CrRendererMain'`, then sum `dur` (microseconds) of `ph === 'X'` events named `Layout`, `UpdateLayoutTree`, `Paint` on that pid/tid.

Practical lessons from running it on ATLAS:
- Serve with compression or LCP is wrong: with Python's uncompressed server, ATLAS home LCP under 4x CPU + slow 4G measured 3,764 to 3,776 ms (6 runs); with gzip like GitHub Pages it measured 1,076 to 1,096 ms (6 runs) (`measure/load-home.json` vs `measure/load-home-gz.json`).
- For a `<select>`, focus it and press ArrowDown/ArrowUp so the change comes from trusted input (that is how the Reflect rating was measured).
- With `startViewTransition`, Event Timing ends at the next paint; record the transition's `ready` time too (wrapper in `measure/extra.js`) to see when the new view actually starts animating.
- Repeat each interaction 6 times and report median and max; durations are quantized to 8 ms, so differences under 8 ms are noise.

### Inferences
- 4x throttling on an unknown cloud CPU is a relative stress test, not a device model; treat the numbers as "how much headroom" rather than "what a Moto G sees".

### Gaps
- The exact Lighthouse `mobileSlow4G` values live in `lib/lantern`, which I did not fetch; my network numbers (150 ms latency, ~1.47 Mbit/s down) are an approximation, not a verified copy of Lighthouse's preset.

---

## 4. ATLAS: which animations are compositor-only, and which animate layout?

### Takeaway
Almost everything ATLAS animates is transform, opacity, scale or translate, so it runs on the compositor. The one layout-animating rule is the accordion height (`details::details-content` block-size). Measured at 4x CPU it held 60 fps on the largest FAQ category (22 items), costing about 0.6 ms layout plus about 1.3 ms paint per frame, so it is fine at ATLAS's sizes.

### Cited Findings (repo file:line; measurement method stated)
- Motion tokens: `design-tokens.json:47-56`: press 90, fast 150, base 220, enter 280, exit 180, emphasis 480 ms; easings out `cubic-bezier(0.16, 1, 0.3, 1)`, in, draw, and a `linear()` spring; its own rule: "Frequent actions stay under about 300 ms; nothing that blocks the next tap runs longer than about 400 ms."
- Compositor-only (transform, opacity, scale, translate) in `css/styles.css`:
  - `.btn` press `scale` (`:234`, `:237`), `.pw-tab` press `scale` (`:368`, `:371`), plus WAAPI `scale` on the picked tab (`js/pathways.js:322`).
  - Phone sidebar `transform: translateX` (`:256-257`, hard-coded `0.2s`), scrim `opacity` + delayed `visibility` (`:270-272`).
  - Spinner `rotate` (`:330-332`).
  - Tab underline `.pw-indicator` `transform` + `opacity` (`:375-381`), positioned by JS with `translate(...) scaleX(...)` (`js/pathways.js:293`).
  - Explorer enter/leave keyframes `pw-grow` (scaleY), `pw-manifest`, `pw-rise`, `pw-soften`, `pw-leave` (`:452-464`, `:671-672`), completion `pw-pulse` (scaleX, `:673-677`) and `pw-ring` on `::after` (transform + opacity, `:681-685`), summary items (`:686-689`).
  - Saved-plan list `opacity` + `translate` + `display ... allow-discrete` with `@starting-style` (`:480-483`); chevron rotate (`:476-477`).
  - Map entrance `pw-manifest`/`pw-rise` (`:516-525`); tour card `tour-in` (`:787-788`); tour spotlight `opacity` (`:776`).
  - View transitions between screens (`:734-735`, started in `js/app.js:73-88`): snapshot animations.
- Paint-only (main thread, no layout): SVG `stroke-dashoffset` draws `map-draw` (`:517`, `:526`) and the tracker check (`:737`); color, border and box-shadow hover transitions on `.btn` and `.pw-tab` (`:234`, `:368`).
- Layout-animating: `:root { interpolate-size: allow-keywords; }` and `details::details-content { block-size: 0; transition: block-size var(--dur-base) ..., content-visibility ... allow-discrete }` (`:727-732`). Every frame of an accordion open re-lays out the content below it.
- Not animated, but layout-positioned: the tour spotlight and card are placed with inline `left/top/width/height` (`js/tour.js:242-271`).
- No `will-change` anywhere in `css/styles.css` (grep).
- Reduced motion swaps movement for fades and limits transitions to opacity and colors (`:146-168`).
- Measured frame pacing (`measure/frames.js`, rAF deltas for 900 ms after the action, 4x CPU, both widths): FAQ largest category open (22 items), tracker college section open (13 rows), first pathway answer (layer enter), phone menu open: 54 frames each, max delta 16.8 ms, zero frames over 20 ms, no LoAF entries.
- Measured main-thread cost (`measure/trace.js`, 375 px, 4x CPU, 1 s window from the click): FAQ category open: 20 `Layout` events totaling 12.7 ms, `Paint` 25.7 ms; first pathway answer: 7 `Layout` 3.9 ms, style 16.8 ms, `Paint` 8.2 ms.

### Inferences
- The block-size accordion is the only animation whose cost grows with page length; it is within budget now (about 1 to 2 ms per frame at 4x) and is worth re-checking only if a details card ever holds hundreds of rows.
- The sidebar (`0.2s`), chevron (`0.2s`) and map line (`300ms`) durations bypass the motion tokens; this is a consistency note, not a speed problem.

### Gaps
- Headless Chromium paints in software; GPU raster and compositor behavior on real phones was not observed.

---

## 5. ATLAS: event listeners, delegation, scroll/resize handlers and forced layout

### Takeaway
ATLAS has no scroll or resize handlers outside the guided tour, and its ResizeObservers only write transforms. Listener counts are modest (69 to 180 live). Event delegation would not measurably speed anything up. The one real forced-layout problem is in the pathway explorer's replay: `js/pathways.js:287` reads `button.offsetWidth` after DOM writes once per layer, and that accounts for most of the slowest interaction ATLAS has.

### Cited Findings
- `addEventListener` call sites (grep): `js/app.js` 33, `js/tools.js` 24, `js/guides.js` 17, `js/pathways.js` 11, `js/tour.js` 10 (95 total); no `on*=` property handlers. `innerHTML` appears 7 times: a comment (`js/app.js:12`), the escaping helper (`js/app.js:38`) and five small inline SVG icons (`js/app.js:500`, `:532`, `:544`, `js/tools.js:51`, `js/tour.js:74`); views are built with `createElement`, not HTML strings.
- Measured live listeners after each view settles (`measure/dom.js`, wrapper counts registrations whose target is still connected): 69 (home, empty state) to 180 (Tracker, rich state: 100 `change`, 61 `click`, 7 `toggle`); Reflect 129; full 14-layer pathway 129 plus 9 ResizeObservers. On a Deadlines deep link, 209 registrations were made but only 113 remained live, because the view is rebuilt as each lazy file arrives.
- Document-level listeners: a capture-free `click` closer for the phone menu (`js/app.js:627-632`) and `input`/`change`/`click` that debounce the backup note by 800 ms (`js/app.js:685-689`); both do constant-time work per event.
- Scroll and resize: only `js/tour.js:150-151` (`resize` on window, capture-phase `scroll` on document), removed at `:161-162`; the handler (`reposition`, `js/tour.js:240`) calls `place()` which does `scrollIntoView`, `getBoundingClientRect` and `offsetWidth/offsetHeight` reads after style writes (`js/tour.js:242-271`). Measured cost per scroll event while the tour is open (`measure/extra2.js`, timestamped capture listeners before and after the tour's, 24 scroll events on a 14-layer page): 4x CPU median 1.45 ms (max 2.0) at 375 px, 1.55 ms (max 4.9) at 1280 px; 1x CPU 0.3 to 0.45 ms.
- ResizeObservers: one per choice layer that re-places the underline with a transform write (`js/pathways.js:297-298`), and one per map render that redraws lines (`js/tools.js:166`). ResizeObserver callbacks run after layout, so their reads are not forced.
- Map lines: `draw()` reads `getBoundingClientRect` per node and appends SVG paths in the same loop (`js/tools.js:145-163`), scheduled by rAF (`:165`). Measured rAF callback cost (`measure/extra2.js`, course NS110U, 4 nodes, 4x CPU): 8.0 ms median at 375 px, where `.map-lines` is `display: none` so the work is discarded, and 10.4 ms at 1280 px.
- Forced layout, attributed (`measure/forced.js`, getter wrapper from section 2, 4x CPU, click a saved plan in the sidebar, which calls `pathways.startWith(entry.path, true)` at `js/app.js:491-495`): layout-reading getters cost 48.2 ms (375 px) and 63.1 ms (1280 px) in total, of which `offsetWidth @ js/pathways.js:287` (18 reads) was 44.1 ms and 60.7 ms; `void indicator.offsetWidth` at `:295` added 2.3 to 3.2 ms. The reads come from `placeIndicator` inside `select()` (`:311-318`), called once per layer during the replay loop (`:542-560`), each after that layer's DOM was just written.
- Other deliberate reflows to restart animations: `void stack.offsetWidth` (`js/pathways.js:227`), `void panel.offsetWidth` (`:330`), `void box.offsetWidth` (`:391`), `void ui.card.offsetWidth` (`js/tour.js:226`); each runs once per animated action, not in a loop.

### Inferences
- Delegation (one listener on `#tracker-root` instead of ~100) would save allocation, not time users feel: the measured Tracker tick spends 9 to 12 ms processing at 4x, dominated by rebuilding nodes and layout (section 8), not by attaching listeners. It only pays off as part of switching to targeted updates.
- The tour's scroll handler is cheap enough at ATLAS sizes; coalescing it into one rAF per frame would be hygiene, not a visible change.

### Gaps
- Garbage-collection pauses from discarded nodes and listeners were not measured (no `--js-flags` GC tracing).

---

## 6. ATLAS: page load (long tasks, LCP, CLS while data loads)

### Takeaway
Load is in the "good" band everywhere: home LCP about 1.09 s at 4x CPU + slow 4G, and almost no long tasks. CLS is good on every screen except Deadlines, which measured 0.214 at 375 px and 0.130 at 1280 px on a deep link because the footer is drawn under a short "loading" state and then shoved off screen. A smaller shift on every screen at 375 px comes from the "?" help button being inserted after `pathways.json` arrives.

### Cited Findings (all measured; `measure/load.js`, `measure/loadpath.js`, `measure/navcls.js`, `measure/helpshift.js`; 4x CPU + slow 4G, gzip server, cold cache)
- Home, 3 runs per cell: 375 px FCP 552 to 564 ms, LCP 1,076 to 1,096 ms, CLS 0.0158; 1280 px FCP 552 to 564 ms, LCP 1,084 to 1,096 ms, CLS 0. The LCP element is the explorer's notice `p.caption.pw-notice`, rendered only after `data/pathways.json` (383,814 bytes raw, 48,703 gzip -9) is fetched and parsed (`js/app.js:248-252`, `js/pathways.js:147-150`). Unthrottled: LCP 68 to 88 ms.
- Long tasks on home load: 0 or 1 per run, max 50 to 51 ms (only with the first-visit tour on); approximate TBT 0 to 1 ms. LoAF shows one 46 to 67 ms frame for evaluating `js/app.js` (classic script, which also renders the first view synchronously via `applyViewSwap`, `js/app.js:732`).
- Opening a shared `#path=` link (14 layers): one long task of 91 ms (375 px) / 102 ms (1280 px), LoAF-attributed to `Response.json.then` in `js/api.js` with 43 / 57 ms of forced style and layout (the replay in section 5). CLS 0.0328 at 375 px.
- Per-view deep links (`?view=X`, 1 run each): LCP 548 to 1,544 ms for every view. CLS: Deadlines (`calendar`) 0.2143 at 375 px and 0.1303 at 1280 px, single shift whose source is `footer.site-footer` moving from y = 208 (375) / 165 (1280) to off screen; week 0.034, schools 0.0324, home 0.0158, faq 0.0063, reflect 0.0034, map 0.0018 (all 375 px only); all others 0.
- Deadlines also renders repeatedly while loading: one 72 to 74 ms LoAF made of three back-to-back `Response.json.then` callbacks of 18 to 21 ms each at 4x, because every lazy file (`scholarships`, `scholarshipSites`, `admissions`, `stayOnTrack`, `js/app.js:175-185`, requested at `:240`) calls `renderTool(currentView)` on arrival (`js/app.js:187-193`, the call is on `:191`).
- Root cause of the footer jump: the footer is hidden only while a tool root is empty, shows a spinner, or holds `.data-pending` (`css/styles.css:307-309`); Deadlines' loading messages are plain `body` paragraphs without `data-pending` (`js/tools.js:888`, `js/tools.js:1028`), unlike Cities, Questions and Cost (`js/guides.js:54`, `:109`, `:475`), which had no shifts.
- In-app navigation (tap Deadlines in the sidebar after the page idled 6 s): footer shifts of 0.0339 + 0.2143 (375 px) and 0.0088 + 0.1303 (1280 px) occurred 267 to 345 ms after the tap, so `hadRecentInput` excluded them from CLS; FAQ, Cost and Cities taps produced no shifts.
- Help-button shift: before `pathways.json` arrives the view head is 49.6 px tall; after `Tour.init` adds the "?" button (`js/tour.js:65-80`, called from `js/app.js:255-262`) the 375 px heading wraps and the head grows to 83.2 px, moving content 33.6 px (measured 0.0348 on FAQ with a 1.5 s delayed `pathways.json`); at 1280 px the head stays 49.6 px and nothing moves.

### Inferences
- Deadlines is the only screen whose lab CLS leaves the "good" band, and only on first open; a tap from the sidebar hides it inside the 500 ms grace window on a fast connection, but on a slower connection the late files would land after 500 ms and count.
- LCP is gated by the 49 KB (gzip) pathway file; it is already good, so inlining the notice text is optional.

### Gaps
- Real GitHub Pages latency (CDN edge, HTTP/2) was not emulated; localhost plus 150 ms added latency stands in for it.
- CLS on Safari cannot be measured (Chromium-only API).

---

## 7. ATLAS: the largest DOM views (element counts per screen)

### Takeaway
The biggest screens are Questions (892 elements under body with rich state), a finished 14-layer pathway (890) and Deadlines' Applying tab (855); depth never exceeds 16. That sits just above Lighthouse's roughly 800-element warning line and well below its roughly 1,400 error line, and the measured rebuild costs (section 8) show the size is not hurting responsiveness.

### Cited Findings
- Lighthouse warns when the body has more than about 800 nodes and errors above about 1,400; as of Lighthouse 13 the audit moved into the "Optimize DOM size" insight [snippet]. [Chrome for Developers: Avoid an excessive DOM size](https://developer.chrome.com/docs/lighthouse/performance/dom-size)
- Measured (`measure/dom.js`, `document.body.getElementsByTagName('*')` after network idle + 1.2 s; identical at 375 and 1280 px except depth). Rich state, body total (in the visible view): home 402 (31); home with a finished 14-layer path 890 (519, depth 16 at 375 px, 14 at 1280 px); map 462 (76); tracker 792 (406); compare 507 (121); minors 525 (139); reflect 620 (234); Deadlines Applying 855 (469); Deadlines At Minerva 563 (177); cities 504 (118); questions 892 (506); compare schools 418 (32); week 434 (48); cost 601 (215).
- Empty state maxima: questions 849, full pathway 847, Deadlines 665, tracker 627.
- Fixed overhead on every screen: hidden view shells 176 to 191 elements; sidebar 116 (empty) to 159 (3 saved plans). Widest parent: 72 children (Deadlines list, empty state), otherwise 16 to 29. Max depth 12 to 16.
- Opening every FAQ details element does not change the count (answers are already in the DOM; 849/892 either way).

### Inferences
- `content-visibility: auto` or lazy-building FAQ answers would trim the largest screens below 800, but nothing measured here says users would feel it; it is a Lighthouse-score item, not a smoothness item.

### Gaps
- Lighthouse itself was not run; thresholds are from the docs snippet, not the audit source.

---

## 8. ATLAS: INP for common interactions, and the screens that rebuild their whole root

### Takeaway
Every everyday interaction measured 16 to 48 ms at 4x CPU (good is at or under 200 ms), including the full-root rebuilds of Tracker, Deadlines and Reflect. The outlier is opening a saved plan (or a `#path=` link): 72 to 128 ms at 4x, still "good", but more than half of it is the avoidable forced layout at `js/pathways.js:287`.

### Cited Findings (measured; `measure/inp.js`, `measure/extra2.js`; rich state; 6 repetitions; Event Timing max duration per `interactionId`; processing = `processingEnd - processingStart`; durations quantized to 8 ms)

| Interaction (code path) | 375 px, 4x: median / max | 1280 px, 4x: median / max | Processing at 4x | 1x CPU max |
|---|---|---|---|---|
| Pick a first pathway answer, adds a layer (`js/pathways.js:311-332`, `:174-183`) | 20 / 32 ms | 24 / 40 ms | 7.5 to 18 ms | 16 to 24 ms |
| Change an early answer on a 14-layer path (`cutBelow` fade, `js/pathways.js:164-183`) | 24 / 40 ms | 24 / 48 ms | 8 to 11 ms | 16 to 24 ms |
| Switch Deadlines tab, full rebuild (`js/tools.js:896-903`) | 32 / 48 ms | 40 / 48 ms | 23 to 29 ms | 16 to 24 ms |
| Tick a Tracker course, full rebuild (`js/tools.js:238`, `:255-259`) | 32 / 32 ms | 32 / 40 ms | 9 to 13 ms | 16 ms |
| Open an FAQ category card (native `details`, block-size animation) | 16 / 16 ms | 16 / 24 ms | 1 ms or less | 16 ms |
| Type one letter in FAQ search, rebuilds all categories (`js/guides.js:126-153`) | 32 / 40 ms | 32 / 40 ms | 22 to 30 ms | 16 ms |
| Type one digit in Cost, rebuilds only the results box (`js/guides.js:499`, `:548-576`) | 16 / 16 ms | 16 / 24 ms | 10 to 12 ms | under 16 ms (no entry) |
| Change a Reflect rating, full rebuild (`js/tools.js:640`) | 32 / 32 ms | 32 / 32 ms | 9 to 12 ms | 16 ms |
| Sidebar to another screen with a view transition (`js/app.js:73-88`, `:692-695`) | 24 / 24 ms | 32 / 48 ms | 8 ms or less | 24 to 32 ms |
| Open a saved plan, replays every layer (`js/app.js:491-495`, `js/pathways.js:542-560`) | 92 / 120 ms | 104 / 128 ms | 89 to 105 ms (53 to 71 ms forced layout, LoAF) | 24 to 32 ms |

- A first 4x run gave the same picture with maxima up to 56 ms for "change an early answer" (`measure/inp-cpu4.json` first run), so treat single-run maxima as plus or minus 8 to 16 ms.
- Isolated rebuild cost, calling each render function directly 12 times on its own root (`measure/extra.js`, 4x CPU, median JS time then the forced style+layout that follows): Tracker 7.0 to 8.4 ms + 11.1 to 11.3 ms (390 elements); Deadlines 11.9 to 12.0 + 7.0 to 7.1 ms (453); Reflect 4.0 to 5.0 + 9.0 to 10.4 ms (218); Questions 6.3 to 6.6 + 5.6 to 5.9 ms (490); Cost 4.2 to 4.8 + 6.4 to 7.9 ms (199); Cities 1.3 to 1.4 + 7.3 to 8.4 ms (102); Map 3.0 to 3.3 + 6.4 to 7.0 ms (49); pathway replay of 14 layers 65 to 81 ms JS (forced layouts included) + 4.7 to 5.3 ms.
- View transition timeline at 4x (`measure/extra.js`): the update callback started 14 to 22 ms after the click and ran 10 to 19 ms; the new view began animating 33 to 60 ms after the click; the transition finished 346 to 378 ms after the click. A LoAF of 61 ms with `ViewTransitionCallback` (41 ms script, 19 ms forced layout) was seen once at 1280 px.
- Which screens rebuild the whole root per input: Tracker (every tick and the hours field, `js/tools.js:238`, `:312`); Deadlines (tab and class-year picker, `js/tools.js:902`, `:914`); Reflect (plan, rank, criterion add/remove, weight, rating, `js/tools.js:520`, `:526`, `:604`, `:615`, `:627`, `:632`, `:640`; its text areas only save, `:538`, `:546`); Map (every chip and select, `js/tools.js:81-82`, `:90`). Questions rebuilds its results body per keystroke (`js/guides.js:126-153`). Cost and Week rebuild only their output box (`js/guides.js:548-576`, `:310-335`).

### Inferences
- Rebuilding the root is measurably fine at ATLAS's sizes: the worst full rebuild (Deadlines, 453 elements) costs about 19 ms of main-thread work at 4x, a fifth of one 100 ms budget and a tenth of the INP "good" line.
- The saved-plan open is the only interaction whose 4x worst case (128 ms) is within 2x of 200 ms; on a phone much slower than this container's 4x it is the one most likely to cross into "needs improvement".

### Gaps
- No real-device INP: the container's CPU speed is unknown, so the 4x numbers are relative.
- Event Timing's 16 ms floor means sub-16 ms interactions (Cost at 1x) have no exact value.

---

## 9. Ranked changes that would most improve smoothness, and where ATLAS is already fine

### Takeaway
Three changes matter: stop the Deadlines footer jump (the only CLS outside "good"), remove the per-layer forced layout in the pathway replay (the slowest interaction), and reserve the help button's space at 375 px. Everything else is optional hygiene. ATLAS's animation system, load path and everyday interactions are already fast.

### Cited Findings (ranked; effects marked "expected" are inferences from the measurements above, not measured after a fix)
1. Deadlines: keep the footer hidden until its data is in, and render once. Add the existing `data-pending` class to the two loading paragraphs (`js/tools.js:888`, `js/tools.js:1028`) so the footer rule at `css/styles.css:307-309` applies, and have the Deadlines view wait for its four lazy files (`js/app.js:187-193`, requested at `:240`) before its first full render. Expected: deep-link CLS from 0.214 (375 px) / 0.130 (1280 px) to about 0; the visible footer flash 267 to 345 ms after a sidebar tap disappears; three to four redundant rebuilds (a 72 to 74 ms LoAF at 4x) become one (about 20 ms).
2. Pathway replay: do not read layout per layer. In `placeIndicator` (`js/pathways.js:286-296`), skip the synchronous measurement when `animate` is false and let the existing ResizeObserver (`:297-298`), which fires after layout, place the underline; or collect all buttons and place every underline in one read pass after `startWith` (`:542-560`) finishes. Expected: removes 44 to 61 ms of forced layout at 4x, so opening a saved plan drops from 92 to 104 ms median (max 120 to 128) to roughly 40 to 50 ms, and the `#path=` link load long task (91 to 102 ms) roughly halves.
3. Help button: put the "?" button's space in place before first paint (ship it in `index.html` hidden with `visibility`, or reserve its width in the heading row) instead of inserting it after `pathways.json` (`js/tour.js:65-80`, `js/app.js:255-262`). Expected: removes the 33.6 px jump at 375 px, CLS 0.0018 to 0.035 per screen to 0.
4. Optional: targeted updates for the two keystroke/tab rebuilds that cost over 20 ms of processing at 4x: Questions search (`js/guides.js:126-153`; toggle `hidden` on prebuilt items instead of rebuilding) and the Deadlines tab (`js/tools.js:896-903`; build both tabs once, toggle). Expected: 32 to 48 ms down to about 16 to 24 ms at 4x; not user-visible today. Event delegation only matters as part of this.
5. Optional: skip map line drawing when `.map-lines` is `display: none` on phones (`js/tools.js:145-166`; about 8 ms at 4x wasted per map render at 375 px).
6. Optional: coalesce the tour's scroll/resize repositioning into one rAF per frame (`js/tour.js:150-151`, `:240`); measured 1.5 to 4.9 ms per scroll event at 4x, so this is hygiene.

Where ATLAS is already fine (measured):
- INP: every everyday interaction 16 to 48 ms at 4x CPU and 16 to 32 ms at 1x, against a 200 ms "good" line; even the slowest (saved plan) is "good".
- Smoothness: animations are compositor-only except one accordion height rule; all sampled animations held 16.7 ms frames at 4x with no long animation frames.
- Load: FCP about 0.56 s and LCP about 1.09 s at 4x CPU + slow 4G with GitHub-Pages-style gzip; at most one long task (about 50 ms, script evaluation) on home; approximate TBT 0 to 1 ms.
- CLS: 0 on most screens at 1280 px and under 0.035 at 375 px, Deadlines excepted.
- Listeners and handlers: 69 to 180 live listeners, no scroll or resize handlers outside the tour, ResizeObservers write transforms only, no `will-change` over-use.
- DOM: at most 892 elements, depth at most 16; whole-root rebuilds cost 6 to 19 ms at 4x.
- Lazy data: only the screen that needs a file fetches it (`js/app.js:173-193`), and the catalog waits for idle (`:221-225`), which is why home has no long tasks.

### Inferences
- Changes 1 to 3 are each a few lines and move the only two metrics that are anywhere near a boundary (Deadlines CLS, saved-plan INP); 4 to 6 would not change any rating.
- Re-run `measure/load.js views`, `measure/extra2.js` and `measure/helpshift.js` after a fix to confirm the expected effects; per the project's rules, verified (re-measured) and merely fixed should be reported separately.

### Gaps
- None of the expected effects were measured after an actual change (the task was read-only).
- No real-phone check; the 4x container is a proxy.
