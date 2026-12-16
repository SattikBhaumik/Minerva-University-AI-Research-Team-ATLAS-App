# Fast, authentic modern UI: exemplars and AI slop tells (as of 2026-12-16)

Method note. This sandbox's proxy refused (HTTP 403 or DNS failure) rauno.me, emilkowal.ski, vercel.com, linear.app, joshwcomeau.com, design-system.service.gov.uk, ui.shadcn.com, radix-ui.com, every-layout.dev, refactoringui.com, linear-web.pages.dev and news.ycombinator.com. What was reachable: raw.githubusercontent.com (source files and READMEs read in full), registry.npmjs.org (package versions and dates) and developer.apple.com (the Human Interface Guidelines JSON, read in full). Each claim is tagged:
- **[verified]**: I read the primary file myself (GitHub source, npm registry, Apple HIG JSON).
- **[snippet]**: seen only in a search result summary; the linked page was not opened.
- **[secondary]**: a third party's description of the exemplar, not the maker's own words.

Scratch copies of every downloaded file are in `/tmp/claude-0/-home-user-Minerva-University-AI-Research-Team-ATLAS-App/34c9fb66-01e9-5581-94db-63a856d46211/scratchpad/uiresearch/exemplars/gh/`.

## Q1. Which products and sites do respected designers and design engineers point to as authentic modern UI?

