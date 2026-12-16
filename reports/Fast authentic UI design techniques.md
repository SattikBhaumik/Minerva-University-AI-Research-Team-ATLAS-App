# Bound the work, then own the look

The interfaces that design engineers hold up as crafted in 2026 (Vercel's Web Interface Guidelines, Emil Kowalski's Sonner and animation standards, Paco Coursey's cmdk, Radix, Apple's Human Interface Guidelines, GOV.UK, Raycast and Linear) feel fast for the same inspectable reasons: **no animation on actions people repeat a hundred times a day, everything else under about 300 ms on `transform` and `opacity`, transitions that retarget when interrupted, gestures decided by velocity as well as distance, and closed type and color scales in which every step has a job**. The honest complexity wins are narrower than their admirers claim. The main-thread share of a compositor-only animation frame is O(1) in page size, finding the visible rows of a list is O(1) for fixed heights and O(log N) with prefix sums or a Fenwick tree, and keyed lookups are sublinear; but **everything the browser actually renders still costs at least linear time in the nodes rendered**, so the real lever is bounding N by windowing, `content-visibility`, pagination or disclosure. Critics of "AI slop" now name second-order tells as well as first-order ones, and **ATLAS avoids every first-order tell checked but sits almost exactly on the second-order "cream, serif, terracotta" default**: its surface color is 1.4 ΔE2000 from the cited `#F4F1EA`, and its clay accent has the same hue and chroma as the cited `#D97757`, though it is darker and passes contrast where the default does not. Measured in Chromium at a 4x CPU slowdown, **ATLAS is already fast** (everyday interactions 16 to 48 ms against a 200 ms INP line, LCP about 1.09 s), and three few-line fixes remain: the Deadlines footer jump (CLS 0.214), a per-layer forced layout that makes opening a saved plan take 92 to 128 ms, and a help button that shifts phone headings by 33.6 px. The core of this file is the list below: 50 designs and techniques, each with its link, the lessons as bullets, attributed code of at most 15 lines, and a cost with its variables defined.

## How to read the list

