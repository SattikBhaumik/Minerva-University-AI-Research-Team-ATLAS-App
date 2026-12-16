# Accessible, fast modern components for ATLAS: bottom sheet, toast with Undo, jump menu, skeletons, sticky bars, motion

Research date: 2026-12-16. Tags: **[verified]** = I read the primary file (spec source, library source code, MDN source or MDN browser-compat-data on GitHub `main`, fetched today); **[snippet]** = only a search-result summary; **[secondary]** = a third party describing someone else's work. Browser versions come from MDN browser-compat-data (BCD) `main` as of today; BCD lists Safari 27.3 as "current", released 2026-12-14 ([BCD safari.json](https://github.com/mdn/browser-compat-data/blob/main/browsers/safari.json)) [verified], so anything that lands "in Safari 27.3" is two days old and most iPhones will not have it yet.

Network note for the report writer: this session could not reach w3.org, adrianroselli.com, scottohara.me, sarasoueidan.com, primer.style or developer.chrome.com directly. WCAG Understanding docs and APG were read from their GitHub sources (the same text the w3.org pages publish); expert blogs are search snippets only.

ATLAS context that shapes every recommendation (read from the repo, [verified]): `body` is `height:100dvh; display:flex; overflow:hidden`, `<main>` is the scroll container, and `css/styles.css` lines 100-114 forbid `viewport-fit=cover`, `position:fixed` overlays and a `body::after` fixed scrim because they "break Safari's compositor layering at the address bar". The sidebar scrim is `#sidebar-scrim`; saved-plan delete is `window.confirm()` at `js/app.js:442`; "Clear every tick" is `window.confirm()` at `js/tools.js:304`; the data spinner is `<div class="spinner" role="status" aria-label="Loading">` at `index.html:180`; two `aria-live="polite"` captions already exist (`#storage-note`, `#backup-note`); `js/tour.js` sets `aria-live` on its card.

---

## 1. Phone bottom sheet: native `<dialog>` + `showModal()` vs a custom element

### Takeaway
Build the sheet as a native `<dialog>` opened with `showModal()`, styled to sit at the bottom: it gives top-layer rendering, a free focus trap via inertness of everything else, implicit `aria-modal="true"`, Escape-to-close and a `::backdrop`, on every browser ATLAS serves (Safari 15.4+). Add drag-to-dismiss only as an enhancement on a grabber, always paired with a visible Close button (WCAG 2.5.7), and do not lean on `closedby`, `overscroll-behavior` or `env(safe-area-inset-bottom)` for correctness on iOS: each is missing, partial, or zero there.

