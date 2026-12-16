# Crafted dynamic effects and static craft: a catalogue with shipped values (as of 2026-12-16)

Scope note for the report writer. Earlier ATLAS research already covers Vercel's Web Interface Guidelines, Emil Kowalski's STANDARDS.md, Sonner, Vaul, cmdk, Radix color and type scales, Material 3 / Carbon motion tokens and the frontend-design skill's slop tells. This file adds new sources and new numbers only.

How the values were read. In this session the network allowed GitHub raw files, the npm registry and developer.apple.com, and refused the authors' own sites (emilkowal.ski, rauno.me, joshwcomeau.com, rsms.me, webkit.org, developer.chrome.com, vercel.com, linear.app, benji.org, drafts.csswg.org, cdn.jsdelivr.net). So most [verified] values come from:
- shipped package files pulled with `npm pack`: @radix-ui/themes 3.3.0, @base-ui/react 1.9.0, number-flow 0.6.2, tw-animate-css 1.5.0 and open-props 1.7.23;
- GitHub raw files: Emil Kowalski's `skills` repo, Rauno Freiberg's `interfaces` repo, `next-themes`, `govuk-frontend`, and `rsms/inter` at tag v3.19;
- Apple's HIG JSON and the WWDC25 session page.

Tags: **[verified]** means I read the primary file. **[snippet]** means the claim came only from a search summary. **[secondary]** means a third party described it.

ATLAS column key. **CSS** means plain CSS. **CSS+JS(n)** means CSS plus about n lines of vanilla JS. **dep** means a small library would have to be vendored (ATLAS has no build step).

---

## Q1. Which sites, apps and design engineers are held up for tasteful motion and craft in 2025-2026, and what do they actually ship?

### Takeaway
The open, inspectable craft of 2025-2026 sits in a few places: component systems that ship their CSS (Radix Themes, Base UI), small single-purpose libraries (NumberFlow, Open Props), and design engineers who now publish their rules as agent skills. Emil Kowalski's `skills` repo is the densest new primary source. Two platform sources add more: Apple's 2025 design system (concentricity, scroll-edge effects, tracking tables) and Linear's March 2026 "calmer interface" refresh. The polished product sites themselves (Linear, Vercel, Stripe, Raycast, Arc, Family, Things) could not be read directly in this session, so their exact values stay unverified.

