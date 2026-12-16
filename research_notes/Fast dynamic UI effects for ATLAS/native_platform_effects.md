# Native platform effects for ATLAS: support, per-frame cost, fallbacks (December 2026)

Method and tags. Support numbers come from reading the JSON of `@mdn/browser-compat-data` 8.1.13 (modified 2026-12-10) and `web-features` 3.50.0, downloaded from npm in this session and queried with a script. Spec facts come from reading the Bikeshed sources of the CSSWG editor's drafts on GitHub (`w3c/csswg-drafts`, main branch). MDN facts come from the raw `mdn/content` markdown on GitHub. Tags: **[verified]** = I read the primary file; **[snippet]** = only from a search-result summary; **[secondary]** = a third party described it.

Network limits during this session: `developer.chrome.com`, `webkit.org` and `developer.apple.com` did not resolve from this cloud session, and the GitHub API for `mdn/content` was refused. So the Chrome blog, WebKit blog and Safari release notes were reached only through search snippets. They are tagged [snippet]. To read them in full, `developer.chrome.com` and `webkit.org` would need to be allowed in the session's network settings.

Browser versions current on 2026-12-16, per BCD [verified] ([BCD browsers data](https://github.com/mdn/browser-compat-data/tree/main/browsers)):
- Chrome 159 (released 2026-12-08); 160 is in beta. Chrome 147 = 2026-04-07, 144 = 2026-01-13, 151 = 2026-07-28, 154 = 2026-09-22, 157 = 2026-11-03.
- Safari / iOS Safari 27.2 (2026-10-26); 27.3 is in beta. Safari 27.0 = 2026-09-14, 26.4 = 2026-03-24, 26.2 = 2025-12-12, 26.0 = 2025-09-15.
- Firefox 162 (2026-12-08); Firefox 153 is the ESR. Firefox 159 = 2026-10-27, 147 = 2026-01-13, 144 = 2025-10-14.
- Old smart-TV Chromium 79 to 94 shipped between 2019-12-10 and 2021-09-21.

Support-matrix shorthand used below: `Chr` = Chrome and Android Chrome (same number unless stated), `Saf` = Safari macOS and iOS Safari (same number unless stated), `FF` = Firefox, `TV79-94` = old smart-TV Chromium.

---

## 1. View Transitions: Level 1, Level 2, cross-document, scoping, cost

### Takeaway
Same-document `document.startViewTransition` is Baseline (Chr 111, Saf 18, FF 144). Types, `view-transition-class` and `match-element` are now in all three engines: Saf 18.2 or 18.4, FF 144 or 147. The Level 2 pieces that would help ATLAS most are Chrome-only and experimental: nested groups (Chr 140) and element-scoped transitions (`Element.startViewTransition`, Chr 147). Element-scoped transitions keep the rest of the page interactive and respect the clipping of ATLAS's `<main>` scroller. Every other engine needs the document-level call plus a feature test. TV79-94 has none of this, so call the update function directly.

### Cited Findings
**Support matrix [verified], from [BCD 8.1.13](https://github.com/mdn/browser-compat-data) and [web-features 3.50.0](https://www.npmjs.com/package/web-features):**

| Feature | Chr / Android | Saf / iOS | FF | TV79-94 |
|---|---|---|---|---|
| `document.startViewTransition(cb)`, `ViewTransition` (`ready`, `finished`, `updateCallbackDone`, `skipTransition`), `view-transition-name`, `::view-transition-*` pseudos (BCD lists Chr 109 for the pseudos) | 111 | 18 | 144 | no |
| `:active-view-transition` | 125 | 18 | 144 | no |
| `startViewTransition({update, types})` options object, `transition.types` (`ViewTransitionTypeSet`), `:active-view-transition-type()` | 125 | 18.2 | 147 | no |
| `view-transition-class` | 125 | 18.2 | 144 | no |
| `view-transition-name: match-element` | 137 | 18.4 | 144 | no |
| `document.activeViewTransition` | 142 | 26.2 | 147 | no |
| `view-transition-group` (nested groups), `::view-transition-group-children()` [exp] | 140 | no | no | no |
| `Element.startViewTransition()` (element-scoped) [exp] | 147 | no | no | no |
| `ViewTransition.transitionRoot` [exp] | 147 | no | no | no |
| `view-transition-scope` [exp] | 147 | no | no | no |
| `ViewTransition.waitUntil()` [exp] | 144 | no | no | no |
| Cross-document `@view-transition { navigation: auto }`, `pagereveal`, `pageswap` | 126 (`pagereveal` 123) | 18.2 | 162 | no |

- web-features marks `view-transitions` Baseline "low" since 2025-10-14, `active-view-transition` since 2026-01-13, and `cross-document-view-transitions` since **2026-12-08**, the day Firefox 162 shipped. [verified] — [web-features 3.50.0](https://www.npmjs.com/package/web-features)
- Firefox 162 release notes: "Cross-document view transitions are now supported, using the `@view-transition` at-rule"; its `types` descriptor sets view transition types. [verified] — [MDN Firefox 162 notes](https://github.com/mdn/content/blob/main/files/en-us/mozilla/firefox/releases/162/index.md)
- Firefox 147 added view transition types and `Document.activeViewTransition`. [verified] — [MDN Firefox 147 notes](https://github.com/mdn/content/blob/main/files/en-us/mozilla/firefox/releases/147/index.md)

**Behavior from the Level 2 editor's draft [verified]** — [css-view-transitions-2 Overview.bs](https://github.com/w3c/csswg-drafts/blob/main/css-view-transitions-2/Overview.bs). Status: ED, "Work Status: exploring".
- **Scoped transitions.** "individual elements can host their own scoped view transitions. This enables multiple view transitions to run on a page at the same time, with each animating a different subtree... It also enables a view transition to be affected by the layout and rendering of its subtree, being affected by scrolling, filters, z-index... ('Global' view transitions are always rendered on a separate, higher rendering layer than the rest of the document.)"
- **What a scoped root needs.** It must qualify for layout containment, which is applied automatically. Between capture and the end of the update callback, the root gets size containment at its captured inner size, "preventing intermediate DOM updates from changing its layout size". A root that is a non-atomic inline box, or an internal table or ruby box, does not qualify.
- **Nested groups.** `view-transition-group: normal | contain | nearest | <custom-ident>`. It has no effect when `view-transition-name` is `none`. The draft explains why: in a flat tree, "all pseudo-elements are clipped to the snapshot containing block, so clipping elements in the normal tree would lose their clipping during the view-transition". It names clipping (`overflow`, `clip-path`, `border-radius`), `opacity`, `mask-image`, `filter` and 3D transforms as effects that break in a flat tree.
- **`view-transition-scope: none | all`.** With `all`, "Discoverability of view-transition-name is limited to the subtree of this element."
- **Size animation.** The draft notes that the UA's dynamic style sheet "animate[s] this pseudo-element's width and height from the size of the old element's border box to that of the new element's border box", together with `transform`. That is the main-thread width/height gotcha covered by the earlier research.
- **Interruption.** If another active view transition already captured an element, that transition is skipped with an `AbortError`. A new transition kills the one in flight.
- **Auto names.** `auto` and `match-element` produce `-ua-` prefixed unique names. "When used in a cross-document view transition, generated auto values never match", so you get a separate exit group and entry group.
- **Hidden pages.** "If the document's page visibility state is `hidden` ... during a `document.startViewTransition()` call, the view transition is skipped entirely." [verified] — [MDN, Using the View Transition API](https://github.com/mdn/content/blob/main/files/en-us/web/api/view_transition_api/using/index.md)
- **The old snapshot is a picture.** "The snapshot of the old UI state is a static image, so that the user can't interact with it as it animates 'out'." The new state is "an interactive DOM region". [verified] — [same MDN page](https://github.com/mdn/content/blob/main/files/en-us/web/api/view_transition_api/using/index.md)
- **Why element-scoped is better.** "only the view transition's scope ceases to be interactive until the transition is finished; the rest of the page continues to be interactive. Document-scoped view transitions render the entire page non-interactive until the transition is complete." Also: "If the contents of the scope are clipped using overflow, they will stay clipped while undergoing a view transition. Document-scoped view transitions spill out of clipping containers." [verified] — [MDN Element.startViewTransition](https://github.com/mdn/content/blob/main/files/en-us/web/api/element/startviewtransition/index.md)
- **Leftover names.** Remove `view-transition-name` values once the snapshots are taken. If they stay, they persist into the page saved in bfcache, and the `pagereveal` handler on back navigation misbehaves. [verified] — [MDN Using](https://github.com/mdn/content/blob/main/files/en-us/web/api/view_transition_api/using/index.md)

**Cost [snippet] / [secondary]:**
- Chrome's docs say the API "tries to use as few main thread resources as possible" and that snapshot data "is taken directly from the compositor", so capture adds no layout or repaint. The old view stays on screen while the new one is prepared. [snippet] — [Chrome: Misconceptions about view transitions](https://developer.chrome.com/blog/view-transitions-misconceptions)
- A web-performance analysis found that "CPU speed has a high correlation with LCP difference" for pages with and without transitions, which matters most on low-end mobile. It recommends gating transitions behind reduced motion. [secondary] — [corewebvitals.io](https://www.corewebvitals.io/pagespeed/view-transition-web-performance)
- WebKit bug reports say that with many shared elements Safari becomes "extremely slow and janky", in contrast to Chrome. [snippet] — [WebKit bug 274595](https://bugs.webkit.org/show_bug.cgi?id=274595), [WebKit bug 282267](https://bugs.webkit.org/show_bug.cgi?id=282267)

### Inferences
- **Feature test.** `'startViewTransition' in document` covers Level 1. For Level 2 types, the options-object form throws or misbehaves before Chr 125 / Saf 18.2, so test `'types' in ViewTransition.prototype` (wrap it in `typeof ViewTransition !== 'undefined'`). In CSS: `@supports (view-transition-class: a)`, `@supports (view-transition-name: match-element)` and `@supports (view-transition-group: contain)` detect the newer pieces. `@supports selector(:active-view-transition-type(x))` detects type selectors. `@supports selector()` itself needs Chr 83 (verified in BCD), so on TV79-82 that block is simply skipped.
- **Pattern** (derived from the spec and MDN; not run in ATLAS):
  ```js
  function swap(update, type) {
    const reduce = document.documentElement.classList.contains('reduce-motion')
      || matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !document.startViewTransition || document.hidden) return update();
    const main = document.getElementById('main-content');
    if (main.startViewTransition) return main.startViewTransition({ update, types: [type] }); // Chr 147+, scoped
    try { return document.startViewTransition({ update, types: [type] }); }   // Chr125/Saf18.2/FF147
    catch { return document.startViewTransition(update); }                     // Chr111/Saf18/FF144
  }
  ```
  ```css
  html:active-view-transition-type(forward)::view-transition-old(root) { animation-name: slide-out; } /* no space: pseudo of html */
  ::view-transition-group(*) { animation-duration: 220ms; }   /* frequent motion under ~300 ms */
  .card { view-transition-name: match-element; view-transition-class: card; }  /* Saf 18.4+ */
  ::view-transition-group(.card) { animation-timing-function: var(--spring); }
  ```
- **Scoping a transition to part of the page today.**
  - Give `view-transition-name` only to the parts that should move, and put `view-transition-name: none` on `:root` so the root crossfade disappears.
  - In Chrome 147+, call `#main-content.startViewTransition()` so the header and nav stay interactive and the `<main>` clip holds.
  - In Safari and Firefox, the document-level transition will spill outside `<main>`'s overflow clip. Nested groups (Chr 140) or scoped transitions are the only clean fix, so on those engines keep named elements fully inside `<main>`'s visible area or accept the spill.
- **Width/height on the group pseudo.** To avoid main-thread width/height animation, override the group animation so it uses only transform, for example `::view-transition-group(x) { animation-name: none }`, then animate `::view-transition-old/new` with transform and opacity keyframes. Or give the old and new elements the same box size. (The details are in the earlier research; this repeats the spec basis.)
- **Snapshot memory.** Each named element is a separate GPU texture for both old and new state, and the root snapshot is roughly the size of the viewport. On a mid-range Android phone, a handful of named cards is fine. Dozens of `match-element` list rows means dozens of texture pairs. This is the same failure mode WebKit reports as "slow and janky", so cap named elements, for example to the visible ones.
- **Cross-document `@view-transition`** does not apply to ATLAS's single-document router, except for full page loads between `/compare/`, `/map/` and similar sub-pages, which now work in all three engines (FF 162).
- **TV79-94:** call `update()` directly. Nothing breaks, because the CSS pseudo-element selectors are simply unknown and those rules are dropped.

### Gaps
- No published per-frame or snapshot-memory numbers for mid-range Android were found. The Chrome performance pages could not be fetched (blocked host).
- Whether Safari plans nested groups or element-scoped transitions was not confirmed; BCD lists "no" for both as of 27.3 beta.
- Whether `ViewTransition.waitUntil` (Chr 144) has value for ATLAS was not explored.

---

## 2. Scroll-driven animations on a non-root scroller (`<main>`), and scroll-state queries

### Takeaway
Scroll-driven animations (`animation-timeline: scroll()/view()`, `animation-range`, named timelines, `timeline-scope`) became Baseline on **2026-10-27**, when Firefox 159 shipped them: Chr 115, Saf 26, FF 159. Safari threads them off the main thread only from **26.4**, and only for qualifying properties. ATLAS's scroller is `#main-content`, not the root. `scroll()` (default `nearest`) finds it automatically for descendants of `<main>`. An element outside `<main>`, such as the header, needs a named `scroll-timeline` on `<main>` plus `timeline-scope` on a shared ancestor (`body`). Scroll-state container queries are **Chrome-only** (133; `scrolled` in 144) and must be treated as pure progressive enhancement.

### Cited Findings
**Support [verified]** — [BCD 8.1.13](https://github.com/mdn/browser-compat-data), [web-features 3.50.0](https://www.npmjs.com/package/web-features):

| Feature | Chr | Saf | FF | TV79-94 |
|---|---|---|---|---|
| `animation-timeline`, `animation-range`, `scroll-timeline(-name/-axis)`, `view-timeline`, `ScrollTimeline` / `ViewTimeline` JS | 115 | 26 | 159 | no |
| `timeline-scope` | 116 | 26 | 159 | no |
| `timeline-scope: all` | 146 behind a flag | 26 | 159 | no |
| `animation-trigger` [exp] | 146 | no | no | no |
| `container-type: scroll-state`, `@container scroll-state(stuck/snapped/scrollable)` [exp] | 133 | no | no | no |
| `scroll-state(scrolled: …)` [exp] | 144 | no | no | no |
| `@container` (size) | 105 | 16 | 110 | no |

- web-features: `scroll-driven-animations` Baseline "low" since 2026-10-27; `container-scroll-state-queries` Baseline **false** (Chrome / Edge 144 only). [verified]
- Firefox 159 notes: "Scroll-driven animations are now enabled by default." [verified] — [MDN Firefox 159 notes](https://github.com/mdn/content/blob/main/files/en-us/mozilla/firefox/releases/159/index.md)

**Spec [verified]** — [scroll-animations-1 Overview.bs](https://github.com/w3c/csswg-drafts/blob/main/scroll-animations-1/Overview.bs):
- `scroll() = scroll( [ <scroller> || <axis> ]? )`, where `<scroller> = root | nearest | self`. "By default, scroll() references the block axis of the nearest ancestor block-axis scroll container." So `scroll()`, `scroll(nearest)` and `scroll(block nearest)` are equivalent. `self` animates the scroller itself.
- "if its nearest ancestor scroll container has no scrollable overflow or is not scrollable in the specified axis ... then the ViewTimeline is inactive." An inactive timeline means the animation shows no effect, so a progress bar stays at its base style on short pages.
- `timeline-scope: none | all | <dashed-ident>#` "allows declaring a timeline name's scope on an ancestor of the timeline's defining element".

**MDN [verified]** — [MDN scroll-driven timelines guide](https://github.com/mdn/content/blob/main/files/en-us/web/css/guides/scroll-driven_animations/timelines/index.md):
- "The `animation-timeline` is reset to the default `auto` value by the animation shorthand property, but cannot be set using the shorthand. Therefore ... always declare the `animation-timeline` after any `animation` shorthand declarations."
- CSS scroll-driven animations avoid the main-thread `scroll` listeners and IntersectionObserver work that JS versions need.

**Safari threading [snippet]:**
- Safari 26.4 release notes list "threaded scroll-driven animations". Earlier, a WebKit maintainer said SDA were "main thread only at the moment", and users saw jank on demos that were smooth in Chrome. — [Safari 26.4 release notes](https://developer.apple.com/documentation/safari-release-notes/safari-26_4-release-notes); [WebKit bug 290671](https://bugs.webkit.org/show_bug.cgi?id=290671). I did not open the bug pages, so which bug carries which quote is unconfirmed.
- From the same search-result set (individual bug pages not opened): a WebKit bug says a `linear()` easing curve forces the animation onto the main thread on released Safari 26 until a feature flag changes. Another reports content disappearing on iPad while scrolling, a regression from enabling threaded SDA on iPad. Another reports a `translate: none` keyframe drawn incorrectly on the 26.4 threaded path, still present in Safari 27 on macOS. [snippet] — [WebKit Bugzilla results, e.g. 302812](https://bugs.webkit.org/show_bug.cgi?id=302812), [303641](https://bugs.webkit.org/show_bug.cgi?id=303641), [327193](https://bugs.webkit.org/show_bug.cgi?id=327193)

**Scroll-state queries [verified]** — [css-conditional-5 Overview.bs](https://github.com/w3c/csswg-drafts/blob/main/css-conditional-5/Overview.bs):
- `container-type: normal | [ [ size | inline-size ] || scroll-state ]`.
- The spec's example puts `container-type: scroll-state; position: sticky` on `#sticky` and then styles `#sticky-child` inside `@container scroll-state(stuck: top)`. The container is the sticky element, and the styled element is its descendant.
- `scrollable` "queries whether a scroll container has clipped scrollable overflow rectangle content in the given direction which is reachable through user initiated scrolling" (so not for `overflow: hidden`).
- `scrolled` "queries the direction of its most recent relative scroll". `none` means there has been no relative scroll yet. "None of the values match if the container is not a scroll container."
- Values: `stuck: none | top | right | bottom | left | block-start | …`; `snapped: none | x | y | block | inline | both`; `scrollable` and `scrolled` take the edge keywords plus `x | y | block | inline`.

### Inferences
- **Reading-progress bar inside `<main>`** (for example a sticky element at the top of a long view). `scroll()` finds `#main-content` because it is the nearest scroll container. Compositor-friendly, because only `transform` animates:
  ```css
  @supports (animation-timeline: scroll()) {
    html:not(.reduce-motion) .read-progress {
      position: sticky; top: 0; height: 2px; transform-origin: 0 50%;
      animation: grow linear both;          /* shorthand first */
      animation-timeline: scroll(nearest block); /* then the timeline (MDN rule) */
    }
  }
  @keyframes grow { from { transform: scaleX(0) } to { transform: scaleX(1) } }
  ```
  Use `transform: scaleX()`, not the individual `scale` property. `scale` is Chr 104 (verified in BCD), and the Safari reports above mention individual transform keyframes misdrawn on the threaded path.
- **Header hairline or shadow when the header sits outside `<main>`.** `nearest` cannot reach a sibling, so name the timeline on the scroller and widen its scope:
  ```css
  @supports (animation-timeline: --m) {
    body { timeline-scope: --main; }
    #main-content { scroll-timeline: --main block; }
    html:not(.reduce-motion) .app-header::after {           /* 1px hairline, opacity only */
      content: ""; position: absolute; inset: auto 0 0; height: 1px; background: var(--color-border);
      opacity: 0; animation: show linear both; animation-timeline: --main; animation-range: 0 24px;
    }
  }
  @keyframes show { to { opacity: 1 } }
  ```
  Without support (or on TV79-94) the hairline stays at `opacity: 0`, or you can keep it always on. Either way it is graceful. A JS fallback is a single passive `scroll` listener on `#main-content` that toggles a class when `scrollTop > 0`, throttled with rAF.
- **Scroll-state version** (Chrome only). `#main-content { container-type: scroll-state }` lets *descendants of main* use `@container scroll-state(scrollable: top)`, which means "there is content scrolled above" and amounts to "the page has scrolled". A header outside `<main>` cannot query it, so only a sticky bar inside `<main>` can use this. `scrolled: bottom` / `top` (Chr 144) gives hide-on-scroll-down without JS. Do not depend on it, because Safari and Firefox have no support.
- **Feature tests:** `@supports (animation-timeline: scroll())`. For scroll-state, `@supports (container-type: scroll-state)`, with an untested assumption that the property-value test works. In JS: `CSS.supports('animation-timeline: scroll()')` or `'ScrollTimeline' in window`.
- **Without support,** the `animation-timeline` declaration is dropped, and the `animation` shorthand then runs on the *document* timeline. With `duration: auto` (the default `0s`) and `fill: both`, the element jumps to the end state: a full-width bar. That is why every SDA rule should sit inside `@supports`, or the base state should be acceptable at the "to" keyframe.
- **Reduced motion:** progress bars are user-driven, but they are still non-essential motion. Gate them on `html:not(.reduce-motion)` plus `@media (prefers-reduced-motion: no-preference)`, matching ATLAS's in-app switch.
- **Per frame:** in Chrome, SDA on `transform` / `opacity` run on the compositor thread. In Safari from 26.4 they are threaded for qualifying properties, and `linear()` easing may force the main thread. So use `linear` timing on scroll-linked animations, which is the natural choice anyway. Firefox 159 off-main-thread status was not confirmed.

### Gaps
- Firefox 159's threading model for SDA (compositor or main thread) was not confirmed from a primary source.
- Exact Safari 26.4 / 27 release-note wording could not be read (developer.apple.com and webkit.org are blocked here). The bug-level claims are from search snippets only.
- No primary source checked whether `scroll(nearest)` from a `position: fixed` element resolves to the root or to an ancestor scroller. It does not matter if ATLAS keeps the bar inside `<main>` or uses a named timeline.

---

## 3. Entry and exit motion: `@starting-style`, `allow-discrete`, `overlay`, `<dialog>` / `[popover]`, `closedby`, `popover="hint"`, invoker commands, anchor positioning

### Takeaway
`@starting-style` (Chr 117, Saf 17.5, FF 129) and `transition-behavior: allow-discrete` (Chr 117, Saf 17.4, FF 129) are Baseline. **`overlay` is Chrome-only** (117). **Transitioning `display` / `content-visibility` is not in Firefox** (Saf 18, Chr 117), so exit fades of `display:none` elements and top-layer dialogs work fully only in Chrome, partly in Safari, and snap closed in Firefox. Invoker commands (`commandfor` / `command`) are Baseline as of Saf 26.2 (Chr 135, FF 144). `dialog closedby` is Chr 134, FF 141, Saf **27.3 beta only**. `popover="hint"` is Chr 151, FF 153, Saf 27.3 beta. Anchor positioning became Baseline on 2026-12-08 under web-features' definition (Chr 157, Saf 27, FF 162), although the core landed in Chr 125, Saf 26 and FF 147.

### Cited Findings
**Support [verified]** — [BCD 8.1.13](https://github.com/mdn/browser-compat-data), [web-features 3.50.0](https://www.npmjs.com/package/web-features):

| Feature | Chr | Saf | FF | TV79-94 |
|---|---|---|---|---|
| `@starting-style` | 117 | 17.5 | 129 | no |
| `transition-behavior: allow-discrete` | 117 | 17.4 | 129 | no |
| transitionable `display` (`allow-discrete` with `display`) | 117 | 18 | **no** | no |
| transitionable `content-visibility` | 117 | 18 | **no** | no |
| `overlay` property [exp] | 117 | **no** | **no** | no |
| `::backdrop` on `<dialog>` | 32 (37 unprefixed) | 15.4 | 98 | yes |
| `::backdrop` on popovers, `:popover-open`, `popover` attribute | 114 | 17 | 125 | no |
| `<dialog>` and `showModal()` | 37 | 15.4 | 98 | yes |
| `HTMLDialogElement.requestClose()` | 134 | 18.4 | 139 | no |
| `<dialog closedby>` | 134 | **27.3 beta** | 141 | no |
| `popover="hint"` | 151 (133-150 partial, older spec) | 27.3 beta | 153 (149-152 partial) | no |
| `commandfor` / `command` / `command` event | 135 | 26.2 | 144 | no |
| `command="request-close"` | 139 | 26.2 | 144 | no |
| `interestfor` [exp, non-standard] | 142 | no | no | no |
| `anchor-name`, `position-area`, `position-try-fallbacks`, `@position-try`, `anchor()` | 125 to 129 | 26 | 147 | no |
| `position-anchor` (full) | 151 | 27 (26 partial) | 151 (147 partial) | no |
| `position-visibility: anchor-valid / anchor-visible` | 157 | 27 | 162 | no |
| `flip-x` / `flip-y` try-tactics | 144 | 26.2 | 147 | no |

- web-features: `invoker-commands` Baseline low 2025-12-12. `anchor-positioning` Baseline low **2026-12-08** (Chr 157 / Saf 27 / FF 162). `overlay`, `dialog-closedby`, `popover-hint` not Baseline. web-features lists popover's iOS support as `safari_ios: 18.3`, while BCD says 17 for the attribute. [verified]
- BCD note on `closedby`: "Before Chrome 154, touch events on the backdrop with closedby='any' propagate to elements behind the dialog instead of being cancelled" (Chromium bug 425579196). Firefox has the same issue (bug 2022750) with no fixed version listed. [verified] — [BCD](https://github.com/mdn/browser-compat-data)
- BCD note on `popover="hint"`: Chrome 133 to 150 and Firefox 149 to 152 "implement an older version of the specification with inconsistent behaviors". [verified]
- Firefox 147 enabled CSS anchor positioning by default, including `anchor-center` and `position-anchor: none`. [verified] — [MDN Firefox 147 notes](https://github.com/mdn/content/blob/main/files/en-us/mozilla/firefox/releases/147/index.md)

**Spec [verified]** — [css-transitions-2 Overview.bs](https://github.com/w3c/csswg-drafts/blob/main/css-transitions-2/Overview.bs):
- A discrete property is transitionable only if `transition-behavior` is `allow-discrete`. "When values with a discrete animation type are transitioned, they flip at 50% progress."
- `<single-transition>` grammar includes `<transition-behavior-value>` inside the `transition` shorthand.

**MDN [verified]** — [MDN @starting-style](https://github.com/mdn/content/blob/main/files/en-us/web/css/reference/at-rules/@starting-style/index.md):
- "The @starting-style at-rule and the 'original rule' have the same specificity. To ensure that starting styles get applied, include the @starting-style at-rule after the 'original rule'."
- `display` is listed in the transition "to ensure the animated element is visible ... throughout both the entry and exit animations. Without this, the exit animation would not be visible".
- `overlay` is listed "to ensure that the removal of the element from the top layer is deferred until the animation ends".
- MDN's popover example transitions `[popover]::backdrop` with `display` and `overlay` `allow-discrete`, and uses `[popover]:popover-open::backdrop` plus a nested `@starting-style` for the open backdrop.

### Inferences
- **Dialog / popover pattern** (opacity + transform only, about 200 ms in, 150 ms out):
  ```css
  dialog, [popover] { opacity: 0; transform: translateY(8px) scale(.98);
    transition-property: opacity, transform, display, overlay; transition-duration: .15s;
    transition-timing-function: ease-out; transition-behavior: allow-discrete; }
  dialog[open], [popover]:is(:popover-open) { opacity: 1; transform: none; } /* :is() keeps the rule alive on TV79-94 */
  @starting-style { dialog[open], [popover]:is(:popover-open) { opacity: 0; transform: translateY(8px) scale(.98); } }
  dialog::backdrop { background: rgb(0 0 0 / 0); transition-property: background-color, display, overlay;
    transition-duration: .15s; transition-behavior: allow-discrete; }
  dialog[open]::backdrop { background: rgb(0 0 0 / .4); }
  @starting-style { dialog[open]::backdrop { background: rgb(0 0 0 / 0); } }
  html.reduce-motion :is(dialog, [popover]) { transition-duration: 0s; }
  html.reduce-motion dialog::backdrop { transition-duration: 0s; } /* pseudo-elements cannot go inside :is() */
  ```
- **Put `allow-discrete` in the `transition-behavior` longhand, not inside the shorthand.** A browser that does not know `allow-discrete` (TV79-94, and Safari before 17.4) treats the *whole* `transition` shorthand as invalid and drops it, which loses the opacity transition too. A separate longhand is dropped on its own. This follows from CSS declaration parsing; I did not test it on a device.
- **What each engine does on close.** Chrome animates fully. Safari 18+ animates the `display` flip, but without `overlay` the element leaves the top layer at once, so the exit can render under page content or clip for the final frames. Firefox snaps closed with no exit, which is acceptable degradation. The entry animation works in all three.
- **`::backdrop` and `:popover-open` in selector lists.** On TV79-94, `:popover-open` is unknown, so it invalidates the whole selector list it sits in. Wrap it in `:is()` / `:where()`, which are forgiving from Chr 88 (BCD), or give it its own rule. `::backdrop` is a pseudo-element and cannot go inside `:is()`, so give it its own rules.
- **Invoker commands without JS:** `<button commandfor="d" command="show-modal">` and `command="close"` / `"request-close"`. Feature test: `'commandForElement' in HTMLButtonElement.prototype`. Without support (Saf <26.2, TV) the button does nothing, so keep a JS `click` fallback that calls `showModal()` / `close()` when the property is missing.
- **`closedby="any"`** (light dismiss for dialogs) is not usable on iOS until Safari 27.3 ships, and on Chrome before 154 or on Firefox a tap on the backdrop leaks through to the page behind it. Keep ATLAS's own backdrop-click handler: check `e.target === dialog`, then call `requestClose()`, or `close()` where `requestClose` is missing (Saf <18.4).
- **`popover="hint"`** behavior differs between versions (old-spec builds until Chr 151 / FF 153), and iOS gets it only at 27.3. Use `popover="auto"` or `manual` for ATLAS tooltips.
- **Anchor positioning for tooltips.** Core support exists in all current engines. Detect with `@supports (anchor-name: --a)`. Fallback outside the block: `position: absolute` relative to a wrapper, or a fixed bottom sheet on phones. TV79-94 ignores all the anchor properties, so the popover lands at its UA default position. With `popover`, that is the centered top-layer box in Chr 114+; on TV the `popover` attribute itself is unknown, so the content renders inline and visible. Use `<dialog>` (Chr 37) on TV, or hide `[popover]` with author CSS when `!HTMLElement.prototype.hasOwnProperty('popover')`.

### Gaps
- Safari-specific exit-animation bugs for `<dialog>` without `overlay` were inferred from the support table, not observed or sourced.
- I found no primary source on whether Firefox plans `display` transitions or `overlay`.

---

## 4. Layout-free size animation: `interpolate-size`, `calc-size()`, `::details-content`

### Takeaway
`interpolate-size: allow-keywords` and `calc-size()` are still **Chrome-only (129)**. BCD marks Safari as "preview" (Technology Preview, not shipping) and Firefox as no. ATLAS's `<details>` height animation therefore runs only in Chrome and Android Chrome; elsewhere the panel opens instantly. `::details-content` is Baseline (Chr 131, Saf 18.4, FF 143), so the contents can fade or slide with `opacity` / `transform` in every engine even where the height snaps. Height animation itself runs on the main thread (layout every frame), so keep it short or replace it with transform.

### Cited Findings
- Support [verified] — [BCD](https://github.com/mdn/browser-compat-data), [web-features](https://www.npmjs.com/package/web-features):
  - `interpolate-size`: Chr 129, Saf "preview", iOS no, FF no. web-features: not Baseline.
  - `calc-size()`: Chr 129 only.
  - `::details-content`: Chr 131, Saf 18.4, FF 143; web-features Baseline low 2025-09-16.
  - `content-visibility` (the property `::details-content` toggles): Chr 85, Saf 18, FF 125. Transitioning `content-visibility` needs `allow-discrete`: Chr 117, Saf 18, FF no.
- Spec [verified] — [css-sizing-4 Overview.bs](https://github.com/w3c/csswg-drafts/blob/main/css-sizing-4/Overview.bs):
  - `interpolate-size: numeric-only | allow-keywords`; initial `numeric-only`; **Inherited: yes**; not animatable.
  - `allow-keywords` treats a size keyword "as though it is calc-size(keyword, size)".
  - "different keywords are still not interpolable with each other". So `auto` ↔ `0` works, but `auto` ↔ `min-content` does not.
- `calc-size()` and `interpolate-size` moved from css-values-5 to css-sizing-4. [verified] — [css-values-5 Overview.bs changes list](https://github.com/w3c/csswg-drafts/blob/main/css-values-5/Overview.bs)

### Inferences
- **Pattern** (keeps ATLAS's current approach and adds a cross-engine content fade):
  ```css
  :root { interpolate-size: allow-keywords; }            /* inherited; Chrome 129+ only */
  details::details-content { block-size: 0; overflow: clip; opacity: 0;
    transition-property: block-size, opacity, content-visibility; transition-duration: .2s;
    transition-behavior: allow-discrete; }
  details[open]::details-content { block-size: auto; opacity: 1; }
  html.reduce-motion details::details-content { transition: none; }
  ```
  In Safari 18.4+ and Firefox 143+ the `block-size: auto` change snaps, and `content-visibility` cannot be transitioned in Firefox, so the opacity fade on close may be cut. Opening still fades in Safari.
- **Feature tests:** `@supports (interpolate-size: allow-keywords)`, `@supports selector(::details-content)`.
- **Transform alternative (compositor only).** Animate the revealed panel with `transform: translateY(-4px)` → `none` plus opacity, and let the height snap. Or use a `clip-path: inset(0 0 100% 0)` → `inset(0)` reveal on a container whose height is already final. `clip-path` animation is paint work, not layout. Or use the `grid-template-rows: 0fr → 1fr` trick, which works on Chr 107+ / Saf 16+ / FF 66+, but that is still layout per frame.
- **Old TV:** none of this exists, so `<details>` simply toggles, which is fine. Never hide content behind an animation on TV.

### Gaps
- No source found for a Safari or Firefox shipping date for `interpolate-size`.
- Per-frame layout cost of `block-size` animation on mid-range Android was not measured.

---

## 5. Typography and color features that read as modern at near-zero cost

### Takeaway
`text-wrap: balance` (Baseline *high* as of 2026-11-13), `light-dark()` (Baseline high 2026-11-13), `color-mix()` (high), relative color syntax (Chr 122 full, Saf 18 full, FF 128), `@property` (Chr 85, Saf 16.4, FF 128) and `font-variant-numeric` (ancient) are safe everywhere current. `text-wrap: pretty` is Chr 117 and Saf 26 but **not Firefox**. `field-sizing: content` became Baseline on 2026-06-16 (FF 152). `hanging-punctuation` is Safari-only. On TV79-94, anything color-function-based fails, and through `var()` it fails *badly*: the property falls back to `unset`, not to your earlier declaration.

### Cited Findings
**Support [verified]** — [BCD](https://github.com/mdn/browser-compat-data), [web-features](https://www.npmjs.com/package/web-features):

| Feature | Chr | Saf | FF | TV79-94 |
|---|---|---|---|---|
| `text-wrap: balance` | 114 (`text-wrap-style` 130) | 17.5 | 121 | no |
| `text-wrap: pretty` | 117 | 26 | **no** | no |
| `hanging-punctuation` | **no** | 10 (partial), full 26.5 | no | no |
| `font-variant-numeric` (`tabular-nums`) | 52 | 9.1 (iOS 9.3) | 34 | yes |
| `light-dark()` color | 123 | 17.5 | 120 | no |
| `light-dark()` with images | 150 | 27 | 150 | no |
| `color-mix()` | 111 | 16.2 | 113 | no |
| `color-mix()` with more than two colors | no | 27 | 150 | no |
| relative color (`oklch(from …)`) | 122 (119-121 partial) | 18 (16.4-17 partial) | 128 (web-features) | no |
| `oklch()` | 111 | 15.4 | 113 | no |
| `@property` | 85 | 16.4 | 128 | from Chr 85 |
| `field-sizing` | 123 | 26.2 | 152 | no |
| `color-scheme` | 81 | 13 | 96 | from Chr 81 |
| `accent-color` | 93 | 26.2 full | 92 | from Chr 93 |

- BCD notes on partial relative color:
  - Chrome 119-121: "l channel values incorrectly resolve to numbers between 0-100 rather than 0-1".
  - Safari 16.4-17.x: "Implementation based on older spec version ... calculations with h channel values do not work correctly, requiring values to be specified with units (deg)".

  [verified] — [BCD](https://github.com/mdn/browser-compat-data)
- Spec on invalid substitution: when substitution produces an invalid value, the declaration is "invalid at computed-value time". For a normal property, "the computed value is ... either the property's inherited value or its initial value ... as if the property's value had been specified as the `unset` keyword". [verified] — [css-values-5 Overview.bs §Invalid Substitution](https://github.com/w3c/csswg-drafts/blob/main/css-values-5/Overview.bs)

### Inferences
- **Patterns:**
  ```css
  h1, h2, .view-heading { text-wrap: balance; }      /* ignored where unsupported */
  p, .card-body { text-wrap: pretty; }               /* Chr/Saf only; FF keeps greedy wrapping */
  .stat, td.num, .countdown { font-variant-numeric: tabular-nums; }  /* stops digit jitter in counters */
  :root { color-scheme: light dark; }
  .chip { background: #eee; background: color-mix(in oklch, var(--accent) 12%, transparent); }
  @property --p { syntax: '<number>'; inherits: false; initial-value: 0; }  /* lets a conic gauge animate --p */
  textarea { field-sizing: content; min-block-size: 3lh; max-block-size: 12lh; }
  ```
- **The old-TV trap.** `--tint: color-mix(...)` is a valid custom property everywhere, because custom properties accept any tokens. But `background: var(--tint)` on TV79-94 is invalid at computed-value time, which becomes `unset` (transparent, or inherited text color), **not** the fallback declaration written above it. So write the raw function in the property where the fallback matters, after a plain fallback declaration. Or compute fallbacks into separate tokens and switch on `@supports (color: color-mix(in srgb, red, blue))`. This also applies to `oklch()`, `light-dark()`, `100dvh`, `linear()` and `calc-size()` passed through variables. The token generator should emit hex fallbacks.
- `light-dark()` needs `color-scheme` set on the element or an ancestor. ATLAS's design-token pipeline may already emit `prefers-color-scheme` media blocks; `light-dark()` would be an optional simplification, not a requirement.
- `@property` makes a custom property animatable (for example a gradient angle or a progress number), but animating it re-paints every frame (main thread). Use it for one-shot effects, not continuous ones.
- `field-sizing: content` grows the textarea with layout per keystroke, which is negligible. Keep `max-block-size` so it cannot push the layout around. Fallback: the fixed `rows` attribute.
- `hanging-punctuation: first` is Safari-only polish and is harmless elsewhere.

### Gaps
- Firefox's plans for `text-wrap: pretty` were not checked.
- The per-paragraph cost of `pretty` on long texts was not measured. Chrome limits it to the last lines of a paragraph, per earlier public posts that I did not verify here.

---

## 6. Springs and easing: `linear()`

### Takeaway
`linear()` is Baseline *high* since 2026-06-11 (Chr 113, Saf 17.2, FF 112). It lets ATLAS ship spring-like curves as plain CSS easing, generated offline with Jake Archibald and Adam Argyle's Linear() Easing Generator. It is a fixed-duration curve, not physics: on interruption a CSS transition reverses from its current value with a shortened duration, and velocity is not carried over. One Safari report says `linear()` keeps animations on the main thread in released Safari 26, so prefer cubic-bezier for scroll-linked or long-running effects there.

### Cited Findings
- Support: `linear()` Chr 113, Saf 17.2, FF 112; web-features `linear-easing` Baseline high 2026-06-11. TV79-94: no. [verified] — [BCD](https://github.com/mdn/browser-compat-data), [web-features](https://www.npmjs.com/package/web-features)
- Grammar: `linear() = linear( [ <number> && <percentage>{0,2} ]# )`, for example `linear(0, .1 25%, .75 50%, 1)`. [verified] — [css-easing-2 Overview.bs](https://github.com/w3c/csswg-drafts/blob/main/css-easing-2/Overview.bs)
- Interrupted transitions use a "reversing shortening factor" and a "reversing-adjusted start value" that belong to the transition. [verified] — [css-transitions-2 Overview.bs §Faster reversing](https://github.com/w3c/csswg-drafts/blob/main/css-transitions-2/Overview.bs)
- The Linear() Easing Generator by Jake Archibald and Adam Argyle converts a JS easing function or SVG curve into a simplified `linear()`, with sliders for the number of points and their precision. Chrome's docs recommend a `CSS.supports()` check with a fallback. [snippet] — [Chrome: linear() easing](https://developer.chrome.com/docs/css-ui/css-linear-easing-function)
- Josh W. Comeau calls that generator the best tool he has seen for spring `linear()` curves. He says it works out the settle duration, and that a `linear()` spring and a JS spring (React Spring) "behave very differently" when re-triggered mid-transition. [snippet] — [joshwcomeau.com](https://joshwcomeau.com/animation/linear-timing-function)
- A separate article lists "no velocity continuity on interruption" as a limitation of CSS springs. [secondary] — [daily.dev: spring physics in CSS](https://daily.dev/posts/spring-physics-in-css-dw8lz2zin)
- Safari: a WebKit bug says a `linear()` curve forces animations onto the main thread on released Safari 26 until a feature flag is enabled. [snippet] — [WebKit Bugzilla results (bug number not verified individually)](https://bugs.webkit.org/show_bug.cgi?id=302812)

### Inferences
- **Pattern** (fallback first, because an unknown `linear()` drops only its own declaration):
  ```css
  :root { --ease-out: cubic-bezier(.2,.8,.2,1); }
  .card { transition: transform .26s var(--ease-out); }
  @supports (transition-timing-function: linear(0, 1)) {
    :root { --spring: linear(0, .21 7%, .73 19%, 1.04 31%, 1.09 39%, 1.02 55%, .99 70%, 1); }
    .card { transition-timing-function: var(--spring); }
  }
  ```
  The curve shown is illustrative; generate the real one with the generator. Keeping `--spring` defined only inside `@supports` avoids the IACVT trap from section 5 on TV79-94.
- On rapid re-toggles, for example tapping a chip twice, an overshooting spring reverses from its current overshoot position with a shortened duration. That reads as a small kink, not a glitch. To keep frequent motion under 300 ms, use low-overshoot springs (about 2-4 % overshoot) for toggles and save larger bounce for one-shot entries.
- For honest physics with velocity carry-over, the native option is WAAPI: `el.animate()` plus `getAnimations()` to read progress and restart with a new `linear()` computed in JS. That is main-thread setup but a compositor-run animation. It is probably unnecessary for ATLAS.
- **Reduced motion:** swap `--spring` for a plain ease, or set durations near 0, under `html.reduce-motion` (ATLAS already does this).

### Gaps
- The generator's source was not read, so its exact output format and duration math are unconfirmed.
- The Safari main-thread `linear()` claim is snippet-level. Its fix version is unknown.

---

## 7. Cross-cutting: feature tests, what non-supporting browsers do, and old smart-TV Chromium 79 to 94

### Takeaway
Every feature here degrades gracefully when it is written as **plain fallback first, new value second**, or wrapped in **`@supports`**. Four things break on old TV Chromium:
- passing new functions through `var()` (it becomes `unset`);
- putting `allow-discrete` inside the `transition` shorthand (the whole shorthand is dropped);
- putting unknown pseudo-classes (`:popover-open`, `:has()`, `:active-view-transition-type()`) in a shared selector list (the whole rule is dropped);
- the `popover` attribute itself (content shows inline).

On TV79-94, `@supports` (Chr 28) and `prefers-reduced-motion` (Chr 74) work. `@supports selector()` needs Chr 83. `:is()` / `:where()` need Chr 88. `@property` needs Chr 85. The individual `scale` / `translate` properties need **Chr 104**, so use `transform` on TV.

### Cited Findings
- Old-TV-relevant support [verified] — [BCD 8.1.13](https://github.com/mdn/browser-compat-data):
  - `:is()` / `:where()`: Chr 88 (`:-webkit-any()` since 12)
  - `@supports selector()`: Chr 83
  - flex `gap`: Chr 84
  - `@property`: Chr 85
  - `content-visibility`: Chr 85
  - `:focus-visible`: Chr 86
  - `inset`: Chr 87
  - `aspect-ratio`: Chr 88
  - `accent-color`: Chr 93
  - `scrollbar-gutter`: Chr 94
  - `translate` / `scale` properties: Chr 104
  - `:has()`: Chr 105
  - `@container`: Chr 105
  - `dvh` / `svh`: Chr 108
  - `color-mix()` and `oklch()`: Chr 111
  - `linear()`: Chr 113
  - `text-wrap: balance`: Chr 114
  - `popover`: Chr 114
  - `@starting-style` and `transition-behavior`: Chr 117
  - `<dialog>`: Chr 37
  - `prefers-reduced-motion`: Chr 74
  - `Element.animate`: Chr 36 (`Animation.finished` Chr 84)
  - `IntersectionObserver`: Chr 51
  - `overscroll-behavior`: Chr 63 partial, full 144
- `overscroll-behavior` is listed as partial in Safari (16+), and Chrome before 144 and Firefox before 150 were partial too. ATLAS sets `overscroll-behavior: none` on `#main-content`. [verified] — [BCD](https://github.com/mdn/browser-compat-data)
- `backdrop-filter`: Chr 76, Saf 18 unprefixed (9 with `-webkit-`), FF 103. ATLAS's rule bans it anyway. [verified]
- IACVT → `unset` rule. [verified] — [css-values-5 §Invalid Substitution](https://github.com/w3c/csswg-drafts/blob/main/css-values-5/Overview.bs)

### Inferences
**What an unsupported browser does, by construct:**

| Construct | Result in a browser without it |
|---|---|
| Unknown property (`overlay`, `interpolate-size`, `animation-timeline`, `field-sizing`, `view-transition-*`) | That one declaration is dropped. Graceful. |
| Unknown value (`linear()`, `dvh`, `color-mix()`, `oklch()`, `light-dark()`) written directly | That declaration is dropped and the earlier one stays. Graceful **if a fallback is written first.** |
| The same value through `var()` | IACVT, so `unset`. **Breaks** (lost colors, `height` reverts to `auto`). |
| `allow-discrete` inside the `transition` shorthand | The whole shorthand is dropped. **Loses all transitions** on TV and on Safari before 17.4. |
| Unknown at-rule (`@starting-style`, `@container`, `@position-try`, `@view-transition`) | The whole block is ignored. Graceful (no entry animation). |
| Unknown selector in a list (`.a, :popover-open`) | The whole rule is dropped. **Breaks the `.a` styling.** Use `:is()` / `:where()` (Chr 88+) or separate rules. |
| `popover` attribute before Chr 114 | Content shows inline. **Breaks.** |
| Missing JS APIs (`startViewTransition`, `commandFor`) | Feature-detect and call the plain path. |

- **ATLAS-specific TV note.** `body { height: 100dvh }` needs a `height: 100vh` (or `100%`) declaration *before* it, written directly rather than through `var()`. Otherwise the flex column collapses on TV79-94 and `<main>` stops scrolling. The project has a separate `tv.css` / `tv.js`, so the TV build may already override this; check it.
- **Reduced motion, one switch for every feature:**
  ```css
  html.reduce-motion *, html.reduce-motion *::before, html.reduce-motion *::after { animation-duration: 1ms !important; transition-duration: 1ms !important; }
  /* separate rule: an unknown ::view-transition-* in the list above would drop the whole rule on TV79-94 */
  html.reduce-motion::view-transition-group(*) { animation: none !important; }   /* no space: pseudo of html */
  @media (prefers-reduced-motion: reduce) { html::view-transition-group(*) { animation: none !important; } }
  ```
  Also skip `startViewTransition` in JS when reduced (section 1), and gate SDA on `html:not(.reduce-motion)` (section 2). Keep opacity crossfades if desired: reduced *motion* is not reduced *change*.
- **Per-frame summary for ATLAS's budget:**

  | Runs on | What |
  |---|---|
  | Compositor (cheap) | `transform` / `opacity` transitions and animations, including `@starting-style` entries and `linear()` in Chrome; SDA on transform / opacity (Chrome; Safari 26.4+ threaded); view-transition pseudo animations except the group's width/height. |
  | Main thread, layout every frame | `interpolate-size` / `block-size` animation; view-transition group width/height when old and new sizes differ; `field-sizing` while typing; `grid-template-rows` tricks. |
  | Main thread, paint every frame | `@property` animations of colors or gradients; `clip-path`; `background` / `color` transitions. |
  | Main thread, on change only | Scroll-state container queries (style recalculation when the state flips, not every frame). |

  `display` / `overlay` discrete flips happen once.

### Gaps
- No real device on Chromium 79 to 94 was tested. All TV conclusions follow from BCD support data plus CSS parsing rules.
- Whether ATLAS's `tv.css` already redefines the `100dvh` body was not checked, because it was out of scope for a research note.