### Cited Findings
**Native markup, focus, Escape, inertness**
- `<dialog>` + `showModal()`: Chrome 37, Firefox 98, Safari / iOS Safari 15.4 — [BCD html/elements/dialog.json](https://github.com/mdn/browser-compat-data/blob/main/html/elements/dialog.json) [verified]
- A modal dialog "block[s] interaction with other UI elements, making the rest of the page inert"; `showModal()` dialogs are exposed with implicit `aria-modal="true"`, `show()`/`open` ones as `aria-modal="false"` — [MDN `<dialog>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog) ([source](https://github.com/mdn/content/blob/main/files/en-us/web/html/reference/elements/dialog/index.md)) [verified]
- "When using `showModal()` … focus is set on the first nested focusable element"; use `autofocus` on the element the person is expected to use first; "Do not add the `tabindex` property to the `<dialog>` element" — MDN `<dialog>` [verified]
- "By default, a dialog invoked by the `showModal()` method can be dismissed by pressing the Esc key… If multiple modal dialogs are open, pressing Esc should close only the last shown dialog. When using `<dialog>`, this behavior is provided by the browser." "The most robust way to ensure that all users can close the dialog is to include an explicit button" — MDN `<dialog>` [verified]
- APG modal dialog: windows under a modal dialog are inert; Tab/Shift+Tab wrap inside; Escape closes; initial focus generally on the first focusable element, but on a static element with `tabindex="-1"` at the top (e.g. the title) when content is long enough that focusing the first control would scroll the start out of view; for destructive final steps focus "the least destructive action"; on close, focus returns to the invoking element unless it no longer exists; "It is strongly recommended that the tab sequence of all dialogs include a visible element with role button that closes the dialog" — [APG Dialog (Modal) Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) ([source](https://github.com/w3c/aria-practices/blob/main/content/patterns/dialog-modal/dialog-modal-pattern.html)) [verified]
- APG warning: marking a dialog `aria-modal="true"` when it does not behave modally for everyone causes "severe negative ramifications" for assistive-technology users — APG Dialog (Modal) Pattern [verified]
- `inert` attribute: Chrome 102, Firefox 112, Safari 15.5 — [BCD html/global_attributes.json](https://github.com/mdn/browser-compat-data/blob/main/html/global_attributes.json) [verified]
- A11y-dialog (the long-standing vanilla library) sets `aria-modal="true"`, `role="dialog"` by default, restores focus to the previously focused element on hide, traps focus and closes on Escape "except when `role="alertdialog"`" — [a11y-dialog source](https://github.com/KittyGiraudel/a11y-dialog/blob/main/src/a11y-dialog.ts) [verified]

**Light dismiss and close requests (new, uneven support)**
- `<dialog closedby>` (`any` = light dismiss by backdrop click/Esc): Chrome 134, Firefox 141, Safari 27.3 — [BCD html/elements/dialog.json](https://github.com/mdn/browser-compat-data/blob/main/html/elements/dialog.json) [verified]. The WebKit tracking bug said full support needs wider CloseWatcher support — [WebKit bug 284592](https://bugs.webkit.org/show_bug.cgi?id=284592) [snippet]; older caniuse snapshots listed Safari as unsupported through 26.x — [caniuse](https://caniuse.com/wf-dialog-closedby) [snippet]
- `HTMLDialogElement.requestClose()`: Chrome 134, Firefox 139, Safari 18.4 — [BCD api/HTMLDialogElement.json](https://github.com/mdn/browser-compat-data/blob/main/api/HTMLDialogElement.json) [verified]
- `CloseWatcher` (Android back gesture closes the top-most overlay): Chrome 126, Firefox 149, Safari 27.3 — [BCD api/CloseWatcher.json](https://github.com/mdn/browser-compat-data/blob/main/api/CloseWatcher.json) [verified]. Base UI's Drawer wires a CloseWatcher "to enable the Android back gesture (Chromium-only)" and keeps it "Android-only for now to avoid interfering with Escape/nesting semantics on desktop" — [Base UI DrawerRoot.tsx](https://github.com/mui/base-ui/blob/master/packages/react/src/drawer/root/DrawerRoot.tsx) [verified]

**Scroll locking of the page behind**
- `showModal()` makes the page inert but does not by itself stop the page behind from scrolling; Chrome's guidance is `overscroll-behavior: contain` on the dialog plus `overflow:hidden; overscroll-behavior:contain` on `dialog::backdrop` (the backdrop is not a scroll container otherwise), and it advises against `overflow:hidden`/`position:fixed` on `html`/`body` — [Chrome: Prevent the page underneath a modal dialog from scrolling](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/prevent-page-scroll-under-modal-dialog) [snippet]; same pattern described by [Bram.us, 2025-11-25](https://www.bram.us/2025/11/25/use-overscroll-behavior-contain-to-prevent-a-page-from-scrolling-while-a-dialog-is-open/) [snippet]. Contradicted for iOS by an OpenReplay article that calls the fixed-body technique the most reliable on iOS Safari — [OpenReplay](https://blog.openreplay.com/stop-page-scrolling-dialog-open/) [snippet]
- That pattern only works where `overscroll-behavior` applies to scroll containers without overflow: Chrome 144 (Jan 2026), Firefox 150 (Apr 2026); Safari 16+ is "partial: the property has no effect on scroll containers that have no scrollable overflow" (tracked as webkit.org/b/243452) — [BCD css/properties/overscroll-behavior.json](https://github.com/mdn/browser-compat-data/blob/main/css/properties/overscroll-behavior.json) [verified]
- Why iOS is hard: React Aria's `usePreventScroll` (copied verbatim into Vaul) documents that "Mobile Safari is a whole different beast. Even with overflow: hidden, it still scrolls the page": when toolbars are collapsed page scrolling is always allowed; "When the keyboard is visible, the viewport does not resize. Instead, the keyboard covers part of it, so it becomes scrollable"; tapping an input scrolls it to the centre of the visual viewport, "may cause even fixed position elements to scroll off the screen"; the keyboard's next/previous buttons scroll the whole page. Their fix is `touchmove` `preventDefault` outside scrollables and at scroll edges, manual input focusing and scroll-back — [Vaul use-prevent-scroll.ts](https://github.com/emilkowalski/vaul/blob/main/src/use-prevent-scroll.ts) [verified]
- Radix Dialog uses `react-remove-scroll` (with `allowPinchZoom`), `hideOthers()` (sets `aria-hidden` on everything outside) and a trapped `FocusScope` — [Radix dialog.tsx](https://github.com/radix-ui/primitives/blob/main/packages/react/dialog/src/dialog.tsx) [verified]

**Drag-to-dismiss vs WCAG 2.5.7**
- 2.5.7 Dragging Movements (AA): "For any action that involves dragging, provide a simple pointer alternative." The alternative "does not have to be the same component, so long as the functionality is equivalent", and "can't exclusively rely on a path-based gesture, such as swiping or 'flicking'" (2.5.1). Keyboard support alone does not satisfy it. Browser-provided scrolling is exempt, but the criterion applies "if content actively suppresses the user agent's own scrolling functionality and/or implements its own scrolling mechanism" — [Understanding 2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) ([source](https://github.com/w3c/wcag/blob/main/understanding/22/dragging-movements.html)) [verified]
- Vaul thresholds: close when dragged past `CLOSE_THRESHOLD = 0.25` of the height or velocity > `VELOCITY_THRESHOLD = 0.4`; `SCROLL_LOCK_TIMEOUT = 100` ms (no drag if the content scrolled within 100 ms); transition 0.5 s with ease `[0.32, 0.72, 0, 1]` — [Vaul constants.ts](https://github.com/emilkowalski/vaul/blob/main/src/constants.ts) [verified]
- Vaul refuses to start a drag when text is selected (`window.getSelection()`), honours a `data-vaul-no-drag` opt-out, offers `handleOnly` (drag only from the handle), uses `setPointerCapture`, and is built on Radix Dialog — [Vaul index.tsx](https://github.com/emilkowalski/vaul/blob/main/src/index.tsx) [verified]
- Vaul's README now says: "This repo is unmaintained." — [Vaul README](https://github.com/emilkowalski/vaul/blob/main/README.md) [verified]
- Base UI's Drawer (2026) is the maintained successor shape: parts `Root, Trigger, Portal, Backdrop, Viewport, Popup, Content, Title, Description, Close, SwipeArea, Indent, VirtualKeyboardProvider`; defaults `modal = true`, `swipeDirection = 'down'`, optional `snapPoints`, `disablePointerDismissal = false` — [Base UI drawer index.ts](https://github.com/mui/base-ui/blob/master/packages/react/src/drawer/index.ts), [DrawerRoot.tsx](https://github.com/mui/base-ui/blob/master/packages/react/src/drawer/root/DrawerRoot.tsx) [verified]
- Apple HIG: sheets rest at detents (large, medium ≈ half); include a grabber in a resizable sheet; people can tap the grabber to cycle detents, and the grabber works with VoiceOver so people can resize without seeing the screen — [Apple HIG Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets) [snippet]

**Virtual keyboard, viewport units, safe areas**
- `dvh`/`svh`/`lvh`: Chrome 108, Firefox 101, Safari 15.4 — [BCD css/types/length.json](https://github.com/mdn/browser-compat-data/blob/main/css/types/length.json) [verified]
- `interactive-widget` viewport key: `resizes-visual` (default: keyboard shrinks only the visual viewport), `resizes-content` (layout viewport shrinks), `overlays-content` — [MDN viewport meta](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/viewport) ([source](https://github.com/mdn/content/blob/main/files/en-us/web/html/reference/elements/meta/name/viewport/index.md)) [verified]. Base UI's keyboard provider treats `resizes-content` detection as "Android only: iOS Safari's toolbar changes the layout viewport height by about as much", and ignores the keyboard logic while pinch-zoomed (`visualViewport.scale !== 1`) — [DrawerVirtualKeyboardProvider.tsx](https://github.com/mui/base-ui/blob/master/packages/react/src/drawer/virtual-keyboard-provider/DrawerVirtualKeyboardProvider.tsx) [verified]
- VirtualKeyboard API: Chromium 94 only; no Firefox, no Safari — [BCD api/VirtualKeyboard.json](https://github.com/mdn/browser-compat-data/blob/main/api/VirtualKeyboard.json) [verified]
- Vaul's `repositionInputs` (default true) shrinks the drawer to `visualViewport.height` when an input is focused, treating a ≥60 px change as keyboard open/close — [Vaul index.tsx](https://github.com/emilkowalski/vaul/blob/main/src/index.tsx) [verified]
- `env(safe-area-inset-bottom)` "is `0`" on desktop; on iOS it holds a value that leaves room for system UI at the bottom; `viewport-fit=cover` "scales the viewport to fill the device display" and pairs with the inset variables — [MDN env()](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/env) ([source](https://github.com/mdn/content/blob/main/files/en-us/web/css/reference/values/env/index.md)), [MDN viewport meta](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/viewport) [verified]

**Animation primitives for open/close**
- `@starting-style`: Chrome 117, Firefox 129, Safari 17.5; `transition-behavior: allow-discrete`: Chrome 117, Firefox 129 (partial), Safari 17.4 — [BCD starting-style](https://github.com/mdn/browser-compat-data/blob/main/css/at-rules/starting-style.json), [BCD transition-behavior](https://github.com/mdn/browser-compat-data/blob/main/css/properties/transition-behavior.json) [verified]
- `popover`: Chrome 114, Firefox 125, Safari 17; `popover="hint"`: Chrome 151, Firefox 153, Safari 27.3 — [BCD html/global_attributes.json](https://github.com/mdn/browser-compat-data/blob/main/html/global_attributes.json) [verified]

**WCAG criteria a sheet can break**
- 2.4.11 Focus Not Obscured (Minimum): "A properly constructed modal dialog will always pass this SC"; a dialog-like overlay that neither takes focus nor constrains interaction nor dismisses on focus loss "will be at risk of failing" — [Understanding 2.4.11](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) ([source](https://github.com/w3c/wcag/blob/main/understanding/22/focus-not-obscured-minimum.html)) [verified]
- 2.5.8 Target Size (Minimum): targets at least 24×24 CSS px, or undersized targets spaced so 24 px circles centred on each don't intersect; exceptions: spacing, equivalent, inline, user-agent control, essential — [Understanding 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) ([source](https://github.com/w3c/wcag/blob/main/understanding/22/target-size-minimum.html)) [verified]
- 1.4.10 Reflow: content must work at 320 CSS px wide without two-dimensional scrolling (excepting genuinely 2-D content such as tables or maps, each in its own scroll container) — [Understanding 1.4.10](https://www.w3.org/WAI/WCAG21/Understanding/reflow.html) ([source](https://github.com/w3c/wcag/blob/main/understanding/21/reflow.html)) [verified]

### Inferences
- **Native dialog wins for ATLAS.** It is the only option that gets inertness, focus containment, Escape, top-layer stacking and `aria-modal` for zero JavaScript on Safari 15.4+, which is exactly the "axe-clean and keyboard-complete" bar. A custom element would have to re-implement a11y-dialog's and Radix's work (focus trap, `aria-hidden` on siblings, scroll lock).
- **The top layer vs the ATLAS Safari rule.** A modal dialog renders in the top layer with fixed-like positioning, which is close to the `position:fixed` overlays `styles.css` forbids. The past breakage was at the address bar; in ATLAS the document itself never scrolls (`body` is `overflow:hidden`), so Safari's toolbar should not collapse under an open dialog. This is unverified: the owner must open a test sheet on a real iPhone (Safari, plus Chrome on Android) before the pattern spreads. If it breaks, the fallback is an in-flow sheet: a non-modal element inside the flex column, with `inert` set on `<main>` and the header while it is open.
- **Scroll behind the sheet is probably a non-issue in ATLAS's layout.** A top-layer dialog's containing block is the viewport, so its scroll chain should go to the root scroller, which is already `overflow:hidden`, not to `<main>` (a sibling scroller). Still set `overscroll-behavior: contain` on the sheet's own scroller (Safari honours it there because that element does overflow) and test rubber-banding on iOS. Do not import React Aria's `touchmove` interception: it is large and fragile, and ATLAS's layout already removes the main cause.
- **Do not depend on `env(safe-area-inset-bottom)`.** ATLAS forbids `viewport-fit=cover`. In my understanding of WebKit's model (not re-verified this session), the insets only become non-zero with `cover`, so `padding-bottom: max(16px, env(safe-area-inset-bottom))` is harmless and future-proof but will usually compute to 16px.
- **Keyboard inside the sheet (search box, notes).** On iOS the keyboard shrinks only the visual viewport. Size the sheet with `max-height: 85dvh` and, when an input inside it is focused, clamp to `visualViewport.height` from a `resize` listener (Vaul and Base UI both do this). `interactive-widget=resizes-content` helps Android only and would change the whole page's layout, so leave it out.
- **Light dismiss:** close on a backdrop tap with a 3-line click handler, because `closedby="any"` is 2 days old on Safari. To know a click landed on the backdrop, `event.target === dialog` works only if all padding lives on an inner wrapper.
- **Drag-to-dismiss.** It is optional polish. If added, put it on the grabber only (`touch-action:none` there; the content keeps native scrolling, which 2.5.7 exempts). Close past 25% of the height or at velocity > 0.4 px/ms (Vaul's tested values), and keep the visible Close button as the 2.5.7 single-pointer alternative. A tappable grabber that cycles detents (Apple's model) is also a single-pointer alternative, but only if it is a real `<button>` of at least 24×24 px with a label.
- **ATLAS's existing slide-in sidebar** is a modal-like overlay with a scrim. The same inertness rules apply: on phones, set `inert` on `<main>` and the header while it is open, or make it a `<dialog>`. This is noted, not proposed as a refactor.

**Code sketch (sheet; ≤15 lines each):**
```html
<dialog id="info-sheet" class="sheet" aria-labelledby="info-sheet-title">
  <div class="sheet-body">
    <button type="button" class="sheet-grip" aria-label="Close" data-close></button>
    <h2 id="info-sheet-title" tabindex="-1" autofocus>Course info</h2>
    <!-- content -->
    <button type="button" data-close>Close</button>
  </div>
</dialog>
```
```css
.sheet { margin: auto auto 0; padding: 0; inline-size: min(100%, 40rem); max-block-size: 85dvh;
  border: 0; border-radius: 16px 16px 0 0; overflow: auto; overscroll-behavior: contain;
  transform: translateY(100%); transition: transform .28s cubic-bezier(.32,.72,0,1),
    overlay .28s allow-discrete, display .28s allow-discrete; }
.sheet[open] { transform: none; }
@starting-style { .sheet[open] { transform: translateY(100%); } }
.sheet::backdrop { background: rgb(0 0 0 / .4); }
.sheet-body { padding: 16px 16px max(16px, env(safe-area-inset-bottom)); }
@media (prefers-reduced-motion: reduce) { .sheet { transition: none; } }
```
```js
const sheet = document.getElementById('info-sheet'); let opener;
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-opens="info-sheet"]');
  if (t) { opener = t; sheet.showModal(); }
});
sheet.addEventListener('click', (e) => {
  if (e.target === sheet || e.target.closest('[data-close]')) sheet.close();
});
sheet.addEventListener('close', () => opener?.focus());   // belt-and-braces focus return
```

### Gaps
- No primary source fetched on whether `showModal()` dialogs re-trigger the specific Safari address-bar compositor bug ATLAS hit before; only a real-device test answers it.
- Could not verify WebKit's statement that safe-area insets are zero without `viewport-fit=cover` (webkit.org blocked); stated above from memory as an inference.
- `interactive-widget` per-browser support was not in the BCD subtree I parsed (only the top-level `viewport` entry returned); Safari support unconfirmed.
- Whether every browser now restores focus to the opener on `dialog.close()` (HTML spec behavior) was not verified; the sketch restores it manually.
- Material 3 bottom-sheet guidance (drag handle size, a11y) returned no results; not covered.
- No documented VoiceOver-iOS / TalkBack behavior for native `<dialog>` sheets was found beyond Apple's own grabber note.

---

## 2. Toast with Undo: live region, timing, focus, and whether "delete + Undo" beats `confirm()`

### Takeaway
Announce through one persistent, initially empty `role="status"` region, never by moving focus, and keep the Undo button out of the announced text. Pausing a timer on hover or focus does not by itself meet WCAG 2.2.1. What makes an auto-dismissing toast compliant is that the same action stays available somewhere without a timer. For ATLAS that means delete at once, then either a toast that never auto-dismisses or an inline "Deleted · Undo" row in place of the deleted plan. Either beats `window.confirm()` for mistakes, provided the undo is not on a short clock.

### Cited Findings
**Live regions and announcement mechanics**
- 4.1.3 Status Messages covers messages about "the success or results of an action… the waiting state… the progress of a process, or… errors" that don't take focus; a dialog that takes focus is a change of context and is out of scope; if a status message's text is removed, "non-sighted users would be unaware of this change" — [Understanding 4.1.3](https://www.w3.org/WAI/WCAG21/Understanding/status-messages.html) ([source](https://github.com/w3c/wcag/blob/main/understanding/21/status-messages.html)) [verified]
- APG Alert: alerts "do not affect keyboard focus"; "screen readers do not inform users of alerts that are present on the page before page load completes"; "It is also important to avoid designing alerts that disappear automatically. An alert that disappears too quickly can lead to failure to meet WCAG 2.0 success criterion 2.2.3"; frequent alerts make 2.2.4 harder — [APG Alert Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/alert/) ([source](https://github.com/w3c/aria-practices/blob/main/content/patterns/alert/alert-pattern.html)) [verified]
- Live regions "generally must exist on the page at render" so the browser monitors them — Adrian Roselli, "Defining 'Toast' Messages" (2020-01) as summarised in search — [adrianroselli.com](https://adrianroselli.com/2020/01/defining-toast-messages.html) [snippet]
- Live regions are made with `aria-live`, the `status`/`alert` roles, or `<output>`; `assertive` only for time-sensitive or critical messages — Sara Soueidan, "Accessible notifications with ARIA Live Regions" Part 1/2 — [sarasoueidan.com](https://sarasoueidan.com/blog/accessible-notifications-with-aria-live-regions-part-1/) [snippet]

**What the libraries actually do (source code)**
- **Sonner:** one `<section aria-live="polite" aria-relevant="additions text" aria-atomic="false" tabIndex={-1}>` labelled "Notifications alt+T"; the hotkey (default `altKey + KeyT`) expands the stack and focuses it; Escape collapses; focus returns to the element focused before entering. Default `TOAST_LIFETIME = 4000` ms, 3 visible toasts, each toast `<li tabIndex={0}>`. Timer pauses when `expanded || interacting || isDocumentHidden`; `expanded` is set by mouse enter/move and the hotkey. Swipe dismiss at 45 px or velocity > 0.11. Under `prefers-reduced-motion` all toast transitions and animations are set to `none` — [Sonner index.tsx](https://github.com/emilkowalski/sonner/blob/main/src/index.tsx), [styles.css](https://github.com/emilkowalski/sonner/blob/main/src/styles.css) [verified]
- **Radix Toast:** viewport is `role="region"` labelled "Notifications ({hotkey})", default hotkey **F8**, `tabIndex={-1}` "to ensure virtual cursor from landmarks menus triggers focus/blur for pause/resume". It pauses on `focusin`, `pointermove` and window `blur`, and resumes on focus leaving, pointer leaving or window `focus`. Default `duration = 5000`, swipe right, threshold 50 px. Announcements go to a separate visually hidden node: "Toasts are always role=status to avoid stuttering issues with role=alert in SRs", `aria-live` assertive for `foreground` and polite for `background` toasts. Text is rendered on the next frame "to ensure toast is announced in NVDA" and the node is removed after 1000 ms. `ToastAction` requires `altText`, "a short description for an alternate way to carry out the action. For screen reader users who will not be able to navigate to the button easily/quickly", e.g. `altText="Undo (Alt+U)"` — [Radix toast.tsx](https://github.com/radix-ui/primitives/blob/main/packages/react/toast/src/toast.tsx) [verified]
- **React Aria (Adobe):** the toast region is a landmark (`role="region"`) reachable with **F6 / Shift+F6**; each toast is `role="alertdialog"` with `aria-modal="false"` wrapping `role="alert" aria-atomic="true"`; timers pause on hover or focus within the region. When a focused toast closes, focus moves to the next toast, or "in pointer modality, move focus out of the toast region. Otherwise auto-dismiss timers will appear 'stuck'"; when the last closes, focus is restored. Docs: "toasts should have a minimum timeout of **5 seconds**", "Only auto-dismiss toasts when the information is not critical, or may be found elsewhere. Some users may require additional time to read toasts, and screen zoom users may miss them entirely", and render the close button as a sibling of the content "so that screen readers announce the toast content without the close button first" — [useToast.ts](https://github.com/adobe/react-spectrum/blob/main/packages/react-aria/src/toast/useToast.ts), [useToastRegion.ts](https://github.com/adobe/react-spectrum/blob/main/packages/react-aria/src/toast/useToastRegion.ts), [Toast docs](https://github.com/adobe/react-spectrum/blob/main/packages/dev/s2-docs/pages/react-aria/Toast.mdx) [verified]
- **GOV.UK notification banner:** not a toast. It is a static banner with no timer in its JS. Neutral banners use `role="region"` + `aria-labelledby`; banners reporting the outcome of the user's action use `role="alert"` and receive focus on page load (`tabindex="-1"`, opt-out `data-disable-auto-focus`). Open research question: "whether it's sometimes helpful to allow users to dismiss notifications" — [notification-banner.mjs](https://github.com/alphagov/govuk-frontend/blob/main/packages/govuk-frontend/src/govuk/components/notification-banner/notification-banner.mjs), [design-system docs](https://github.com/alphagov/govuk-design-system/blob/main/src/components/notification-banner/index.md) [verified]
- **GitHub Primer** says toasts pose significant accessibility concerns and are not recommended — [Primer: Accessible notifications](https://primer.style/accessibility/toasts/) [snippet]. Scott O'Hara's "A toast to a11y toasts" (2019-07) surveys inconsistent library behavior — [scottohara.me](https://www.scottohara.me/blog/2019/07/08/a-toast-to-a11y-toasts.html) [snippet; title only]

**Timing criteria**
- 2.2.1 Timing Adjustable (A): let users turn off, adjust (≥10× default) or extend time limits (20 h upper bound for the exception). Key passage: a toast that "disappears after 5 seconds" is fine when "users are able to identify the arrival of email through other means… If the user has no other means of discovering the same information (or performing the same function), then each message would need to meet this success criterion" — [Understanding 2.2.1](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html) ([source](https://github.com/w3c/wcag/blob/main/understanding/20/timing-adjustable.html)) [verified]
- 2.2.4 Interruptions (AAA): "Let people delay or turn off updates, except in emergencies", where emergencies include messages warning of "data loss" — [Understanding 2.2.4](https://www.w3.org/WAI/WCAG22/Understanding/interruptions.html) ([source](https://github.com/w3c/wcag/blob/main/understanding/20/interruptions.html)) [verified]
- 3.3.4 Error Prevention (Legal, Financial, Data) (AA): "Provide ways for users to confirm, correct, or reverse important submissions"; the intent is "to prevent mass loss of data such as deleting a file or record", not to confirm every save; it covers "user-controllable data" — [Understanding 3.3.4](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html) ([source](https://github.com/w3c/wcag/blob/main/understanding/20/error-prevention-legal-financial-data.html)) [verified]
- 2.4.11: "A notification implemented as sticky content… will fail this success criterion if it entirely obscures a component receiving focus"; passing options are making it modal, scroll padding, or "closing on loss of focus" — [Understanding 2.4.11](https://github.com/w3c/wcag/blob/main/understanding/22/focus-not-obscured-minimum.html) [verified]

### Inferences
- **Pause-on-hover/focus does not satisfy 2.2.1 on its own.** None of the SC's options is "pauses if you happen to reach it": a screen-reader user in browse mode, a switch user or a 400%-zoom user may never reach the toast before it goes. Radix's `altText` and React Aria's "may be found elsewhere" both concede this. The compliant route is the Understanding doc's own: the function stays available without a timer.
- **Recommended ATLAS pattern for saved-plan delete (`js/app.js:442`):**
  1. Delete at once (no `confirm()`), keep the plan object in memory (and in storage under a "last deleted" key until the next delete or reload) so it can be restored.
  2. Replace the deleted row in place with an inline row, "Deleted ‘Fall plan’ · Undo", that stays until the person leaves the view or deletes another plan. Move focus to that row's Undo button. The trigger no longer exists, so APG says to focus "another element that provides logical work flow", and an in-place Undo is reachable with one Tab or swipe for keyboard and VoiceOver users, with no overlay. It avoids 2.4.11 (nothing floats), 2.2.1 (no timer) and 1.4.10 issues entirely.
  3. Announce via the existing pattern, a persistent empty `role="status"` element, with text like "Deleted Fall plan. Undo is next." The Undo button is not inside the announced node (Radix and React Aria practice).
  4. If a floating toast is still wanted for visual consistency elsewhere, give it no auto-dismiss, or an auto-dismiss of at least 5 s only when the same Undo also exists inline. Add bottom `scroll-padding` to `<main>` while it is visible, and keep its Undo/close targets at least 24×24 px (44 px recommended on phones).
- **Delete + Undo vs `confirm()`.** Both satisfy 3.3.4 (reversible vs confirmed). `confirm()` is fully accessible (browser-native, focus-managed), but it interrupts every delete, and people learn to dismiss it on reflex. A timed Undo is worse than `confirm()` for slow, screen-reader or zoom users. An untimed, in-place Undo is the best of both. "Clear every tick" (`js/tools.js:304`) is a mass destructive action: either keep `confirm()` there or give it the same untimed Undo.
- **Do not use `role="alert"` for "Deleted".** It is a normal outcome, not an emergency. Use polite `status`. Do not set `aria-atomic="false"` on a region whose whole text is replaced: `aria-atomic="true"` gives one clean read.
- **Insert text, don't insert the region.** The region must already be in the DOM before the text changes (Roselli; Radix delays text by a frame for NVDA). Clear it after about 1 s, as Radix does, so stale text isn't re-read in browse mode. ATLAS's `#storage-note` is already shaped like this.

