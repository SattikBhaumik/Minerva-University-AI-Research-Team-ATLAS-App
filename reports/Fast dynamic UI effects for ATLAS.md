# Make ATLAS feel crafted, not animated

ATLAS should look modern by adopting the narrow, checkable motion band that 2025-2026 component systems actually ship, plus static craft that costs no frames, rather than by adding effects. The band is press feedback at `scale(0.97)` over 100 to 160 ms, popovers rising 4 px from `scale(0.97)` in 160 ms, dialogs and sheets 200 to 280 ms in and about half that out, and tab indicators sliding in 100 to 150 ms, all on `transform` and `opacity` with a strong ease-out such as `cubic-bezier(0.16, 1, 0.3, 1)`. The static craft is shadows that lead with a 1 px ring, concentric radii, size-tuned serif tracking and focus rings that survive forced colors. Every item is plain CSS or CSS plus under 30 lines of vanilla JavaScript. The browser now supplies the machinery: `<dialog>` with `@starting-style` for entrances, view transitions for screen changes (Baseline since 2025-10-14), scroll-driven animations (Baseline since 2026-10-27), `linear()` springs (widely available since 2026-06-11) and anchor positioning (Baseline since 2026-12-08). The weak spots are exits and old devices. Firefox cannot transition `display` or `overlay`, so a closing sheet snaps shut there. Height animation through `interpolate-size`, element-scoped view transitions and scroll-state queries are all still Chrome-only. The old smart-TV Chromium 79 to 94 that ATLAS also serves has none of this and breaks on four specific CSS constructs, one of which ATLAS ships today. Critics now name machine-made motion precisely: fade-in on every scroll section, hover lift on every card, count-up on load, infinite glows, uniform `i × 100 ms` staggers, shimmer on data that is already local, and glass on content. So the deciding skill is a gate: no motion on keyboard-triggered or hundred-times-a-day actions, data animates only on a real change, and delight is spent on rare first-time moments. Accessibility adds three rules. Reduced motion collapses movement to opacity rather than speeding it up. A drag-to-dismiss sheet needs a visible Close button (WCAG 2.5.7). An Undo that lives only on a timed toast fails WCAG 2.2.1 for slow and screen-reader users. ATLAS's modern pass, under way in the working tree while this report was written, already follows much of this: a jump menu that opens instantly, untimed inline Undo, a delayed breathing skeleton and a theme swap that holds transitions off. What remains is a short ranked list: a bottom-sheet primitive, an elevation scale, reading progress, number rolls, a few accessibility edges and one guard for old TVs.

## Crafted motion passes a frequency gate that generic motion skips

