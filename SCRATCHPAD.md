# Project Scratchpad: ATLAS

> Active working notes, loaded into every session, so keep it small.
> Keep only the two most recent session-log entries; roll older ones
> word for word into `docs/SESSION-LOG.md` (create it on the first roll).
>
> See `PARITY.md` for the cross-platform feature matrix (the single
> source of truth; don't duplicate rows here).
>
> New to this template? Start with `docs/path/00-why-we-build.md` and
> `docs/path/01-first-prototype.md` before filling anything in.
>
> The Current State block below is injected at every session start.
> If it drifts behind the code, fix it FIRST, then work. A stale
> scratchpad is worse than none.

## Current state

- **Status**: live web app on GitHub Pages (web only so far). ATLAS
  helps Minerva applicants and new Minervans explore pathways, plan
  courses and check costs and dates, using only Minerva's own sources;
  nothing anyone types leaves their browser.
- **Active milestone**: M0 / first prototype (feature-complete web
  prototype; owner decisions below gate launch).
- **Look**: Direction B, "Crafted editorial", palette "Terracotta field
  notes" (owner, 2026-12-01; DECISIONS.md 054). Colors, the serif heading
  stack and motion timings live in `design-tokens.json`.
- **What exists**: pathway explorer for all five colleges (Years 1 to 4
  and After Minerva, saved plans, print, backup); Explore: Cities,
  Minerva's answers (FAQ), prerequisite map with an "In words" twin;
  Plan: course tracker, minors and double majors, weekly workload,
  four-year cost, deadlines with .ics and scholarships; Decide: compare
  plans, reflect on plans, compare schools. Offline copy (`sw.js`),
  backup reminder, unofficial-site footer with Report an error.
  Feature by feature: `PARITY.md`.
- **Data**: course catalog 2026.v411 (`data/catalog/catalog-2026.v411.json`,
  parsed by `tools/parse_catalog.py`, which finds section pages itself);
  handbook and academic calendar 2026-27; costs 2027/28. After any edit
  to `data/catalog/`, run `python3 tools/build_pathways.py`, then bump
  `?v=` in index.html and version.json together. The weekly freshness
  check (`tools/check_freshness.py`) flags a new catalog revision or a
  changed watched page.
- **Next actions**:
  1. Owner reviews `data/catalog/editorial.json` (the only ATLAS-written
     words: preference questions, the Guide me tour's wording, the
     double-major choice ("doubleMajor"), interview
     kit starter questions, still a draft) and confirms the Natural Sciences figure (ATLAS shows the
     brochure's 43.5% advanced degree and names its conflicting
     "Graduate Education 50%" as a conflict, not as a figure)
  2. Owner decisions from `reports/ATLAS finishing and launch
     priorities.md`: analytics (none so far), translations, contacting
     Minerva, name and visual identity, first-visit acknowledgment,
     where to announce
  3. Owner: try ATLAS with a real screen reader (VoiceOver or TalkBack)
     and submit `sitemap.xml` in Google Search Console
  4. Still to build from that report: low-cost internationalization and
     a maintainer handoff note
  5. Decide the platform set, then DECISIONS.md; fill in AGENTS.md
     project identity sections
- **Open questions**: none beyond the owner decisions above. (The early
  question "launch with Natural and Computational Sciences only?" was
  overtaken: all five colleges have been live since 2026-11-21.)

---

## Milestones

### M0: Project setup

- [ ] Platform set decided + logged in DECISIONS.md
- [ ] AGENTS.md filled in with project identity (app name, what it
      does, tech-stack specifics, design tokens)
- [ ] PARITY.md skeleton sections filled in with intended verbs
- [ ] **Web**: runs locally out of the box
      (`python3 -m http.server 8080`, then http://localhost:8080);
      `index.html`, `css/styles.css`, `js/app.js` render your first
      view; GitHub Pages enabled
- [ ] **Apple (universal)**: the project is generated from
      `project.yml` by the agent, never clicked through Xcode. Rename
      `AppName` and the bundle ids in `project.yml` (no spaces), run
      `xcodegen generate`, then build unsigned for iOS Simulator,
      tvOS Simulator, and macOS and run the Core tests, per
      `apple/README.md`. ONE target, four destinations; sources stay
      in `apple/`; `AppVersion.xcconfig` is already wired
- [ ] **Android**: `cd android && ./gradlew :app:assembleDebug`
      builds out of the box; open `android/` in Android Studio; rename
      the package from `com.example.appname` to your reverse-DNS and
      rebuild; smoke-test on a device or emulator
- [ ] **CI / submission**: `.github/workflows/appstore-build.yml`
      (one workflow covers iOS + macOS + tvOS) with the seven signing
      secrets seeded per `docs/CLOUD-SUBMISSION.md`;
      `.github/workflows/android-build.yml` for CI builds and
      `.github/workflows/play-release.yml` to publish to Play (internal
      track first, then promote)
- [ ] First commit pushed

### M1: [First user-visible capability]

<!-- One sentence: what can a user DO after this milestone? -->

Before implementing, run the `learning-orientation-design` skill:

- [ ] Deepens understanding
- [ ] Invites participation
- [ ] Supports agency
- [ ] Clarity over cleverness

**Acceptance criteria** (observable by users, not developers):

- [ ] Web: …
- [ ] iOS: …
- [ ] macOS: …
- [ ] tvOS: …
- [ ] Android: …

**Parity check**: update PARITY.md row(s) for this capability in
the same change set. Reject the PR if PARITY.md is silent.

### M2: [Second user-visible capability]

- Learning-orientation check passed
- **Acceptance**:
  - [ ] Web: …
  - [ ] iOS: …
  - [ ] macOS: …
  - [ ] tvOS: …
  - [ ] Android: …

---

## When to add a binding design doc

When a platform crosses ~5 views OR you find yourself making
inconsistent UI choices, create that platform's binding doc
(`tvOS-DESIGN.md`, `iOS-DESIGN.md`, `macOS-DESIGN.md`, `WEB-DESIGN.md`,
`ANDROID-DESIGN.md`), seeded from the matching per-platform template
in `docs/templates/` (start from `PLATFORM-DESIGN-template.md`, the
index). Invoke
`binding-design-doc-discipline` for the workflow. Treat as binding
from the moment it exists.

The sibling docs share a shape: the **principles** are identical;
the **idioms** they reference diverge per platform. Deliberate
rule inversions between platforms (tvOS auto-focuses Play; iOS
never steals focus) are stated explicitly so they don't get
"harmonized" away.

---

## Open questions

<!-- Add questions as they arise; remove when resolved. Don't
     accumulate. Every question should have a path to resolution. -->

---

## Out of scope (intentionally)

- A box per screen that dims the page on first visit (2026-12-10): ten
  interruptions instead of one long tour; the "?" beside each heading
  answers the same need on request. DECISIONS 058.

Document explicitly-rejected ideas so future sessions don't
re-litigate them. "We thought about this and chose not to design it
now" is far more useful than silently re-arriving at the same answer.

When a request gets declined, write a row. Format:
`**Idea**: Why declined. Revisit when …` (revisit condition lets
the entry retire when circumstances change).

| Idea | Why declined | Revisit when |
|---|---|---|
| <!-- e.g. Web push notifications | Too-inconsistent UX across browsers; APNs/FCM cover the need on mobile | iOS + Android push ship and a real cross-platform request appears --> | | |
| "Start here" sidebar entry | Owner, 2026-12-01: "remove the Start here thing please, i dont like it actually". Built and removed the same day; the empty-state "Start a pathway" buttons stay | The owner asks for an entry point again, or real visitors say they cannot find where to begin |

---

## Session log

<!-- Append-only. Format: state found → work done → state left.
     Keep entries short: one paragraph per session. Older entries are
     in docs/SESSION-LOG.md, word for word. -->

**2026-12-10: shorter tour, "?" help, course dropdowns.** Found: PR #41
(double major) open, all checks green. Owner: user feedback says the
14-step tour is too long; suggested a "?" icon or a dimming info box per
screen; also "About these courses" shows every option's courses at once,
"too much information", wants a dropdown per option. Built: tour cut to
4 steps (roles, pathway, the three sidebar groups, save to file and the
"?"); a "?" button beside every screen heading opens that screen's one
line (tap or click, Esc closes, focus returns); the per-screen lines moved
to `tour.help` in editorial.json, unchanged words. Before a tab is
picked, "About these courses" now lists one closed dropdown per option
with its course count. The dim-on-first-visit box was rejected (DECISIONS
058, SCRATCHPAD Out of scope). Verified in Chromium at 1280 (light) and
390 px (dark): 4 tour steps, 12 "?" buttons, dropdowns open one at a time,
axe 0 violations, no console errors; tour test with a negative control.
Left: owner to read the new tour words in editorial.json.
Later the same day: PR #41 had merged before the tour commit was pushed,
so the tour work waits on a new PR. Freshness issue #29: the FAQ change
was real (category "Waiting List" became "Wait List"; new answers on the
application deadline and graduate aid), and the extractor broke on a
renamed class; fixed and re-extracted. The financial aid change was the
Regular Decision I deadline (January 5 to January 12), which ATLAS does
not show. The handbook "change" was a false alarm: CI had no pdftotext,
so it hashed raw bytes; reproduced locally, CI now installs poppler-utils
and the checker says "cannot compare" instead of "changed" (DECISIONS 059).
Fingerprints re-read 2026-12-10; a local run reports unchanged.
After PR #42 went live the owner saw the footer under the sidebar and the
"?" sitting below the heading's text. Footer now clears the sidebar and
centers in the rest (as the views do); the "?" is centered on the
heading's first line. Measured at 390, 806, 1280 and 1600 px: button and
line centers match exactly, footer starts right of the sidebar.

**2026-12-11: the 38 audit fixes.** Found: live on 2026-12-10.6 after
PRs #44 to #48; the audit in `reports/ATLAS next features and open
fixes.md` listed 38 open fixes (F01 to F38). Owner: "Do all the 38 fixes
now". Done by seven file-owned agent groups (Opus for the prerequisite
and old-link fixes, Sonnet for the rest, Haiku for small polish), each
reproducing the bug before fixing it, then an independent Opus check of
all 38 and a repair round for what it found (F34 dates, F35 TV offline
cache, the footer under short screens, a tracker duplicate-major edge).
Highlights: backups now carry the course tracker, through one key list
(DECISIONS 062); AH144 and AH166 no longer show a Cornerstone as a
prerequisite; links saved before "More colleges" was removed replay to
the end; storage that refuses a write keeps the visit's work; dates read
"10 Dec 2026" everywhere; the catalog and TV files load only when
needed. Coordinator added the Admit Welcome and Parents of Admits pages
to the weekly freshness watch (negative control flagged a changed hash).
Verified: 10 unit suites (2 new, each seen to fail first), US English,
version contract, tokens, TV UA; Playwright sweep of 12 screens at 1280
and 375 px, light and dark, empty and seeded, 0 axe violations, 0 console
errors; offline after one visit. Left: owner decisions D1 to D10 in the
report; features N01 to N14 not started.