### Takeaway
Seventeen exemplars survive verification: eight with primary evidence I read myself (Vercel's Web Interface Guidelines, Sonner, Vaul, Emil Kowalski's animation standards, cmdk, Radix Themes and Radix Colors, Apple's HIG, GOV.UK Frontend) and nine supported by the makers' own posts seen as snippets or by secondary sources (Linear, Vercel Geist, Stripe's color system, Raycast, Things 3, Rauno Freiberg's essay, Josh Comeau, Refactoring UI, Every Layout). shadcn/ui belongs on the list as a cautionary case: excellent open code whose defaults became the generic look. Arc and Read.cv are retired; Family is weakly supported; Bear, Teenage Engineering and Basecamp/HEY are dropped for lack of evidence I could reach.

### Cited Findings

**Status of each candidate (verified list, then changed, retired, dropped)**

| # | Exemplar | Maker | Link | Evidence level | Status Dec 2026 |
|---|---|---|---|---|---|
| 1 | Web Interface Guidelines | Vercel (vercel-labs); credits Adam Argyle, Jimmy, Jonnie, Lochie, Paco Coursey, Joe Bell, Austin Malerba for feedback | https://github.com/vercel-labs/web-interface-guidelines | [verified] README read in full | Live, now also shipped as an agent skill (`npx skills add https://github.com/vercel-labs/agent-skills --skill web-design-guidelines`) |
| 2 | Sonner (toasts) | Emil Kowalski | https://github.com/emilkowalski/sonner | [verified] source read | Live; npm `sonner` 2.0.8, registry modified 2026-08-09 |
| 3 | Vaul (drawer) | Emil Kowalski | https://github.com/emilkowalski/vaul | [verified] source read | **Changed**: README says "This repo is unmaintained." npm `vaul` 1.1.2, last modified 2024-12-14 |
| 4 | Animation standards (review-animations skill) | Distilled from Emil Kowalski's design engineering | https://github.com/emilkowalski/skills/blob/main/skills/review-animations/STANDARDS.md | [verified] read in full | Live |
| 5 | cmdk (command menu) | Paco Coursey | https://github.com/pacocoursey/cmdk | [verified] README read | Live; npm `cmdk` 1.1.1 |
| 6 | Radix Themes + Radix Colors | Radix (WorkOS) | https://github.com/radix-ui/themes ; https://github.com/radix-ui/website | [verified] token files read | Live; npm `@radix-ui/themes` 3.3.0 |
| 7 | Apple Human Interface Guidelines | Apple | https://developer.apple.com/design/human-interface-guidelines/motion | [verified] JSON read | Live |
| 8 | GOV.UK Design System / GOV.UK Frontend | UK Government Digital Service | https://github.com/alphagov/govuk-frontend | [verified] SCSS settings read | Live; v6.0.0 enlarged small-screen type [snippet] |
| 9 | Linear | Linear design team | https://linear.app/now/behind-the-latest-design-refresh | [snippet] | **Changed**: 2024 redesign, then a March 12, 2026 "calmer interface" refresh; mobile frosted-glass refresh October 2025 |
| 10 | Geist design system + Geist fonts | Vercel | https://vercel.com/geist/introduction ; https://github.com/vercel/geist-font | [snippet]; npm `geist` 1.10.0 [verified] | Live; fonts now Sans, Serif, Mono, Pixel [snippet] |
| 11 | Stripe color system (Dashboard) | Stripe design | https://stripe.com/en-es/blog/accessible-color-systems | [snippet] | Live post; no reachable evidence on current Checkout or Docs specifics |
| 12 | Raycast | Raycast | https://www.raycast.com/blog/a-technical-deep-dive-into-the-new-raycast | [snippet] | **Changed**: Raycast 2.0, rewritten from the ground up, runs on macOS and Windows (2026) [snippet] |
| 13 | Things 3 | Cultured Code | https://culturedcode.com/things/ | [secondary] | Live; reported 2026 Mac App of the Year [secondary] |
| 14 | "Invisible Details of Interaction Design" | Rauno Freiberg | https://rauno.me/craft/interaction-design (republished at https://every.to/p/invisible-details-of-interaction-design) | [snippet] | Live |
| 15 | joshwcomeau.com, spring physics post | Josh W. Comeau | https://joshwcomeau.com/animation/a-friendly-introduction-to-spring-physics/ | [snippet] | Live; post updated November 3, 2025 [snippet] |
| 16 | Refactoring UI (book) | Adam Wathan, Steve Schoger (2018) | https://refactoringui.com | [secondary] | Live (book) |
| 17 | Every Layout | Heydon Pickering, Andy Bell | https://every-layout.dev/layouts | [snippet] | Live |
| 18 | shadcn/ui (cautionary) | shadcn | https://github.com/shadcn-ui/ui | [verified] README; critique [secondary] | Live; see Q3 for the "generic look" critique |
| - | Family (wallet) | Benji Taylor | https://news.lavx.hu/article/redefining-crypto-ux-how-family-wallet-masters-simplicity-fluidity-and-delight | [secondary] only | Weak; keep only as a pointer |
| - | Arc browser | The Browser Company | https://techcrunch.com/2025/09/04/atlassian-to-buy-arc-developer-the-browser-company-for-610m | [snippet] | **Retired**: development halted May 2025, maintenance mode (security fixes, no features); Atlassian agreed to buy The Browser Company for $610M on Sept 4, 2025, to keep developing Dia |
| - | Read.cv | Read.cv team | https://techcrunch.com/2025/01/17/perplexity-acquires-read-cv-a-social-media-platform-for-professionals/ | [snippet] | **Retired**: acquired by Perplexity January 2025; wind-down began immediately; data export until May 16, 2025 |
| - | Bear, Teenage Engineering, Basecamp/HEY | various | none | none reached | **Dropped**: I found no citable, reachable evidence of specific decisions; see Gaps |

**Who points to whom (evidence that these are respected, not just popular)**
- Vercel's guidelines link out to Emil Kowalski for tooltip timing ("Delay the first tooltip in a group; subsequent peers have no delay") and credit Paco Coursey (cmdk) among reviewers. [verified] [Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines)
- Emil Kowalski's standards cite Raycast as the correct pattern: "Raycast has no open/close animation, correct for something used hundreds of times a day," and cite Vaul's drawer curve as "iOS-like drawer curve (Ionic)". [verified] [STANDARDS.md](https://github.com/emilkowalski/skills/blob/main/skills/review-animations/STANDARDS.md)
- An Ask HN thread titled "Why does every B2B SaaS have to look like Linear/Stripe?" treats Linear and Stripe as the reference look that others copy; commenters said LLM tools (Lovable, Bolt, v0) default to producing it. [snippet] [Ask HN mirror](https://hn.svelte.dev/item/46179202)
- Emil Kowalski's skills are wrapped and redistributed by many third-party registries (tessl, mcpservers.org, ui-skills.com), and an `emil-design-eng` skill appears inside other projects' repos (openstatusHQ, simstudioai, nexu-io). [snippet] [tessl listing](https://tessl.io/registry/skills/github/emilkowalski/skill/emil-design-eng)

### Inferences
- The strongest "authentic" exemplars in 2026 are design engineers' published source and rules (Kowalski, Vercel guidelines, Coursey, Radix, GOV.UK), because their decisions are inspectable numbers, not adjectives. Marketing sites of admired products (Linear, Stripe, Raycast) are admired but were not inspectable from this sandbox.
- "Looks like Linear" is now itself a template; admiration for Linear should be read as admiration for its decisions (density, keyboard-first, restrained chrome), not its dark gradient marketing look.

### Gaps
- Could not open rauno.me, emilkowal.ski, vercel.com/geist, linear.app, joshwcomeau.com, every-layout.dev or refactoringui.com from this sandbox. Their numeric details are therefore snippet-level or missing.
- No reachable evidence for Bear, Teenage Engineering, Basecamp/HEY, Stripe Checkout or Stripe Docs specifics. Dropped rather than asserted.
- Whether Atlassian's acquisition of The Browser Company closed was not confirmed in results (expected in Atlassian's fiscal Q2 2026). [snippet] [SiliconANGLE](https://siliconangle.com/2025/09/04/atlassian-acquires-ai-browser-developer-browser-company-610m/)

## Q2. For each exemplar, what specific decisions make it feel crafted and fast, and what checkable rules follow?

### Takeaway
The common thread is published numbers: short ease-out motion (most UI under 300ms; drawers and toasts 400 to 500ms), no motion on actions repeated 100+ times a day, compositor-only properties, interruptible transitions, small closed type scales with tighter tracking as size grows, 12-step color scales with assigned roles, layered low-alpha shadows, and hit targets of 24px (web) and 44pt (iOS). Each exemplar below ends with rules phrased so a test or a reviewer can pass or fail them.

### Cited Findings

#### 1. Vercel Web Interface Guidelines [verified]
Source: [README](https://github.com/vercel-labs/web-interface-guidelines)
- Loading states: "add a short show-delay (~150 to 300 ms) & a minimum visible time (~300 to 500 ms) to avoid flicker on fast responses."
- Network budget: "`POST/PATCH/DELETE` complete in <500ms." Optimistic updates: "Update the UI immediately when success is likely; reconcile on server response."
- Motion: "Prefer CSS > Web Animations API > JavaScript libraries"; "Prioritize GPU-accelerated properties (`transform`, `opacity`)"; "Never `transition: all`"; "Animations are cancelable by user input"; "Necessity check. Only animate when it clarifies cause & effect or when it adds deliberate delight."
- Targets: "if the visual target is < 24px, expand its hit target to ≥ 24px. On mobile, the minimum size is 44px." Inputs at least 16px on mobile to stop iOS Safari zoom.
- Visual details: "Layered shadows. Mimic ambient + direct light with at least two layers"; "Nested radii. Child radius ≤ parent radius & concentric"; "Interactions increase contrast. `:hover`, `:active`, `:focus` have more contrast than rest state"; "Prefer APCA over WCAG 2"; "`font-variant-numeric: tabular-nums`" for comparisons; "Optical alignment. Adjust ±1px when perception beats geometry."
- Content: "All states designed. Empty, sparse, dense, & error states"; "Stable skeletons. Skeletons mirror final content exactly"; use the real ellipsis character and curly quotes.
- Checkable rules:
  - No stylesheet contains `transition: all`; every transition names `transform`, `opacity` or another explicit property.
  - Every spinner or skeleton has a show delay of 150 to 300ms and a minimum visible time of 300 to 500ms.
  - Every hit target is at least 24px on pointer devices and 44px on touch.

#### 2. Sonner by Emil Kowalski [verified]
Sources: [src/index.tsx](https://github.com/emilkowalski/sonner/blob/main/src/index.tsx), [src/styles.css](https://github.com/emilkowalski/sonner/blob/main/src/styles.css)
- Constants: `VISIBLE_TOASTS_AMOUNT = 3`, `TOAST_LIFETIME = 4000` (ms), `TOAST_WIDTH = 356` (px), `GAP = 14` (px), `VIEWPORT_OFFSET = '24px'`, `MOBILE_VIEWPORT_OFFSET = '16px'`, `SWIPE_THRESHOLD = 45` (px), `TIME_BEFORE_UNMOUNT = 200` (ms, "Equal to exit animation duration").
- Swipe to dismiss fires on distance OR velocity: `Math.abs(swipeAmount) >= SWIPE_THRESHOLD || velocity > 0.11`.
- Motion: `transition: transform 400ms, opacity 400ms, height 400ms, box-shadow 200ms`; stacked toasts behind the front one scale by `--toasts-before * 0.05`; the swipe applies `transition: none` while dragging so the toast tracks the finger exactly; icons fade in with `scale(0.8)` to 1 over `300ms ease`.
- Interruptibility: built on CSS transitions (retargetable) not keyframes, which Kowalski's standards say restart from zero. [verified] [STANDARDS.md](https://github.com/emilkowalski/skills/blob/main/skills/review-animations/STANDARDS.md)
- Checkable rules:
  - At most 3 toasts visible; older ones collapse into a stack.
  - A flick faster than 0.11 px/ms dismisses even if the drag distance is under the threshold.
  - While a finger drags an element, its CSS transition is `none`.

#### 3. Vaul by Emil Kowalski [verified, unmaintained]
Sources: [src/constants.ts](https://github.com/emilkowalski/vaul/blob/main/src/constants.ts), [src/style.css](https://github.com/emilkowalski/vaul/blob/main/src/style.css), [README](https://github.com/emilkowalski/vaul)
- `TRANSITIONS = { DURATION: 0.5, EASE: [0.32, 0.72, 0, 1] }`, i.e. `transition: transform 0.5s cubic-bezier(0.32, 0.72, 0, 1)`; `VELOCITY_THRESHOLD = 0.4`; `CLOSE_THRESHOLD = 0.25` (a quarter of the height); `BORDER_RADIUS = 8`; `NESTED_DISPLACEMENT = 16`; `WINDOW_TOP_OFFSET = 26`.
- Position uses `translate3d(0, var(--initial-transform, 100%), 0)`: percent of its own height, so no measuring.
- Status: README note says "This repo is unmaintained." Its curve lives on as `--ease-drawer` in Kowalski's standards.
- Checkable rules:
  - Sheets and drawers use `cubic-bezier(0.32, 0.72, 0, 1)` at about 500ms; nothing else in the UI runs that long.
  - A drawer closes when dragged past 25% of its height or released faster than 0.4.

#### 4. Emil Kowalski's animation standards [verified]
Source: [STANDARDS.md](https://github.com/emilkowalski/skills/blob/main/skills/review-animations/STANDARDS.md); his essay [Great animations](https://emilkowal.ski/ui/great-animations) says animations should usually be shorter than 300ms [snippet].
- Frequency table: "100+ times/day (keyboard shortcuts, command palette toggle): No animation. Ever."; "Tens of times/day (hover effects, list navigation): Remove or drastically reduce"; modals, drawers and toasts get standard animation; only rare moments "can add delight." "Never animate keyboard-initiated actions."
- Easing: enter and exit use ease-out; on-screen movement ease-in-out; "Never `ease-in` on UI." Curves: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`, `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`.
- Durations: button press 100 to 160ms; tooltips and small popovers 125 to 200ms; dropdowns 150 to 250ms; modals and drawers 200 to 500ms; "UI animations stay under 300ms," with modals, drawers, sheets and toasts as the documented exceptions. "A 180ms dropdown feels more responsive than a 400ms one."
- Physicality: "Never `scale(0)`. Start from `scale(0.9 to 0.97)` + `opacity: 0`"; popovers scale from their trigger (`transform-origin`), modals from center; press feedback `scale(0.97)` with `160ms`.
- Springs: `{ type: "spring", duration: 0.5, bounce: 0.2 }`; bounce kept to 0.1 to 0.3 and avoided in most UI. Stagger 30 to 80ms between items, never blocking interaction.
- Reduced motion "means fewer and gentler animations, not zero": keep opacity and color, drop movement. Gate hover motion behind `@media (hover: hover) and (pointer: fine)`.
- Checkable rules:
  - No `ease-in` timing function on any UI transition.
  - No animation on the command palette or any keyboard-shortcut-triggered view.
  - No `scale(0)` start state; entering elements start at 0.9 or higher.

#### 5. cmdk by Paco Coursey [verified]
Source: [README](https://github.com/pacocoursey/cmdk)
- "⌘K is a command menu React component that can also be used as an accessible combobox. You render items, it filters and sorts them automatically." Ships unstyled with a composable API (`Command.Input`, `Command.List`, `Command.Empty`, `Command.Group`, `Command.Item`), so the look is the adopter's and the behavior (filtering, keyboard navigation, accessibility) is the library's.
- Checkable rules:
  - Every primary action is reachable from one keyboard-invoked command menu.
  - The menu has a designed empty state ("No results found.") and filters without a network round trip for local items.

#### 6. Radix Themes and Radix Colors [verified]
Sources: [typography.css](https://github.com/radix-ui/themes/blob/main/packages/radix-ui-themes/src/styles/tokens/typography.css), [radius.css](https://github.com/radix-ui/themes/blob/main/packages/radix-ui-themes/src/styles/tokens/radius.css), [shadow.css](https://github.com/radix-ui/themes/blob/main/packages/radix-ui-themes/src/styles/tokens/shadow.css), [understanding-the-scale.mdx](https://github.com/radix-ui/website/blob/main/data/colors/docs/palette-composition/understanding-the-scale.mdx)
- Type scale has exactly 9 steps: 12, 14, 16, 18, 20, 24, 28, 35, 60px, with line heights 16, 20, 24, 26, 28, 30, 36, 40, 60px. Default body is step 3 (16px).
- Tracking tightens as size grows: `+0.0025em` at 12px, `0` at 14 to 16px, then `-0.0025em`, `-0.005em`, `-0.00625em`, `-0.0075em`, `-0.01em`, and `-0.025em` at 60px.
- Radius is 6 steps (3, 4, 6, 8, 12, 16px) multiplied by a theme-wide `--radius-factor` (none 0, small 0.75, medium 1, large 1.5), so one dial changes every corner consistently.
- Shadows are layered from low-alpha grays, e.g. `--shadow-2`: a 1px ring at `gray-a3`, a 0.5px ring at `black-a1`, plus three soft offsets.
- Color: 12 steps with jobs: steps 1 to 2 app backgrounds; 3 normal, 4 hover, 5 pressed or selected component backgrounds; 6 non-interactive borders, 7 interactive borders, 8 strong borders and focus rings; 9 solid backgrounds (highest chroma), 10 their hover; 11 low-contrast text, 12 high-contrast text. Steps 11 and 12 "are guaranteed to Lc 60 and Lc 90 APCA contrast ratio on top of a step `2` background from the same scale."
- Checkable rules:
  - Every color in the CSS maps to a named step and role; no raw hex in components.
  - Letter spacing is zero or negative for every size above body and never positive above 16px.
  - Hover is exactly one step darker or lighter than rest (3 to 4, 9 to 10).

#### 7. Apple Human Interface Guidelines [verified]
Sources: [Motion](https://developer.apple.com/design/human-interface-guidelines/motion), [Typography](https://developer.apple.com/design/human-interface-guidelines/typography), [Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)
- Motion: "Don't add motion for the sake of adding motion"; "Make motion optional"; "Aim for brevity and precision in feedback animations"; "In apps, generally avoid adding motion to UI interactions that occur frequently"; "Let people cancel motion... don't make people wait for an animation to complete."
- Type default and minimum sizes: iOS and iPadOS 17pt and 11pt; macOS 13pt and 10pt; tvOS 29pt and 23pt; visionOS 17pt and 12pt; watchOS 16pt and 12pt.
- Control sizes, default and minimum: iOS and iPadOS 44x44pt and 28x28pt; macOS 28x28pt and 20x20pt; tvOS 66x66pt and 56x56pt; visionOS 60x60pt and 28x28pt. "Consider spacing between controls as important as size."
- Contrast: text up to 17pt needs 4.5:1; 18pt and bold text need 3:1; if defaults fall short, provide a higher-contrast scheme when Increase Contrast is on.
- Checkable rules:
  - Body text on iOS is 17pt Dynamic Type `body`, never a fixed smaller size.
  - Every tappable iOS control has a 44x44pt target.
  - Frequent interactions carry no custom animation; any custom animation can be interrupted by the next input.

#### 8. GOV.UK Design System / GOV.UK Frontend [verified tokens; principles snippet]
Sources: [_spacing.scss](https://github.com/alphagov/govuk-frontend/blob/main/packages/govuk-frontend/src/govuk/settings/_spacing.scss), [_typography-responsive.scss](https://github.com/alphagov/govuk-frontend/blob/main/packages/govuk-frontend/src/govuk/settings/_typography-responsive.scss), [Government Design Principles](https://www.gov.uk/design-principles), [principles posters](https://designnotes.blog.gov.uk/2019/09/18/new-design-principles-posters/)
- Spacing is 10 points: 0, 5, 10, 15, 20, 25, 30, 40, 50, 60px, with responsive versions that shrink on mobile (point 9 is 40px on mobile, 60px on tablet up).
- Type scale is named by its desktop size: 80 (53/55 mobile, 80/80 tablet), 48 (32/35, 48/50), 36 (27/30, 36/40), 24, 19 and 16. The body point is commented "Stay at 19/25 at all sizes" in the current main branch; root font size assumed 16px so user font preferences scale. [verified]
- GOV.UK Frontend v6.0.0 changed the scale to make text larger on small screens. [snippet] [Paragraphs](https://design-system.service.gov.uk/styles/paragraphs)
- Principles include "Do less" (number 2) and "This is for everyone" (number 6). [snippet] [design notes](https://designnotes.blog.gov.uk/2019/09/18/new-design-principles-posters/)
- Checkable rules:
  - Body copy is 19px with 25px line height at every breakpoint.
  - All spacing values come from the 10-point map; no other pixel value appears in margin or padding.
  - The root font size is never set in px, so browser text settings still apply.

#### 9. Linear [snippet; maker's posts not opened]
Sources: [How we redesigned the Linear UI](https://linear.app/now/how-we-redesigned-the-linear-ui), [Behind the latest design refresh](https://linear.app/now/behind-the-latest-design-refresh), [2026-03-12 UI refresh changelog](https://linear.app/changelog/2026-03-12-ui-refresh), [2025-10-16 mobile redesign](https://linear.app/changelog/2025-10-16-mobile-app-redesign)
- 2024: rebuilt theme generation in LCH instead of HSL, so a theme is defined by three values (base color, accent color, contrast) instead of 98 variables; LCH chosen as perceptually closer to the eye, which helps layered panels and dialogs. [snippet]
- March 12, 2026, "A calmer interface for a product in motion": parts central to the task stay in focus while navigation recedes; the sidebar, which had been "bright enough to compete with the content," was dimmed; icons redrawn, resized, rounded and softened; fewer separators; a more compact tab bar with smaller icon-only tabs. [snippet] A third party adds that inactive sidebar text and separator contrast were lowered and some dividers removed. [secondary] [Grain summary](https://grain-8opupt1uu-deeplangai.vercel.app/feed/OVMC4GyElMX)
- October 2025 mobile refresh uses a custom frosted-glass material for depth and contrast. [snippet]
- Critique: designer Daryl Ginn reportedly named "the Linear effect": dark backgrounds, blurred gradient artwork and glowing animated accents copied onto nearly every product page. [secondary] [buildmvpfast](https://www.buildmvpfast.com/blog/linear-aesthetic-tokens-density-keyboard-first-ux-2026)
- Checkable rules:
  - Navigation chrome has lower contrast than the content it frames (measure sidebar text against main text).
  - A theme is generated from at most three inputs in a perceptual color space (LCH or OKLCH), not hand-picked per surface.

#### 10. Vercel Geist [snippet; fonts verified on npm]
Sources: [Geist colors](https://examples.vercel.com/geist/colors), [vercel.com/design/color](https://vercel.com/design/color), [geist on npm](https://registry.npmjs.org/geist/latest)
- 10 color scales (Gray, Gray alpha, Blue, Red, Amber, Green, Teal, Purple, Pink and one more), with P3 colors on supporting displays. Step roles: 1 to 3 component backgrounds (default, hover, active), 4 to 6 borders, 7 to 8 high-contrast backgrounds, 9 to 10 secondary and primary text and icons. [snippet]
- Type families: Geist Sans, Geist Serif, Geist Mono, Geist Pixel. [snippet] npm `geist` 1.10.0, repo vercel/geist-font. [verified]
- Docs serve Markdown when `.md` is appended to a URL (e.g. https://vercel.com/design.md). [snippet]
- Checkable rule: every color token belongs to a scale whose steps have a stated role; a step is never used outside its role.

#### 11. Stripe color system [snippet]
Source: [Designing accessible color systems](https://stripe.com/en-es/blog/accessible-color-systems)
- Stripe rebuilt its palette in CIELAB because HSL lightness is not perceptual (yellow looks lighter than blue at equal HSL lightness); result: text and icon colors "reliably have legible contrast throughout the Stripe Dashboard." [snippet] Caveat: CIELAB itself is not uniform in blue hues. [CIELAB, Wikipedia](https://en.wikipedia.com/wiki/L*a*b)
- Checkable rule: palette steps are defined in a perceptual space, and each text/background pair is checked by script.

#### 12. Raycast [snippet]
Sources: [A technical deep dive into the new Raycast](https://www.raycast.com/blog/a-technical-deep-dive-into-the-new-raycast), [A fresh look and feel](https://raycast.com/blog/a-fresh-look-and-feel), [raycast.com](https://raycast.com/)
- Tagline "Think in milliseconds." v1 was native Swift on AppKit with custom components because standard ones were not built for keyboard-first workflows; built its own indexer instead of Spotlight for speed and consistency; Raycast 2.0 (2026) is a ground-up rewrite on macOS and Windows. [snippet]
- The action bar shows each action's shortcut, teaching shortcuts over time (2022 redesign). [snippet]
- No open/close animation. [verified via Kowalski's standards](https://github.com/emilkowalski/skills/blob/main/skills/review-animations/STANDARDS.md)
- A sub-50ms window-open target is claimed only by third parties. [secondary] [blakecrosley.com](https://blakecrosley.com/guides/design/raycast)
- Checkable rules:
  - The launcher or palette appears with zero animation.
  - Every menu item that has a shortcut shows it inline.

#### 13. Things 3 by Cultured Code [secondary]
Sources: [MacStories review](https://www.macstories.net/reviews/things-3-beauty-and-delight-in-a-task-manager/), [SlashGear on 2026 Mac App of the Year](https://www.slashgear.com/2338985/apple-2026-mac-app-of-year-award-winner/)
- Apple Design Awards for the Mac app (2009) and the iPhone app (2017); reported as 2026 Mac App of the Year. [secondary]
- The Magic Plus button: tap to create, or drag it to the exact place in a list where the new item should go, inserting inline. [secondary]
- Checkable rule: the create control can place a new item where the user points, not only at the top or bottom.

#### 14. Rauno Freiberg, "Invisible Details of Interaction Design" [snippet]
Sources: [rauno.me](https://rauno.me/craft/interaction-design), [Every republish](https://every.to/p/invisible-details-of-interaction-design)
- Argues interactions should reuse real-world metaphors (horizontal swipe navigates pages because "that's how we've intuitively interfaced with books for thousands of years"); a dismissed app keeps the momentum and angle at which it was thrown; a "Kinetic Physics" section uses the Dynamic Island expansion as its example. [snippet]
- Checkable rules:
  - A thrown or flicked element continues in the direction and speed of release.
  - A view dismisses along the same axis it entered from.

#### 15. Josh W. Comeau [snippet]
Source: [A friendly introduction to spring physics](https://joshwcomeau.com/animation/a-friendly-introduction-to-spring-physics/) (published Sept 21, 2020; updated Nov 3, 2025)
- "Springs are most impactful when it comes to motion; I wouldn't use them for color or opacity changes." Springs have no fixed duration, which is why people find them intimidating. [snippet]
- Checkable rule: springs drive position, scale and size only; color and opacity use timed easing.

#### 16. Refactoring UI by Adam Wathan and Steve Schoger [secondary]
Sources: [book](https://refactoringui.com), [DEV review](https://dev.to/updivision/book-review-refactoring-ui-by-adam-wathan-steve-schoger-2f7m), [wiki summary](https://github-wiki-see.page/m/KeynesYouDigIt/Knowledge/wiki/Refactoring-UI)
- "Start with too much white space," then remove it; chapter ideas "Size isn't everything," "Emphasize by de-emphasizing," "Labels are a last resort"; build hierarchy with color and weight rather than enlarging primary content. [secondary]
- Checkable rule: hierarchy uses at most two or three sizes; secondary text is distinguished by color or weight.

#### 17. Every Layout by Heydon Pickering and Andy Bell [snippet]
Sources: [Layouts](https://every-layout.dev/layouts), [Rudiments](https://every-layout.dev/rudiments/)
- Rudiments cover boxes, composition, units, global and local styling, a modular scale and axioms; layouts are composable primitives such as the Stack, the Box and the Cluster ("a group of boxes of different widths, laid out like words in a paragraph"). [snippet]
- Checkable rule: layout is built from a few named primitives that respond intrinsically (no viewport media query per component).

#### 18. shadcn/ui (cautionary) [verified README; critique secondary]
Source: [README](https://github.com/shadcn-ui/ui): "A set of beautifully designed components that you can customize, extend, and build on. Start here then make it your own... Use this to build your own component library."
- The README's own instruction ("make it your own") is the part most adopters skip; see Q3.

#### Weak: Family by Benji Taylor [secondary only]
- Reportedly reveals features contextually through a dynamic tray system whose varying heights signal progression, with adaptive theming. [secondary] [lavx](https://news.lavx.hu/article/redefining-crypto-ux-how-family-wallet-masters-simplicity-fluidity-and-delight). I could not reach benji.org to confirm.

### Inferences
- A consistent motion budget emerges from independent sources: under 300ms for most UI (Kowalski), 400 to 500ms only for sheets, drawers and toasts (Sonner, Vaul), zero for anything keyboard-triggered or frequent (Kowalski, Raycast, Apple HIG). This is checkable by grepping stylesheets for duration values.
- Speed is perceived as much as measured: ease-out curves, optimistic updates, skeletons that match final layout, and spinner show-delays all exist to make the first visible response immediate.
- Color "restraint" in respected systems is not few colors; it is many steps with assigned jobs (Radix 12 steps, Geist 10 scales). Generic UI uses few colors without jobs.
- Type restraint is concrete: a closed scale (Radix 9 steps, GOV.UK 6 points) plus tracking that tightens with size. The project's own AGENTS.md rule (three weights by two sizes) is stricter than any of these.

### Gaps
- No published Linear durations, type sizes or token values could be read (linear.app blocked).
- Geist's official gray-alpha hex values and typography token names were not retrieved.
- Stripe Checkout and Stripe Docs interaction specifics, and Josh Comeau's site-level details, were not found.
- The exact wording of Rauno Freiberg's essay beyond snippets, and Every Layout's measure value, are unconfirmed.

## Q3. What is "AI slop" in UI terms, and what are its recurring tells?

### Takeaway
Critics define AI slop UI as the statistical average of modern web design that a model produces when given no real direction: correct, fluent and indistinguishable. The first-order tells are Inter everywhere, purple-to-blue gradients, centered hero over three rounded cards, glass and glow, emoji or sparkle icons and vague "Elevate your workflow" copy. By late 2026 critics also name second-order tells, the "tasteful" escapes that became defaults themselves (cream plus terracotta plus serif, near-black plus one acid accent, all-caps eyebrows, mono labels).

### Cited Findings

**Definitions**
- "The visual output of an AI coding tool given a task with no design direction. It defaults to the statistical center of its training data." [snippet] [prg.sh](https://prg.sh/ramblings/Why-Your-AI-Keeps-Building-the-Same-Purple-Gradient-Website); similar in [Mania Design](https://www.mania.design/blog/spot-the-slop-a-ui-designers-guide-to-fixing-ai-defaults/)
- "Models are trained toward the average, so their UI clusters around safe defaults you can recognize on sight." [verified] [avoid-ai-design README](https://github.com/funboy322/avoid-ai-design)
- "Ask an agent for a page with no other guidance and these show up again and again, across models and projects." [verified] [Impeccable README, Paul Bakaus](https://github.com/pbakaus/impeccable)
- Anthropic's own frontend-design skill frames it as "defaults rather than choices" that "appear regardless of subject." [verified] [frontend-design SKILL.md](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)
- A uxdesign.cc essay is titled "AI design isn't ugly, it's fluent, and that's the problem." [snippet, title only] [uxdesign.cc](https://uxdesign.cc/ai-design-isnt-ugly-it-s-fluent-and-that-s-the-problem-131b2f4eb78c)
- The purple traces to Tailwind's indigo defaults; Adam Wathan reportedly apologized for making every Tailwind UI button `bg-indigo-500`. [snippet, secondary] [prg.sh](https://prg.sh/ramblings/Why-Your-AI-Keeps-Building-the-Same-Purple-Gradient-Website)
- Counterpoint: a purple gradient can be right for a brand that owns purple; the problem is the unexamined default. [snippet] [925studios](https://www.925studios.co/blog/ai-slop-design-tells)

**First-order tells (sourced)**
1. Inter, Roboto or the system stack as the only face, no display face, no hierarchy. [verified] [avoid-ai-design](https://github.com/funboy322/avoid-ai-design); "Inter for everything" [verified] [Impeccable](https://github.com/pbakaus/impeccable)
2. Purple or indigo gradient fading into blue; gradient headline text; orbs and bokeh blobs. [verified] [avoid-ai-design](https://github.com/funboy322/avoid-ai-design)
3. Centered hero, subhead, two buttons, then a three-card feature grid; stock section order (hero, logos, features, stats, pricing, CTA); four-column footer; faint grid backdrop. [verified] [avoid-ai-design](https://github.com/funboy322/avoid-ai-design)
4. `rounded-2xl`, `shadow-lg` and `backdrop-blur` on everything, "straight from the shadcn defaults"; reflexive glass; icon in a rounded square above every heading; cards nested in cards. [verified] [avoid-ai-design](https://github.com/funboy322/avoid-ai-design); [Impeccable](https://github.com/pbakaus/impeccable)
5. The SaaS card kit: identical rounded cards, one radius regardless of hierarchy, the same `rgba(0,0,0,.1)` shadow under each, gradient washes as decoration. [verified] [frontend-design SKILL.md](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)
6. Motion: "fade-and-slide-up entrances on each section and hover transitions on every card are the generic default and read as AI-generated." [verified] [frontend-design SKILL.md](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md); also bounce easing, count-up stats, typing headlines, auto-scrolling logos, motion ignoring reduced-motion. [verified] [avoid-ai-design](https://github.com/funboy322/avoid-ai-design)
7. Icons and copy: "the worn Lucide set and the sparkle-for-AI," "Elevate / Seamless / Powerful," arrows welded to CTAs, "Trusted by 10,000+ teams," five-star rows, "Sarah K." testimonials, Acme Inc left in. [verified] [avoid-ai-design](https://github.com/funboy322/avoid-ai-design); emoji feature icons and glass cards with glow [snippet] [Mania Design](https://www.mania.design/blog/spot-the-slop-a-ui-designers-guide-to-fixing-ai-defaults/)
8. Gray text on colored backgrounds; muted text below WCAG AA; missing focus states. [verified] [Impeccable](https://github.com/pbakaus/impeccable); [avoid-ai-design](https://github.com/funboy322/avoid-ai-design)
9. Product UI: three onboarding slides with dots, "No projects yet" empty states, "Something went wrong," the "+20.1% from last month" KPI row. [verified] [avoid-ai-design](https://github.com/funboy322/avoid-ai-design)

**Second-order tells (the escapes that became defaults)**
10. "A warm cream background (near #F4F1EA) with a high-contrast serif display and a terracotta or warm-clay accent (often near #D97757, Anthropic's own Claude-interaction accent, so on a user's brief it reads as a tell)." [verified] [frontend-design SKILL.md](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)
11. Near-black with a single acid-green or vermilion accent; broadsheet layout with hairline rules and zero radius. [verified] [frontend-design SKILL.md](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)
12. Template chrome: tracked ALL-CAPS eyebrow above every heading; `A · B · C` meta strings; "WORD, fragment" labels with a spaced dash; tinted near-black (#0B0B0B, #111) for black; monospace for small data labels; "→" appended to links. Also: accenting one word of a headline in italic or color; decorative 01 / 02 / 03 numbering on non-sequences. [verified] [frontend-design SKILL.md](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)
13. The "tasteful free font" set (Space Grotesk, Geist, Instrument Serif, Fraunces); one-note single-hue palettes; OpenAI's GPT-5.5 frontend guide reportedly tells its model to avoid dark blue and slate, brown and espresso with orange, beige and sand. [verified as the README's claim; OpenAI guide not opened] [avoid-ai-design](https://github.com/funboy322/avoid-ai-design)
14. "The Linear effect": dark background, blurred gradient art, glowing accents. [secondary] [buildmvpfast](https://www.buildmvpfast.com/blog/linear-aesthetic-tokens-density-keyboard-first-ux-2026)

**Scale and the shadcn critique**
- avoid-ai-design claims shadcn/ui ran on 123,921 sites in HTTP Archive's October 2026 crawl, up from 42,449 a year earlier, and that its dashboard example appears in products almost word for word. [README claim; HTTP Archive not checked] [avoid-ai-design](https://github.com/funboy322/avoid-ai-design)
- "The layout used in every shadcn/ui example, every Tailwind UI screenshot, every Vercel template." [snippet] [DEV](https://dev.to/dellboyan/every-nextjs-website-is-starting-to-look-the-same-12a6); v0 reportedly trained on shadcn defaults (secondhand quote) [snippet] [Design Systems Collective](https://www.designsystemscollective.com/is-anyone-else-tired-of-every-tailwind-shadcn-app-looking-the-same-69c545e73114)
- Counterpoint: generic UI is acceptable for admin dashboards and internal tools where nobody builds brand equity. [snippet] [Untitled UI](https://www.untitledui.com/blog/shadcn-alternatives)
- "The combination, not any single hit, is what reads as generated": six or more distinct tells in one file marks it a template; 57 of 120 AI-built pages in a 2026 count carried six or more. [verified as README claim] [avoid-ai-design](https://github.com/funboy322/avoid-ai-design)

**Remedies critics propose**
- Ground the design in the subject's own world; plan 4 to 6 named hex values, typefaces and roles, then review the plan against the generic default before coding; "Spend your boldness in one place"; "remove one accessory." [verified] [frontend-design SKILL.md](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)
- Deterministic linters: Impeccable has "63 deterministic rules" with no LLM [verified] [Impeccable](https://github.com/pbakaus/impeccable); avoid-ai-design exits with code 2 on P0 or P1 findings so it can gate CI [verified] [avoid-ai-design](https://github.com/funboy322/avoid-ai-design).

### Inferences
- The tell is not any one choice but unmotivated defaults stacked together; every critic allows a tell when the brief asks for it. A checkable proxy: count distinct tells per page, treat six or more as a fail.
- **Direct relevance to this project**: the parent task list shows ATLAS earlier applied "terracotta palette, serif headings." That exact combination (cream, high-contrast serif display, terracotta near #D97757) is tell number 10 in Anthropic's own current frontend-design skill. Worth checking the shipped hex values against #F4F1EA and #D97757 and against the all-caps-eyebrow and mono-label tells before calling the look "authentic."
- Speed tells overlap with slop tells: fade-up on every section and hover lift on every card are both generic and slow, which is why the respected exemplars animate only in response to input.

### Gaps
- Most slop sources are blogs or tool vendors with a stake (the search tool itself flagged this). The two most rigorous are Anthropic's frontend-design skill and the avoid-ai-design README; neither is peer reviewed, and the "57 of 120" and HTTP Archive numbers were not independently checked.
- Could not open the uxdesign.cc essay, the HN thread itself, or OpenAI's GPT-5.5 frontend guide.

## Q4. Which exemplars publish open code or design tokens we can learn from?

### Takeaway
Nearly all the motion and token evidence is open: Sonner, Vaul, cmdk, Radix Themes and Colors, GOV.UK Frontend, Vercel's guidelines, Emil Kowalski's skills, Geist fonts, shadcn/ui, plus the two anti-slop linters. Linear, Raycast's app, Stripe, Things 3 and Josh Comeau's site are closed; learn from their published posts.

### Cited Findings
| Resource | What to read | Link | Package |
|---|---|---|---|
| Web Interface Guidelines | README; AGENTS.md for agents; agent skill | https://github.com/vercel-labs/web-interface-guidelines ; https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/AGENTS.md | `npx skills add https://github.com/vercel-labs/agent-skills --skill web-design-guidelines` |
| Emil Kowalski skills | `skills/review-animations/STANDARDS.md` | https://github.com/emilkowalski/skills | n/a |
| Sonner | `src/index.tsx` constants, `src/styles.css` | https://github.com/emilkowalski/sonner | npm `sonner` 2.0.8 |
| Vaul (unmaintained) | `src/constants.ts`, `src/style.css` | https://github.com/emilkowalski/vaul | npm `vaul` 1.1.2 |
| cmdk | README, ARCHITECTURE.md | https://github.com/pacocoursey/cmdk | npm `cmdk` 1.1.1 |
| Radix Themes tokens | `packages/radix-ui-themes/src/styles/tokens/` (typography, radius, shadow, color) | https://github.com/radix-ui/themes | npm `@radix-ui/themes` 3.3.0 |
| Radix Colors docs | `data/colors/docs/palette-composition/understanding-the-scale.mdx` | https://github.com/radix-ui/website | n/a |
| GOV.UK Frontend | `packages/govuk-frontend/src/govuk/settings/_spacing.scss`, `_typography-responsive.scss` | https://github.com/alphagov/govuk-frontend | npm `govuk-frontend` (version not checked) |
| Geist fonts | font files and license | https://github.com/vercel/geist-font | npm `geist` 1.10.0 |
| shadcn/ui | component source to copy and change | https://github.com/shadcn-ui/ui | CLI `shadcn` |
| Apple HIG (not code, but machine-readable) | JSON per page | https://developer.apple.com/tutorials/data/design/human-interface-guidelines/motion.json | n/a |
| Anthropic frontend-design skill | anti-default calibration list | https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md | n/a |
| avoid-ai-design | zero-dependency slop scanner, CI exit codes | https://github.com/funboy322/avoid-ai-design | n/a |
| Impeccable (Paul Bakaus) | 63-rule detector, `npx impeccable install` | https://github.com/pbakaus/impeccable | npx `impeccable` |
All links above [verified] by fetching the files or registry entries, except the npm `govuk-frontend` version and the shadcn CLI package, which I did not check.

### Inferences
- For a static, no-build web app (this project's web stack), the cheapest wins are copying numbers, not libraries: Kowalski's three curves, Sonner's 400ms toast timing and 0.11 velocity flick, Vaul's drawer curve, Radix's tracking ladder, the Vercel guideline list as a review checklist, and an anti-slop scanner as a CI gate.
- The two linters can turn the project's "no check yet" design rules into checks, in the spirit of AGENTS.md's "value rules say what holds them."

### Gaps
- No Figma community files were verified (figma.com not tried, to avoid probing blocked hosts).
- Linear, Raycast, Stripe and Things 3 publish no tokens I could find.