**Code sketch (announcement + inline undo):**
```html
<p id="announce" class="visually-hidden" role="status" aria-atomic="true"></p>
```
```js
function announce(msg) {
  const el = document.getElementById('announce');
  el.textContent = '';
  requestAnimationFrame(() => { el.textContent = msg; setTimeout(() => (el.textContent = ''), 1000); });
}
function deletePlan(row, plan) {
  removePlan(plan.id);                                   // existing store call
  const undo = Object.assign(document.createElement('button'), { type: 'button', className: 'btn btn-ghost', textContent: 'Undo' });
  const note = document.createElement('li'); note.className = 'plan-deleted';
  note.append(`Deleted “${plan.name}” · `, undo); row.replaceWith(note);
  undo.addEventListener('click', () => { restorePlan(plan); note.replaceWith(row); row.querySelector('button')?.focus(); announce(`Restored ${plan.name}`); });
  undo.focus(); announce(`Deleted ${plan.name}. Undo is next.`);
}
```

### Gaps
- Full text of Roselli's "Defining 'Toast' Messages", Scott O'Hara's 2019 post, Sara Soueidan's live-region series and Primer's toast page could not be fetched (hosts blocked); only search summaries.
- Adobe Spectrum's design-side toast guidance (spectrum.adobe.com) was not fetched; only React Aria's docs and source.
- Could not confirm from the Sonner source whether keyboard Tab focus into a toast (without the Alt+T hotkey) pauses its timer; the code I read pauses on `expanded` (mouse/hotkey), `interacting` (pointer down) and hidden tabs.
- No documented VoiceOver-iOS or TalkBack test results for `role="status"` timing were found. The NVDA frame-delay quirk is documented only by Radix's code comment.
- No usability study comparing undo with confirm dialogs was retrieved (NN/g material not fetched).