### Cited Findings
- **Emil Kowalski (ex-Vercel and Linear) now publishes his motion method as a set of agent skills.** The skills are `remove-animations`, `choreograph`, `find-animation-opportunities`, `apple-design`, `interrupt-ui` and `animation-vocabulary`, and the repo README says they are "based on my years of experience working at companies like Vercel and Linear" [verified] — [emilkowalski/skills README](https://github.com/emilkowalski/skills/blob/main/README.md). The repo cites WWDC 2026 material, so it is current to 2026 [verified] — [apple-design SKILL.md](https://github.com/emilkowalski/skills/blob/main/skills/apple-design/SKILL.md).
- **Rauno Freiberg's `interfaces` repo is the earlier, personal version of the web interface guidelines.** It holds motion rules not covered earlier, for example: "the native macOS right click menu only animates out, not in, due to the frequent usage of it" [verified] — [raunofreiberg/interfaces README](https://github.com/raunofreiberg/interfaces/blob/main/README.md). (No date in the file; the footnotes mention 2023, so treat it as 2023-era.)
- **Radix Themes 3.3.0 ships its whole motion and elevation system as plain CSS.** That includes a 6-step shadow scale for light and dark, side-aware popover entrances and a pure-CSS sliding segmented indicator [verified] — [@radix-ui/themes on npm](https://www.npmjs.com/package/@radix-ui/themes) (read from `styles.css` and `tokens/base.css` in the 3.3.0 tarball).
- **Base UI 1.9.0, an unstyled component library, documents its effects as CSS variables plus small CSS demos.** (That its authors include former Radix maintainers is background knowledge, not checked here.) Examples: `--active-tab-left`, `--active-tab-width`, `--accordion-panel-height`, `--scroll-area-overflow-y-start`, `--toast-index`, and `[data-starting-style]` / `[data-ending-style]` [verified] — [@base-ui/react on npm](https://www.npmjs.com/package/@base-ui/react) (files `docs/react/components/{tabs,accordion,scroll-area,popover,toast}.md`); docs at [base-ui.com](https://base-ui.com/react/components/tabs).
- **NumberFlow (Maxwell Barvian) is the reference "number changes" effect.** It is a framework-free custom element (`customElements.define` in `dist/lite.mjs`, 15.5 KB unminified ESM, MIT, one tiny dependency) [verified] — [number-flow on npm](https://www.npmjs.com/package/number-flow), [GitHub](https://github.com/barvian/number-flow).
- **Apple's WWDC25 "Get to know the new design system" (session 356) defines concentricity and scroll-edge effects.** Quote: "fixed shapes have a constant corner radius. Capsules use a radius that's half the height of the container. And concentric shapes calculate their radius by subtracting padding from the parent's" [verified] — [WWDC25 session 356](https://developer.apple.com/videos/play/wwdc2025/356/).
- **Linear's "A calmer interface for a product in motion" (Charlie Aufmann and Maxime Heckel, 2026-03-12) dims navigation chrome so content leads.** It says the interface is "a few notches dimmer, allowing the main content area … to take precedence". It also mentions compact icon-only tab pills, softened borders, and that "going too warm risks looking muddy" [snippet] — [Linear: behind the latest design refresh](https://linear.app/now/behind-the-latest-design-refresh); [changelog 2026-03-12](https://linear.app/changelog/2026-03-12-ui-refresh).
- **GOV.UK Frontend still ships the most robust focus treatment in the open.** Details are in Q3 [verified] — [govuk-frontend `_focused.scss`](https://github.com/alphagov/govuk-frontend/blob/main/packages/govuk-frontend/src/govuk/helpers/_focused.scss).
- **Family (Benji Taylor):** the "Family Values" essay (benji.org/family-values) could not be opened. A third-party agent skill summarises it as three pillars: Simplicity, then Fluidity, then Delight. It says an element in both states "must visually travel between them", numbers "count, flip, or morph", and trays are for transient actions [secondary] — [family-taste skill listing](https://tessl.io/registry/skills/github/cristicretu/family-taste-skill/design-with-taste/review).
- **Emil's "The Magic of Clip Path"** describes the color-swap tab technique: duplicate the tab list, style the copy as active, and animate the copy's `clip-path: inset()` to the new tab [snippet] — [emilkowal.ski](https://emilkowal.ski/ui/the-magic-of-clip-path). Ana Tudor (Frontend Masters) argues the same effect can be done without duplicating content [snippet] — [Frontend Masters: split effects with no content duplication](https://frontendmasters.com/blog/split-effects-with-no-content-duplication).

### Inferences
- The best primary sources for exact numbers in 2026 are package tarballs and agent-skill repos, not marketing sites. Marketing sites are minified, client-rendered and often blocked to scrapers.
- Base UI and Radix Themes converge on one model: the component system measures, CSS animates, and JS only writes CSS variables. That model fits ATLAS's vanilla stack directly.

### Gaps
- Exact shipped CSS of Linear, Vercel (Geist "materials"), Stripe, Raycast, Arc, Things, Read.cv and paco.me was not read. Their hosts were blocked, and search snippets carried no values.
- Josh W. Comeau's 2025-2026 posts were not readable. His shadow article's numbers are in Q3 as [snippet] only.

---

## Q2. The effect catalogue: trigger, property, duration, easing, distance, stagger, interruptibility, reduced motion

### Takeaway
Shipped values cluster tightly:
- **Durations:** press feedback 100-160 ms; tooltips and popovers 100-200 ms; segmented and tab indicators 100-150 ms; accordion height 150-200 ms; dialogs 200 ms in and 100 ms out; toasts 400-500 ms; numbers 900 ms (transform) with a 450 ms fade.
- **Distances:** small, 4-5 px plus a scale of 0.97-0.98.
- **Curves:** strong ease-outs, `cubic-bezier(0.16,1,0.3,1)` (Radix), `(0.22,1,0.36,1)` (Base UI toast) and `(0.23,1,0.32,1)` (Emil), plus ease-in-out-sine for things that move between two resting places (indicators, switch thumbs).
- **Reduced motion:** entrances are wrapped in `prefers-reduced-motion: no-preference`, and the reduced fallback keeps opacity but drops movement and stagger.

Almost all of it can be done in plain CSS or CSS plus a few lines of JS.

### Cited Findings

#### E1. Sliding segmented-control / tab indicator
- **Radix Themes segmented control, pure CSS** [verified] — [@radix-ui/themes 3.3.0 `styles.css`](https://www.npmjs.com/package/@radix-ui/themes):
  - **Trigger:** a radio item becomes `data-state='on'`.
  - **Mechanics:** the indicator is a sibling placed after the items. Its width comes from counting siblings: `.rt-SegmentedControlIndicator:where(:nth-child(3)) { width: calc(100% / 2) }` and so on up to 10 items. Its position comes from `:where(.rt-SegmentedControlItem[data-state='on']:nth-child(1)) ~ .rt-SegmentedControlIndicator { transform: translateX(0%) }`, with 100% steps per index.
  - **Property:** `transform`.
  - **Duration:** `--segmented-control-transition-duration: 100ms`.
  - **Easing:** `cubic-bezier(0.445, 0.05, 0.55, 0.95)` (sine in-out, which suits travel between two rests).
  - **Fill:** the indicator's `::before` sits at `inset: 1px`, with `border-radius: max(0.5px, calc(var(--segmented-control-border-radius) - 1px))`, a concentric radius.
  - **Separators:** item separators switch with `transition-duration: 0ms`, and labels fade with `opacity calc(0.8 * duration)`.
  - **ATLAS:** CSS. It works with `<input type=radio>` + `:checked ~ .indicator`, with no JS.
- **Base UI Tabs indicator, measured** [verified] — [@base-ui/react 1.9.0 `docs/react/components/tabs.md`](https://www.npmjs.com/package/@base-ui/react):
  - **CSS:** `translate: var(--active-tab-left); width: var(--active-tab-width); transition-property: translate, width; transition-duration: 150ms; transition-timing-function: ease-in-out`. The library writes `--active-tab-left/top/right/width/height` [verified in the package JS].
  - **Interruptible:** yes, because CSS transitions retarget from the current value.
  - **Focus:** `outline: 2px solid oklch(14.5% 0 0deg); outline-offset: -1px`, white in dark mode.
  - **ATLAS:** CSS+JS(6): on click, set the two custom properties from `tab.offsetLeft` / `offsetWidth`. Note that animating `width` is a layout property. It is acceptable on one small element, but `scale` is the compositor-only alternative.
- **Selected-label treatment, a disagreement:**
  - Radix Tabs make the active label `font-weight: var(--font-weight-medium)` and compensate with `--tab-active-letter-spacing: -0.01em` (inactive `0em`), so the bolder word barely grows [verified] — [@radix-ui/themes](https://www.npmjs.com/package/@radix-ui/themes).
  - Rauno says "Font weight should not change on hover or selected state to prevent layout shift" [verified] — [raunofreiberg/interfaces](https://github.com/raunofreiberg/interfaces/blob/main/README.md).
- **Clip-path color swap:** a duplicate active list, clipped with `clip-path: inset()` animated to the new tab [snippet] — [Emil Kowalski, The Magic of Clip Path](https://emilkowal.ski/ui/the-magic-of-clip-path). The duplicate copy must be `aria-hidden` [snippet] — [Frontend Masters](https://frontendmasters.com/blog/?p=3103). **ATLAS:** CSS+JS(8).

#### E2. Accordion / disclosure / expanding panel
- **Base UI Accordion panel** [verified] — [@base-ui/react `accordion.md`](https://www.npmjs.com/package/@base-ui/react):
  - **Panel:** `height: var(--accordion-panel-height); transition: height 150ms ease-out;` with `&[data-starting-style], &[data-ending-style] { height: 0 }`.
  - **Icon:** a plus sign that rotates to an x: `transition: transform 100ms ease-out; [data-panel-open] > & { transform: rotate(45deg) }`.
  - So the icon (100 ms) finishes before the panel (150 ms).
- **shadcn/ui's default (via tw-animate-css 1.5.0):** `--animate-accordion-down: accordion-down var(--tw-duration, .2s) ease-out` [verified] — [tw-animate-css on npm](https://www.npmjs.com/package/tw-animate-css).
- **ATLAS:** CSS on `<details>` with `interpolate-size: allow-keywords` and `::details-content` (support was covered in earlier notes). In browsers without it, the panel simply snaps open, which is the right fallback. Reduced motion: `transition-duration: 0s`.

#### E3. Popover, dropdown and tooltip entrance
- **Radix Themes** [verified] — [@radix-ui/themes](https://www.npmjs.com/package/@radix-ui/themes):
  - **Scope:** everything sits inside `@media (prefers-reduced-motion: no-preference)`, so reduced motion gets no animation.
  - **Timing:** `.rt-PopperContent { animation-timing-function: cubic-bezier(0.16, 1, 0.3, 1) }`, and open state `animation-duration: 160ms`.
  - **Direction:** the animation names depend on `data-side`, e.g. `animation-name: rt-slide-from-top, rt-fade-in`.
  - **Keyframes:** `@keyframes rt-slide-from-top { from { transform: translateY(4px) scale(0.97) } to { transform: translateY(0) scale(1) } }`.
  - **Distance:** 4 px plus scale 0.97. Tooltips use the same keyframes on `data-state='delayed-open'`.
- **Base UI Popover** [verified] — [@base-ui/react `popover.md`](https://www.npmjs.com/package/@base-ui/react):
  - **CSS:** `transform-origin: var(--transform-origin); transition: transform 100ms ease-out, opacity 100ms ease-out;` with `&[data-starting-style], &[data-ending-style] { opacity: 0; transform: scale(0.98) }`.
  - **Elevation:** a hard offset shadow, `box-shadow: 0.25rem 0.25rem 0 rgb(0 0 0 / 12%)`, set to `none` in dark mode.
- **tw-animate-css default (what shadcn and most AI-generated apps inherit):** `--animate-in: enter var(--tw-duration, .15s) var(--tw-ease, ease)` [verified] — [tw-animate-css](https://www.npmjs.com/package/tw-animate-css).
- **Rauno:** "Don't animate dialog scale in from 0 → 1, fade opacity and scale from ~0.8" [verified] — [interfaces](https://github.com/raunofreiberg/interfaces/blob/main/README.md). (Radix and Base UI now start from 0.97-0.98, much subtler than 0.8.)
- **ATLAS:** CSS with `popover` + `@starting-style`, origin set to the trigger side.

#### E4. Dialog / sheet
- **Radix Themes dialog** [verified] — [@radix-ui/themes](https://www.npmjs.com/package/@radix-ui/themes):
  - **Enter:** `rt-dialog-content-show 200ms cubic-bezier(0.16, 1, 0.3, 1)`, from `opacity: 0; transform: translateY(5px) scale(0.97)`.
  - **Exit:** `rt-dialog-content-hide 100ms`, to `opacity: 0; transform: translateY(5px) scale(0.99)`. The exit is half the enter and moves less.
  - **Overlay:** the scrim is the overlay's `::before`, which fades in with `rt-fade-in 200ms` and out with `rt-fade-out 160ms` on the same curve. On close, the overlay element itself runs a 160 ms "no-op" animation (`rt-dialog-overlay-no-op`, opacity 1 to 1), which keeps it mounted while the scrim fades.
  - **Overlay colour:** `--color-overlay: var(--black-a6)` (light) or `var(--black-a8)` (dark).
  - **Reduced motion:** all of it is gated behind `prefers-reduced-motion: no-preference`.
- **Emil's duration budget** [verified] — [find-animation-opportunities SKILL.md](https://github.com/emilkowalski/skills/blob/main/skills/find-animation-opportunities/SKILL.md):

  | Effect | Duration |
  |---|---|
  | Press feedback | 100-160 ms |
  | Tooltips, small popovers | 125-200 ms |
  | Dropdowns, selects | 150-250 ms |
  | Modals, drawers | 200-500 ms |

  UI animation otherwise stays under 300 ms.
- **ATLAS:** CSS (`<dialog>` + `@starting-style` + `transition-behavior: allow-discrete`).

#### E5. Toast stack (Base UI, beyond the Sonner values covered earlier)
- **Values** [verified] — [@base-ui/react `toast.md`](https://www.npmjs.com/package/@base-ui/react):

  | Part | Value |
  |---|---|
  | Main transition | `transform 0.5s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.5s, height 0.15s` |
  | Stacked depth | `--scale: calc(max(0, 1 - (var(--toast-index) * 0.1)))` (each toast behind shrinks 10%) |
  | Peek / gap | `--peek: 0.75rem`, `--gap: 0.75rem` |
  | Enter and exit | from and to `translateY(150%)` |
  | Swipe exits | keep the swipe direction, e.g. `translateX(calc(var(--toast-swipe-movement-x) + 150%))` |
  | Content behind front toast | `opacity: 0` via `transition: opacity 0.25s cubic-bezier(0.22, 1, 0.36, 1)` |

- **ATLAS:** CSS+JS(15) if ATLAS ever stacks toasts. A single toast needs only CSS.

#### E6. Number / progress changes
- **NumberFlow defaults** [verified] — [number-flow 0.6.2 `dist/lite.mjs`](https://www.npmjs.com/package/number-flow):
  - **Digit roll:** `transformTiming: { duration: 900, easing: "linear(0,.005,.019,.039,.066,…,.9988,.9989,1)" }`, a spring-shaped curve approximated with `linear()`, no overshoot.
  - **Spin:** `spinTiming` defaults to `transformTiming`.
  - **Fade:** `opacityTiming: { duration: 450, easing: "ease-out" }`.
  - **Direction:** `trend: (prev, next) => Math.sign(next - prev)`, so digits roll up on increase and down on decrease.
  - **Reduced motion:** `respectMotionPreference: true` by default, which skips the animation under `prefers-reduced-motion: reduce`. It also animates only when `document.visibilityState === "visible"`.
- **Emil's rule:** numbers animate only "a real change in value (e.g. a number ticking from old to new on user action)". "Numbers that count up on page load rather than on a change" are on his deletion list [verified] — [remove-animations SKILL.md](https://github.com/emilkowalski/skills/blob/main/skills/remove-animations/SKILL.md).
- **Rauno:** use `font-variant-numeric: tabular-nums` "particularly in tables or when layout shifts are undesirable, like in timers" [verified] — [interfaces](https://github.com/raunofreiberg/interfaces/blob/main/README.md).
- **ATLAS:** dep (vendor `lite.mjs` as an ES module; no build needed), or CSS+JS(10). A CSS-only fallback is `tabular-nums` plus a 150 ms opacity cross-fade of the changed digit.

#### E7. Scroll-container edge fades (overflow hint)
- **Base UI ScrollArea mask** [verified] — [@base-ui/react `scroll-area.md`](https://www.npmjs.com/package/@base-ui/react):
  - **CSS:** `mask-image: linear-gradient(to bottom, transparent 0, black min(40px, var(--scroll-area-overflow-y-start)), black calc(100% - min(40px, var(--scroll-area-overflow-y-end, 40px))), transparent 100%)`.
  - **Effect:** each fade grows with how far you can still scroll that way, up to 40 px, and is 0 when you are at that edge. No fade appears where there is nothing to reveal.
  - **Scrollbar:** `opacity: 0; transition: opacity 150ms`, and `&[data-scrolling] { opacity: 1; transition-duration: 0ms }`. It appears instantly and fades out softly.
- **ATLAS:** CSS+JS(6) (a passive `scroll` listener writing two custom properties with `scrollTop` / `scrollHeight - clientHeight - scrollTop`). Good for horizontal chip rails and long sheets.

#### E8. Sticky header that changes on scroll
- **Chrome's "Shrinking header on scroll" guide:** `animation-timeline: scroll(); animation-range: 0px 150px;` shrinks a header from 200 px to 50 px over the first 150 px of scroll. Content gets `padding-top` equal to the initial height, and `scroll-padding-top` the sticky height. Guard with `@supports ((animation-timeline: scroll()) and (animation-range: 0% 100%))` [snippet] — [Chrome modern web guidance](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-atoms/shrinking-header-on-scroll). Bramus's demo adds a shadow that appears over the same `0 150px` range [snippet] — [scroll-driven-animations.style](https://scroll-driven-animations.style/demos/shrinking-header-shadow/css).
- **Apple scroll-edge effect:** "Scroll edge effects reinforce that boundary, replacing hard dividers with subtle blur… They don't block or darken like overlays… shouldn't be used where there aren't any floating UI elements." There are two styles, soft and hard (hard mostly on macOS). "Apply one scroll edge effect per view" [verified] — [WWDC25 session 356](https://developer.apple.com/videos/play/wwdc2025/356/). The HIG layout page adds: "Instead of applying a solid or semi-opaque background color beneath controls, use a scroll edge effect" [verified] — [HIG Layout](https://developer.apple.com/design/human-interface-guidelines/layout).
- **Emil's web translation:** "Instead of a 1px border under a sticky header, fade a small blur/gradient mask where content meets floating chrome — only where floating UI actually overlaps content" [verified] — [apple-design SKILL.md](https://github.com/emilkowalski/skills/blob/main/skills/apple-design/SKILL.md).
- **ATLAS:** CSS (a scroll-driven animation of a hairline or shadow opacity from 0 to 1 over `0 24px`; static fallback is a hairline that is always on). Avoid animating header height on phones, because it moves the content the reader is tracking (inference).

#### E9. Hover and press feedback
- **Press:**
  - "Pressable elements with no `:active` state → `transform: scale(0.97)` with `transition: transform 160ms var(--ease-out)` (subtle: 0.95–0.98)", where `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` [verified] — [find-animation-opportunities](https://github.com/emilkowalski/skills/blob/main/skills/find-animation-opportunities/SKILL.md).
  - The apple-design skill gives `scale(0.97)`, `transition: transform 100ms ease-out`, highlighting on touch-down and committing on touch-up with about 10 px of hysteresis [verified] — [apple-design](https://github.com/emilkowalski/skills/blob/main/skills/apple-design/SKILL.md).
  - Rauno: "Don't scale buttons on press from 1 → 0.8, but ~0.96, ~0.9" [verified] — [interfaces](https://github.com/raunofreiberg/interfaces/blob/main/README.md).
- **Hover:**
  - Gate hover behind `@media (hover: hover)` so touch presses don't flash it [verified] — [interfaces](https://github.com/raunofreiberg/interfaces/blob/main/README.md). Base UI's demos do the same: `@media (hover: hover) { &:hover {…} }` [verified] — [@base-ui/react docs](https://www.npmjs.com/package/@base-ui/react).
  - Frequent hovers are reduced to "Color/opacity change only, ≤150ms" [verified] — [remove-animations](https://github.com/emilkowalski/skills/blob/main/skills/remove-animations/SKILL.md).
- **Radix Themes card press:** the card swaps `box-shadow` to `--base-card-surface-active-box-shadow` on `:active` (shadow change, no transform) [verified] — [@radix-ui/themes](https://www.npmjs.com/package/@radix-ui/themes). Its common control transitions are `box-shadow 120ms`, `background-color 100ms` and `transition-duration: 40ms` for fast color swaps [verified].
- **ATLAS:** CSS.

#### E10. Hold-to-confirm (destructive actions)
- `clip-path: inset(0 100% 0 0)` overlay, "2s linear on press, 200ms `var(--ease-out)` snap-back on release" [verified] — [find-animation-opportunities](https://github.com/emilkowalski/skills/blob/main/skills/find-animation-opportunities/SKILL.md).
- **ATLAS:** CSS+JS(8) (pointerdown/up toggles a class; `transitionend` commits). Probably not needed in ATLAS.

#### E11. Switch / toggle thumb
- Radix: `transition: transform 140ms cubic-bezier(0.45, 0.05, 0.55, 0.95), box-shadow 140ms ease-in-out`. The thumb `border-radius: calc(var(--switch-border-radius) - var(--switch-thumb-inset))` is concentric [verified] — [@radix-ui/themes](https://www.npmjs.com/package/@radix-ui/themes).
- **ATLAS:** CSS.

#### E12. Theme switching
- **next-themes `disableTransitionOnChange`:**
  1. Inject `<style>*,*::before,*::after{transition:none!important}</style>`.
  2. Switch the theme.
  3. Force a restyle with `window.getComputedStyle(document.body)`.
  4. Remove the style after `setTimeout(…, 1)`.

  [verified] — [next-themes `index.tsx`](https://github.com/pacocoursey/next-themes/blob/main/next-themes/src/index.tsx).
- Rauno: "Switching themes should not trigger transitions and animations on elements", because hover transitions otherwise all fire at once [verified] — [interfaces](https://github.com/raunofreiberg/interfaces/blob/main/README.md).
- **ATLAS:** CSS+JS(6). This is the opposite of the trendy view-transition "circle reveal" theme toggle.

#### E13. Loading to filled (skeletons, spinners)
- Radix skeleton: `animation: rt-skeleton-pulse 1000ms infinite alternate-reverse`, from `background-color: var(--gray-a3)` to `var(--gray-a4)`. It is a slow color pulse, not a moving shimmer [verified] — [@radix-ui/themes](https://www.npmjs.com/package/@radix-ui/themes).
- Emil deletes "Spinners on operations that resolve in under 300ms — the flash reads as a glitch" and "Skeleton shimmer on content that loads in under 300ms" [verified] — [remove-animations](https://github.com/emilkowalski/skills/blob/main/skills/remove-animations/SKILL.md).
- **ATLAS:** CSS. ATLAS data is local, so most views should render filled with no skeleton at all.

#### E14. Choreography: stagger, direction, exits (new numbers beyond STANDARDS.md)
- **Stagger budgets** [verified] — [choreograph SKILL.md](https://github.com/emilkowalski/skills/blob/main/skills/choreograph/SKILL.md):
  - Product UI: "30–80ms between items, with the total under ~300ms… Never let item 20 wait 20× the delay."
  - Marketing or first-run: "100–150ms steps on 0.5–0.6s entrances."
  - "Uniform stagger is forbidden." "One entrance per container": never animate a parent's entrance *and* stagger its children.
- **Recipe** [verified] — [choreograph RECIPES.md](https://github.com/emilkowalski/skills/blob/main/skills/choreograph/RECIPES.md):
  - **Wave:** title and first paragraph at 0 ms, support at 120 ms, CTAs at 200 ms; `animation: enter 0.6s ease both` from `translateY(10px)`; the gaps shrink so it reads as a wave.
  - **Long lists:** "give items beyond the first 5 the same delay as the 5th."
  - **Duration scaled by change size:** `clamp(0.15s, Δheight/500, 0.27s)`.
  - **Swapping views:** for small containers, swap a 110% slide "for a crossfade with an 8px shift and a light blur."
  - **Cause and effect:** a checkbox draws in 0.6 s `cubic-bezier(0.645,0.045,0.355,1)`, then the checkmark draws in 0.4 s starting at 0.5 s, just before the square ends.
- **Direction and exits:** "Forward moves content to the left (new content enters from the right). Back moves it to the right." "Exits are simultaneous, shorter and simpler. Don't reverse-stagger." An element that leaves "must stop taking up space immediately" so siblings close the gap while it fades [verified] — [choreograph](https://github.com/emilkowalski/skills/blob/main/skills/choreograph/SKILL.md).
- **Reduced motion:** "Collapse the choreography; don't just shorten it… drop the delays and the movement, keep the opacity, and let the group appear together." [verified] — [choreograph](https://github.com/emilkowalski/skills/blob/main/skills/choreograph/SKILL.md).
- **Attention loops:** first run after about 2.5 s, repeat rarely (`repeatDelay` about 6 s), stop while the user interacts [verified] — same source.
- **ATLAS:** CSS (a per-item `--delay` custom property, `animation-fill-mode: both`).

#### E15. Springs, gestures and rubber-banding (for sheets and drag)
- **Apple's damping / response pairs, as relayed by Emil:** move or reposition 1.0 / 0.4 s; rotation 0.8 / 0.4 s; drawer or sheet 0.8 / 0.3 s. "Start most UI at damping 1.0", and add bounce (about 0.8) "only when the gesture itself carried momentum" [verified as Emil's text; Apple's original not re-read] — [apple-design](https://github.com/emilkowalski/skills/blob/main/skills/apple-design/SKILL.md).
- **Rubber-band:** `(overshoot * dimension * 0.55) / (dimension + 0.55 * |overshoot|)`.
- **Momentum projection:** deceleration rate 0.998 (normal) or 0.99 (snappier).
- **Velocity dismissal:** `|distance|/elapsedMs > ~0.11`.
- **Drag hysteresis:** about 10 px.

  The last four come from [apple-design](https://github.com/emilkowalski/skills/blob/main/skills/apple-design/SKILL.md) and [find-animation-opportunities](https://github.com/emilkowalski/skills/blob/main/skills/find-animation-opportunities/SKILL.md) [verified].
- **CSS-only springs via `linear()` (Open Props 1.7.23):**
  - `--ease-spring-1: linear(0,0.006,0.025 2.8%,0.101 6.1%,0.539 18.9%,0.721 25.3%,0.849 31.5%,0.937 38.1%,0.968 41.8%,0.991 45.7%,1.006 50.1%,1.015 55%,1.017 63.9%,1.001)`, which overshoots only to 1.017.
  - Steps 2-5 overshoot to about 1.07, 1.16, 1.22 and 1.26.
  - Plain ease-outs: `--ease-out-3: cubic-bezier(0,0,.3,1)`, `--ease-out-5: cubic-bezier(0,0,0,1)`.

  [verified] — [open-props `easings.min.css`](https://www.npmjs.com/package/open-props).
- **ATLAS:** CSS for the curves; CSS+JS(30) for a draggable bottom sheet.

#### E16. Interruptibility
- Emil's interrupt-ui diagnosis: "A drawer stops dead when you let go or grab it | A fixed duration that starts from zero speed | A spring that starts from the current position and velocity". Clicks lost during a 200 ms close are fixed with `pointer-events: none` on close [verified] — [interrupt-ui SKILL.md](https://github.com/emilkowalski/skills/blob/main/skills/interrupt-ui/SKILL.md).
- Apple HIG: "Let people cancel motion… don't make people wait for an animation to complete before they can do anything" [verified] — [HIG Motion](https://developer.apple.com/design/human-interface-guidelines/motion).
- **ATLAS:** prefer CSS transitions (they retarget) over keyframe animations for anything a user can re-trigger.

### Inferences
- **The shipped curve family for entrances** is "fast-out, long-settle": `cubic-bezier(0.16,1,0.3,1)`, `(0.22,1,0.36,1)` and `(0.23,1,0.32,1)` are all close to expo/quint-out. For two-rest travel (indicators, thumbs) the systems switch to sine in-out `(0.445,0.05,0.55,0.95)`. ATLAS could carry exactly two curves: `--ease-out` for entrances and `--ease-move` for travel.
- **Exits are roughly half the entrance** (Radix 200 / 100 ms; Base UI scrollbar 0 ms in / 150 ms out, inverted because appearing is feedback). A rule for ATLAS: feedback appears instantly or fast; decoration leaves softly.
- **Suggested ATLAS starting values** (inference, combining the verified sources above):

  | Use | Value |
  |---|---|
  | Press | `scale(.97)`, 120 ms, `--ease-out: cubic-bezier(.23,1,.32,1)` |
  | Popover / tooltip | 160 ms, from `translateY(4px) scale(.97)` + opacity |
  | Dialog / sheet | 200 ms in, 100-120 ms out |
  | Tab indicator | 150 ms `--ease-move: cubic-bezier(.445,.05,.55,.95)` |
  | Accordion | 150-200 ms ease-out height, icon rotate 100 ms |
  | Stagger | ≤ 40 ms × 5 items, only on first-visit views |
  | Reduced motion | keep 150 ms opacity, drop transforms and delays |

### Gaps
- No primary source gave Linear's, Vercel's or Stripe's shipped durations for page transitions or sticky headers. The Chrome header guide's numbers are [snippet].
- Whether the Radix segmented indicator's transition is suppressed under reduced motion was not checked (only the popover, tooltip and dialog blocks were confirmed gated).

---

## Q3. Static craft that reads as modern without motion: depth, surfaces, radii, focus, typography

### Takeaway
"Modern" static craft in 2025-2026 is:
- **Hairline plus layered shadow:** a 1 px alpha ring as the first shadow layer, then 2-4 soft layers. Dark mode uses stronger black alphas and a lighter ring.
- **Concentric radii:** inner = outer − padding; capsules = height/2.
- **Translucency only on floating chrome**, never on content.
- **Size-dependent tracking:** small text slightly positive, display text negative. Serif display in Apple's New York tightens to about −0.012 to −0.016 em between 28 and 72 pt.
- **Robust focus rings:** a transparent outline for forced colors plus a two-tone ring.

### Cited Findings

#### Shadows and elevation
- **Radix Themes 3.3.0 light-theme scale** [verified] — [@radix-ui/themes `tokens/base.css`](https://www.npmjs.com/package/@radix-ui/themes):
  - `--shadow-1: inset 0 0 0 1px var(--gray-a5), inset 0 1.5px 2px 0 var(--gray-a2), inset 0 1.5px 2px 0 var(--black-a2)` (a recessed field)
  - `--shadow-2: 0 0 0 1px var(--gray-a3), 0 0 0 0.5px var(--black-a1), 0 1px 1px 0 var(--gray-a2), 0 2px 1px -1px var(--black-a1), 0 1px 3px 0 var(--black-a1)` (a card at rest)
  - `--shadow-3: 0 0 0 1px var(--gray-a3), 0 2px 3px -2px var(--gray-a3), 0 3px 12px -4px var(--black-a2), 0 4px 16px -8px var(--black-a2)`
  - `--shadow-4: 0 0 0 1px var(--gray-a3), 0 8px 40px var(--black-a1), 0 12px 32px -16px var(--gray-a3)` (popover)
  - `--shadow-5: 0 0 0 1px var(--gray-a3), 0 12px 60px var(--black-a3), 0 12px 32px -16px var(--gray-a5)`
  - `--shadow-6: 0 0 0 1px var(--gray-a3), 0 12px 60px var(--black-a3), 0 16px 64px var(--gray-a2), 0 16px 36px -20px var(--gray-a7)` (dialog)
- **Radix dark-theme scale:** the same geometry with the ring raised to `gray-a6` and blacks raised, e.g. `--shadow-2: 0 0 0 1px var(--gray-a6), 0 0 0 0.5px var(--black-a3), 0 1px 1px 0 var(--black-a6), 0 2px 1px -1px var(--black-a6), 0 1px 3px 0 var(--black-a5)`. Newer browsers get the ring as `color-mix(in oklab, var(--gray-a3), var(--gray-3) 25%)` [verified] — same file.
- **Open Props 1.7.23 shadows** [verified] — [open-props `shadows.min.css`](https://www.npmjs.com/package/open-props):
  - Shadows are tinted by `--shadow-color: 220 3% 15%` at `--shadow-strength: 1%` in light, and `220 40% 2%` at `25%` in dark. Per-layer strength steps up +2% … +9%.
  - `--shadow-2: 0 3px 5px -2px hsl(var(--shadow-color)/var(--shadow-strength-4)), 0 7px 14px -5px hsl(var(--shadow-color)/var(--shadow-strength-6))`
  - `--shadow-6` has 7 layers ending at `0 100px 80px -2px`.
  - Each level uses negative spread (−2 to −5 px) so the shadow tucks under the edge.
- **Base UI demos use an editorial hard offset shadow** `0.25rem 0.25rem 0 rgb(0 0 0 / 12%)` in light mode and `none` in dark [verified] — [@base-ui/react popover/toast docs](https://www.npmjs.com/package/@base-ui/react).
- **Josh W. Comeau, "Designing Beautiful Shadows in CSS"** (2021-09-13, updated 2026-04-27): layered shadows with a consistent light source and color-matched (hue-tinted) shadow color, with a generator that outputs low, medium and high elevation variables [snippet] — [joshwcomeau.com](https://www.joshwcomeau.com/css/designing-shadows/). Tobias Ahlin's layered technique stacks layers with increasing offset and blur and lowers each alpha [snippet] — [tobiasahlin.com](https://tobiasahlin.com/blog/layered-smooth-box-shadows/).

#### Radii and concentricity
- **Radix radius steps:** 3, 4, 6, 8, 12, 16 px × `--radius-factor` (0, 0.75, 1 or 1.5 by theme setting); `--radius-full: 9999px` [verified] — [@radix-ui/themes](https://www.npmjs.com/package/@radix-ui/themes).
- **Concentric math in shipped code:** the switch thumb radius is `calc(var(--switch-border-radius) - var(--switch-thumb-inset))`, and the segmented indicator fill is `calc(radius - 1px)` at `inset: 1px` [verified] — same.
- **Apple:** "By aligning radii and margins around a shared center, shapes can comfortably nest within each other"; "concentric shapes calculate their radius by subtracting padding from the parent's"; capsules use height/2. "On macOS, Mini, Small, and Medium controls will continue using rounded rectangles… in dense desktop environments, [capsules are] best used for standout actions" [verified] — [WWDC25 session 356](https://developer.apple.com/videos/play/wwdc2025/356/). SwiftUI's `concentric(minimum:)` sets radius = container radius − inset, with a floor [snippet] — [Apple docs](https://developer.apple.com/tutorials/data/documentation/swiftui/edge/corner/style/concentric(minimum:).md).

#### Surfaces, translucency and materials
- **Radix translucent panel:** `--color-panel-translucent: rgba(255,255,255,0.7)` with `--backdrop-filter-panel: blur(64px)` (light); dark uses `var(--gray-a2)` [verified] — [@radix-ui/themes](https://www.npmjs.com/package/@radix-ui/themes).
- **Apple HIG Materials:** Liquid Glass "forms a distinct functional layer for controls and navigation elements… that floats above the content layer… Don't use Liquid Glass in the content layer". Settings such as reduce transparency and increase contrast change it [verified] — [HIG Materials](https://developer.apple.com/design/human-interface-guidelines/materials).
- **Emil's web translation:**
  - `backdrop-filter: blur(20px) saturate(180%)` with a `1px solid rgba(255,255,255,0.4)` top edge.
  - "Never stack a light translucent surface on another".
  - Under `prefers-reduced-transparency: reduce`, raise opacity and drop the blur.
  - "Bigger surfaces should read as thicker."

  [verified] — [apple-design](https://github.com/emilkowalski/skills/blob/main/skills/apple-design/SKILL.md).
- **Rauno:** "Large `blur()` values for `filter` and `backdrop-filter` may be slow"; "Scaling and blurring filled rectangles will cause banding, use radial gradients instead" [verified] — [interfaces](https://github.com/raunofreiberg/interfaces/blob/main/README.md).

#### Focus rings
- **GOV.UK `govuk-focused-text`** (links): `outline: 3px solid transparent` (`$govuk-focus-width: 3px`, kept so a visible outline returns when users override colours), focus background colour, focus-text colour, and `box-shadow: 0 -2px <focus>, 0 4px <focus-text>` (a yellow cap plus a heavy dark underline); `text-decoration: none` [verified] — [govuk-frontend `_focused.scss`](https://github.com/alphagov/govuk-frontend/blob/main/packages/govuk-frontend/src/govuk/helpers/_focused.scss), [`_measurements.scss`](https://github.com/alphagov/govuk-frontend/blob/main/packages/govuk-frontend/src/govuk/settings/_measurements.scss).
- **GOV.UK `govuk-focused-box`** (non-text): `box-shadow: 0 0 0 4px <focus>, 0 0 0 8px <focus-text>`.
- **GOV.UK gotcha:** "`text-wrap: balance` doesn't play nicely with `box-decoration-break: clone`, causing links to re-flow when focused" (govuk-frontend issue #5878) [verified] — same file.
- **Radix:** `outline: 2px solid var(--focus-8)` (20 occurrences), with `--focus-*` mapped to the accent scale [verified] — [@radix-ui/themes](https://www.npmjs.com/package/@radix-ui/themes). **Base UI:** `outline: 2px solid oklch(14.5% 0 0deg); outline-offset: -1px`, white in dark [verified] — [@base-ui/react](https://www.npmjs.com/package/@base-ui/react).
- **Rauno (2023):** use box-shadow rather than outline because outline didn't follow radius in Safari before 16.4 [verified, dated] — [interfaces](https://github.com/raunofreiberg/interfaces/blob/main/README.md). 2025-26 systems (Radix, Base UI) have moved back to `outline` [verified above].

#### Typography: tracking that changes with size
- **Apple HIG tracking tables (iOS, iPadOS, visionOS)**, in 1/1000 em [verified] — [HIG Typography, "Tracking values"](https://developer.apple.com/design/human-interface-guidelines/typography):

  | Face | Values by size (pt: tracking) | Shape of the curve |
  |---|---|---|
  | **SF Pro** | 11: +6 · 12: 0 · 13: −6 · 14: −11 · 15: −16 · 16: −20 · 17: −26 · 18: −25 · 20: −23 · 22: −12 · 24: +3 · 28: +14 · 34: +12 · 40: +10 · 48: +8 · 60: +4 · 72: +2 · 80: 0 | Jumps at about 20 pt, where the Text optical size hands over to the tighter-drawn Display size |
  | **New York** (Apple's serif) | 11: +11 · 12: +6 · 13: +4 · 14: +2 · 15: 0 · 16: −2 · 17: −4 · 18: −6 · 20: −10 · 24: −11 · 28: −12 · 32: −13 · 36: −14 · 48: −14 · 54: −15 · 72: −16 · 180: −17 · 220+: −18 | Tightens smoothly from body to display |

- **Apple HIG on system fonts:** "the system fonts support dynamic optical sizes, which merge discrete optical sizes (like Text and Display)… into a single, continuous design" [verified] — [HIG Typography](https://developer.apple.com/design/human-interface-guidelines/typography). The same page lists default and minimum sizes: iOS 17 / 11 pt, macOS 13 / 10 pt, tvOS 29 / 23 pt, visionOS 17 / 12 pt, watchOS 16 / 12 pt [verified].
- **Inter's dynamic metrics formula** (dated 2019-02-07 in the code, so older; the current Inter site retired the page): `tracking(em) = a + b·e^(c·size)`, with a = −0.0223, b = 0.185, c = −0.1745 [verified] — [rsms/inter v3.19 docs/dynmetrics](https://github.com/rsms/inter/blob/v3.19/docs/dynmetrics/index.html). Computed: 12 px +0.0005 em; 14 −0.0062; 16 −0.0110; 20 −0.0167; 24 −0.0195; 32 −0.0216; 48+ −0.0223 (my computation from the formula).
- **Radix Themes tracking per type step** (shown for comparison only; its scale was covered earlier): step 1 (12 px) +0.0025 em; steps 2-3 0; step 4 −0.0025; step 5 −0.005; step 6 −0.00625; step 7 −0.0075; step 8 (35 px) −0.01; step 9 (60 px) −0.025 [verified] — [@radix-ui/themes](https://www.npmjs.com/package/@radix-ui/themes).
- **Emil's display recipe:** `line-height: 1.05; letter-spacing: -0.02em; font-optical-sizing: auto` on `clamp(2rem, 5vw, 4rem)`; "Leading (line-height) tracks size inversely"; "Tighten headings, leave body near 0" [verified] — [apple-design](https://github.com/emilkowalski/skills/blob/main/skills/apple-design/SKILL.md).
- **Rauno:** "Font weights below 400 should not be used"; "Medium sized headings generally look best with a font weight between 500-600"; `clamp(48px, 5vw, 72px)` for a heading; inputs at least 16 px to stop iOS zoom on focus [verified] — [interfaces](https://github.com/raunofreiberg/interfaces/blob/main/README.md).

#### Typography: wrapping
- **`text-wrap: pretty` in WebKit** (Safari Technology Preview 216, April 2025): targets "bad rag, rivers, short last lines, and hyphenation" [snippet] — [WebKit blog](https://webkit.org/blog/16547/better-typography-with-text-wrap-pretty/); [Daring Fireball, April 2025](https://daringfireball.net/2025/04/webkit_textwrap_pretty). WebKit bugs in 2026 report problems with Japanese text and with how the last line is scored [snippet] — [WebKit bug 332074](https://bugs.webkit.org/show_bug.cgi?id=332074).
- **Radix Themes** ships `text-wrap: balance` and `text-wrap: pretty` as opt-in responsive utilities (`.rt-r-tw-balance`, `.rt-r-tw-pretty`), not as defaults [verified] — [@radix-ui/themes](https://www.npmjs.com/package/@radix-ui/themes).

### Inferences
- **For ATLAS's serif headings,** Apple's New York table is the closest published guide: about −0.01 em at 20 px, −0.012 em at 28 px and −0.014 em at 36-48 px. Body serif at 16-17 px is about −0.002 to −0.004 em, so effectively 0. Apply it as a starting point and judge by eye, since ATLAS's serif is not New York.
- **For ATLAS's warm paper look,** tint shadows toward the paper hue (Open Props pattern, about 1-9% alpha) and lead with a 1 px ring (Radix pattern). Reserve the Base UI-style hard offset shadow for a single editorial element, if any.
- **For focus,** ATLAS could keep `outline` (2-3 px, offset 2 px) and add GOV.UK's `outline: 3px solid transparent` fallback logic for forced-colors users. Avoid `text-wrap: balance` on focusable inline links that use `box-decoration-break: clone`.

### Gaps
- No new primary source this pass for line-length (60-75 ch), heading-scale ratios, icon stroke weights or spacing rhythm. Check the earlier ATLAS notes.
- Josh Comeau's exact elevation values and Vercel Geist's material and shadow tokens were not readable (host blocked).

---

## Q4. Which dynamic effects do 2025-2026 critics call generic or machine-made?

### Takeaway
The clearest 2025-2026 primary critic is Emil Kowalski's `remove-animations` skill, which names the agent-default motion pattern outright. Apple's own 2025 guidance plus NN/g's October 2025 critique put glass on content in the same bin. Broader "AI sites all look the same" pieces are low-quality blogs, but they agree on the tells. For parallax, scroll-jacking and cursor followers I found no new 2025-26 primary critique this pass.

### Cited Findings
- **The agent-default list (Emil, primary):** "Agents add motion by default — fade-in on scroll, hover-scale on cards, animated command palettes — and each one is defensible alone while together they make the pro[duct feel slow]" [verified; the source line itself is cut off at "pro"] — [remove-animations](https://github.com/emilkowalski/skills/blob/main/skills/remove-animations/SKILL.md). His hunt list of decoration that "rarely survives the gate":
  - "Fade-in-on-scroll on every section (`whileInView`, IntersectionObserver reveal classes, AOS, `animate-fade-in` utilities)"
  - "Hover `scale` or lift on cards that aren't the primary action"
  - "Infinite loops: pulsing badges, gradient orbs, glowing borders, spinning icons that aren't loading indicators"
  - "Staggered entrances on lists the user loads many times a day"
  - "Charts that redraw from zero on every mount", "Numbers that count up on page load rather than on a change", "Table rows that animate in when data loads"
  - "`transition: all`"

  Marketing pages: "Repeated scroll reveals on every section still fail — the visitor sees them once per section, on every visit, and they hold content back from people who scroll fast" [verified] — same.
- **Choreography by addition (Emil):** "Agents choreograph by adding. Every child gets a `delay: i * 0.1`… the user waits for the interface to finish performing", and "Uniform stagger is forbidden… moves like a metronome" [verified] — [choreograph](https://github.com/emilkowalski/skills/blob/main/skills/choreograph/SKILL.md).
- **The shadcn default as the generic baseline:** tw-animate-css animates everything with 150 ms `ease` enter/exit utilities, and shadcn components compose them as fade + zoom (the classic `zoom-in-95`) [verified for the 150 ms / `ease` default — [tw-animate-css](https://www.npmjs.com/package/tw-animate-css); the zoom-95 composition is from memory of shadcn source, not re-read]. AI-sameness write-ups name "purple gradients, glass cards, centered hero sections, Inter typography, and shadcn/ui components across tools such as Lovable, v0, and Bolt" [snippet; blog quality] — [InterfaceKit blog](https://blog.interfacekit.io/why-ai-generated-websites-all-look-the-same), [DEV Community](https://dev.to/maxgeris/why-ai-generated-sites-look-alike-and-which-design-patterns-libraries-and-examples-shape-their-3cej).
- **Glass:**
  - Apple's HIG: "Don't use Liquid Glass in the content layer" [verified] — [HIG Materials](https://developer.apple.com/design/human-interface-guidelines/materials).
  - WWDC25 on scroll-edge effects: they "are not decorative… shouldn't be used where there aren't any floating UI elements" [verified] — [WWDC25 session 356](https://developer.apple.com/videos/play/wwdc2025/356/).
  - NN/g (Raluca Budiu, October 2025) criticised iOS 26 Liquid Glass for reduced legibility and predictability, with translucent controls "often nearly invisible" [snippet] — [NN/g, Liquid Glass](https://www.nngroup.com/articles/liquid-glass/); [anderegg.ca summary](https://anderegg.ca/2025/10/12/nielsen-norman-group-on-ios-26-usability) [secondary].
- **Bounce:** "Start most UI at damping 1.0… Overshoot on a menu that just faded in feels wrong; overshoot on a card you flicked feels right" [verified] — [apple-design](https://github.com/emilkowalski/skills/blob/main/skills/apple-design/SKILL.md). Open Props ships springs up to 1.26 overshoot (`--ease-spring-5`) and a bounce curve [verified] — [open-props](https://www.npmjs.com/package/open-props). These are available but not defaults.
- **Decorative glows:** Rauno requires decorative glows and gradients to set `pointer-events: none`, and gradient text to "unset the gradient on `::selection`" [verified] — [interfaces](https://github.com/raunofreiberg/interfaces/blob/main/README.md). These are hygiene rules, not an endorsement.

### Inferences
- **Generic tells to avoid in ATLAS,** with sources:
  - reveal-on-scroll on every section;
  - hover lift or scale on every card;
  - count-up on load;
  - infinite pulses and glows;
  - `i * 100ms` uniform staggers;
  - shimmer skeletons for local data;
  - glass on content cards;
  - bouncy springs on non-gesture UI;
  - `transition: all`.
- The shadcn and tw-animate defaults (150 ms `ease`, zoom from 0.95) are what "AI-made" motion feels like. The crafted systems differ by a stronger ease-out curve, a smaller scale delta (0.97-0.98), side-aware direction, and exits about half as long.

### Gaps
- No 2025-2026 primary critique found this pass for parallax, scroll-jacking or cursor followers specifically (the older NN/g scroll-jacking work predates the window). The earlier ATLAS notes (exemplars_and_anti_slop.md) may cover Impeccable and the frontend-design skill's list.
- The full NN/g Liquid Glass article text was not read.

---

## Q5. How do the best sites decide what NOT to animate?

### Takeaway
The decisive rules are about frequency and input method, then content versus chrome:
- keyboard-triggered UI gets no animation;
- anything seen 100+ times a day gets no animation;
- functional data animates only on a real change;
- frequent hovers shrink to a color or opacity change of 150 ms or less;
- a container animates once and its children ride along;
- exits are simultaneous and shorter;
- rare first-time moments are where delight budget is spent.

### Cited Findings
- **Emil's gate** [verified] — [remove-animations](https://github.com/emilkowalski/skills/blob/main/skills/remove-animations/SKILL.md):
  1. "Is it triggered by the keyboard (shortcut, command palette, focus jump, arrow-key navigation)? → DELETE. Raycast has no open/close animation; that is the optimal experience."
  2. "Is it seen 100+ times a day (core navigation, tab switches, list rows, route changes inside the app)? → DELETE."
  3. "Is it on functional data…? → DELETE, unless it shows a real change in value."
  4. No nameable purpose? Then keep it only if it is "a rare, first-time moment (onboarding, empty state, success)… This is the delight budget."
  5. Tens of times a day? Then REDUCE.
  6. Over 300 ms, outside the modal, drawer, sheet and toast exceptions? Then REDUCE to 200-250 ms.

  His reductions:

  | Today | Reduced to |
  |---|---|
  | Hover with scale, lift or shadow growth | Color/opacity only, ≤150 ms |
  | Slide or scale entrance on a frequent surface | Opacity only, 150 ms |
  | Stagger over 80 ms per item, or over 300 ms total | Cap at 30 ms per item, or fade the group as one |
  | Infinite loop | Run once, or remove the loop and keep the end state |

  The same skill warns about removal hazards: hidden `opacity: 0` start states, `transitionend` waits, focus moved in animation callbacks.
- **Rauno:** "Actions that are frequent and low in novelty should avoid extraneous animations: opening a right click menu; deleting or adding items from a list; hovering trivial buttons"; "Looping animations should pause when not visible on the screen" [verified] — [interfaces](https://github.com/raunofreiberg/interfaces/blob/main/README.md).
- **Apple HIG Motion:** "In apps, generally avoid adding motion to UI interactions that occur frequently"; "Don't add motion for the sake of adding motion"; "Make motion optional… avoid using it as the only way to communicate important information"; "Aim for brevity and precision in feedback animations" [verified] — [HIG Motion](https://developer.apple.com/design/human-interface-guidelines/motion).
- **One entrance per container:** "If the panel slides in, its content is already there"; never stagger "dropdown items, menu rows, command palettes, tab content and list rows the user opens many times a day" [verified] — [choreograph](https://github.com/emilkowalski/skills/blob/main/skills/choreograph/SKILL.md).
- **Content versus chrome:**
  - Linear's March 2026 refresh dims navigation chrome so "the main content area… [takes] precedence" [snippet] — [Linear](https://linear.app/now/behind-the-latest-design-refresh).
  - Apple: scroll-edge effects appear only where floating chrome overlaps content [verified] — [WWDC25 356](https://developer.apple.com/videos/play/wwdc2025/356/).
  - Emil: decoration "Fades only, no movement. Or nothing at all"; containers whose content animates are "Static" [verified] — [choreograph](https://github.com/emilkowalski/skills/blob/main/skills/choreograph/SKILL.md).
- **Asymmetry as restraint:**
  - The macOS context menu animates out only [verified] — [interfaces](https://github.com/raunofreiberg/interfaces/blob/main/README.md).
  - The Base UI scrollbar appears in 0 ms and fades out in 150 ms [verified] — [@base-ui/react scroll-area](https://www.npmjs.com/package/@base-ui/react).
  - The Radix dialog exit is half its entrance (100 ms vs 200 ms) [verified] — [@radix-ui/themes](https://www.npmjs.com/package/@radix-ui/themes).
- **Theme change animates nothing:** next-themes kills every transition for one tick [verified] — [next-themes](https://github.com/pacocoursey/next-themes/blob/main/next-themes/src/index.tsx).
- **Reduced motion gates entrances, not feedback:** Radix wraps popover, tooltip and dialog entrances in `@media (prefers-reduced-motion: no-preference)` [verified] — [@radix-ui/themes](https://www.npmjs.com/package/@radix-ui/themes). NumberFlow skips its roll under `reduce` and when the tab is hidden [verified] — [number-flow](https://www.npmjs.com/package/number-flow).

### Inferences
- **An ATLAS frequency map** (inference) is a practical first step: list each surface by how often an applicant or student hits it per session.
  - The bottom nav, tab switches and search results are high-frequency: no slide, at most a 100-150 ms color change.
  - Sheets and dialogs are occasional: 200 ms in, 100 ms out.
  - First-visit home, empty states and "plan saved" are rare: the only places for a stagger (≤ 40 ms steps) or a NumberFlow-style roll.
- Because ATLAS is phone-first and keyboard use is rare but real (desktop applicants), the keyboard rule mostly applies to search: opening search with "/" should show it instantly.

### Gaps
- No primary source quantified "100+ times a day" for any real product. It is Emil's heuristic.
- Raycast's no-animation claim comes from Emil's text, not from Raycast's own write-up.