Each entry gives a link, then bullets of what to learn, then a **Cost** bullet that names its variables. Evidence tags follow the research notes: **[verified]** means a researcher read the primary file (source on GitHub or npm, a spec, MDN's source, Apple's HIG JSON); **[snippet]** means the claim came only from a search-result summary because the host was blocked from the research sandbox; **[secondary]** means a third party described it. Library line numbers refer to the versions read on 2026-12-16 (sonner 2.0.8, vaul 1.1.2, cmdk 1.1.1, motion-dom 15.0.3, @react-spring/core 10.1.2, @formkit/auto-animate 0.11.0, @floating-ui/dom 1.8.0, @radix-ui/react-focus-scope 1.3.4, @tanstack/virtual-core 3.21.1, react-window 2.5.6, virtua 0.56.0). Browser support comes from web-features 3.50.0 and @mdn/browser-compat-data 8.1.13 ([web-features](https://github.com/web-platform-dx/web-features); [BCD on npm](https://www.npmjs.com/package/@mdn/browser-compat-data)).

"Per frame" means work done for every displayed frame, which has a 16.7 ms budget at 60 Hz and 8.3 ms at 120 Hz. "Main thread" means script, style, layout and paint; "compositor" means the thread that moves and blends layers that are already rasterized. **No browser publishes complexity guarantees**, so every big-O below that depends on engine internals is a derivation from source code or specs, and it says so. "O(1) per frame" always means the main-thread share; compositor and GPU work still scale with layer pixels.

| Symbol | Meaning |
|---|---|
| N | items in the data (rows, cards), whether or not they are in the DOM |
| V | rows actually mounted: the visible window plus overscan, set by viewport height over row height, not by N |
| b | layout boxes a change dirties: the subtree, later siblings and ancestors in normal flow |
| D | DOM depth from an event target up to the delegating container |
| T | targets observed by an IntersectionObserver or ResizeObserver |
| S | size of the subtree a selector or layout change must re-check |
| C | elements carrying `content-visibility: auto` |
| P | pixels snapshotted by a view transition |
| others | defined in the entry where they appear (k, m, n, h, a) |

## The list: 50 designs and techniques, with links, lessons and costs

### A. Nineteen crafted designs that publish their numbers

These are the designs respected designers point to, and they point to each other: Vercel's guidelines link to Emil Kowalski for tooltip timing and credit Paco Coursey among reviewers, and Kowalski's standards cite Raycast and Vaul as the correct patterns ([Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines); [STANDARDS.md](https://github.com/emilkowalski/skills/blob/main/skills/review-animations/STANDARDS.md)). An Ask HN thread titled "Why does every B2B SaaS have to look like Linear/Stripe?" treats Linear and Stripe as the look others copy [snippet] ([HN mirror](https://hn.svelte.dev/item/46179202)). What makes them authentic rather than generic is that their decisions are numbers and reasons you can check, not adjectives.

#### A1. Vercel Web Interface Guidelines [verified]
Link: https://github.com/vercel-labs/web-interface-guidelines (also an agent skill: `npx skills add https://github.com/vercel-labs/agent-skills --skill web-design-guidelines`)
- Perceived speed is designed, not hoped for: loading indicators get "a short show-delay (~150 to 300 ms) & a minimum visible time (~300 to 500 ms) to avoid flicker on fast responses"; optimistic updates "Update the UI immediately when success is likely; reconcile on server response"; `POST/PATCH/DELETE` complete in under 500 ms.
- Motion: "Prefer CSS > Web Animations API > JavaScript libraries"; animate `transform` and `opacity`; "Never `transition: all`"; "Animations are cancelable by user input"; animate only "when it clarifies cause & effect or when it adds deliberate delight."
- Targets: expand any visual target under 24 px to a 24 px hit area, 44 px on mobile; inputs at least 16 px on mobile so iOS Safari does not zoom.
- Craft details: layered shadows ("ambient + direct light with at least two layers"), concentric nested radii (child radius at most the parent's), interaction states that raise contrast, `font-variant-numeric: tabular-nums` for compared numbers, 1 px optical nudges "when perception beats geometry," skeletons that "mirror final content exactly," and every state designed (empty, sparse, dense, error).
- Checkable: no stylesheet contains `transition: all`; every spinner has its show delay; every hit target meets 24 px or 44 px.
- **Cost** (N = elements on the page): no runtime of its own. The `transform` and `opacity` rule keeps the main-thread share of each animation frame independent of N, and the show-delay rule means a response faster than about 150 ms paints no loading state at all.

#### A2. Emil Kowalski's animation standards [verified]
Link: https://github.com/emilkowalski/skills/blob/main/skills/review-animations/STANDARDS.md (his essay https://emilkowal.ski/ui/great-animations says animations should usually be "shorter than 300ms" [snippet])
- Frequency decides motion. "100+ times/day (keyboard shortcuts, command palette toggle): No animation. Ever." Tens of times a day: "Remove or drastically reduce." Modals, drawers and toasts get standard motion; only rare moments "can add delight." "Never animate keyboard-initiated actions."
- Durations: button press 100 to 160 ms, tooltips and small popovers 125 to 200, dropdowns 150 to 250, modals and drawers 200 to 500. "UI animations stay under 300ms," with modals, drawers, sheets and toasts as the documented exceptions. "A 180ms dropdown feels more responsive than a 400ms one."
- Shape: "Never `scale(0)`. Start from `scale(0.9 to 0.97)` + `opacity: 0`"; popovers scale from their trigger's `transform-origin`, modals from center; press feedback is `scale(0.97)` over 160 ms; springs keep bounce at 0.1 to 0.3; stagger 30 to 80 ms between items and never block input; blur stays under 20 px.
- Interruption: "CSS transitions can be interrupted and retargeted mid-animation; keyframes restart from zero." He also warns against driving a transform through a parent's CSS variable, because the recalculation reaches every descendant (L113).
- Reduced motion "means fewer and gentler animations, not zero": keep opacity and color, drop movement. Gate hover motion behind `@media (hover: hover) and (pointer: fine)`.
- The three curves, as published in the standards file:
```css
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
```
- A real disagreement: he says "Never `ease-in` on UI," while Material 3 and IBM Carbon publish accelerating exit curves (A19). Both camps make exits shorter than entrances.
- **Cost** (N = elements on the page): the cheapest frame is the one never drawn, so an action repeated 100 times a day costs zero animation frames. Every animation he allows runs on `transform` and `opacity`, so its main-thread cost per frame does not grow with N.

#### A3. Sonner, toasts by Emil Kowalski [verified]
Link: https://github.com/emilkowalski/sonner (read: `src/index.tsx`, `src/styles.css`; npm sonner 2.0.8, modified 2026-08-09)
- Constants worth copying: at most 3 visible toasts, 4000 ms lifetime, 356 px wide, 14 px gap, 24 px viewport offset (16 px on mobile), a 45 px swipe threshold, and `TIME_BEFORE_UNMOUNT = 200`, commented "Equal to exit animation duration."
- Dismiss on distance or speed, and dampen the wrong direction with `delta * 1 / (1.5 + |delta| / 20)` instead of blocking it, so a fast flick still counts:
```ts
const velocity = Math.abs(swipeAmount) / timeTaken;
// Movement towards a direction that isn't allowed is dampened, not blocked, so a fast
// flick can still pass the velocity check. Only dismiss if the direction is allowed.
if (isAllowedDirection && (Math.abs(swipeAmount) >= SWIPE_THRESHOLD || velocity > 0.11)) {
```
(sonner `src/index.tsx` L339 to L348, condensed; [source](https://github.com/emilkowalski/sonner/blob/main/src/index.tsx#L339-L348))
- While a finger drags, the CSS sets `transition: none` so the toast tracks the finger exactly; on release, CSS transitions (`transform 400ms, opacity 400ms, height 400ms, box-shadow 200ms`) take over, and transitions retarget where keyframes would restart. Older toasts in the stack scale by `toasts-before * 0.05`. Under `prefers-reduced-motion` it sets `transition: none !important; animation: none !important` ([styles.css](https://github.com/emilkowalski/sonner/blob/main/src/styles.css#L89)).
- **Cost** (t = toasts, b = boxes inside one toast, d = descendants of a toast): per drag frame, O(1) script plus a style recalculation that can reach O(d), because the offset travels through an inherited custom property. Per new toast, one height measurement, which is a forced layout of O(b). Per animation frame, `transform` and `opacity` are compositor work, but the `height` and `box-shadow` transitions run layout and paint on the main thread while a collapsed stack expands. Space O(t), with 3 in front. Even this exemplar animates `height`: "compositor-only" is a default, not an absolute.

#### A4. Vaul, a drawer by Emil Kowalski [verified; unmaintained]
Link: https://github.com/emilkowalski/vaul. The README now says "This repo is unmaintained" (npm vaul 1.1.2, last modified 2024-12-14), so copy its numbers, not its package. Its curve lives on as `--ease-drawer` in A2.
- The whole tuning fits in one file:
```ts
export const TRANSITIONS = { DURATION: 0.5, EASE: [0.32, 0.72, 0, 1] };
export const VELOCITY_THRESHOLD = 0.4;
export const CLOSE_THRESHOLD = 0.25;
export const SCROLL_LOCK_TIMEOUT = 100;
export const BORDER_RADIUS = 8;
export const NESTED_DISPLACEMENT = 16;
export const WINDOW_TOP_OFFSET = 26;
```
(vaul `src/constants.ts`, lines condensed; [source](https://github.com/emilkowalski/vaul/blob/main/src/constants.ts))
- Release rule: close if released faster than 0.4 px/ms, else close if dragged past 25% of the visible height, else spring back; with snap points, faster than 2 px/ms jumps to the first or last point ([index.tsx L600 to L650](https://github.com/emilkowalski/vaul/blob/main/src/index.tsx#L600-L650)).
- Position is `translate3d(0, var(--initial-transform, 100%), 0)`, a percentage of the drawer's own height, so nothing is measured to hide it. Dragging past fully open is logarithmic, `8 * (Math.log(v + 1) - 2)`, which is the rubber-band feel. The page behind scales by `(innerWidth - 26) / innerWidth` with an 8 px radius for the iOS sheet look.
- Scroll versus drag: dragging is refused for 500 ms after opening, while text is selected, and within 100 ms of a scroll.
- **Cost** (h = DOM depth from the touched element up to the dialog): per drag frame O(1), one inline transform write and a composite. Until the drag is allowed, each pointermove walks O(h) ancestors reading `scrollHeight`, `clientHeight` and `scrollTop`, which forces layout if anything is dirty. On release the CSS transition always runs the same 500 ms curve whatever the flick speed: position survives an interruption, velocity does not.

#### A5. cmdk, a command menu by Paco Coursey [verified]
Link: https://github.com/pacocoursey/cmdk (npm cmdk 1.1.1)
- It ships unstyled with a composable API (`Command.Input`, `Command.List`, `Command.Empty`, `Command.Group`, `Command.Item`): the behavior (filtering, keyboard navigation, accessibility) is the library's and the look is yours, which is the opposite of a copied kit.
- On each keystroke it scores every item, then reorders by moving the existing DOM nodes instead of re-rendering them:
```ts
getValidItems()
  .sort((a, b) => (scores.get(b.getAttribute('id')) ?? 0) - (scores.get(a.getAttribute('id')) ?? 0))
  .forEach((item) => {
    const group = item.closest(GROUP_ITEMS_SELECTOR)
    if (group) group.appendChild(item.parentElement === group ? item : item.closest(`${GROUP_ITEMS_SELECTOR} > *`))
    else listInsertionElement.appendChild(/* same */)
  })
```
(cmdk `src/index.tsx` L400 to L416, condensed by the researcher; [source](https://github.com/pacocoursey/cmdk/blob/main/cmdk/src/index.tsx#L368-L426))
- The selection follows with `scrollIntoView({ block: 'nearest' })`, and a `ResizeObserver` debounced to one `requestAnimationFrame` writes `--cmdk-list-height` so the app may transition the height ([L831 to L850](https://github.com/pacocoursey/cmdk/blob/main/cmdk/src/index.tsx#L831-L850)).
- Checkable: every primary action is reachable from one keyboard-invoked menu; the menu has a designed empty state; it opens with no animation (A2, A6).
- **Cost** (n = items, s = characters in an item, q = query length): per keystroke, scoring is O(n·s·q) memoized states typically and O(n·s²·q) in the worst case, because each state can scan up to s later occurrences ([command-score.ts](https://github.com/pacocoursey/cmdk/blob/main/cmdk/src/command-score.ts#L54-L100)); then O(n log n) comparisons; then up to n node moves and one layout of the list, O(n) boxes. Nothing runs per frame unless the app animates `--cmdk-list-height`, which is layout every frame. For large n, windowing (D1 to D3) matters more than any motion choice.

#### A6. Raycast [snippet]
Link: https://www.raycast.com/blog/a-technical-deep-dive-into-the-new-raycast
- "Think in milliseconds." Version 1 was native Swift on AppKit with custom components, because standard ones were not built for keyboard-first work, and it built its own indexer instead of Spotlight for speed and consistency; Raycast 2.0 (2026) is a ground-up rewrite for macOS and Windows [snippet].
- "Raycast has no open/close animation, correct for something used hundreds of times a day" ([Kowalski's standards](https://github.com/emilkowalski/skills/blob/main/skills/review-animations/STANDARDS.md), [verified]).
- The action bar shows each action's keyboard shortcut inline, so people learn shortcuts by using the menu ([A fresh look and feel](https://raycast.com/blog/a-fresh-look-and-feel)) [snippet]. A sub-50 ms window-open target is claimed only by a third party [secondary] ([blakecrosley.com](https://blakecrosley.com/guides/design/raycast)).
- **Cost**: zero animation frames on open. The index's lookup cost is unpublished, so no complexity claim about search is possible.

#### A7. Linear [snippet]
Links: https://linear.app/now/how-we-redesigned-the-linear-ui ; https://linear.app/changelog/2026-03-12-ui-refresh
- 2024: themes are generated in LCH from three inputs (base color, accent color, contrast) instead of 98 hand-set variables, because LCH is perceptually closer to the eye [snippet].
- March 12, 2026, "A calmer interface for a product in motion": the sidebar, which had been "bright enough to compete with the content," was dimmed; there are fewer separators and smaller icon-only tabs; navigation recedes while the task stays in focus [snippet]. The October 2025 mobile refresh uses a custom frosted-glass material [snippet] ([changelog](https://linear.app/changelog/2025-10-16-mobile-app-redesign)).
- Admire the decisions (density, keyboard-first work, chrome quieter than content), not the "Linear effect" (dark backgrounds, blurred gradient art, glowing accents), which designer Daryl Ginn reportedly named as copied onto nearly every product page [secondary] ([buildmvpfast](https://www.buildmvpfast.com/blog/linear-aesthetic-tokens-density-keyboard-first-ux-2026)).
- Checkable: navigation text measures lower contrast than content text; the theme comes from at most three inputs in a perceptual color space.
- **Cost**: three inputs instead of 98 is a constant number of decisions for any number of derived tokens. Runtime costs are unpublished (closed source, site unreachable from the sandbox).

#### A8. Radix Themes and Radix Colors [verified]
Links: https://github.com/radix-ui/themes (tokens in `packages/radix-ui-themes/src/styles/tokens/`); https://github.com/radix-ui/website (`data/colors/docs/palette-composition/understanding-the-scale.mdx`)
- Color is 12 steps with jobs: 1 and 2 app backgrounds; 3, 4 and 5 component backgrounds at rest, hover and pressed or selected; 6, 7 and 8 borders (non-interactive, interactive, strong and focus rings); 9 solid fills (highest chroma) and 10 their hover; 11 low-contrast and 12 high-contrast text, which "are guaranteed to Lc 60 and Lc 90 APCA contrast ratio on top of a step `2` background."
- Type is a closed 9-step scale (12, 14, 16, 18, 20, 24, 28, 35, 60 px; body at 16) with tracking that tightens as size grows, from `+0.0025em` at 12 px through 0 at 14 to 16 px down to `-0.025em` at 60 px.
- Radius is 6 steps (3, 4, 6, 8, 12, 16 px) multiplied by one theme-wide `--radius-factor` (0, 0.75, 1 or 1.5), so one dial moves every corner consistently. Shadows are layered low-alpha grays: `--shadow-2` is a 1 px ring at `gray-a3`, a 0.5 px ring at `black-a1` and three soft offsets.
- Checkable: no raw hex in components; hover is exactly one step from rest (3 to 4, 9 to 10); letter spacing is never positive above 16 px.
- **Cost** (E = elements whose styles read a changed variable): zero per frame, because tokens are static custom properties. Changing one root variable such as `--radius-factor` costs one style recalculation over E elements, plus layout if geometry changes (an inference from how custom properties inherit, not a measurement).

#### A9. Vercel Geist [snippet; fonts verified]
Links: https://vercel.com/geist/introduction ; https://github.com/vercel/geist-font (npm `geist` 1.10.0 [verified])
- Ten color scales whose steps have roles (1 to 3 component backgrounds at rest, hover, active; 4 to 6 borders; 7 to 8 high-contrast fills; 9 to 10 secondary and primary text and icons), with P3 colors on capable displays; fonts Geist Sans, Serif, Mono and Pixel [snippet].
- Caution: the anti-slop scanner avoid-ai-design lists Geist among the "tasteful free font" tells (see the slop section), so adopting it borrows someone else's signature.
- **Cost**: a downloaded font costs a request and a swap; a system stack costs neither. Blink caches text shaping per word "because text shaping and font fallback are costly operations," so the first render of new text costs roughly linear time in its length whatever the face ([Blink fonts README](https://github.com/chromium/chromium/blob/main/third_party/blink/renderer/platform/fonts/README.md)).

#### A10. Stripe's accessible color system [snippet]
Link: https://stripe.com/en-es/blog/accessible-color-systems
- Stripe rebuilt its palette in CIELAB because HSL lightness is not perceptual (yellow looks lighter than blue at the same HSL lightness), so text and icon colors "reliably have legible contrast throughout the Stripe Dashboard" [snippet].
- Checkable: palette steps are defined in a perceptual space, and every text and background pair is checked by script. ATLAS already has the script half (`tools/test_design_tokens.mjs`).
- **Cost**: build time only; zero at runtime.

#### A11. Apple Human Interface Guidelines [verified]
Links: https://developer.apple.com/design/human-interface-guidelines/motion ; machine-readable JSON at https://developer.apple.com/tutorials/data/design/human-interface-guidelines/motion.json
- Motion: "Don't add motion for the sake of adding motion"; "Make motion optional"; "Aim for brevity and precision in feedback animations"; "In apps, generally avoid adding motion to UI interactions that occur frequently"; "Let people cancel motion... don't make people wait for an animation to complete."
- Sizes, default and minimum: text 17 and 11 pt on iOS and iPadOS, 13 and 10 pt on macOS, 29 and 23 pt on tvOS; controls 44×44 and 28×28 pt on iOS, 28×28 and 20×20 pt on macOS, 66×66 and 56×56 pt on tvOS. "Consider spacing between controls as important as size."
- Contrast: 4.5:1 for text up to 17 pt, 3:1 for 18 pt and bold text, and a higher-contrast scheme when Increase Contrast is on.
- SwiftUI's documented default animation is a spring with `response` 0.55 and `dampingFraction` 1.0 (no overshoot), and springs on the same property "will be replaced by their successor, preserving velocity from one animation to the next" ([Animation.default](https://developer.apple.com/documentation/swiftui/animation/default); [Animation](https://developer.apple.com/documentation/swiftui/animation)). CSS has no built-in equivalent of that velocity handoff (C6).
- **Cost**: "let people cancel motion" makes every animation retargetable, which costs O(1) per interruption (read the current value, start the next animation from it).

#### A12. GOV.UK Design System and GOV.UK Frontend [verified tokens; principles snippet]
Links: https://github.com/alphagov/govuk-frontend (`packages/govuk-frontend/src/govuk/settings/_spacing.scss`, `_typography-responsive.scss`); https://www.gov.uk/design-principles
- Spacing is a closed 10-point map (0, 5, 10, 15, 20, 25, 30, 40, 50, 60 px) whose larger points shrink on phones: point 9 is 40 px on mobile and 60 px from tablet up.
- Body type is 19 px on a 25 px line, commented "Stay at 19/25 at all sizes," and the root font size is never set in px, so a reader's browser text setting still scales everything. Frontend v6.0.0 made small-screen text larger [snippet] ([Paragraphs](https://design-system.service.gov.uk/styles/paragraphs)).
- Principles 2 and 6 are "Do less" and "This is for everyone" [snippet] ([design notes](https://designnotes.blog.gov.uk/2019/09/18/new-design-principles-posters/)).
- **Cost**: none at runtime. A closed scale shrinks the set of values a reviewer or a test must check to a constant.

#### A13. Things 3 by Cultured Code [secondary]
Links: https://culturedcode.com/things/ ; https://www.macstories.net/reviews/things-3-beauty-and-delight-in-a-task-manager/
- Apple Design Awards for the Mac app (2009) and the iPhone app (2017), and reportedly 2026 Mac App of the Year [secondary] ([SlashGear](https://www.slashgear.com/2338985/apple-2026-mac-app-of-year-award-winner/)).
- The Magic Plus button: tap it to create in the default place, or drag it to the exact spot in a list where the new item belongs [secondary]. The person decides where; the app does not guess.
- **Cost**: unpublished (closed app).

#### A14. Rauno Freiberg, "Invisible Details of Interaction Design" [snippet]
Link: https://rauno.me/craft/interaction-design (republished at https://every.to/p/invisible-details-of-interaction-design)
- "Great interactions are modeled after properties from the real world, like interruptibility"; iOS gestures are "fluid and interruptible"; a dismissed app keeps "the momentum and angle at which it was thrown"; horizontal swipes page because that is how people have handled books for thousands of years [snippet].
- Checkable: a flicked element continues in the direction and speed of release; a view leaves along the axis it entered.
- **Cost**: honoring momentum needs a velocity estimate at release, which is O(1) (two samples, as Motion does in B1); a plain CSS transition cannot carry it (C6).

#### A15. Josh W. Comeau, "A friendly introduction to spring physics" [snippet]
Link: https://joshwcomeau.com/animation/a-friendly-introduction-to-spring-physics/ (updated November 3, 2025 [snippet])
- "Springs are most impactful when it comes to motion; I wouldn't use them for color or opacity changes." Springs have no fixed duration, which is why they intimidate people [snippet].
- Checkable: springs drive position, scale and size; color and opacity use timed easing.
- **Cost**: it depends on where the spring runs. Baked into `linear()` it is a constant evaluated on the compositor (C6); integrated in `requestAnimationFrame` it is main-thread work every frame (B2).

#### A16. Refactoring UI by Adam Wathan and Steve Schoger [secondary]
Link: https://refactoringui.com ([DEV review](https://dev.to/updivision/book-review-refactoring-ui-by-adam-wathan-steve-schoger-2f7m))
- "Start with too much white space," then remove it; "Emphasize by de-emphasizing"; "Labels are a last resort"; build hierarchy with color and weight rather than ever-larger sizes [secondary].
- **Cost**: none. Its moves remove elements rather than add them, which shrinks N.

#### A17. Every Layout by Heydon Pickering and Andy Bell [snippet]
Link: https://every-layout.dev/layouts
- Layout is a few composable intrinsic primitives (the Stack, the Box, the Cluster: "a group of boxes of different widths, laid out like words in a paragraph") rather than a viewport breakpoint per component [snippet].
- **Cost** (b = boxes in a resized container): no JavaScript; a resize still costs a layout of O(b), as all CSS layout does.

#### A18. shadcn/ui, the cautionary case [verified README; critique secondary]
Link: https://github.com/shadcn-ui/ui
- The README says "Start here then make it your own... Use this to build your own component library." Most adopters skip the second half, which is how good open code became the generic look. The avoid-ai-design README claims shadcn/ui ran on 123,921 sites in HTTP Archive's October 2026 crawl, up from 42,449 a year earlier (a README claim; HTTP Archive was not checked) ([avoid-ai-design](https://github.com/funboy322/avoid-ai-design)).
- Counterpoint: for internal admin tools, where nobody builds brand equity, generic is acceptable [snippet] ([Untitled UI](https://www.untitledui.com/blog/shadcn-alternatives)).
- **Cost**: the same as the Radix primitives underneath (B4). The problem is sameness, not speed.

#### A19. Published motion tokens: Material 3, IBM Carbon and SwiftUI [verified]
Links: [MotionTokens.kt](https://github.com/androidx/androidx/blob/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/MotionTokens.kt); [StandardMotionTokens.kt](https://github.com/androidx/androidx/blob/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/StandardMotionTokens.kt); [ExpressiveMotionTokens.kt](https://github.com/androidx/androidx/blob/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ExpressiveMotionTokens.kt); [@carbon/motion](https://www.npmjs.com/package/@carbon/motion)
- Material 3 durations: short 50, 100, 150, 200 ms; medium 250 to 400; long 450 to 600; extra-long 700 to 1000. Curves: emphasized `(0.2, 0, 0, 1)`, emphasized decelerate `(0.05, 0.7, 0.1, 1)`, emphasized accelerate `(0.3, 0, 0.8, 0.15)`.
- Material 3 springs, as damping ratio and stiffness: standard spatial 0.9 with 1400, 700 or 300 (fast, default, slow); expressive spatial 0.6 with 800, 0.8 with 380, 0.8 with 200.
- Carbon 11.59.0: fast-01 70 ms ("Micro-interactions such as button and toggle"), fast-02 110, moderate-01 150 ("Default transition speed"), moderate-02 240 ("Expansion, system communication, toast"), slow-01 400, slow-02 700; productive standard `(0.2, 0, 0.38, 0.9)`, expressive standard `(0.4, 0.14, 0.3, 1)`, productive exit `(0.2, 0, 1, 0.9)`. Carbon's website has listed 240 ms against fast-01, contradicting its own package [snippet] ([overview](https://carbondesignsystem.com/elements/motion/overview/)); the package is the code truth.
- The consensus across A2, A11 and A19: micro-interactions 70 to 200 ms; dropdowns 150 to 250; modals, drawers and toasts 240 to 500; damping ratio 0.8 to 1.0 for spatial springs (Motion's `bounce: 0.2` is a ratio of 0.8; SwiftUI's default is 1.0), with real bounce (0.6) kept for expressive moments.
- **Cost**: tokens are free. What they buy is that the remaining per-frame question is only which property gets animated.

### B. Five motion libraries, read from source, show where cost hides

#### B1. Motion (motion.dev, formerly Framer Motion) [verified]
Link: https://github.com/motiondivision/motion (package `motion-dom`, read at 15.0.3 from its sourcemaps)
- It hands only four properties to the browser's Web Animations API, and the comment says why colors are not among them:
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
([accelerated-values.ts](https://github.com/motiondivision/motion/blob/main/packages/motion-dom/src/animation/waapi/utils/accelerated-values.ts))
- Springs reach the compositor by being sampled every 10 ms into a CSS `linear()` string; without `linear()` support, WAAPI falls back to 300 ms ease-out:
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
([linear.ts L3 to L16](https://github.com/motiondivision/motion/blob/main/packages/motion-dom/src/animation/waapi/utils/linear.ts), types removed)
- Interruption with velocity: "WAAPI doesn't natively have any interruption capabilities," so Motion calls `commitStyles()`, cancels, and seeds the next animation by sampling the curve at "now" and "now minus 10 ms":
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
([MultiValueAnimation.ts L904 to L915](https://github.com/motiondivision/motion/blob/main/packages/motion-dom/src/animation/MultiValueAnimation.ts))
- Its frame loop runs all reads before all writes each frame (`setup, read, resolveKeyframes, preUpdate, update, preRender, render, postRender`) and clamps the frame delta at 40 ms ([batcher.ts](https://github.com/motiondivision/motion/blob/main/packages/motion-dom/src/frameloop/batcher.ts)). Defaults when none are given: `x`, `y` and `rotate` spring at stiffness 500, damping 25; `scale` at 550, 30; opacity and colors 0.3 s on `[0.25, 0.1, 0.35, 1]` ([default-transitions.ts](https://github.com/motiondivision/motion/blob/main/packages/motion-dom/src/animation/utils/default-transitions.ts)).
- Layout animations (`layout`, `layoutId`) are FLIP with scale correction for radius and shadow, and they "run on the main thread in every version" (Kowalski's STANDARDS.md L118 to L121).
- **Cost** (k = duration / 10 ms, so 50 stops for a 500 ms spring; v = values animated on the JavaScript path): on the accelerated path, zero main-thread work per frame after the first; O(k) time and space to build the `linear()` string once; O(1) per interruption (two samples and one `commitStyles`, which triggers one style recalculation). On the JavaScript path, O(v) per frame with a closed-form O(1) spring sample per value, plus a style write, plus layout if the property is geometric.

#### B2. react-spring, the counterexample [verified]
Link: https://github.com/pmndrs/react-spring (`packages/core`, read at 10.1.2)
- Presets, mass 1: `default` tension 170 and friction 26; `gentle` 120 and 14; `wobbly` 180 and 12; `stiff` 210 and 20; `slow` 280 and 60; `molasses` 280 and 120 ([constants.ts](https://github.com/pmndrs/react-spring/blob/main/packages/core/src/constants.ts)).
- It integrates the physics numerically in fixed 1 ms steps inside every animation frame:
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
([SpringValue.ts L296 to L326](https://github.com/pmndrs/react-spring/blob/main/packages/core/src/SpringValue.ts#L296-L326), bounce branch removed)
- **Cost** (dt = milliseconds since the last frame, per animated value): O(dt / 1 ms) steps per frame, about 17 at 60 Hz and 8 at 120 Hz, then a main-thread style write. A 100 ms long frame runs 100 steps before it can draw, so jank compounds instead of recovering. Popmotion, Motion's predecessor, used a closed-form spring instead (`restSpeed` 2, `restDelta` the smaller of |to - from| / 100 and 0.4), which is O(1) per sample ([spring.ts](https://github.com/Popmotion/popmotion/blob/master/packages/popmotion/src/animations/generators/spring.ts#L56-L90)).

#### B3. auto-animate by FormKit, drop-in FLIP in plain JavaScript [verified]
Link: https://github.com/formkit/auto-animate (`src/index.ts`, npm 0.11.0); usage is `autoAnimate(parentEl)`.
- Defaults are `{ duration: 250, easing: "ease-in-out" }`; one `MutationObserver` and one `ResizeObserver` watch the children; it switches itself off under `prefers-reduced-motion: reduce` unless a plugin is passed; off-screen elements skip the animation.
- The move step is FLIP through WAAPI, but it also animates real width and height when the size changed:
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
([index.ts L651 to L697](https://github.com/formkit/auto-animate/blob/master/src/index.ts#L651-L697), condensed)
- Entering items start at `scale(.98)` and opacity 0 and run 375 ms `ease-in` (which A2 would reject); exits use `ease-out`.
- **Cost** (c = children of the watched parent, b = boxes affected by a size change): per DOM mutation, O(c) rect reads batched after one layout. Per frame, compositor-only when an item only moved, but layout every frame for 250 ms, O(b), when its width or height changed, and b can include siblings and ancestors in normal flow.

#### B4. Radix Primitives: Presence and FocusScope [verified]
Links: [presence.tsx](https://github.com/radix-ui/primitives/blob/main/packages/react/presence/src/presence.tsx#L84-L157); [focus-scope.tsx](https://github.com/radix-ui/primitives/blob/main/packages/react/focus-scope/src/focus-scope.tsx#L375-L443)
- Presence keeps a closing element mounted through its CSS exit animation: it compares `getComputedStyle(node).animationName` before and after the state flips, waits for `animationend` or `animationcancel`, and briefly forces `animationFillMode = 'forwards'` to avoid a one-frame flash. It relies on `@keyframes`, which restart rather than retarget when interrupted.
- FocusScope traps Tab by walking the whole container for tabbable candidates whenever focus reaches an edge:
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
(focus-scope.tsx L375 to L443, comment lines removed)
- **Cost** (M = elements inside the scope, h = depth from a candidate to the container): Presence is O(1) per open or close, one computed-style read that may flush style. FocusScope is O(M) per Tab press at an edge, plus O(h) `getComputedStyle` calls per candidate tested; never per frame. A native `<dialog>` opened with `showModal()` makes the rest of the page inert inside the browser and removes this walk (C3).

#### B5. Floating UI, positioning for tooltips and menus [verified]
Link: https://github.com/floating-ui/floating-ui (`packages/dom/src/autoUpdate.ts`, `packages/core/src/computePosition.ts`, 1.8.0)
- `autoUpdate` listens for scroll and resize on every overflow ancestor and adds a `ResizeObserver` and a layout-shift `IntersectionObserver`; per-frame polling is opt-in:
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
([autoUpdate.ts L275 to L283](https://github.com/floating-ui/floating-ui/blob/master/packages/dom/src/autoUpdate.ts#L275-L283))
- `computePosition` runs the middleware list and may restart it (for `flip` and `size`) up to `MAX_RESET_COUNT = 50` times ([computePosition.ts](https://github.com/floating-ui/floating-ui/blob/master/packages/core/src/computePosition.ts)).
- **Cost** (m = middleware, a = overflow ancestors): per update O(m·a), times up to 50 resets in the worst case, with `getBoundingClientRect` reads on both elements, which force layout only if layout is dirty. With `animationFrame: true`, one rect read per frame: O(1) when layout is clean, a full forced layout when the app wrote to the DOM earlier in that frame. Space O(a) listeners. CSS anchor positioning (C4) moves all of this into layout.

### C. Nine native platform features that replace those libraries

By December 2026 the browser does most of what B1 to B5 did, at zero bytes. Whether frames run on the compositor depends on the property animated, not on the API; the main gotcha is that a view transition's default group animation includes width and height.

| Feature | Baseline (web-features 3.50.0) | Chrome | Firefox | Safari |
|---|---|---|---|---|
| Same-document View Transitions | Newly available 2025-10-14 | 111 | 144 | 18 |
| Cross-document View Transitions | Newly available 2026-12-08 | 126 | 162 | 18.2 |
| `@starting-style` | Newly available 2024-08-06 | 117 | 129 | 17.5 |
| `transition-behavior: allow-discrete` | Newly available 2024-08-06 | 117 | 129 (BCD: partial) | 17.4 |
| `overlay` property | Not Baseline | 117 | no | no |
| Popover API | Newly available 2025-01-27 | 116 | 125 | 17 |
| `<dialog>` | Widely available | 37 | 98 | 15.4 |
| Invoker commands (`commandfor`) | Newly available 2025-12-12 | 135 | 144 | 26.2 |
| CSS anchor positioning | Newly available 2026-12-08 | 125 core, 157 all | 147 core, 162 all | 26 core, 27 all |
| Scroll-driven animations | Newly available 2026-10-27 | 115 | 159 | 26 |
| `linear()` easing | Widely available 2026-06-11 | 113 | 112 | 17.2 |
| `interpolate-size`, `calc-size()` | Not Baseline | 129 | no | Technology Preview only |
| `::details-content` | Newly available 2025-09-16 | 131 | 143 | 18.4 |
| `prefers-reduced-motion` | Widely available | 74 | 63 | 10.1 |

Sources: [web-features](https://www.npmjs.com/package/web-features), [BCD](https://www.npmjs.com/package/@mdn/browser-compat-data), [webstatus.dev](https://webstatus.dev/features/view-transitions).

#### C1. View Transitions API [verified]
Link: https://github.com/mdn/content/blob/main/files/en-us/web/api/view_transition_api/using/index.md (MDN, "Using the View Transition API")
- The browser snapshots elements that have a `view-transition-name`, runs your DOM update, then animates pseudo-elements between "static image snapshots." Progressive enhancement takes a few lines:
```js
if (!document.startViewTransition) {
  displayNewImage();
  return;
}
const transition = document.startViewTransition(() => displayNewImage());
```
(MDN, comments removed). Cross-document transitions need only `@view-transition { navigation: auto; }` in both same-origin pages.
- The gotcha is in the spec: each named group's generated keyframes animate size as well as position.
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
([css-view-transitions-1 Overview.bs L1550 to L1575](https://github.com/w3c/csswg-drafts/blob/main/css-view-transitions-1/Overview.bs), variables shown as names). Chrome therefore ran group animations on the main thread; from Chrome 144, width and height animations whose values do not change "may run on the Compositor" [snippet] ([bram.us](https://bram.us/2025/11/13/animating-css-width-or-height-no-longer-force-a-main-thread-animation-in-chrome-under-the-right-conditions)), and CSSWG issue 11657 and Mozilla bug 2000047 track letting engines drop no-op sizes.
- The transition is skipped entirely if the page is hidden when it starts.
- **Cost** (P = pixels of the k named elements plus the root): per transition, O(P) snapshot raster and O(P) GPU memory (about 4 bytes per pixel, browser-dependent) plus one layout of the new DOM. Per frame, the cross-fade and the group transform are compositor work; when a group's size changes, O(k) pseudo-element boxes get main-thread style and layout every frame. Keep same-sized elements the same size, or override the group keyframes to animate transform only.

#### C2. `@starting-style` with `transition-behavior: allow-discrete` [verified]
Link: https://github.com/mdn/content/blob/main/files/en-us/web/css/reference/at-rules/@starting-style/index.md
- It gives an element a "before" style for its first render or its exit from `display: none`, so a normal, interruptible transition plays on insertion; `allow-discrete` flips `display` (and `overlay`, which defers "the removal of the element from the top layer... until the animation ends") at the right end of the transition:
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
(MDN; the example starts from `scaleX(0)`, which A2 would replace with 0.9 or more)
- **Cost**: per show or hide, one style recalculation per element, O(1); per frame, O(1) compositor work for opacity and transform; `display` and `overlay` flip once. Because these are transitions, a reversal mid-flight retargets from the current value, but velocity is not preserved. `overlay` is Chromium-only, so in other engines a closing popover can leave the top layer before its fade ends (an inference from MDN's description).

#### C3. Popover API, `<dialog>` and invoker commands [verified]
Link: https://github.com/mdn/content/blob/main/files/en-us/web/api/popover_api/using/index.md
- `<button popovertarget="mypopover">` toggles any element that carries the `popover` attribute, which stays `display: none` until shown; a bare `popover` means `popover="auto"`, which light-dismisses.
- Together they replace the JavaScript half of a primitive library: the top layer replaces portals and z-index fights, `showModal()` makes the rest of the page inert (replacing B4's TreeWalker), and C2 replaces Presence's wait for `animationend`. `popover="hint"` and `dialog closedby` are not Baseline yet.
- **Cost**: per open, O(1) top-layer insertion and focus handling inside the browser, with no per-frame cost of their own (an inference; no engine publishes this).

#### C4. CSS anchor positioning [verified]
Link: https://github.com/mdn/content/blob/main/files/en-us/web/css/guides/anchor_positioning/using/index.md
- Tether a popup to its trigger with no script:
```css
.anchor { anchor-name: --my-anchor; }
.infobox {
  position: fixed;
  position-anchor: --my-anchor;
}
```
(MDN) Placement uses `position-area`; fallbacks use `position-try-fallbacks`.
- It became Baseline on 2026-12-08, eight days before this report. The core (`anchor-name`) shipped in Chrome 125, Firefox 147 and Safari 26, but every sub-feature needs Chrome 157, Firefox 162 and Safari 27.
- **Cost** (a = anchored elements, f = fallbacks tried): solved inside layout, so no JavaScript, no listeners and no extra frame; roughly O(a·f) per layout. That figure is an inference about engine internals; no engine publishes one.

#### C5. Scroll-driven animations [verified]
Link: https://github.com/GoogleChrome/developer.chrome.com/blob/main/site/en/blog/scroll-animation-performance-case-study/index.md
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
(Chrome case study) With heavy main-thread work added to both versions, "the classic JavaScript version becomes janky and sluggish ... the CSS version is completely unaffected by the heavy JavaScript work."
- Scroll-linked movement is also the classic vestibular trigger; W3C names parallax as the typical non-essential animation ([W3C Understanding 2.3.3](https://w3c.github.io/wcag/understanding/animation-from-interactions.html)). A reading-progress bar is the safe use.
- **Cost**: O(1) per animation per scroll frame on the compositor when the property is `transform` or `opacity`. A layout property on a scroll timeline brings back per-frame layout, O(b).

#### C6. `linear()` easing: springs in pure CSS [verified]
Link: https://github.com/mdn/content/blob/main/files/en-us/web/css/reference/values/easing-function/linear/index.md
- `linear(0, 0.25 75%, 1)` is a piecewise-linear curve through its stops. Sample a spring every 10 ms (B1's generator) and the spring becomes a constant that runs wherever the property runs, which for `transform` and `opacity` is the compositor. ATLAS already ships one: `--ease-spring` in `design-tokens.json`, 31 stops peaking at 1.0754 (about 7.5% overshoot), used for the press `scale` on `.btn` and `.pw-tab` (`css/styles.css:234`, `:368`).
- Declare a `cubic-bezier` fallback first; a browser that does not understand `linear()` drops that declaration.
- **Cost** (k = stops): per frame, evaluating the easing is O(log k) or O(k) depending on the engine (unspecified); space O(k). The limit is physics, not speed: a CSS spring has a fixed duration, and an interrupted transition restarts with zero velocity, unlike B1's `setWithVelocity` or SwiftUI's springs (A11).

#### C7. `interpolate-size`, `calc-size()` and `::details-content` [verified]
Link: https://github.com/mdn/content/blob/main/files/en-us/web/css/reference/properties/interpolate-size/index.md
```css
:root {
  interpolate-size: allow-keywords;
}
```
(MDN) It "does not enable animating between two intrinsic size values. One end of the animation must be a `<length-percentage>`." It is Chromium-only today, so treat it as progressive enhancement: other engines open at once.
- **Cost** (b = boxes whose geometry depends on the animated height): layout every frame, O(b), never compositor work. A height-free alternative is `transform: scaleY` plus opacity, or `clip-path`, accepting some distortion. Measured in ATLAS, whose accordion uses exactly this rule (`css/styles.css:727-732`): opening the largest FAQ category (22 items) at a 4x CPU slowdown cost about 0.6 ms of layout and 1.3 ms of paint per frame, and no frame exceeded 16.8 ms. Fine at that size; re-check only if a card ever holds hundreds of rows.

#### C8. `prefers-reduced-motion` [verified]
Links: [Sonner styles.css L708](https://github.com/emilkowalski/sonner/blob/main/src/styles.css); [auto-animate index.ts L1167](https://github.com/formkit/auto-animate/blob/master/src/index.ts); [STANDARDS.md L163 to L177](https://github.com/emilkowalski/skills/blob/main/skills/review-animations/STANDARDS.md)
- Widely available (Chrome 74, Firefox 63, Safari 10.1). Sonner turns every transition off, auto-animate disables itself, and Kowalski keeps opacity and color while dropping movement. The last is the better rule, because deleting all motion also deletes the cues that say what changed.
- JavaScript-driven motion (`element.animate`, `startViewTransition`) has to check `matchMedia` itself, because CSS rules do not stop it ([W3C SCR40](https://w3c.github.io/wcag/techniques/client-side-script/SCR40)).
- **Cost**: zero; it only removes frames.

#### C9. FLIP: First, Last, Invert, Play [origin snippet; implementations verified]
Links: Paul Lewis, https://aerotwist.com/blog/flip-your-animations/ [snippet]; implementations in B1 and B3.
- Measure the box before and after a layout change, apply the inverse transform so it still looks like "before," then animate the transform to none. Paul Lewis coined it in 2015 to turn `top`, `left`, `width` and `height` changes into `transform` and `opacity` [snippet]. View Transitions are the browser-native version (C1).
- B3's excerpt is a working vanilla implementation: stored rect (First), `getBoundingClientRect` (Last), `translate(deltaLeft, deltaTop)` (Invert), WAAPI to `translate(0, 0)` (Play).
- **Cost** (m = elements animated, b = boxes the change dirties): First, m reads (one layout if dirty); mutate; Last, m reads (exactly one forced layout, O(b)); Invert, m transform writes and one style recalculation; Play, O(m) compositor updates per frame and zero main-thread work. Total O(m + b) per interaction with two layouts, and O(m) space. Interleave a read and a write per element and every read forces a fresh layout, O(m·b): that is layout thrashing (D8), and it is ATLAS's slowest interaction. When the size changes, `scale` stretches text and corners, and the fixes cost more: counter-scaling children is O(children) main-thread work per frame (Motion), and animating real width and height is O(b) layout per frame (auto-animate).

### D. Seventeen techniques that cut per-interaction work from N to V, log N or 1

The recurring move is to change the variable that cost depends on: from N to V (windowing, `content-visibility`), from N listeners to 1 (delegation), from k forced layouts to 1 (batching), from the main thread to the compositor or a worker. None of them removes the first layout of whatever is actually rendered. Unless a library is named, the excerpts in this part were written for this research; the Fenwick tree, prefix-sum search and ring buffer were run in Node against a brute-force check (random sizes, n = 1 to 1000, all offsets) and passed.

#### D1. Fixed-height windowing [verified]
Link: react-window `getStartStopIndices.ts` L36 to L48: https://github.com/bvaughn/react-window/blob/main/lib/core/getStartStopIndices.ts#L36-L48
- With uniform rows, the visible range is one division (`Math.floor(containerScrollOffset / itemSize)`), row i sits at `index * itemSize`, and the total height is `itemCount * itemSize` ([createCachedBounds.ts](https://github.com/bvaughn/react-window/blob/main/lib/core/createCachedBounds.ts#L20-L23)).
```js
const ROW = 32, OVERSCAN = 4;
function visibleRange(scrollTop, viewportH, count) {
  const first = Math.max(0, Math.floor(scrollTop / ROW) - OVERSCAN);
  const last = Math.min(count - 1, Math.ceil((scrollTop + viewportH) / ROW) - 1 + OVERSCAN);
  return [first, last];
}
// spacer.style.height = count * ROW + 'px';   // full scroll height in O(1)
// row i: style.transform = `translateY(${i * ROW}px)`; reuse row nodes (pool of V)
```
- Catches: unmounted rows do not exist, so find-in-page, screen readers and anchor links cannot reach them, unlike `content-visibility` (D10). Setting `aria-setsize` and `aria-posinset` is the usual mitigation, and browsers cap element height (commonly cited as about 33.5 million px in Chrome); neither was verified against a source in this research.
- **Cost** (N = rows in the data, V = rows mounted): O(1) range math and O(V) DOM work per scroll; O(1) memory for positions. A grid of c columns is the same arithmetic multiplied by c.

#### D2. Variable-height windowing: prefix sums and binary search [verified]
Links: TanStack Virtual, `findNearestBinarySearchFlat` and `calculateRangeImpl`: https://github.com/TanStack/virtual/blob/main/packages/virtual-core/src/index.ts#L3594-L3700 ; react-window L55 to L86: https://github.com/bvaughn/react-window/blob/main/lib/core/getStartStopIndices.ts#L55-L86
- Keep `starts[i]`, the sum of the sizes before row i, and binary search it. TanStack stores `start, size` pairs in a `Float64Array`, commented "Monomorphic Float64Array variant... JITs the inner load to a typed-array bounds-check + load with no indirect call."
```js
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
- A resize at index i invalidates every later start. TanStack records the lowest resized index (`pendingMin`) and rebuilds once from there, so K resizes in a frame cost O(N - min), not O(K·N); `shouldAdjustScrollPositionOnItemSizeChange` shifts the scroll offset when a row above the viewport changes so content does not jump. The browser's own scroll anchoring can fight that correction, and `overflow-anchor: none` opts out (Baseline since 2026-09-14) ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll_anchoring/Overview)). react-virtuoso stores runs of equal sizes in an AA tree instead, so its costs scale with R, the number of distinct runs ([sizeSystem.ts](https://github.com/petyosi/react-virtuoso/blob/master/packages/react-virtuoso/src/sizeSystem.ts#L228-L256)).
- **Cost** (N and V as above, i = first changed index): O(log N) lookup plus O(V) walk per scroll; O(N - i) rebuild after a size change; O(N) memory.

#### D3. Fenwick (binary indexed) tree of row sizes [verified]
Link: virtua 0.56.0 `src/core/layouts/list.ts` L30 to L83: https://github.com/inokawa/virtua/blob/main/src/core/layouts/list.ts#L30-L83 ("A 1-indexed tree of the sizes, which offsets[0] only pads.")
```js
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
(written for this research; tested against brute force for n = 1 to 1000 with random sizes and updates)
- virtua's own lookup is a binary search that calls the O(log N) prefix sum at each step, so it is O(log² N), about 400 additions at N = 1,000,000 ([cache.ts](https://github.com/inokawa/virtua/blob/main/src/core/cache.ts)); the descent above is O(log N). TanStack optimizes constant factors, virtua the asymptotic update cost.
- **Cost** (N = rows): O(log N) per measured size change and per offset lookup; O(N) memory. It does not help insertion at the top, where every index shifts and virtua rebuilds in O(N).

#### D4. Event delegation with `closest()` [verified]
Links: https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Event_bubbling ; https://developer.mozilla.org/en-US/docs/Web/API/Element/closest
```js
list.addEventListener('click', (e) => {
  const row = e.target.closest('[data-id]');
  if (!row || !list.contains(row)) return;   // ignore matches outside the list
  select(row.dataset.id);
});
```
- Rows can be added, removed or recycled (D1) with no listener bookkeeping. Catches, from general DOM knowledge rather than a source read here: `focus`, `blur`, `mouseenter` and `mouseleave` do not bubble (use `focusin`, `focusout`, `pointerover`, `pointerout`); a child's `stopPropagation()` hides events; a clickable row still needs a real button or link inside for keyboard users.
- **Cost** (N = rows, D = depth from target to container, usually under 20): setup and memory drop from O(N) listeners to O(1); each event pays O(D) for `closest()`. That is not O(1), but with a class or attribute selector it is effectively constant on real pages. In ATLAS, delegation would save allocation, not time anyone feels (see the ATLAS section).

#### D5. Passive touch and wheel listeners [verified]
Link: https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener
```js
el.addEventListener('touchstart', onTouch, { passive: true });
```
- A passive listener lets "the browser... start the default action immediately, without waiting for the listener to finish." Passive is already the default for `wheel`, `mousewheel`, `touchstart` and `touchmove` on `window`, `document` and `body`. Chromium forwards input to the main thread whenever "there's a synchronous Javascript touch or wheel handler" ([how_cc_works.md](https://github.com/chromium/chromium/blob/main/docs/how_cc_works.md)).
- **Cost**: scrolling no longer waits on script; the trade is that the listener cannot call `preventDefault()`.

#### D6. IntersectionObserver instead of scroll handlers [verified]
Links: https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API ; https://w3c.github.io/IntersectionObserver/#run-the-update-intersection-observations-steps
```js
const io = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) loadMore(e.target);
}, { rootMargin: '600px 0px' });                  // start before it is visible
io.observe(sentinel);
```
- It replaces "event handlers and loops calling methods like Element.getBoundingClientRect()" on the main thread. Limits: the callback is asynchronous and coarse (thresholds, not pixels).
- **Cost** (T = observed targets): the engine checks every target once per rendering update, O(T), without forcing layout, and the callback costs O(crossings), not O(scroll distance). Observing all N rows is still O(N) per frame, so observe one sentinel (T = 1) or only the mounted rows (T = V).

#### D7. ResizeObserver instead of measuring on resize [verified]
Link: https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver
```js
const ro = new ResizeObserver((entries) => {
  for (const e of entries) sizes.set(e.target.dataset.i, e.borderBoxSize[0].blockSize);
});
rows.forEach((r) => ro.observe(r));
```
- Sizes arrive after layout and before paint. If the callback resizes observed elements, the engine re-runs only deeper elements and otherwise reports "ResizeObserver loop completed with undelivered notifications."
- **Cost** (T as above): O(T) per pass, delivered without a forced layout. ATLAS uses one per pathway choice layer to re-place its tab underline with a transform write (`js/pathways.js:297-298`).

#### D8. Read and write batching (FastDOM, `requestAnimationFrame`) [verified]
Links: https://github.com/wilsonpage/fastdom ; Paul Irish's list of what forces layout: https://gist.github.com/paulirish/5d52fb081b3570c81e3a [snippet]
```js
// Bad: each read after a write forces a new layout (k layouts).
for (const el of els) el.style.width = el.parentNode.offsetWidth + 'px';
// Good: all reads, then all writes: at most one forced layout, then one normal layout.
const widths = els.map((el) => el.parentNode.offsetWidth);
requestAnimationFrame(() => els.forEach((el, i) => { el.style.width = widths[i] + 'px'; }));
```
- FastDOM queues measure and mutate jobs and empties the queues "reads, then writes" at the next frame (about 600 bytes gzipped); it only works if every module cooperates. Reads that force layout include `offsetWidth`, `offsetTop`, `clientWidth`, `getBoundingClientRect()`, `innerWidth` and `focus()` [snippet].
- **Cost** (k = interleaved read and write pairs, b = boxes dirtied): from k forced layouts, O(k·b), down to one, O(b). This is the fix ATLAS needs most: its slowest interaction is this exact pattern.

#### D9. CSS containment [verified]
Links: https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Using ; https://drafts.csswg.org/css-contain-2/#containment-layout
```css
.card   { contain: content; }                       /* layout paint style */
.widget { contain: strict; contain-intrinsic-size: auto 320px; } /* + size: dirtying stops here */
```
- "Layout is normally scoped to the entire document... By using `contain: layout` you can tell the browser it only needs to check this element." With size and layout containment, working out what a change dirties "can stop at the containment box," which the spec lists as a possible optimization, not a requirement. `contain: content` is safe to apply widely; `strict` can collapse a box to zero size.
- **Cost** (S = the contained subtree): a change inside costs O(S) instead of potentially O(document), where the engine takes the hint.

#### D10. `content-visibility: auto` [verified]
Links: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/content-visibility ; https://web.dev/articles/content-visibility (read from its [GitHub archive](https://github.com/GoogleChrome/web.dev/blob/main/src/site/content/en/blog/content-visibility/index.md))
```css
.feed > section {
  content-visibility: auto;
  contain-intrinsic-size: auto 600px;               /* placeholder, then remembered size */
}
```
- Off-screen sections skip style, layout and paint, yet stay in the DOM, the accessibility tree and find-in-page. web.dev's 2020 demo measured rendering "going from 232ms to 30ms" (7x), and Facebook engineers reported "up to 250ms improvement in navigation times" with `content-visibility: hidden`. The spec suggests a 50% viewport margin for "relevant to the user." Safari 18 to 25 shipped `auto` without find-in-page support; Safari 26 is complete.
- Catches: calling a forced-layout API on skipped content silently renders it; `display: none` elements inside skipped content still appear in the accessibility tree, so use `aria-hidden`.
- **Cost** (C = elements with `content-visibility: auto`): initial render drops from all section content to O(C) plus near-viewport content, and each frame does O(C) proximity checks. Apply it to coarse chunks, not to every row, or C itself dominates. Against D1, all N nodes stay in memory, but search, tab order and screen readers keep working with no script.

#### D11. Compositor-only properties, and `will-change` used sparingly [verified]
Links: https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Animation_performance_and_frame_rate ; https://developer.chrome.com/docs/chromium/renderingng-architecture ; https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/will-change
```css
.drawer      { transform: translateX(-100%); transition: transform 200ms ease-out; }
.drawer.open { transform: none; }
```
```js
btn.addEventListener('pointerenter', () => { drawer.style.willChange = 'transform'; });
drawer.addEventListener('transitionend', () => { drawer.style.willChange = 'auto'; });
```
- MDN's three cost classes: geometry (`left`, `max-width`, `margin-left`, `font-size`) means style, layout and paint; non-geometry (`color`) means style and paint; `transform` and `opacity` "don't even trigger a repaint, because the update is handled in composition." Chromium's property trees also hold filter, clip and blend effects; whether Firefox and Safari composite `filter` was not verified.
- `will-change` is "a last resort": set it from script just before the change and remove it after, because a stylesheet rule keeps the layer indefinitely.
- **Cost** (N = elements on the page): per frame, one style recalculation of the animated element and no layout or paint, independent of N; a `left` or `width` animation costs layout over its dirty scope, which can be the whole document without containment. Memory is per layer and scales with pixel area, about width × height × DPR² × 4 bytes, roughly 10 MB for one full-screen layer on a 412 × 915 CSS px phone at DPR 2.625 ([dev.to, "The will-change tax"](https://dev.to/ouvarov/the-will-change-tax-how-a-600-kb-transform-hint-cost-me-5-mb-n26)).

#### D12. Narrow selectors and tightly anchored `:has()` [verified]
Links: Blink [selector_filter.h](https://github.com/chromium/chromium/blob/main/third_party/blink/renderer/core/css/selector_filter.h), [style-invalidation.md](https://github.com/chromium/chromium/blob/main/third_party/blink/renderer/core/css/style-invalidation.md), [check_pseudo_has_argument_context.h](https://github.com/chromium/chromium/blob/main/third_party/blink/renderer/core/css/check_pseudo_has_argument_context.h); MDN https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:has
```css
body:has(.modal.open) { overflow: hidden; }          /* any mutation under body may re-check the page */
.gallery:has(> .item.selected) { outline: 2px solid var(--accent); } /* only direct children */
```
- Blink's selector filter (a Bloom filter with one hash) discards "60-70% of rules in early processing" on 2022-era pages, and invalidation sets restyle only the elements a change can affect. `:has()` reverses the direction: for `:has(.a)` Blink must "Traverse all descendants of the :has() anchor element," while `:has(> .a)` needs only a fixed-depth check. MDN advises keeping the anchor off `body`, `:root` and `*`, and using `>` or `+` inside. `:has()` is Baseline widely available since 2026-06-19.
- **Cost** (S = the anchor's subtree): a mutation under a broad `:has()` anchor can cost O(S); a child-combinator argument on a narrow container costs O(children). Cheaper still is toggling a class on the element that needs the style.

#### D13. Keyed `Map` and `Set` state, and ring buffers [verified]
Link: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map
```js
const byId = new Map(items.map((it) => [it.id, it]));
const selected = new Set();
const isSelected = (id) => selected.has(id);       // not items.find(...)
class Ring {                                       // bounded history: O(1) push, fixed memory
  constructor(cap) { this.buf = new Array(cap); this.cap = cap; this.start = 0; this.len = 0; }
  push(x) { this.buf[(this.start + this.len) % this.cap] = x;
    if (this.len < this.cap) this.len++; else this.start = (this.start + 1) % this.cap; }
  at(i) { return this.buf[(this.start + i) % this.cap]; }   // 0 = oldest
}
```
- Be precise about the guarantee: the spec requires "access times that are sublinear on the number of elements," so a `Map` may be a hash table (O(1) average) or a search tree (O(log N)). `Array.prototype.shift()` moves every element in the spec's algorithm, so draining a queue with it is O(N²) in total (engines may optimize some cases; not verified); a ring or a head index makes it O(N).
- **Cost** (N = items): O(N) once to build the index, then sublinear per lookup (constant on average in practice); O(1) per ring push; O(N) memory for the index and O(capacity) for the ring.

#### D14. Debounce, throttle and one-run-per-frame coalescing [verified]
Links: https://developer.mozilla.org/en-US/docs/Glossary/Debounce ; https://developer.mozilla.org/en-US/docs/Glossary/Throttle
```js
const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
const perFrame = (fn) => { let queued = false, last;
  return (...a) => { last = a; if (queued) return; queued = true;
    requestAnimationFrame(() => { queued = false; fn(...last); }); }; };
input.addEventListener('input', debounce(runSearch, 150));
scroller.addEventListener('scroll', perFrame(updateHeader), { passive: true });
```
- "The scroll event may fire as often as every pixel scrolled." Debounce waits for quiet and adds latency; throttle caps the rate and drops intermediate values; per-frame coalescing aligns the work with the frame.
- **Cost** (E = events fired): the cost of each run is unchanged; the number of runs drops from E to at most one per interval or per frame.

#### D15. Yield to input: `scheduler.yield()`, `postTask()`, `requestIdleCallback()` [verified]
Links: https://developer.mozilla.org/en-US/docs/Web/API/Scheduler/yield ; https://web.dev/articles/optimize-long-tasks (read from its [GitHub archive](https://github.com/GoogleChrome/web.dev/blob/main/src/site/content/en/blog/optimize-long-tasks/index.md)); https://w3c.github.io/requestidlecallback/#why50
```js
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
- `scheduler.yield()` resumes ahead of other tasks at its priority (Chrome 129, Firefox 142, no Safari). `requestIdleCallback` is capped at 50 ms because input "within 100ms is generally perceived as instantaneous," may never run on a busy thread, and is missing from Safari. A Promise alone does not yield; the `setTimeout` inside it does.
- **Cost** (N = work items): total work stays O(N); what yielding bounds is the longest uninterrupted main-thread slice, which is what input latency depends on. The 8 ms chunk is a judgment call from the 120 Hz budget, not a sourced figure.

#### D16. Web Workers with transfer, and OffscreenCanvas [verified]
Links: https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers ; https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas
```js
const worker = new Worker('worker.js', { type: 'module' });
const buf = new Float64Array(1_000_000).buffer;
worker.postMessage({ buf }, [buf]);                    // zero-copy; buf is now detached here
const off = canvas.transferControlToOffscreen();
worker.postMessage({ canvas: off }, [off]);           // worker calls off.getContext('2d')
```
- Messages are copied (serialized and deserialized) unless transferred, which is "a zero-copy operation." OffscreenCanvas is Baseline widely available since 2025-09-27. Workers have no DOM.
- **Cost** (B = message bytes): copying is O(B) on each side; transferring moves no bytes; the compute leaves the main thread entirely.

#### D17. Bound N: pagination, `<details>` and `hidden="until-found"` [verified]
Links: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/hidden ; https://github.com/whatwg/html/blob/main/source
```html
<ul id="page"></ul>
<details id="more"><summary>Older items</summary><ul id="older"></ul></details>
<section hidden="until-found">Archived notes stay findable by Ctrl+F</section>
<script type="module">
  more.addEventListener('toggle', () => {
    if (more.open && !older.childElementCount) renderOlder(older);   // O(page) on demand
  });
</script>
```
- `hidden="until-found"` hides content but reveals it, firing `beforematch`, on a find-in-page or fragment match; browsers implement it with `content-visibility: hidden`. Support: Chrome 102, Firefox 148, Safari 26.2 partial (it "does not correctly scroll to the matching text"); not Baseline.
- Progressive disclosure is also a learning choice: an explicit "older items" control leaves the person in charge of what expands, and `until-found` keeps hidden text searchable.
- **Cost** (N = items, p = page size): first render O(p) instead of O(N); each expansion O(p), on demand.

## Slop is stacked defaults, and ATLAS wears the warm one

Critics define AI slop UI as "the visual output of an AI coding tool given a task with no design direction. It defaults to the statistical center of its training data" [snippet] ([prg.sh](https://prg.sh/ramblings/Why-Your-AI-Keeps-Building-the-Same-Purple-Gradient-Website)), and Anthropic's own frontend-design skill calls the results "defaults rather than choices" that "appear regardless of subject" ([SKILL.md](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)). The test is the stack, not any one choice: the avoid-ai-design README says "the combination, not any single hit, is what reads as generated," treats six or more distinct tells in one file as a template, and reports that 57 of 120 AI-built pages in a 2026 count carried six or more (README claims, not independently checked) ([avoid-ai-design](https://github.com/funboy322/avoid-ai-design)). Every critic allows a tell when the brief motivates it; a purple gradient can be right for a brand that owns purple [snippet] ([925studios](https://www.925studios.co/blog/ai-slop-design-tells)).

| First-order tells (the obvious defaults) | Second-order tells (the tasteful escapes that became defaults) |
|---|---|
| Inter, Roboto or the system stack as the only face, with no display face ([avoid-ai-design](https://github.com/funboy322/avoid-ai-design); [Impeccable](https://github.com/pbakaus/impeccable)) | "A warm cream background (near #F4F1EA) with a high-contrast serif display and a terracotta or warm-clay accent (often near #D97757, Anthropic's own Claude-interaction accent, so on a user's brief it reads as a tell)" ([frontend-design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)) |
| Purple or indigo gradients fading to blue, gradient headline text, orbs and bokeh ([avoid-ai-design](https://github.com/funboy322/avoid-ai-design)); the purple traces to Tailwind's indigo defaults [snippet] ([prg.sh](https://prg.sh/ramblings/Why-Your-AI-Keeps-Building-the-Same-Purple-Gradient-Website)) | Near-black with one acid-green or vermilion accent; broadsheet hairlines and zero radius ([frontend-design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)) |
| Centered hero, subhead, two buttons, a three-card feature grid, the stock section order, a four-column footer, a faint grid backdrop ([avoid-ai-design](https://github.com/funboy322/avoid-ai-design)) | Template chrome: a tracked all-caps eyebrow above every heading, `A · B · C` meta strings, tinted near-black for black, monospace for small data labels, "→" appended to links, one italic or colored word in a headline, decorative 01 / 02 / 03 numbering ([frontend-design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)) |
| `rounded-2xl`, `shadow-lg` and `backdrop-blur` on everything, "straight from the shadcn defaults"; an icon in a rounded square above every heading; cards in cards; one radius and one `rgba(0,0,0,.1)` shadow for every level ([avoid-ai-design](https://github.com/funboy322/avoid-ai-design); [Impeccable](https://github.com/pbakaus/impeccable); [frontend-design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)) | The "tasteful free font" set (Space Grotesk, Geist, Instrument Serif, Fraunces) and one-note single-hue palettes ([avoid-ai-design](https://github.com/funboy322/avoid-ai-design)) |
| "Fade-and-slide-up entrances on each section and hover transitions on every card," bounce easing, count-up stats, typing headlines, motion that ignores reduced motion ([frontend-design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md); [avoid-ai-design](https://github.com/funboy322/avoid-ai-design)) | "The Linear effect": dark background, blurred gradient art, glowing accents [secondary] ([buildmvpfast](https://www.buildmvpfast.com/blog/linear-aesthetic-tokens-density-keyboard-first-ux-2026)) |
| Lucide icons and the sparkle-for-AI, "Elevate / Seamless / Powerful," "Trusted by 10,000+ teams," "Sarah K." testimonials, gray text on color, missing focus states, "No projects yet," the "+20.1% from last month" KPI row ([avoid-ai-design](https://github.com/funboy322/avoid-ai-design); [Impeccable](https://github.com/pbakaus/impeccable)) | |

The slop list and the speed list overlap. Fade-up on every section and a hover lift on every card are both generic and frames nobody asked for, which is why every exemplar in Part A animates only in response to input. The remedies the critics propose are concrete: ground the design in the subject's own world, write down 4 to 6 named hex values, typefaces and roles before coding, "Spend your boldness in one place," and "remove one accessory" ([frontend-design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)). Two deterministic linters can make this a check rather than a taste argument: Impeccable runs "63 deterministic rules" with no LLM ([Impeccable](https://github.com/pbakaus/impeccable)), and avoid-ai-design exits with code 2 on its top findings so it can gate CI ([avoid-ai-design](https://github.com/funboy322/avoid-ai-design)). Either would turn an AGENTS.md "no check yet" design rule into a check.

### ATLAS's colors, measured against the warm default

The comparison below was computed in this research from `design-tokens.json` (CIEDE2000 color difference, OKLCH coordinates and WCAG 2 contrast), not taken from a source.

| ATLAS token | Hex | OKLCH (L, C, hue) | Compared with | ΔE2000 |
|---|---|---|---|---|
| surface, light | `#F5EFE7` | 0.955, 0.012, 75 | cream `#F4F1EA` (0.959, 0.010, 88) | **1.4** |
| background, light | `#FCFAF7` | 0.986, 0.005, 78 | cream `#F4F1EA` | 2.7 |
| surfaceAlt, light | `#ECE3D7` | 0.920, 0.019, 75 | cream `#F4F1EA` | 4.2 |
| primary, light | `#9C3D1E` | 0.486, 0.134, 38 | terracotta `#D97757` (0.672, 0.131, 39) | 21.8 |
| primary, dark | `#F09A72` | 0.764, 0.117, 46 | terracotta `#D97757` | 9.8 |

The honest reading is that **ATLAS's paper is the cited cream, its clay has the cited terracotta's hue and chroma, and its display face is a system serif** (Iowan Old Style, Palatino, Georgia). That is the first second-order tell by recipe. The difference that matters is lightness: ATLAS pushed the clay down to L 0.486, so `#9C3D1E` on `#FCFAF7` is **6.5:1** and white on it is 6.77:1, while the default `#D97757` on `#F4F1EA` is only **2.77:1**, which fails WCAG's 4.5:1 for text and even the 3:1 line for non-text, and white on it is 3.12:1. A grep of `css/styles.css` and `js/` in this research also found partial hits on the template-chrome tell: seven rules set tracked uppercase labels (`.pw-stage`, `.pw-about-group`, `.nav-heading`, `.map-lane-label`, `.cal-cat`, `.city-year`, `.tour-count`), `.city-year` is an eyebrow above each city heading (`js/guides.js:60`), `·` joins meta strings in at least six places (for example `js/app.js:460`, `:489`, `js/guides.js:121`), and body text `#21180F` is a warm near-black. Absent: Inter, purple, glass (`backdrop-filter` appears only in comments), animated gradients (one 6% static tint on the finished-path card), monospace labels (the token exists, no rule uses it), "→" in interface copy, fade-up on scroll, and emoji chrome. By this count ATLAS shows the warm combination plus three template-chrome details and no first-order tell, which is under avoid-ai-design's six-tell line; but the one it wears most fully is the one Anthropic's skill pins by hex value.

This is a decision for the owner, not for this report. Decision 054 (2026-12-01) records it as the owner's choice of "Direction B" with palette "Terracotta field notes" from the earlier ATLAS UI research, which recommended serif headings and an owned accent and warned only against violet; that research did not have the frontend-design skill's hex-level description, and that newer evidence is what changes the picture. The case for keeping it is real: the tell is about unmotivated defaults, ATLAS's look has a stated reason (a field notebook for a four-year, four-city degree), its clay is an accessible darker cousin of the default, and its uppercase labels mark real categories (stage, year, lane). The case for changing is that visitors cannot see motivation, and the sources say the combination is what reads as generated. The cheapest break follows the skill's own advice to spend boldness in one place: move one leg of the triple (paper, accent hue or serif) rather than all three. Any of those is a token edit, then `node tools/design_tokens.mjs` and its contrast test, and the repo's `make-it-look-like-itself` skill is the process for choosing.

## Layout stays linear in nodes, so the lever is bounding N

Chromium's pipeline runs animate, style, layout, pre-paint, scroll, paint, commit, layerize, raster, activate, aggregate and draw, and "animations of visual effects, and scroll, can skip layout, pre-paint and paint" to run "entirely on the compositor thread" ([RenderingNG architecture](https://developer.chrome.com/docs/chromium/renderingng-architecture)). The HTML spec fixes the order inside a frame: animation-frame callbacks, then a style-and-layout loop that also checks `content-visibility` proximity and delivers ResizeObserver notifications, then IntersectionObserver updates, then paint ([WHATWG HTML](https://html.spec.whatwg.org/multipage/webappapis.html#update-the-rendering)). At 60 Hz all main-thread work must fit in **16.7 ms** ([MDN](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Animation_performance_and_frame_rate)); at 120 Hz the arithmetic budget is 8.3 ms before browser overhead, which one author estimates at up to 4 ms [snippet], and a WebKit bug reports a 120 Hz iPad running pages at 60 fps [snippet] ([WebKit bug 173434](https://bugs.webkit.org/show_bug.cgi?id=173434)).

What cannot be made O(1) is the first style, layout and paint of what you render. LayoutNG keeps block layout O(n) and uses measure and layout caches to bring two-pass flex and grid layout back from a potential O(2^n) to O(n), "resulting in predictably linear performance"; Ian Kilpatrick adds that "if a small incremental change... results in a 50-100ms layout, this is likely an exponential layout bug" ([LayoutNG](https://developer.chrome.com/docs/chromium/layoutng)). Text shaping is costly enough that Blink caches it per space-separated word, with each CJK character treated as a word, so first render is roughly linear in new text ([Blink fonts README](https://github.com/chromium/chromium/blob/main/third_party/blink/renderer/platform/fonts/README.md)). Style recalculation is roughly the invalidated elements times the rules that survive filtering; paint is roughly the display items in the invalidated region; only compositing, raster and draw scale with layers and pixels rather than nodes. Lighthouse warns above about 800 body nodes and errors above about 1,400 ([Lighthouse](https://developer.chrome.com/docs/lighthouse/performance/dom-size)); since Lighthouse 13 that audit lives in the "Optimize DOM size" insight [snippet]. Since the cost per node cannot be removed, **the three honest levers are rendering less (V or a page instead of N), isolating change (containment, compositor-only properties), and moving work off the main thread (compositor, workers)**.

The table checks the common shorthand against what the sources and code actually support.

| Claim people make | What is honestly O(1) or O(log N) | What the shorthand hides |
|---|---|---|
| "Compositor animations are O(1)" | Main-thread work per frame per animated element | Compositor and GPU work scale with layer pixels; about w × h × DPR² × 4 bytes per layer; the first frame needs raster (D11) |
| "Windowing is O(1)" | Range math: O(1) fixed rows, O(log N) variable rows | O(V) DOM per scroll; O(N - i) prefix rebuild; O(N) memory; find-in-page lost (D1, D2) |
| "Fenwick makes it log N" | O(log N) per size change and lookup | O(N) to insert at the top; virtua's own lookup is O(log² N) (D3) |
| "Delegation is O(1)" | O(1) setup and memory | O(D) per event for `closest()` (D4) |
| "Observers are free" | No forced layout | O(T) per frame inside the engine (D6, D7) |
| "Map lookups are O(1)" | Sublinear by spec; hash O(1) on average | O(N) to build; O(N) memory (D13) |
| "View transitions are cheap" | Compositor cross-fade per frame | O(P) snapshot raster and GPU memory; group width and height on the main thread in Chrome when sizes change (C1) |
| "Containment makes it local" | O(S) for a change inside | A permitted optimization, not a required one (D9) |
| "`content-visibility` skips the work" | Off-screen sections skipped | O(C) proximity checks per frame; all N nodes still in the DOM; forced reads undo it (D10) |
| "Debounce or yielding makes it fast" | Fewer runs; a bounded longest slice | Each run costs the same; total work stays O(N); debounce adds latency (D14, D15) |
| "A CSS spring is a spring" | O(1) per frame on the compositor | Fixed duration; no velocity on interruption (C6) |

Big-O also hides constants, and at small N the constants decide. ATLAS's largest screen holds 892 elements, its O(N) full-root rebuilds measured 6 to 19 ms at a 4x slowdown, and its slowest interaction is not an asymptotic problem at all but a constant-factor one: a read-after-write inside a loop over 14 layers, which turns O(L + b) into O(L·b) for L layers.

## Measure against 200 ms, 0.1 and a 16.7 ms frame

The Core Web Vitals thresholds did not change in 2025 or 2026; what changed was reach. The web-vitals library still exports `INPThresholds = [200, 500]`, `LCPThresholds = [2500, 4000]` and `CLSThresholds = [0.1, 0.25]`, with values "up to and including" the first number rated good ([web-vitals README](https://github.com/GoogleChrome/web-vitals/blob/main/README.md); [onINP.ts](https://github.com/GoogleChrome/web-vitals/blob/main/src/onINP.ts)). A roundup claim that the March 2026 core update lowered good LCP to 2.0 s [snippet] is contradicted by that source. Safari 26.2 (December 12, 2025) added the LCP and Event Timing APIs, making LCP and INP measurable in all major engines, but **CLS and Long Animation Frames remain Chromium-only** [snippet] ([web.dev](https://web.dev/blog/lcp-and-inp-are-now-baseline-newly-available)), so a layout-shift regression on an iPhone is invisible in field data and has to be caught in the lab. INP replaced FID as a Core Web Vital on March 12, 2024 according to Google Search Central's dated update [snippet], while MDN says May 2024 ([MDN](https://github.com/mdn/content/blob/main/files/en-us/glossary/interaction_to_next_paint/index.md)).

| Measure | Good | Poor | What to know |
|---|---|---|---|
| INP | at most 200 ms | over 500 ms | Clicks, taps and keys, not scrolling; worst interaction with one outlier dropped per 50 ([InteractionManager.ts](https://github.com/GoogleChrome/web-vitals/blob/main/src/lib/InteractionManager.ts)) |
| LCP | at most 2.5 s | over 4 s | Last candidate wins |
| CLS | at most 0.1 | over 0.25 | Largest session window: under 1 s between shifts, under 5 s per window; shifts with `hadRecentInput` skipped ([LayoutShiftManager.ts](https://github.com/GoogleChrome/web-vitals/blob/main/src/lib/LayoutShiftManager.ts)) |
| Frame | 16.7 ms at 60 Hz | | 8.3 ms at 120 Hz; a dropped frame shows as a gap of about 33 ms |
| Long task, long animation frame | under 50 ms | | LoAF attributes the script, function and forced layout ([MDN](https://github.com/mdn/content/blob/main/files/en-us/web/api/performance_api/long_animation_frame_timing/index.md)) |
| Event Timing entry | | | `duration` rounded to 8 ms; exposed from 104 ms by default, down to 16 ms with `durationThreshold`; web-vitals uses 40 ([MDN](https://github.com/mdn/content/blob/main/files/en-us/web/api/performanceeventtiming/index.md)) |

The snippets below are vanilla JavaScript written for this research; the same logic ran in its measurement harness. The first estimates INP and splits it into its three parts (condensed; web-vitals counts every interaction for the divide-by-50 rule, so this is slightly pessimistic on busy pages):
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
  return e && { inp: e.duration, inputDelay: e.processingStart - e.startTime,
    processing: e.processingEnd - e.processingStart,
    presentation: e.startTime + e.duration - e.processingEnd };
}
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
  }
}).observe({ type: 'layout-shift', buffered: true });
```
Long Animation Frames with script attribution, joined to an interaction by time overlap:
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
Frame pacing during an animation:
```js
function sampleFrames(ms = 900) {
  return new Promise((done) => {
    const deltas = []; let last = performance.now(); const t0 = last;
    const tick = (t) => { deltas.push(t - last); last = t; if (t - t0 < ms) requestAnimationFrame(tick); else done(deltas.slice(1)); };
    requestAnimationFrame(tick);
  });
}
```
A development-only forced-layout finder, the tool that pinned ATLAS's slowest interaction to one line (never ship it):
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
A headless Playwright recipe with CPU throttling and a main-thread trace (Chromium-only, because CDP sessions and `startTracing` are Chromium features ([Playwright docs](https://github.com/microsoft/playwright/blob/main/docs/src/api/class-browser.md)); add `Network.emulateNetworkConditions` for load tests):
```js
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, serviceWorkers: 'block' });
  await context.addInitScript(() => { /* the observers above, storing into window.__perf */ });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.goto('http://localhost:8701/?view=calendar', { waitUntil: 'load' });
  await browser.startTracing(page, { path: 'trace.json', categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline'] });
  await page.click('.cal-tabs .pw-tab:not(.is-selected)'); // real input: Event Timing sees it
  await page.waitForTimeout(800);
  await browser.stopTracing();
  console.log(JSON.stringify(await page.evaluate(() => window.__perf))); await browser.close();
})();
```
Four lessons from running this on ATLAS change how to read any number. **Serve with compression or LCP is wrong**: ATLAS's home LCP at 4x CPU and slow 4G measured 3,764 to 3,776 ms from Python's uncompressed server and 1,076 to 1,096 ms with gzip, as GitHub Pages serves it. Durations are quantized to 8 ms, so repeat each interaction six times, report median and maximum, and treat differences under 8 ms as noise. Drive a `<select>` with arrow keys so the change comes from trusted input. And with `startViewTransition`, Event Timing ends at the next paint, so record the transition's `ready` time too. A 4x slowdown on a cloud CPU of unknown speed is a relative stress test, not a model of any phone, and the slow-4G numbers used (150 ms latency, about 1.47 Mbit/s down) approximate rather than copy Lighthouse's `mobileSlow4G` preset, whose default mobile emulation is 412 × 823 ([Lighthouse constants.js](https://github.com/GoogleChrome/lighthouse/blob/main/core/config/constants.js)).

## ATLAS is already fast, and three few-line fixes remain

The measurements were made with Playwright 1.63.0 driving headless Chromium 158 under a 4x CPU slowdown, at 375 × 812 (device scale 2) and 1280 × 800, with service workers blocked for cold loads, against a "rich state" of three saved plans, a ticked tracker and three Reflect criteria. The scripts and raw JSON sit in the research scratchpad (`/tmp/claude-0/-home-user-Minerva-University-AI-Research-Team-ATLAS-App/34c9fb66-01e9-5581-94db-63a856d46211/scratchpad/uiresearch/measure/`), which a reboot can clear. Headless Chromium paints in software, so real-phone GPU behavior was not observed.

| Interaction (code path) | 375 px, 4x: median / max | 1280 px, 4x: median / max | Processing at 4x |
|---|---|---|---|
| Pick a first pathway answer (`js/pathways.js:311-332`) | 20 / 32 ms | 24 / 40 ms | 7.5 to 18 ms |
| Change an early answer on a 14-layer path (`js/pathways.js:164-183`) | 24 / 40 ms | 24 / 48 ms | 8 to 11 ms |
| Switch Deadlines tab, full rebuild (`js/tools.js:896-903`) | 32 / 48 ms | 40 / 48 ms | 23 to 29 ms |
| Tick a Tracker course, full rebuild (`js/tools.js:238`) | 32 / 32 ms | 32 / 40 ms | 9 to 13 ms |
| Open an FAQ category (native `details`) | 16 / 16 ms | 16 / 24 ms | 1 ms or less |
| Type one letter in FAQ search (`js/guides.js:126-153`) | 32 / 40 ms | 32 / 40 ms | 22 to 30 ms |
| Type one digit in Cost, output box only (`js/guides.js:548-576`) | 16 / 16 ms | 16 / 24 ms | 10 to 12 ms |
| Change a Reflect rating, full rebuild (`js/tools.js:640`) | 32 / 32 ms | 32 / 32 ms | 9 to 12 ms |
| Sidebar to another screen, view transition (`js/app.js:73-88`) | 24 / 24 ms | 32 / 48 ms | 8 ms or less |
| **Open a saved plan, replays every layer** (`js/pathways.js:542-560`) | **92 / 120 ms** | **104 / 128 ms** | 89 to 105 ms, of which 53 to 71 ms is forced layout |

Everything else measured sits comfortably inside the good bands. Home loads with FCP about 0.56 s and **LCP 1.08 to 1.10 s** at 4x CPU and slow 4G, with at most one long task of about 50 ms and an approximate Total Blocking Time of 0 to 1 ms; the LCP element waits on `data/pathways.json` (48.7 KB gzipped). Every sampled animation (the 22-item FAQ accordion, a 13-row tracker section, a new pathway layer, the phone menu) held 16.7 ms frames at 4x, with a maximum gap of 16.8 ms, no frame over 20 ms and no long animation frames, because nearly everything ATLAS animates is `transform`, `opacity`, `scale` or `translate`; the one layout animation is the accordion height (C7). The largest screens hold 892 elements (Questions), 890 (a finished 14-layer path) and 855 (Deadlines, Applying), just over Lighthouse's warning line and well under its error line, and whole-root rebuilds cost 6 to 19 ms. Live listeners range from 69 to 180, there are no scroll or resize handlers outside the guided tour, and the ResizeObservers only write transforms. The motion budget the exemplars publish is now ATLAS's own token set: press 90, fast 150, base 220, enter 280, exit 180 and emphasis 480 ms (`design-tokens.json`).

Three things are not fine. **Deadlines shifts its layout on first open**: CLS 0.214 at 375 px and 0.130 at 1280 px on a deep link, the only screen outside "good," because its loading message is a plain paragraph without the `data-pending` class that hides the footer (`js/tools.js:888`, `:1028`; rule at `css/styles.css:307-309`), so the footer is drawn under the message and then shoved off screen, and because the view re-renders as each of four lazy files arrives (a 72 to 74 ms long animation frame of three back-to-back rebuilds). **Opening a saved plan is the slowest interaction**: the getter wrapper attributed 44 to 61 ms of forced layout to `offsetWidth` at `js/pathways.js:287`, read 18 times inside `placeIndicator`, once per layer right after that layer's DOM was written, which is D8's thrashing pattern exactly. **The "?" help button arrives late**: it is inserted after `pathways.json` loads (`js/tour.js:65-80`), and at 375 px it makes the heading wrap, growing the view head from 49.6 to 83.2 px and moving content 33.6 px (CLS 0.0018 to 0.035 per screen).

| Rank | Change | Where | Expected effect (inferred, not yet re-measured) |
|---|---|---|---|
| 1 | Add `data-pending` to Deadlines' two loading paragraphs and render once after its four lazy files arrive | `js/tools.js:888`, `:1028`; `js/app.js:187-193` | CLS from 0.214 / 0.130 to about 0; one rebuild of about 20 ms instead of a 72 to 74 ms frame |
| 2 | Stop reading layout per layer during replay: skip the synchronous measurement when `animate` is false and let the existing ResizeObserver place the underline, or place all underlines in one read pass after `startWith` | `js/pathways.js:286-296`, `:542-560` | Removes 44 to 61 ms; saved-plan open from 92 to 104 ms median to roughly 40 to 50 ms; the `#path=` load task (91 to 102 ms) roughly halves |
| 3 | Reserve the help button's space before first paint | `js/tour.js:65-80`, `js/app.js:255-262` | Removes the 33.6 px jump; CLS to 0 on every screen at 375 px |
| 4 (optional) | Toggle prebuilt items for FAQ search and build both Deadlines tabs once | `js/guides.js:126-153`, `js/tools.js:896-903` | 32 to 48 ms down to about 16 to 24 ms at 4x; not visible today |
| 5 (optional) | Skip drawing map lines while `.map-lines` is hidden on phones | `js/tools.js:145-166` | Saves about 8 ms per map render at 375 px |
| 6 (optional) | Coalesce the tour's scroll and resize repositioning into one frame (D14) | `js/tour.js:150-151`, `:240` | Hygiene: 1.5 to 4.9 ms per scroll event at 4x today |

Two items from the list are deliberately not recommended. Event delegation (D4) would replace about 100 Tracker listeners with one, but the measured tick spends its 9 to 13 ms rebuilding nodes and laying them out, not attaching listeners, so it only pays as part of change 4. And `content-visibility` (D10) would bring the largest screens under Lighthouse's 800-node line without anything measured here saying users would feel it; it is a score item, not a smoothness item. One observation for later: the footer rule itself is a `:has()` anchored on `main` with a descendant argument (`main:has(> .view:not([hidden]) [id$="-root"]:empty)`), the broad shape D12 warns about; measured style and layout after rebuilds is 4.7 to 11.3 ms at 4x, so there is no evidence it costs anything at today's size.

A grep of `css/styles.css` in this research also checks ATLAS against the exemplars' rules. It passes most of them: no `transition: all`; no `will-change`; reduced motion swaps movement for 120 to 140 ms fades instead of deleting feedback (`css/styles.css:146-168`), plus an in-app switch; `tabular-nums` on the cost table and counters; form controls inherit the 16 px body size; hover states change color only, so Kowalski's hover gate has nothing to gate. Three small divergences remain: the abandoned-path exit (`.pw-leave`, 180 ms) uses an ease-in curve, which Material 3 and Carbon accept and Kowalski rejects; the connector line starts from `scaleY(0)`, which draws a line rather than popping an element into view; and the sidebar (0.2 s), chevron (0.2 s) and map line (300 ms) durations bypass the motion tokens. Per the repo's rules, any of the fixes above should be re-measured (`measure/load.js views`, `measure/extra2.js`, `measure/helpshift.js`) and reported as verified separately from merely fixed.

## Conclusion

Speed and authenticity turn out to come from the same move, subtraction with a stated reason. Raycast is fast and recognizable because it refuses to animate something used hundreds of times a day; GOV.UK is trusted and cheap because its scale is closed; the slop critics' strongest charge is not that a default is ugly but that nobody chose it. That makes "authentic" a moving target for any look, since yesterday's tasteful escape from purple gradients is today's cream, serif and terracotta tell, while the durable part of the exemplars is their numbers and their refusals. For ATLAS the asymptotic story is mostly settled by design: its N is bounded by the subject (a degree has 14 layers, an FAQ category 22 items), so its real risks are constant-factor patterns such as a read inside a write loop and late-arriving content that shoves the page. Big-O is the right lens for a 10,000-row list and the wrong one for ATLAS, where the lens that finds problems is a forced-layout counter and a layout-shift observer.

The next step that would most change the evidence is not another redesign but checks that hold the line, in the spirit of the repo's rule that every value rule names what enforces it. A CI job running the observers above against the three fixed screens would catch a returning layout shift on the iPhones that field data cannot see, and an anti-slop linter would turn "no AI-written look" from taste into a pass or fail. The color question is the one only the owner can answer: keep the field-notebook look and own its reason, or move one leg of it so the reason shows.