A note on evidence comes first. Claims marked [snippet] rest on a search-result summary, because the author's site could not be reached from the research sandbox. Everything else was read from primary files. These were package tarballs (Radix Themes 3.3.0, Base UI 1.9.0, NumberFlow 0.6.2, Open Props 1.7.23 and tw-animate-css 1.5.0), CSSWG editor's-draft sources, MDN's source, the WCAG and ARIA APG sources on GitHub, and `@mdn/browser-compat-data` 8.1.13 plus its main branch, read on 2026-12-16. On that date the current browsers are Chrome 159, Safari 27.2 and Firefox 162. BCD's main branch also records **Safari 27.3 as released on 2026-12-14** ([BCD safari.json](https://github.com/mdn/browser-compat-data/blob/main/browsers/safari.json)), so anything that first ships in 27.3 has not reached most iPhones.

The sharpest 2025-2026 critic of machine-made motion is a design engineer, not a pundit. Emil Kowalski, who draws on his work at Vercel and Linear, now publishes his method as agent skills ([emilkowalski/skills](https://github.com/emilkowalski/skills/blob/main/README.md)). His `remove-animations` skill names the default outright: "Agents add motion by default — fade-in on scroll, hover-scale on cards, animated command palettes — and each one is defensible alone while together they make the pro[duct feel slow]" ([remove-animations](https://github.com/emilkowalski/skills/blob/main/skills/remove-animations/SKILL.md)).

His hunt list is the anti-catalogue ATLAS should keep: **fade-in-on-scroll on every section**, **hover scale or lift on cards that are not the primary action**, pulsing badges, gradient orbs and glowing borders that loop forever, staggered entrances on lists people open many times a day, charts that redraw from zero on every mount, **numbers that count up on page load instead of on a change**, and `transition: all`. Repeated scroll reveals on marketing pages "still fail", he adds, because "they hold content back from people who scroll fast". His choreography skill names the stagger habit too. Agents "choreograph by adding. Every child gets a `delay: i * 0.1`", and "Uniform stagger is forbidden" because it "moves like a metronome" ([choreograph](https://github.com/emilkowalski/skills/blob/main/skills/choreograph/SKILL.md)).

The default those agents inherit is measurable. tw-animate-css, the animation layer most shadcn/ui apps use, sets its enter utilities to **150 ms `ease`** ([tw-animate-css](https://www.npmjs.com/package/tw-animate-css)). Glass gets the same verdict. Apple's own guideline is "Don't use Liquid Glass in the content layer" ([HIG Materials](https://developer.apple.com/design/human-interface-guidelines/materials)), and NN/g's October 2025 review found iOS 26's translucent controls "often nearly invisible" [snippet] ([NN/g](https://www.nngroup.com/articles/liquid-glass/)).

Instead of adding effects, Kowalski runs a gate based on **how often an action happens and what triggers it** ([remove-animations](https://github.com/emilkowalski/skills/blob/main/skills/remove-animations/SKILL.md)).

| Situation | Action |
|---|---|
| Triggered from the keyboard | Delete. "Raycast has no open/close animation; that is the optimal experience." |
| Seen **100 or more times a day** | Delete |
| Functional data | Delete, unless it shows a real change in value |
| No nameable purpose | Keep only as "a rare, first-time moment (onboarding, empty state, success)", which he calls "the delight budget" |
| Seen tens of times a day | Reduce |
| Over 300 ms, outside modals, drawers, sheets and toasts | Cut to 200 to 250 ms |

His reductions are specific. A hover with scale, lift or a growing shadow becomes a color or opacity change of **150 ms or less**. A sliding entrance on a frequent surface becomes a 150 ms fade. Stagger is capped at 30 ms per item, and an infinite loop runs once.

Other sources reach the same rule. **Rauno Freiberg** says frequent, low-novelty actions (opening a right-click menu, adding or deleting list items, hovering trivial buttons) should skip extra animation, and observes that "the native macOS right click menu only animates out, not in" ([interfaces](https://github.com/raunofreiberg/interfaces/blob/main/README.md)). **Apple's guidelines** say to "generally avoid adding motion to UI interactions that occur frequently" and to "Let people cancel motion" ([HIG Motion](https://developer.apple.com/design/human-interface-guidelines/motion)). **Linear's March 2026 refresh** applied the same restraint to color, making the chrome "a few notches dimmer, allowing the main content area … to take precedence" [snippet] ([Linear](https://linear.app/now/behind-the-latest-design-refresh)). And **next-themes** animates a theme change not at all: it injects `*{transition:none!important}`, switches the theme, forces a restyle and removes the rule a tick later ([next-themes](https://github.com/pacocoursey/next-themes/blob/main/next-themes/src/index.tsx)), because otherwise every hover transition on the page fires at once ([interfaces](https://github.com/raunofreiberg/interfaces/blob/main/README.md)).

ATLAS's committed code already avoids the first-order tells: its hover states change color only, nothing reveals on scroll, and no stylesheet rule uses `transition: all`. The modern pass now in progress in the working tree (uncommitted, read during this synthesis, and labeled DECISIONS.md 070 in its comments) adds three more gated choices. Its jump menu deliberately opens with no animation, inline Undo rows replace the two `window.confirm()` prompts, and the theme switch cross-fades the whole page as one view-transition snapshot while a `theme-swap` class sets `transition: none !important`, which is next-themes' technique adapted to a single cross-fade.

The gate also implies a frequency map for ATLAS's own surfaces. The map below is this report's inference, applying the sources to the app.

| ATLAS surface | How often | Treatment |
|---|---|---|
| Jump menu open, typing, result highlight | Many times per visit for keyboard users | None: instant open and instant highlight (the Raycast rule) |
| Pathway answer tabs, Calendar and Deadlines tabs, the appearance control | Tens of times | Press `scale(0.97)`; indicator travels in 100 to 150 ms; content swaps with at most a 150 ms opacity change and no slide |
| Moving between tools from the sidebar | Several times | Root cross-fade of 220 ms or less plus the existing heading morph; no directional slide |
| FAQ accordions | Several times | Height in 150 to 220 ms where supported; the icon turns in 100 ms and finishes before the panel |
| Hover on cards and rows | Constantly on desktop | Color only, 150 ms or less, behind `@media (hover: hover)` |
| Bottom sheets and dialogs | Occasionally | 200 to 280 ms in, 100 to 180 ms out |
| Ticking a course, changing a cost input | On a person's action | A check draws in 150 ms; a number rolls only when its value changes |
| Deleting a saved plan, clearing ticks | Occasionally | Inline Undo row, opacity only |
| First visit, finished pathway, first saved plan | Rarely | The delight budget: a wave of no more than 5 items, one success draw |

## Shipped values sit in a 100 to 300 ms band, with exits half as long

Read from shipped CSS rather than from marketing pages, the motion values of 2025-2026 component systems cluster tightly enough to adopt as tokens. The two most useful packages are Radix Themes and Base UI, and they share a design. The component measures, CSS animates, and JavaScript only writes CSS custom properties. Base UI exposes properties such as `--active-tab-left`, `--accordion-panel-height`, `--scroll-area-overflow-y-start` and `--toast-index` ([Base UI](https://www.npmjs.com/package/@base-ui/react)). That model fits ATLAS's vanilla, no-build stack directly.

| Effect | Shipped values | Vanilla build | Per-frame cost |
|---|---|---|---|
| Press feedback | `scale(0.97)`, `transition: transform 160ms cubic-bezier(0.23, 1, 0.32, 1)`, subtle range 0.95 to 0.98 ([find-animation-opportunities](https://github.com/emilkowalski/skills/blob/main/skills/find-animation-opportunities/SKILL.md)); about 0.96, never 0.8 ([interfaces](https://github.com/raunofreiberg/interfaces/blob/main/README.md)) | CSS `:active` | Compositor only |
| Hover | Color or opacity only, 150 ms or less ([remove-animations](https://github.com/emilkowalski/skills/blob/main/skills/remove-animations/SKILL.md)), behind `@media (hover: hover)` so a tap does not flash it ([interfaces](https://github.com/raunofreiberg/interfaces/blob/main/README.md)) | CSS | Repaint of one element |
| Popover or tooltip | 160 ms `cubic-bezier(0.16, 1, 0.3, 1)` from `translateY(4px) scale(0.97)`; direction follows the side it opens on; every entrance sits inside `prefers-reduced-motion: no-preference` ([Radix Themes](https://www.npmjs.com/package/@radix-ui/themes)). Base UI: 100 ms ease-out from `scale(0.98)` ([Base UI](https://www.npmjs.com/package/@base-ui/react)) | `[popover]` and `@starting-style` | Compositor only |
| Dialog | 200 ms in from `translateY(5px) scale(0.97)`; **100 ms out** to `translateY(5px) scale(0.99)`; scrim fades in over 200 ms and out over 160 ms, at black alpha 6 in light and 8 in dark ([Radix Themes](https://www.npmjs.com/package/@radix-ui/themes)) | `<dialog>` and `@starting-style` | Compositor only; the exit snaps in Firefox |
| Bottom sheet | 0.5 s on `cubic-bezier(0.32, 0.72, 0, 1)`; closes past **25% of its height or faster than 0.4 px/ms** ([Vaul constants](https://github.com/emilkowalski/vaul/blob/main/src/constants.ts)); Apple's drawer spring is damping 0.8 and response 0.3 s, as relayed by Kowalski ([apple-design](https://github.com/emilkowalski/skills/blob/main/skills/apple-design/SKILL.md)) | `<dialog>` plus about 10 lines of JS, and about 30 more for dragging | Compositor; one transform write per drag frame |
| Segmented control or tab indicator | 100 ms sine in-out, `cubic-bezier(0.445, 0.05, 0.55, 0.95)`, with a fill whose radius is 1 px less than its track ([Radix Themes](https://www.npmjs.com/package/@radix-ui/themes)). Base UI animates `translate` and `width` over 150 ms ease-in-out ([Base UI tabs](https://base-ui.com/react/components/tabs)) | Sibling selectors in CSS, or 6 lines of JS writing two custom properties | `transform` runs on the compositor; `width` lays out one element per frame |
| Switch thumb | 140 ms sine in-out; thumb radius is the track radius minus the inset ([Radix Themes](https://www.npmjs.com/package/@radix-ui/themes)) | CSS | Compositor only |
| Accordion | Height 150 ms ease-out, and a plus icon that turns 45° in 100 ms so it finishes first ([Base UI](https://www.npmjs.com/package/@base-ui/react)); shadcn's default is 200 ms ease-out ([tw-animate-css](https://www.npmjs.com/package/tw-animate-css)) | `<details>` with `interpolate-size` | Layout every frame; Chrome only |
| Toast stack | `transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)`; each toast behind is 10% smaller; 0.75 rem peek; enters and exits by `translateY(150%)`; a swiped toast leaves in its swipe direction ([Base UI](https://www.npmjs.com/package/@base-ui/react)) | CSS and about 15 lines of JS | Compositor, plus one height measurement per toast |
| Number change | Digits roll for **900 ms** on a spring-shaped `linear()` curve with no overshoot, with a 450 ms ease-out fade; up for increases, down for decreases; skipped under reduced motion and when the tab is hidden ([NumberFlow](https://www.npmjs.com/package/number-flow)) | Vendored `lite.mjs`, or `tabular-nums` with a 150 ms cross-fade | Compositor only |
| Scroll-container edge fade | Each mask fade grows with the distance still scrollable that way, capped at 40 px, and is zero at the edge; the scrollbar appears in **0 ms** and fades out over 150 ms ([Base UI](https://www.npmjs.com/package/@base-ui/react)) | CSS and 6 lines of JS | Repaint of the scroller while it scrolls |
| Header on scroll | Chrome's guide shrinks a header from 200 to 50 px over the first 150 px of scroll [snippet] ([Chrome](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-atoms/shrinking-header-on-scroll)); Apple's soft edge appears "only where floating UI actually overlaps content" ([apple-design](https://github.com/emilkowalski/skills/blob/main/skills/apple-design/SKILL.md)) | Scroll timeline | Opacity on the compositor; animating height means layout every frame |
| Skeleton | Background pulses between two grays over 1000 ms, alternating, with no moving shimmer ([Radix Themes](https://www.npmjs.com/package/@radix-ui/themes)); nothing at all for loads under 300 ms ([remove-animations](https://github.com/emilkowalski/skills/blob/main/skills/remove-animations/SKILL.md)) | CSS | Repaint for a color pulse, compositor for an opacity pulse |
| Stagger | **30 to 80 ms between items, total under about 300 ms** in product UI; 100 to 150 ms steps on 0.5 to 0.6 s entrances for first-run screens; items past the fifth share the fifth's delay ([choreograph](https://github.com/emilkowalski/skills/blob/main/skills/choreograph/SKILL.md), [recipes](https://github.com/emilkowalski/skills/blob/main/skills/choreograph/RECIPES.md)) | One `--delay` per item in CSS | Compositor only |

The curves come in two families. **Entrances use "fast out, long settle"**: Radix uses `(0.16, 1, 0.3, 1)`, Base UI's toast `(0.22, 1, 0.36, 1)` and Kowalski `(0.23, 1, 0.32, 1)`, all close to an exponential ease-out. **Travel between two resting places**, such as an indicator or a switch thumb, uses a sine ease-in-out instead. ATLAS's `--ease-out` token is Radix's curve exactly (`design-tokens.json`), and its in-out `--ease-draw` can serve for travel, so the band needs no new curve.

Exits are shorter and simpler than entrances. Radix's dialog leaves in half its entrance time. Base UI's scrollbar inverts the ratio because appearing is feedback: it shows in 0 ms and fades out over 150 ms. The working rule is that **feedback appears fast and decoration leaves softly**. ATLAS's tokens already encode the asymmetry, with enter at 280 ms and exit at 180 ms.

Kowalski's choreography rules complete the picture ([choreograph](https://github.com/emilkowalski/skills/blob/main/skills/choreograph/SKILL.md)). Exits are "simultaneous, shorter and simpler. Don't reverse-stagger", and a leaving element "must stop taking up space immediately", so its neighbors close the gap while it fades. Forward navigation moves content left and back moves it right. A container gets one entrance: if a panel slides in, its contents are already there. And **reduced motion collapses the choreography rather than shortening it**; in his words, "drop the delays and the movement, keep the opacity, and let the group appear together." His wave recipe for a rare first-run screen starts the title and first paragraph at 0 ms, supporting content at 120 ms and the buttons at 200 ms. Each uses `enter 0.6s ease both` from `translateY(10px)`, and the shrinking gaps make it read as a wave. For small containers he replaces a 110% slide with "a crossfade with an 8px shift and a light blur" ([recipes](https://github.com/emilkowalski/skills/blob/main/skills/choreograph/RECIPES.md)).

Springs need care because a CSS spring is not physics. Kowalski relays Apple's damping and response pairs:

| Motion | Damping | Response |
|---|---|---|
| Move or reposition | 1.0 | 0.4 s |
| Rotation | 0.8 | 0.4 s |
| Drawer or sheet | 0.8 | 0.3 s |

His advice is to "Start most UI at damping 1.0" and to add bounce only "when the gesture itself carried momentum" ([apple-design](https://github.com/emilkowalski/skills/blob/main/skills/apple-design/SKILL.md)). Open Props ships its springs as `linear()` curves. The gentlest, `--ease-spring-1`, overshoots only to 1.017, and the strongest reaches 1.26 ([Open Props](https://www.npmjs.com/package/open-props)).

ATLAS's spring token peaks at 1.0754, a 7.5% overshoot. It drives only the 3% press scale, so the visible overshoot is about 0.2% of the button's size. That is harmless, but by this report's arithmetic the curve should not be reused on sheets or menus.

A `linear()` spring has a fixed duration. When it is interrupted, the transition reverses from its current value with a "reversing shortening factor" ([css-transitions-2](https://github.com/w3c/csswg-drafts/blob/main/css-transitions-2/Overview.bs)) and loses its velocity. Josh W. Comeau notes that such a spring and a JavaScript spring "behave very differently" when re-triggered [snippet] ([joshwcomeau.com](https://joshwcomeau.com/animation/linear-timing-function)). Kowalski diagnoses the drawer that "stops dead when you let go" as "A fixed duration that starts from zero speed" ([interrupt-ui](https://github.com/emilkowalski/skills/blob/main/skills/interrupt-ui/SKILL.md)). The practical rule follows: **use CSS transitions for anything a person can re-trigger, because transitions retarget from the current value while keyframe animations restart from zero.**

## Browsers now animate entrances, screens and scroll, but exits differ by engine

By December 2026 every effect above has a native primitive. Support differs most in exits, height animation and scroll-state queries. The table reads BCD 8.1.13 and web-features 3.50.0 ([BCD](https://github.com/mdn/browser-compat-data), [web-features](https://www.npmjs.com/package/web-features)). "TV 79-94" means the old smart-TV Chromium versions released between December 2019 and September 2021.

| Feature | Chrome and Android | Safari and iOS | Firefox | TV 79-94 | Status |
|---|---|---|---|---|---|
| `<dialog>` with `showModal()` | 37 | 15.4 | 98 | yes | Widely available |
| `inert` attribute | 102 | 15.5 | 112 | no | |
| `@starting-style` | 117 | 17.5 | 129 | no | Baseline |
| `transition-behavior: allow-discrete` | 117 | 17.4 | 129 | no | Baseline |
| Transitioning `display` | 117 | 18 | **no** | no | |
| `overlay` property | 117 | **no** | **no** | no | Chrome only |
| `popover` attribute | 114 | 17 | 125 | no | Baseline |
| Invoker commands (`commandfor`) | 135 | 26.2 | 144 | no | Baseline 2025-12-12 |
| `dialog.requestClose()` | 134 | 18.4 | 139 | no | |
| `<dialog closedby>` | 134 | 27.3 | 141 | no | Not Baseline |
| `popover="hint"` | 151 | 27.3 | 153 | no | Not Baseline |
| Anchor positioning, core and all parts | 125 and 157 | 26 and 27 | 147 and 162 | no | Baseline 2026-12-08 |
| Same-document view transitions | 111 | 18 | 144 | no | Baseline 2025-10-14 |
| View transition types | 125 | 18.2 | 147 | no | |
| `view-transition-name: match-element` | 137 | 18.4 | 144 | no | |
| Element-scoped `Element.startViewTransition()` | 147 | no | no | no | Experimental |
| Cross-document `@view-transition` | 126 | 18.2 | 162 | no | Baseline 2026-12-08 |
| Scroll-driven animations | 115 | 26 (threaded from 26.4) | 159 | no | Baseline 2026-10-27 |
| Scroll-state container queries | 133 (`scrolled` 144) | no | no | no | Chrome only |
| `interpolate-size` and `calc-size()` | 129 | Technology Preview | no | no | Chrome only |
| `::details-content` | 131 | 18.4 | 143 | no | Baseline 2025-09-16 |
| `linear()` easing | 113 | 17.2 | 112 | no | Widely available 2026-06-11 |
| `text-wrap: balance` and `pretty` | 114 and 117 | 17.5 and 26 | 121 and **no** | no | `balance` widely available |
| `field-sizing: content` | 123 | 26.2 | 152 | no | Baseline 2026-06-16 |
| `@property` | 85 | 16.4 | 128 | 85 and later | Baseline |
| `prefers-reduced-motion` | 74 | 10.1 | 63 | yes | Widely available |

### Entrances work everywhere; exits are complete only in Chrome

An element added to the page, or opened from `display: none`, takes its "before" style from `@starting-style`, so a normal, interruptible transition plays as it appears. The engines then part ways on close. **Chrome** animates the exit fully, because `overlay` keeps the element in the top layer until the fade ends. **Safari 18 and later** animates the `display` flip, but without `overlay` the element can leave the top layer before its last frames (an inference from the support table, not an observed bug). **Firefox** snaps closed, which is acceptable degradation.

Two parsing details decide whether older browsers keep any transition at all. First, put `allow-discrete` in the `transition-behavior` longhand, never inside the `transition` shorthand. A browser that does not know the keyword drops the whole shorthand, and the opacity transition with it, while a separate longhand is dropped alone. Second, put `@starting-style` after the rule it modifies, because both have the same specificity ([MDN @starting-style](https://github.com/mdn/content/blob/main/files/en-us/web/css/reference/at-rules/@starting-style/index.md)).

The newest dialog conveniences are too new to depend on. `closedby="any"` light dismiss reached Safari only in 27.3, and before Chrome 154 a tap on its backdrop leaked through to the page behind ([BCD](https://github.com/mdn/browser-compat-data)). `popover="hint"` behaved inconsistently until Chrome 151 and Firefox 153. So ATLAS should keep its own backdrop-click handler (`e.target === dialog`) and use `popover="auto"` for tooltips. Invoker commands (`<button commandfor="d" command="show-modal">`) open dialogs without JavaScript, but they need a JavaScript click fallback wherever `'commandForElement' in HTMLButtonElement.prototype` is false.

Anchor positioning became Baseline on 2026-12-08 and can tether a tooltip to its trigger without script. TV Chromium ignores every anchor property, though, so detect it with `@supports (anchor-name: --a)` and keep a wrapper-relative `position: absolute` fallback.

### View transitions should stay few, scoped and checked in JavaScript

A view transition snapshots each element that carries a `view-transition-name`. "The snapshot of the old UI state is a static image", the new state is live, and the whole transition is skipped if the page is hidden when it starts ([MDN, Using the View Transition API](https://github.com/mdn/content/blob/main/files/en-us/web/api/view_transition_api/using/index.md)).

A document-level transition "render[s] the entire page non-interactive until the transition is complete" and spills out of clipping containers. An element-scoped one keeps the rest of the page interactive and respects its element's `overflow` clip ([MDN Element.startViewTransition](https://github.com/mdn/content/blob/main/files/en-us/web/api/element/startviewtransition/index.md)). Scoped transitions exist only in Chrome 147 and later, so ATLAS's `showView` in `js/app.js` should prefer `#main-content.startViewTransition()` where it exists and fall back to the document.

Chrome takes snapshots "directly from the compositor" [snippet] ([Chrome](https://developer.chrome.com/blog/view-transitions-misconceptions)). Each named element is still an old-and-new pair of textures, though. WebKit bug reports describe Safari becoming "extremely slow and janky" with many shared elements [snippet] ([WebKit bug 274595](https://bugs.webkit.org/show_bug.cgi?id=274595)). One performance analysis found that the effect of transitions on LCP tracks CPU speed, which hurts low-end phones most [secondary] ([corewebvitals.io](https://www.corewebvitals.io/pagespeed/view-transition-web-performance)). So name a handful of visible elements, never every row of a list.

Group pseudo-elements animate `width` and `height` as well as `transform`, which runs on the main thread when old and new sizes differ ([css-view-transitions-2](https://github.com/w3c/csswg-drafts/blob/main/css-view-transitions-2/Overview.bs)). Keep morphing elements the same size, or override the group so only transform moves. Names must also come off once the snapshots are taken, or they persist into the page saved in the back-forward cache ([MDN](https://github.com/mdn/content/blob/main/files/en-us/web/api/view_transition_api/using/index.md)). ATLAS's `showView` already removes them.

CSS reduced-motion rules cannot stop motion that a script starts ([W3C SCR40](https://w3c.github.io/wcag/techniques/client-side-script/SCR40)). So the JavaScript should also check reduced motion before calling `startViewTransition`, rather than relying only on the CSS ATLAS already ships for the pseudo-elements:

```js
function swap(update) {
  const reduce = document.documentElement.classList.contains('reduce-motion')
    || matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !document.startViewTransition || document.hidden) return update();
  const main = document.getElementById('main-content');
  return main.startViewTransition ? main.startViewTransition(update)   // Chrome 147+, scoped
                                  : document.startViewTransition(update);
}
```

Types and `match-element` are polish, not foundations. Types (`startViewTransition({ update, types: ['back'] })`) let CSS tell back from forward through `html:active-view-transition-type(back)`. `match-element` with `view-transition-class` can morph a tapped course card into its detail without naming every card by hand, from Safari 18.4.

### Scroll-driven effects suit progress bars and hairlines, not reveals

Scroll-driven animations became Baseline when Firefox 159 shipped them on 2026-10-27 ([MDN Firefox 159](https://github.com/mdn/content/blob/main/files/en-us/mozilla/firefox/releases/159/index.md)). Chrome's case study found the CSS version "completely unaffected by the heavy JavaScript work" that made a scroll-listener version janky ([Chrome case study](https://github.com/GoogleChrome/developer.chrome.com/blob/main/site/en/blog/scroll-animation-performance-case-study/index.md)).

ATLAS's scroller is `<main>`, not the page, and that helps. "By default, scroll() references the block axis of the nearest ancestor block-axis scroll container" ([scroll-animations-1](https://github.com/w3c/csswg-drafts/blob/main/scroll-animations-1/Overview.bs)). So any bar inside `<main>`, including the in-progress sticky phone top bar, finds the right scroller without a name. An element outside `<main>` would need a named `scroll-timeline` on `<main>` and `timeline-scope` on `body`.

Three details cause most failures. The `animation` shorthand resets `animation-timeline` but cannot set it, so **the timeline must be declared after the shorthand** ([MDN](https://github.com/mdn/content/blob/main/files/en-us/web/css/guides/scroll-driven_animations/timelines/index.md)). Without an **`@supports` guard**, a browser that drops `animation-timeline` runs the keyframes on the document clock and jumps to the end state, which for a progress bar means full width. And on **short pages** a timeline whose scroller has no overflow is inactive, so the bar keeps its base style.

Safari has threaded these animations only since 26.4 [snippet] ([Safari 26.4 notes](https://developer.apple.com/documentation/safari-release-notes/safari-26_4-release-notes)). WebKit reports say a `linear()` easing keeps the animation on the main thread in released Safari 26, and that a `translate: none` keyframe misdraws on the threaded path [snippet] ([WebKit Bugzilla](https://bugs.webkit.org/show_bug.cgi?id=302812)). So use `linear` timing and the `transform` property on scroll timelines:

```css
@supports (animation-timeline: scroll()) {
  html:not(.reduce-motion) .read-progress {
    position: absolute; inset: auto 0 0; height: 2px; background: var(--color-primary);
    transform-origin: 0 50%;
    animation: read-grow linear both;            /* shorthand first */
    animation-timeline: scroll(nearest block);   /* then the timeline */
  }
}
@keyframes read-grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }
```

Scroll-state container queries, such as `@container scroll-state(stuck: top)` and Chrome 144's `scrolled` direction, would allow hide-on-scroll-down without JavaScript ([css-conditional-5](https://github.com/w3c/csswg-drafts/blob/main/css-conditional-5/Overview.bs)). With no Safari or Firefox support, they can only be an enhancement.

Parallax is the effect to refuse. WCAG names it as typically non-essential motion that can "trigger vestibular disorder reactions" ([Understanding 2.3.3](https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions.html)).

### Height animation stays Chrome-only, but a content fade works everywhere

`interpolate-size: allow-keywords` lets `block-size` animate to `auto`. It is still Chrome-only, and "different keywords are still not interpolable with each other" ([css-sizing-4](https://github.com/w3c/csswg-drafts/blob/main/css-sizing-4/Overview.bs)). `::details-content` is Baseline, though, so ATLAS's accordions can add an opacity fade to the opening contents that works in Safari 18.4 and Firefox 143 while the height snaps; the in-progress pass adds exactly that.

Animating height lays out the page on every frame. This project measured it in headless Chromium at a 4x CPU slowdown on 2026-12-16: the largest FAQ category, with 22 items, cost about 0.6 ms of layout and 1.3 ms of paint per frame. That is fine at ATLAS's scale. It is also the reason not to use the technique on lists with hundreds of rows.

### Old TV Chromium breaks on four constructs, and ATLAS ships one

On TV 79-94, most new features fail gracefully: an unknown property drops one declaration, and an unknown at-rule drops its block. Four constructs break harder.

| Construct | What TV 79-94 does |
|---|---|
| A new function passed through `var()` | The declaration becomes "invalid at computed-value time" and acts like `unset`, not like the earlier fallback ([css-values-5](https://github.com/w3c/csswg-drafts/blob/main/css-values-5/Overview.bs)) |
| `allow-discrete` inside the `transition` shorthand | The shorthand is dropped, and every transition in it |
| An unknown pseudo-class (`:popover-open`, `:has()`) in a selector list | The whole rule is dropped; wrapping it in `:is()`, supported from Chrome 88, or `@supports selector()`, supported from Chrome 83, contains the damage |
| The `popover` attribute before Chrome 114 | Ignored, so the popover's content shows inline |

ATLAS hits the first case today. `--ease-spring` is a `linear()` value in `:root`, and the `.btn` and `.pw-tab` rules in `css/styles.css` reach it through `var()` inside their `transition` shorthands. On any Chromium before 113 those buttons and tabs therefore lose every transition, including their color fades. The damage is invisible rather than a broken layout.

The in-progress pass handles the third case the right way. Its sliding fill for the appearance control uses `:has()` inside `@supports selector(:has(a))`, so old engines keep the plain checked-segment fill.

The individual `scale` and `translate` properties that ATLAS uses for press feedback need Chrome 104, so the press does nothing on old TVs. That is harmless, but `transform` is the property to use in any keyframes that must run there.

### Per-frame cost decides smoothness on a mid-range phone

Where each animation's work runs is the main predictor of whether it stays smooth.

| Runs on | Effects |
|---|---|
| Compositor, cheapest | `transform` and `opacity` transitions and animations, including `@starting-style` entrances and `linear()` easing in Chrome; scroll-driven `transform` and `opacity` (Chrome, and Safari 26.4 and later); view-transition cross-fades and transforms |
| Main thread, layout every frame | `interpolate-size` and `block-size` animation; view-transition groups whose size changes; `width` on a tab indicator; `grid-template-rows` 0fr-to-1fr tricks |
| Main thread, repaint every frame | `@property` color and gradient animation; `clip-path` reveals; `mask-image` edge fades while scrolling; `background-color` pulses |
| Once per change | `display` and `overlay` flips; scroll-state queries when the state changes; snapshot capture at the start of a view transition, which grows with the pixels snapshotted |

## Sheets, toasts and menus pass WCAG 2.2 only with untimed, one-tap escapes

### The bottom sheet is a native dialog with a visible Close button

ATLAS still lacks a bottom sheet, the modern phone surface, and the native `<dialog>` opened with `showModal()` is the right base. On Safari 15.4 and later it provides top-layer rendering, an inert page behind it, an implicit `aria-modal="true"`, focus on the first focusable element, Escape to close and a styleable `::backdrop`, all with zero JavaScript ([MDN dialog](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog), [BCD dialog](https://github.com/mdn/browser-compat-data/blob/main/html/elements/dialog.json)). The APG adds two rules: focus a `tabindex="-1"` title when the content is long enough that focusing the first control would scroll the start out of view, and include "a visible element with role button that closes the dialog" ([APG modal dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)).

Drag-to-dismiss is optional polish, and WCAG 2.5.7 constrains it. Any drag action needs "a simple pointer alternative", and keyboard support alone does not satisfy it ([Understanding 2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)). So the visible Close button is mandatory. The drag belongs on the grabber only, with `touch-action: none` there and native scrolling left in the content.

Vaul's tested thresholds are the numbers to copy: close past 25% of the height or faster than 0.4 px/ms, and refuse to drag within 100 ms of a scroll. Copy the numbers, not the package, because Vaul's README now says "This repo is unmaintained" ([Vaul README](https://github.com/emilkowalski/vaul/blob/main/README.md)). Base UI's Drawer is the maintained successor of the same design ([Base UI DrawerRoot](https://github.com/mui/base-ui/blob/master/packages/react/src/drawer/root/DrawerRoot.tsx)). Apple's sheets rest at detents, and their grabber can be tapped to resize, which VoiceOver users can do too [snippet] ([HIG Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets)).

Three iOS details need care. The first is **scroll behind the sheet**. Chrome's guidance is `overscroll-behavior: contain` on the dialog and its backdrop [snippet] ([Chrome](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/prevent-page-scroll-under-modal-dialog)), but Safari supports that property only partially, with no effect on scroll containers that do not overflow ([BCD](https://github.com/mdn/browser-compat-data/blob/main/css/properties/overscroll-behavior.json)), and React Aria's own code warns that "Mobile Safari is a whole different beast" ([Vaul use-prevent-scroll](https://github.com/emilkowalski/vaul/blob/main/src/use-prevent-scroll.ts)). ATLAS's layout removes the main cause, because its document never scrolls (`body` is `overflow: hidden`), so `overscroll-behavior: contain` on the sheet's own scroller should suffice; that inference needs a check on a phone. The second is **the on-screen keyboard**, which on iOS shrinks only the visual viewport: cap the sheet at `85dvh` and clamp it to `visualViewport.height` while an input inside it has focus, as Vaul and Base UI both do ([Base UI keyboard provider](https://github.com/mui/base-ui/blob/master/packages/react/src/drawer/virtual-keyboard-provider/DrawerVirtualKeyboardProvider.tsx)). The third is **the safe-area inset**. `env(safe-area-inset-bottom)` pairs with `viewport-fit=cover` ([MDN env()](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/env)), which ATLAS's Safari rule at the top of `css/styles.css` forbids, so `max(16px, env(safe-area-inset-bottom))` will usually compute to 16 px.

The in-progress jump menu already puts a `showModal()` dialog in the top layer. A sheet anchored to the bottom edge, however, sits next to the Safari toolbar that broke ATLAS's earlier fixed overlays, so it needs one real-iPhone test before the pattern spreads.

```css
.sheet { margin: auto auto 0; inline-size: min(100%, 40rem); padding: 0; border: 0;
  max-block-size: 85vh; max-block-size: 85dvh; overflow: auto; overscroll-behavior: contain;
  border-radius: var(--radius-card) var(--radius-card) 0 0; opacity: 0; transform: translateY(100%);
  transition-property: transform, opacity, display, overlay; transition-behavior: allow-discrete;
  transition-duration: var(--dur-exit); transition-timing-function: var(--ease-in); }
.sheet[open] { opacity: 1; transform: none; transition-duration: var(--dur-enter);
  transition-timing-function: cubic-bezier(0.32, 0.72, 0, 1); }
@starting-style { .sheet[open] { opacity: 0; transform: translateY(100%); } }
.sheet::backdrop { background-color: rgb(33 24 15 / 0); transition: background-color var(--dur-exit); }
.sheet[open]::backdrop { background-color: rgb(33 24 15 / 0.4); }
@starting-style { .sheet[open]::backdrop { background-color: rgb(33 24 15 / 0); } }
```
```js
const sheet = document.getElementById('detail-sheet'); let opener = null;
function openSheet(from) { opener = from; sheet.showModal(); }
const closeSheet = () => (sheet.requestClose ? sheet.requestClose() : sheet.close());
sheet.addEventListener('click', (e) => {
  if (e.target === sheet || e.target.closest('[data-close]')) closeSheet();   // padding lives on an inner wrapper
});
sheet.addEventListener('close', () => { if (opener) opener.focus(); });
```

Under ATLAS's reduce-motion rules, which limit transitions to opacity and color, this sheet fades instead of sliding. That is the collapse the sources ask for.

### Undo belongs inline and untimed, which the in-progress pass already does

The libraries that ship toasts agree on mechanics but not on timing:

| Library | Region and role | Lifetime | Hotkey | Other details |
|---|---|---|---|---|
| Sonner | One polite `aria-live` section | **4000 ms**, paused on hover, while the hotkey has opened the stack, and while the tab is hidden | Alt+T | Swipe dismiss at 45 px or 0.11 px/ms; under reduced motion every transition and animation is `none` ([Sonner](https://github.com/emilkowalski/sonner/blob/main/src/index.tsx), [styles](https://github.com/emilkowalski/sonner/blob/main/src/styles.css)) |
| Radix Toast | Announcements go to a separate `role="status"` node, "to avoid stuttering issues with role=alert" | **5000 ms** | F8 | Text renders a frame late so NVDA announces it; an action needs `altText` describing "an alternate way to carry out the action" ([Radix toast](https://github.com/radix-ui/primitives/blob/main/packages/react/toast/src/toast.tsx)) |
| React Aria | A landmark region | At least 5 seconds | F6 | "Only auto-dismiss toasts when the information is not critical, or may be found elsewhere" ([React Aria Toast](https://github.com/adobe/react-spectrum/blob/main/packages/dev/s2-docs/pages/react-aria/Toast.mdx)) |

GitHub's Primer goes further and does not recommend toasts at all [snippet] ([Primer](https://primer.style/accessibility/toasts/)).

WCAG's own text decides the question. A toast that vanishes after 5 seconds is acceptable when "users are able to identify the arrival of email through other means". If the person "has no other means of discovering the same information (or performing the same function)", each message must meet Timing Adjustable ([Understanding 2.2.1](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html)). **Pausing on hover or focus is not among 2.2.1's options.** A screen-reader user in browse mode, or someone zoomed to 400%, may never reach the toast before it goes; that is this report's reading of the criterion.

The compliant pattern deletes at once, replaces the row in place with "Deleted '…' · Undo" until the person moves on, moves focus to Undo, and announces the deletion politely. It satisfies 3.3.4, whose intent is "to prevent mass loss of data such as deleting a file or record" ([Understanding 3.3.4](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html)). It sidesteps 2.4.11, because nothing floats over focus, and 2.2.1, because nothing is timed.

At the last commit ATLAS used `window.confirm()` for both saved-plan delete and "Clear all ticks". The in-progress pass replaces both with exactly this pattern: the deleted plan returns to its old position through `SavedPaths.restore(entry, at)`, focus moves to the Undo button, and the existing polite `#storage-note` caption announces the deletion.

One detail matters for that caption. A live region must already exist before its text changes, and clearing it shortly afterward stops browse mode from re-reading stale text, as Radix does. The `#storage-note` caption is in the page from load and is rewritten about 4 s later, which fits.

If ATLAS later wants a floating toast elsewhere, Base UI's stack values in the earlier table are the ones to use. The toast should never auto-dismiss, or should do so only when the same action also exists without a timer. While it shows, `<main>` needs bottom `scroll-padding`, and its targets need at least 24 px, or 44 px on phones.

### ATLAS's jump menu already beats cmdk on announcements

The APG pattern for a jump menu is a modal dialog that holds a combobox: an input with `role="combobox"`, `aria-controls` and `aria-activedescendant`, which keeps DOM focus while the active option is announced, over a `role="listbox"` ([APG combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/), [APG keyboard](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/)). It also needs a status line for the result count. WCAG lists "'18 results returned' or 'No results returned'" as status messages ([Understanding 4.1.3](https://www.w3.org/WAI/WCAG21/Understanding/status-messages.html)).

cmdk, the library behind most Vercel- and Linear-style menus, sets the combobox roles, but its source contains no `aria-live` region, so result counts go unannounced ([cmdk](https://github.com/pacocoursey/cmdk/blob/main/cmdk/src/index.tsx)). ATLAS's in-progress menu writes "N matches" or "No screen, saved plan or course matches." to a status node. It opens on Ctrl+K and ⌘K, which pass WCAG 2.1.4 because they include a modifier. A bare "/" shortcut would need an off switch, or would have to work only while a specific control has focus, because some speech-input programs emit synthetic key presses ([Understanding 2.1.4](https://www.w3.org/WAI/WCAG21/Understanding/character-key-shortcuts.html)). GitHub ships exactly such a switch [snippet] ([GitHub Docs](https://docs.github.com/en/account-and-profile/how-tos/account-settings/managing-accessibility-settings)).

Two refinements remain, both inferences: debounce the count announcement by about 400 to 500 ms so a screen reader is not interrupted on every keystroke, and keep options as real, tappable list items, because iOS VoiceOver users move by swiping rather than arrow keys.

### Skeletons should hide their shapes and say one thing

Adrian Roselli found that "few screen readers honor aria-busy", so skeleton shapes should be hidden from assistive technology rather than leaning on that attribute [snippet] ([Roselli](https://adrianroselli.com/2020/11/more-accessible-skeletons.html)). Chrome's guidance pairs `aria-busy` with one visually hidden status message and clears that text on completion so it is not read later [snippet] ([Chrome](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-components/skeleton)). WCAG adds that when a busy indicator disappears, "non-sighted users would be unaware of this change" ([Understanding 4.1.3](https://www.w3.org/WAI/WCAG21/Understanding/status-messages.html)).

At the last commit ATLAS's loader was `<div class="spinner" role="status" aria-label="Loading">`. It was present from page load with no text content, so it probably announced nothing. A live region announces changes to its content, and the APG notes that alerts present before the page finishes loading are not announced ([APG alert](https://www.w3.org/WAI/ARIA/apg/patterns/alert/)).

The in-progress skeleton fixes most of this. Its shapes are `aria-hidden`, it carries a visually hidden "Loading" line, and the container is `aria-busy`. It waits 200 ms before it shows, which falls inside Vercel's "short show-delay (~150 to 300 ms)" ([Vercel guidelines](https://github.com/vercel-labs/web-interface-guidelines)). It breathes by opacity over 1.2 s, the Radix pulse done on the compositor. Only a completion message is missing, and that matters only when a load is slow enough for someone to notice. A moving shimmer would add nothing for data that usually arrives from the service-worker cache.

### Sticky bars must leave room for focus

WCAG 2.4.11 names "sticky footers, sticky headers, and non-modal dialogs" as the usual culprits that hide focused items, and its passing example uses scroll padding ([Understanding 2.4.11](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html)). In ATLAS the scroll container is `<main>`, so the common `html { scroll-padding-top }` snippet does nothing there. The in-progress pass correctly sets `#main-content { scroll-padding-top: 64px }` for its 56 px phone bar.

That bar uses a fixed `height: 56px` and truncates its title with an ellipsis. Truncation is one of the limited cases WCAG 1.4.12 accepts ([Understanding 1.4.12](https://www.w3.org/WAI/WCAG21/Understanding/text-spacing.html)), but `min-block-size` would let 200% text grow the bar, as 1.4.4 expects ([Understanding 1.4.4](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html)).

Targets in bars, sheets and toasts need at least 24 by 24 CSS px under 2.5.8 ([Understanding 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)). On phones the norm is 44 px, which Vercel's guidelines also adopt ([Vercel guidelines](https://github.com/vercel-labs/web-interface-guidelines)).

### Reduced motion keeps the change and drops the travel

The motion rule for all these components is WCAG 2.3.3's: "eliminate unnecessary motion effects", with user-controlled scrolling allowed ([Understanding 2.3.3](https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions.html)). Under reduced motion the sheet fades instead of sliding, menus open without scale, skeletons stop pulsing and choreography collapses into one group fade, while a drag still follows the finger, because direct manipulation is the gesture itself. The sources do the same. Radix wraps every popover, tooltip and dialog entrance in `prefers-reduced-motion: no-preference` ([Radix Themes](https://www.npmjs.com/package/@radix-ui/themes)), and NumberFlow skips its roll under `reduce` ([NumberFlow](https://www.npmjs.com/package/number-flow)). ATLAS's committed two-block rule in `css/styles.css` already makes the device setting and the in-app switch behave identically, swapping movement for 120 to 140 ms fades. Every new component inherits it without needing its own opt-out.

## Ring-led shadows, concentric radii and tuned serif tracking cost zero frames

Static craft is where looking modern is cheapest, because none of it animates.

### Shadows lead with a 1 px ring and tint toward the ink

The 2025-2026 elevation model leads with a 1 px ring and stacks soft layers beneath it. Radix Themes 3.3.0 ships a six-step scale ([Radix Themes](https://www.npmjs.com/package/@radix-ui/themes)); three steps show the pattern:

| Step | Use | Value |
|---|---|---|
| 2 | Card at rest | `0 0 0 1px gray-a3, 0 0 0 0.5px black-a1, 0 1px 1px 0 gray-a2, 0 2px 1px -1px black-a1, 0 1px 3px 0 black-a1` |
| 4 | Popover | `0 0 0 1px gray-a3, 0 8px 40px black-a1, 0 12px 32px -16px gray-a3` |
| 6 | Dialog | Adds layers at `0 16px 64px` and `0 16px 36px -20px` |

Dark mode keeps the geometry and raises the ring to `gray-a6`, with stronger blacks. Other systems vary the recipe. **Open Props** tints every shadow toward a hue, `220 3% 15%` at about 1% strength in light and `220 40% 2%` at 25% in dark, and gives each layer a negative spread of 2 to 5 px so the shadow tucks under its edge ([Open Props](https://www.npmjs.com/package/open-props)). **Base UI** uses an editorial hard offset, `0.25rem 0.25rem 0 rgb(0 0 0 / 12%)`, and drops it in dark mode ([Base UI](https://www.npmjs.com/package/@base-ui/react)). **Josh W. Comeau** argues for one consistent light source and a shadow color matched to the hue [snippet] ([joshwcomeau.com](https://www.joshwcomeau.com/css/designing-shadows/)).

The in-progress `--shadow-raised` is three warm-tinted layers in light and a ring plus a deep drop in dark. That is already the tinted model, but with one level and no light-mode ring. A three-step scale for rest, floating and modal, with the ring first, would give sheets and popovers their own depth. The values below are illustrative: they follow Radix's ring-first geometry, tinted to ATLAS's ink `#21180F`, and reuse the existing raised layers as the middle step.

```css
:root {
  --shadow-rest:  0 0 0 1px rgb(33 24 15 / 0.06), 0 1px 2px rgb(33 24 15 / 0.05);
  --shadow-float: 0 0 0 1px rgb(33 24 15 / 0.06), 0 2px 6px rgb(33 24 15 / 0.06), 0 14px 30px -12px rgb(33 24 15 / 0.2);
  --shadow-modal: 0 0 0 1px rgb(33 24 15 / 0.06), 0 12px 48px rgb(33 24 15 / 0.12), 0 16px 36px -20px rgb(33 24 15 / 0.3);
}
```

Dark mode would raise the ring to a white alpha of about 0.06 and deepen the blacks, as Radix does. The values use plain `rgb()`, not a newer color function behind `var()`, so they also hold on old TV Chromium.

### Nested radii subtract the padding between them

Radii should nest. Apple's 2025 design system defines it plainly: "concentric shapes calculate their radius by subtracting padding from the parent's", and capsules take half the container's height ([WWDC25 session 356](https://developer.apple.com/videos/play/wwdc2025/356/)). Radix ships the same arithmetic in its switch thumb and segmented fill ([Radix Themes](https://www.npmjs.com/package/@radix-ui/themes)). ATLAS's two radius tokens already form a concentric pair: a control inset 4 px inside a 12 px card takes 12 minus 4, which is 8. The rule to hold is that anything nested at another inset computes `calc(var(--radius-card) - inset)` rather than reusing 8 or 12. Chips stay capsules at `999px`.

### Glass stays on floating chrome, never on content

Translucency belongs only on floating chrome. Apple calls Liquid Glass "a distinct functional layer for controls and navigation elements" that must stay out of the content layer ([HIG Materials](https://developer.apple.com/design/human-interface-guidelines/materials)). Kowalski's web translation is `backdrop-filter: blur(20px) saturate(180%)` with a light top edge, plus two rules: "Never stack a light translucent surface on another", and raise opacity and drop the blur under `prefers-reduced-transparency` ([apple-design](https://github.com/emilkowalski/skills/blob/main/skills/apple-design/SKILL.md)). Rauno warns that large blur values "may be slow" ([interfaces](https://github.com/raunofreiberg/interfaces/blob/main/README.md)).

ATLAS's standing avoidance of `backdrop-filter` can stay. Apple's own alternative to a solid bar is the scroll-edge effect: "Instead of applying a solid or semi-opaque background color beneath controls, use a scroll edge effect" ([HIG Layout](https://developer.apple.com/design/human-interface-guidelines/layout)). The in-progress phone bar already produces one, a hairline and a soft shadow that appear only once the heading has scrolled away.

### Serif headings tighten as they grow, and body text stays at zero

Tracking should change with size. Apple's table for New York, its serif face, tightens smoothly from body to display ([HIG Typography](https://developer.apple.com/design/human-interface-guidelines/typography)):

| Size (pt) | 15 | 17 | 20 | 28 | 36 to 48 | 72 |
|---|---|---|---|---|---|---|
| Tracking (em) | 0 | −0.004 | −0.010 | −0.012 | −0.014 | −0.016 |

At the last commit ATLAS tracked every serif heading at −0.005 em. The in-progress pass sets the 28 px page title to −0.012 em, which is the New York value, and the 20 px section headers to −0.008 em, within eye-judgment of the table's −0.010. Since ATLAS's Iowan and Palatino stack is not New York, the table is a starting point, not a target. The system sans body should stay at 0, because Apple's system fonts "support dynamic optical sizes" that merge text and display cuts ([HIG Typography](https://developer.apple.com/design/human-interface-guidelines/typography)), and hand tracking would fight them.

Rauno holds that font weight "should not change on hover or selected state to prevent layout shift" ([interfaces](https://github.com/raunofreiberg/interfaces/blob/main/README.md)). Radix allows a medium weight on the active tab but compensates with `letter-spacing: -0.01em`, so the word barely grows ([Radix Themes](https://www.npmjs.com/package/@radix-ui/themes)). ATLAS's appearance control still bolds its checked label, and either fix applies.

Wrapping and digits are mostly settled. `text-wrap: balance` on headings and `pretty` on paragraphs are in the pass, and Firefox, which lacks `pretty`, keeps its greedy wrapping. GOV.UK documents one trap: `text-wrap: balance` combined with `box-decoration-break: clone` makes focused links reflow ([govuk-frontend](https://github.com/alphagov/govuk-frontend/blob/main/packages/govuk-frontend/src/govuk/helpers/_focused.scss)). `tabular-nums` belongs on anything that counts, "particularly … when layout shifts are undesirable, like in timers" ([interfaces](https://github.com/raunofreiberg/interfaces/blob/main/README.md)), and it is also the CSS-only alternative to a NumberFlow roll.

### Outlines survive forced colors, and box shadows do not

Focus rings in 2025-2026 systems have gone back to `outline`. Radix uses `outline: 2px solid var(--focus-8)` ([Radix Themes](https://www.npmjs.com/package/@radix-ui/themes)), and Base UI a 2 px outline at a −1 px offset ([Base UI](https://www.npmjs.com/package/@base-ui/react)). GOV.UK draws its focus with `box-shadow` for some components, so it adds `outline: 3px solid transparent`, which stays invisible normally but becomes a visible outline when people override the page's colors ([govuk-frontend](https://github.com/alphagov/govuk-frontend/blob/main/packages/govuk-frontend/src/govuk/helpers/_focused.scss)).

ATLAS's global rule, a 2 px primary outline at a 2 px offset, matches the systems. The one gap is the in-progress jump menu's input. It removes its outline and shows focus only as an inset `box-shadow` underline on `.jump-field:focus-within`. Forced-colors mode drops box shadows, so in Windows high-contrast mode that field would show no focus indicator. GOV.UK's transparent outline closes the gap in one declaration: `.jump-field:focus-within { outline: 2px solid transparent; outline-offset: -2px; }`.

## What ATLAS's modern pass still needs, ranked

The ranking is this report's judgment: visible modernity per line of code, held to ATLAS's speed budget and to WCAG 2.2 AA. Every row animates only `transform` and `opacity`, or nothing at all, unless the cost column says otherwise. Rows the in-progress working tree already covers are marked, so the list doubles as a check of that pass against the sources.

| # | Upgrade | Concrete values | Build | Frame cost | Support and fallback | Status |
|---|---|---|---|---|---|---|
| 1 | Bottom-sheet primitive for phone details and pickers | 280 ms in on `(0.32, 0.72, 0, 1)`, 180 ms out, scrim `rgb(33 24 15 / 0.4)`, `85dvh`, Close and grabber at least 44 px | `<dialog>` and about 8 lines of JS; dragging on the grabber adds about 30 | Compositor | Animates in from Chrome 117, Safari 17.5 and Firefox 129; Firefox exit snaps; TV opens instantly | Not started; needs one real-iPhone test |
| 2 | Three-step elevation with a 1 px ring | `--shadow-rest`, `--shadow-float`, `--shadow-modal` above, tinted to ink | Tokens, then `node tools/design_tokens.mjs` | None | Every browser | One level exists |
| 3 | Reading progress in the phone bar on long views (Questions, guides) | 2 px bar in `--color-primary`, `scaleX` on `scroll(nearest block)` with linear timing | About 8 lines of CSS inside `@supports` | Compositor; threaded in Safari 26.4 and later | Chrome 115, Safari 26, Firefox 159; elsewhere no bar | Not started |
| 4 | Numbers that roll on a real change (tracker counts, cost totals) | 900 ms roll and 450 ms fade, direction by sign; or `tabular-nums` with a 150 ms cross-fade | Vendored NumberFlow `lite.mjs` (15.5 KB unminified, MIT), or about 10 lines | Compositor | Plain text where unsupported | Not started; never on page load |
| 5 | Rare-moment choreography (finished pathway, first saved plan, empty states) | Wave at 0, 120 and 200 ms; 500 to 600 ms entrances from 10 px; 5 items or fewer | One `--delay` per item | Compositor | Every browser with keyframes | Not started; ATLAS's reduce rules already zero the delays |
| 6 | Guard the `linear()` spring for old TVs | Define `--ease-spring` inside `@supports (transition-timing-function: linear(0, 1))`, with `cubic-bezier(0.16, 1, 0.3, 1)` as the default | A change to the token generator | None | Gives Chromium before 113 back its button and tab transitions | Open in both the commit and the working tree |
| 7 | Forced-colors focus on the jump field | `outline: 2px solid transparent; outline-offset: -2px` on `.jump-field:focus-within` | 1 line | None | Every browser | Open |
| 8 | Segmented control timing and weight | 100 to 150 ms with `--ease-draw` instead of 220 ms ease-out; constant label weight or −0.01 em compensation; outline on the checked label under `forced-colors`, where the fill disappears | A few lines of CSS | Compositor | `:has()` path already guarded by `@supports selector()` | Sliding fill in progress |
| 9 | Edge fades on horizontal scrollers (Reflect table, map) and the jump list | Fades sized to the remaining scroll, capped at 40 px | `mask-image` with two custom properties and one passive scroll listener, coalesced to `requestAnimationFrame` | Repaint of that scroller only | No fade where `mask-image` is unknown; the scrollbar stays | Not started |
| 10 | View transitions scoped and checked in JavaScript | The `swap` function above; a handful of named elements at most | About 6 lines | Compositor plus a snapshot proportional to its pixels | Scoped from Chrome 147, document-wide elsewhere, none on TV | Not started |
| 11 | Untimed inline Undo for delete and clear | Row becomes "Deleted '…' · Undo"; focus moves to Undo; polite announcement | Done with `SavedPaths.restore(entry, at)` | None | Every browser | In progress |
| 12 | Theme swap without a transition cascade | One view-transition cross-fade with element transitions held off | `theme-swap` class | One snapshot | Every browser | In progress |
| 13 | Skeleton that hides its shapes | `aria-hidden` shapes, one hidden "Loading" line, 200 ms show delay | Markup | Compositor pulse | Every browser | In progress; a completion message is optional |

Some effects stay out of the pass entirely, because the sources name them as generic tells or as costs with no benefit to the reader: fade-up reveals on scroll, hover lift or scale on cards, parallax, scroll-jacking and cursor followers, gradient orbs, glows and infinite pulses, the circle-reveal theme toggle, glass on content, bouncy springs on menus and sheets, numbers that count up on load, shimmer on cached data, and `transition: all`. Kowalski's clip-path tab color swap duplicates the tab list, marks the copy `aria-hidden` and animates `clip-path: inset()` [snippet] ([emilkowal.ski](https://emilkowal.ski/ui/the-magic-of-clip-path)). It is a tasteful alternative to row 8, but it repaints every frame, so a sliding transform is the cheaper choice for tabs people switch often.

Verification belongs to devices and people, not to this report. The repo's rule is that the agent is never the tester, so these checks are the owner's. The sheet and the reading bar need an iPhone in Safari with reduced motion both on and off, and Firefox's snapped exits should be seen and accepted on purpose rather than discovered later. A Chromium 79 to 94 TV, or an emulated old Chromium, should confirm that row 6 restores transitions and that nothing renders inline by mistake. NVDA and VoiceOver should each hear "Deleted …" and the loading line exactly once. And the INP, CLS and frame-pacing observers this project already uses should show each new interaction under 200 ms, no new layout shift, and frames of 16.7 ms or less at a 4x CPU slowdown.

## Conclusion

In 2023, a crafted web interface needed a motion library, a portal system and a focus-trap package. By December 2026, `<dialog>`, `@starting-style`, view transitions, scroll timelines and `linear()` do that work at zero bytes, and every source that ships polished UI has responded by animating less, not more. So effects no longer separate crafted motion from generic motion. Three things do: frequency discipline (nothing on keyboard or hundred-times-a-day actions), asymmetry (exits about half as long as entrances, feedback instant, decoration soft) and small deltas (4 px and 0.97, not 20 px and 0.8). Those are numbers, so they can live as tokens and be checked like any other value rule in this repo, and so can the anti-list. The compatibility risk has also turned around. A new feature missing from an old engine degrades quietly; the real breakage comes from writing new syntax in shapes old engines reject, such as a new function through `var()` or `allow-discrete` inside a shorthand. A lint rule for those patterns is worth more than any polyfill.

For ATLAS, the most modern change available turned out to be the most humane one. Replacing a blocking `confirm()` with an untimed inline Undo is the pattern current products use. It is stricter about WCAG than the timed toasts most libraries ship, and it leaves people in charge of their own plans. The in-progress pass already made that change. What remains open is empirical, and only the owner can answer it on real devices: whether a bottom-anchored top-layer sheet behaves beside Safari's toolbar, whether screen readers voice ATLAS's status captions once and on time, and whether Firefox's snapped exits feel acceptable or abrupt in use.