---

## 3. Command / jump menu (Ctrl+K or "/")

### Takeaway
Use a native modal `<dialog>` that contains an APG combobox: a text input with `role="combobox"`, `aria-controls`, `aria-expanded` and `aria-activedescendant` pointing into a `role="listbox"`. DOM focus stays in the input. Add a polite status line for the result count, which WCAG 4.1.3 requires once a count is shown. Open it with a modified shortcut (Ctrl+K / ⌘K). A bare "/" is a single-character shortcut under 2.1.4 and needs an off switch, or must work only while a specific control has focus. Always provide a visible button, because shortcuts must not be the only way in.

### Cited Findings
- APG combobox: popup may be listbox, grid, tree or dialog; popup elements are excluded from the Tab sequence; Down Arrow moves into the popup; Escape "dismisses the popup if it is visible", optionally clears the input; Enter accepts the selected suggestion; Alt+Down/Up optional — [APG Combobox Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) ([source](https://github.com/w3c/aria-practices/blob/main/content/patterns/combobox/combobox-pattern.html)) [verified]
- `aria-activedescendant`: when the container has DOM focus, "Assistive technologies will consider the element referred to as active to be the focused element even though DOM focus is on the element that has the aria-activedescendant property", and changing it fires focus-change events — [APG Developing a Keyboard Interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/) ([source](https://github.com/w3c/aria-practices/blob/main/content/practices/keyboard-interface/keyboard-interface-practice.html)) [verified]
- APG shortcuts: "Do not use keyboard shortcuts as a substitute for access via navigation"; reveal key assignments on the element itself; avoid OS-level conflicts such as any modifier + Tab/Enter/Space/Escape, Meta + single key, Alt + function key; assistive technologies mostly use Caps Lock/Insert-style modifiers — APG Keyboard Interface [verified]
- **cmdk** (pacocoursey): input is `role="combobox" aria-autocomplete="list" aria-expanded={true} aria-controls={listId} aria-labelledby aria-activedescendant={selectedItemId}`; list is `role="listbox"` (also carries `aria-activedescendant` and `aria-label`); items `role="option" aria-selected aria-disabled`; groups `role="group" aria-labelledby` with headings `aria-hidden`; `Command.Dialog` wraps it in a Radix Dialog; IME guard (`isComposing || keyCode === 229`); Home/End; optional `loop`; `vimBindings` (Ctrl+N/J/P/K) on by default; the empty state is `role="presentation"` and the source contains **no `aria-live` region**, so result counts are not announced by default — [cmdk index.tsx](https://github.com/pacocoursey/cmdk/blob/main/cmdk/src/index.tsx) [verified]
- 4.1.3: "brief text messages displayed about the completion or status of the search, such as 'Searching...', '18 results returned' or 'No results returned' would be status updates"; the result list itself is not — [Understanding 4.1.3](https://github.com/w3c/wcag/blob/main/understanding/21/status-messages.html) [verified]
- 2.1.4 Character Key Shortcuts (A): for shortcuts made of letters, punctuation, numbers or symbols only, users must be able to turn them off, remap them to include a non-printable modifier, or they must be active only when the relevant component has focus; listboxes and menus that react to typed characters while focused are not affected. Some speech-input programs (e.g. Talon) are not context-aware and can emit synthetic key presses. Windows screen readers in browse mode "intercept all key presses", so single-key page shortcuts mostly don't reach the page — [Understanding 2.1.4](https://www.w3.org/WAI/WCAG21/Understanding/character-key-shortcuts.html) ([source](https://github.com/w3c/wcag/blob/main/understanding/21/character-key-shortcuts.html)) [verified]
- GitHub: Settings → Accessibility lets users disable character-key shortcuts (modifier shortcuts keep working) and pick the command-palette shortcut from drop-downs (remap, not off) — [GitHub Docs: Managing accessibility settings](https://docs.github.com/en/account-and-profile/how-tos/account-settings/managing-accessibility-settings) [snippet]; users report the toggle doesn't stop every interception — [community discussion #113472](https://www.github.com/orgs/community/discussions/113472) [snippet]

### Inferences
- **Dialog + combobox, not a bare popup.** A full-screen-on-phone, centred-on-desktop jump menu is modal by nature. `showModal()` supplies the trap, Escape and inertness, and the combobox supplies announcement of the active option. Keep `aria-expanded="true"` while the list is visible (cmdk does). When the dialog closes, focus returns to the opener: the visible "Jump to" button, or wherever focus was when Ctrl+K was pressed.
- **Escape semantics:** with a native dialog, Escape closes the whole menu. That is fine because the listbox is always open while the dialog is. If the input has text, a common nicety is first Escape clears the text and second closes. To get that, call `preventDefault()` on the dialog's `cancel` event while the input has text. Some browsers resist repeated cancel prevention (close-request anti-abuse), so test it.
- **Shortcut choice for ATLAS:** Ctrl+K / ⌘K only (passes 2.1.4 automatically). Skip "/". If "/" is wanted, ATLAS already has a site-wide settings surface (the reduce-motion switch), so add a "Single-key shortcuts" toggle there, stored in `localStorage`, and ignore "/" whenever focus is in an `input`, `textarea`, `select` or `[contenteditable]`. Advertise the shortcut with `aria-keyshortcuts="Control+K Meta+K"` on the button and a visible `<kbd>` hint on wide screens only; phones get the button.
- **Result count:** a visually hidden `role="status"` line, updated about 400-500 ms after typing stops (debounced so screen readers aren't flooded per keystroke), reading "7 results" or "No results". That satisfies 4.1.3, which cmdk's default does not.
- **Content of the list comes from data** (ATLAS rule: no AI-written lists): the jump targets are the site's real views and courses, filtered by plain substring or prefix match, which is deterministic and explainable.
- **iOS VoiceOver and `aria-activedescendant`:** touch screen-reader users explore by swiping, not arrow keys. The options must therefore also be tappable and swipe-reachable in DOM order: real `<li role="option">` elements with click handlers, not canvas or virtual rendering.

**Code sketch:**
```html
<dialog id="jump" aria-labelledby="jump-label">
  <label id="jump-label" for="jump-q">Jump to</label>
  <input id="jump-q" type="search" role="combobox" aria-expanded="true" aria-controls="jump-list"
         aria-autocomplete="list" aria-activedescendant="" autocomplete="off" enterkeyhint="go">
  <ul id="jump-list" role="listbox" aria-labelledby="jump-label"></ul>
  <p id="jump-count" class="visually-hidden" role="status"></p>
</dialog>
```
```js
const $ = (id) => document.getElementById(id), dlg = $('jump'), q = $('jump-q'), list = $('jump-list'); let i = -1;  // reset i on 'input'; options need ids
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); dlg.open ? dlg.close() : (dlg.showModal(), q.select()); }
});
q.addEventListener('keydown', (e) => {
  const opts = [...list.querySelectorAll('[role=option]')]; if (!opts.length || e.isComposing) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); i = (i + (e.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length; }
  else if (e.key === 'Enter' && opts[i]) { opts[i].click(); return; } else return;
  opts.forEach((o, n) => o.setAttribute('aria-selected', n === i)); q.setAttribute('aria-activedescendant', opts[i].id);
  opts[i].scrollIntoView({ block: 'nearest' });
});
```

### Gaps
- Raycast, Linear, Vercel, MDN and GOV.UK search behavior was not researched in primary sources (no fetch budget left, several hosts blocked); only cmdk (which Vercel/Linear-style menus commonly use) and GitHub's settings were covered.
- Whether Ctrl+K `preventDefault()` reliably overrides the browser's own Ctrl+K (focus search bar) in every desktop browser was not verified.
- No primary source found on iOS VoiceOver's current support for `aria-activedescendant` in a combobox; the inference above designs around it.

---

## 4. Skeleton loading states

### Takeaway
Hide the skeleton shapes from assistive tech (`aria-hidden="true"`). Mark the region `aria-busy="true"` while loading but don't rely on it, since few screen readers honour it. Use one short polite status message for "Loading…" and, if the wait was noticeable, one for completion. Size every skeleton block to the final content so nothing shifts, and either drop the shimmer or make it a slow, composited, reduced-motion-gated effect.

### Cited Findings
- `aria-busy="true"` tells assistive technology "that changes to the content are not yet complete, and that they may want to wait before informing users"; set it until a multi-part live update completes, then `false` — [MDN aria-busy](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-busy) ([source](https://github.com/mdn/content/blob/main/files/en-us/web/accessibility/aria/reference/attributes/aria-busy/index.md)) [verified]
- Roselli: many skeletons "do a poor job presenting themselves to screen reader users", often just adding `aria-busy="true"`, and "few screen readers honor aria-busy"; pair it with `aria-hidden` or hide the busy node; he criticised Vuetify for combining `aria-busy` with `role="alert"`, and a text-less skeleton makes `aria-busy` moot — Adrian Roselli, "More Accessible Skeletons" (2020-11) — [adrianroselli.com](https://adrianroselli.com/2020/11/more-accessible-skeletons.html) [snippet]
- Chrome's skeleton guidance: `aria-busy="true"` on the container, a visually hidden `role="status"` for one generic announcement, and on completion "toggle aria-busy, inert and aria-hidden together and clear the status text" so stale text isn't read later — [Chrome: Skeleton loading pattern](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-components/skeleton) [snippet]
- Semrush Intergalactic: put the skeleton in one `role="status"` container so the user isn't "repeatedly notified about the loading of each element"; eBay uses `role="img" aria-label="loading"`; Elastic EUI announces "Loading API keys"/"Loaded API keys" — [Semrush](https://developer.semrush.com/intergalactic/components/skeleton/skeleton-a11y), [eBay](https://opensource.ebay.com/evo-web/components/skeleton/accessibility), [Elastic EUI](https://eui.elastic.co/docs/components/display/skeleton/) [snippet]
- 4.1.3: when a "busy"/"waiting" message disappears, sighted users read that as ready, but "non-sighted users would be unaware of this change, unless the end of the waiting state results in a change of context"; an app showing a busy icon where "the screen reader announces 'application busy'" is a listed example — [Understanding 4.1.3](https://github.com/w3c/wcag/blob/main/understanding/21/status-messages.html) [verified]
- Chrome motion guidance: reduced motion can mean changing parameters (its example slows a 1 s animation to 20 s) rather than removing it — [Chrome motion guide](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/motion.md.txt) [snippet]; several design systems replace shimmer with a static fill under reduced motion — search summary [snippet]

### Inferences
- **ATLAS's current spinner** (`<div class="spinner" role="status" aria-label="Loading">` present in the initial HTML) probably announces nothing. A live region announces changes to its content, and this one has no text content and exists from page load (APG: alerts present before load completes are not announced). Fix cheaply by giving it visible-or-hidden text ("Loading courses…") inserted after load starts. On completion, set the text to "Courses loaded" (or move focus only if the view changed by user request). This needs an NVDA/VoiceOver check.
- **Skeleton vs spinner for ATLAS:** a skeleton is worth it only where the final layout is known (course cards, plan rows). Match block heights to the real line-heights and card heights so CLS stays at zero (the repo has already fought a Deadlines layout shift). Use `min-height`, not `height`, so 1.4.12 text spacing does not clip the real content later.
- **Flicker:** show the skeleton only if loading exceeds about 200-300 ms, and once shown keep it at least about 300 ms. With the data file served from the service-worker cache, most loads will skip the skeleton entirely. These thresholds are conventional, not sourced (see Gaps).
- **Shimmer cost and motion:** animate a `::after` gradient with `transform: translateX()` (compositor-only) rather than `background-position` (repaints every frame). Run it only under `prefers-reduced-motion: no-preference` and when ATLAS's own reduce-motion switch is off, slow (≥1.5 s per sweep) and low-contrast. A static block is a fully acceptable default.

**Code sketch:**
```html
<section id="courses-root" aria-busy="true">
  <p class="visually-hidden" role="status" id="courses-status"></p>
  <ul class="sk-list" aria-hidden="true"><li class="sk sk-card"></li><li class="sk sk-card"></li></ul>
</section>
```
```css
.sk { position: relative; overflow: hidden; background: var(--color-skeleton); border-radius: 8px; min-height: 4.5rem; }
@media (prefers-reduced-motion: no-preference) {
  :root:not([data-motion="reduce"]) .sk::after { content: ""; position: absolute; inset: 0;
    background: linear-gradient(90deg, transparent, var(--color-skeleton-hi), transparent);
    transform: translateX(-100%); animation: sk-sweep 1.6s ease-in-out infinite; }
}
@keyframes sk-sweep { to { transform: translateX(100%); } }
```
```js
const root = document.getElementById('courses-root'), status = document.getElementById('courses-status');
const t = setTimeout(() => { root.classList.add('is-loading'); status.textContent = 'Loading courses…'; }, 250);
loadCourses().then((html) => {
  clearTimeout(t); root.innerHTML = html; root.setAttribute('aria-busy', 'false');
  if (status.isConnected) status.textContent = '';   // or announce "Courses loaded" if the wait was long
});
```
(The status element must live outside the part replaced by `innerHTML` if a completion message is wanted; the sketch keeps it simple.)

### Gaps
- No primary source found for specific show-delay / minimum-display thresholds for skeletons or spinners; the 200-300 ms numbers are convention, not evidence.
- Whether NVDA, JAWS and VoiceOver currently honour `aria-busy` (suppressing or deferring reading) was only asserted by Roselli (2020) and not re-tested for 2026.
- WCAG 2.2.2 Pause, Stop, Hide's treatment of an indefinitely looping loading shimmer was not fetched.

---

## 5. Sticky headers and fixed bars: 2.4.11, 2.5.8, 1.4.10, 1.4.4/1.4.12

### Takeaway
ATLAS's header is pinned by document flow outside the scroll container, so it cannot cover focused content. The risk comes from anything later made sticky or overlaid inside `<main>`: section headers, a bottom action bar, a toast. Counter each with `scroll-padding` on `<main>`, the scroll container, not `html`. Keep every bar's controls at least 24×24 CSS px, and never give a bar a fixed `height` that clips text when zoomed or spaced.

### Cited Findings
- 2.4.11 Focus Not Obscured (Minimum) (AA): the focused item must not be entirely hidden by author content; "Typical types of content that can overlap focused items are sticky footers, sticky headers, and non-modal dialogs"; passing example: "a sticky footer… content in the viewport scrolls up to always display the item with keyboard focus using scroll padding"; the criterion checks the component, not its focus ring, but a fully hidden ring likely fails 2.4.7; user-opened persistent content passes if the user can reveal focus without navigating back (e.g. Escape) — [Understanding 2.4.11](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) ([source](https://github.com/w3c/wcag/blob/main/understanding/22/focus-not-obscured-minimum.html)) [verified]
- 2.5.8 Target Size (Minimum): 24×24 CSS px or the 24 px-circle spacing test; a target passes if an axis-aligned 24×24 square fits completely inside it; inline links in sentences are excepted — [Understanding 2.5.8](https://github.com/w3c/wcag/blob/main/understanding/22/target-size-minimum.html) [verified]
- 1.4.10 Reflow: single-column at 320 CSS px; exceptions include "interfaces that require persistent toolbars for use"; a 2-D section's exception does not extend to the rest of the page — [Understanding 1.4.10](https://github.com/w3c/wcag/blob/main/understanding/21/reflow.html) [verified]
- 1.4.12 Text Spacing: content must survive user-set line height 1.5, paragraph spacing 2×, letter 0.12em, word 0.16em without loss; where containers can't expand, ellipsis truncation can still pass in limited cases — [Understanding 1.4.12](https://www.w3.org/WAI/WCAG21/Understanding/text-spacing.html) ([source](https://github.com/w3c/wcag/blob/main/understanding/21/text-spacing.html)) [verified]
- 1.4.4 Resize Text: text resizable to 200% without loss of content or function — [Understanding 1.4.4](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) ([source](https://github.com/w3c/wcag/blob/main/understanding/20/resize-text.html)) [verified]

### Inferences
- **Where scroll-padding goes in ATLAS:** `scroll-padding` is a property of the scroll container, and in ATLAS that is `<main>`. `html { scroll-padding-top }`, the usual snippet, does nothing here. If a sticky element is added inside `<main>` (e.g. a sticky week header in the planner), set `main { scroll-padding-top: <its height> }`, ideally from a CSS custom property set by a `ResizeObserver` so it follows text zoom. Likewise `scroll-padding-bottom` while a bottom bar or toast is visible.
- **Fixed heights:** bars should use `min-block-size` and padding, never `height`, so 200% text and 1.4.12 spacing grow them instead of clipping. At 320 px or 400% zoom, a sticky header plus sticky footer can eat most of the viewport (1.4.10). Make inner sticky elements `position: static` below a height threshold, e.g. `@media (max-height: 30rem)`.
- **Targets:** the 24 px minimum is the WCAG floor; ATLAS is phone-first, so 44 px (Apple) or 48 dp (Material) tap areas for bar buttons, toast actions, sheet Close and the grabber are the platform norms (not fetched this session).

### Gaps
- Whether Safari honours `scroll-padding` when scrolling a newly focused element into view (as opposed to anchor/snap scrolling) was not verified; test it with Tab on a Mac and with a hardware keyboard on iPad.
- Technique C43 (scroll-padding to un-obscure content) itself was not fetched; only the Understanding doc's example.

---

## 6. Motion accessibility for these components (2.3.3, prefers-reduced-motion, vestibular triggers)

### Takeaway
Every component above animates large surfaces: a sheet sliding up, toasts flying in, a menu scaling, a shimmer sweeping. Under reduced motion each should become an opacity fade or an instant change, never just a faster slide. Direct manipulation, such as a sheet following a finger, is user-driven and can stay.

### Cited Findings
- 2.3.3 Animation from Interactions (AAA): "Support user preferences for motion, and eliminate unnecessary motion effects"; non-essential movement triggered by interaction "can trigger vestibular disorder reactions" (dizziness, nausea, migraine, "potentially needing bed rest to recover"); remedies: avoid unnecessary animation, provide a control to turn it off, or use the OS reduce-motion feature; parallax is called out as typically non-essential; user-controlled scrolling movement is allowed — [Understanding 2.3.3](https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions.html) ([source](https://github.com/w3c/wcag/blob/main/understanding/21/animation-from-interactions.html)) [verified]
- 2.2.1 also counts "animated, moving or scrolling content" as introducing a time limit on reading — [Understanding 2.2.1](https://github.com/w3c/wcag/blob/main/understanding/20/timing-adjustable.html) [verified]
- Sonner sets `transition: none !important; animation: none !important` on toasts and the loading bar under `@media (prefers-reduced-motion)` — [Sonner styles.css](https://github.com/emilkowalski/sonner/blob/main/src/styles.css) [verified]
- Chrome guidance allows "reduce" to mean gentler parameters rather than removal — [Chrome motion guide](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/motion.md.txt) [snippet]
- Vaul's sheet motion: 0.5 s, `cubic-bezier(0.32, 0.72, 0, 1)` — [Vaul constants.ts](https://github.com/emilkowalski/vaul/blob/main/src/constants.ts) [verified]

### Inferences
- **ATLAS already has a reduce-motion switch and a reduced-motion swap** (repo task history). Every new component should key off both `@media (prefers-reduced-motion: reduce)` and the site switch through one shared selector or custom property (e.g. `--motion-distance: 0` and `--motion-duration: 0.01ms`), so adding a component never needs a new opt-out.
- **Per component under reduce:** sheet uses opacity 0→1 over ≤150 ms, or instant, with no translate; toast/inline undo appears in place with no slide; the jump menu opens with no scale; skeletons get no shimmer; drag-to-dismiss still tracks the finger (direct manipulation, essential to the gesture) but releases without a long spring.
- **Performance and smoothness:** animate only `transform` and `opacity`, and use `@starting-style` + `allow-discrete` for dialog entry/exit (Safari 17.5+, Chrome 117+, Firefox 129+). Older Safari simply skips the animation and opens instantly, which degrades gracefully with no JS animation library.

### Gaps
- No primary research on which specific sheet or toast motions trigger vestibular symptoms; WCAG's examples (parallax, scroll-linked motion) are the best available evidence.
- WCAG 2.2.2 (Pause, Stop, Hide) as applied to looping loading animations was not fetched.
