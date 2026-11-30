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
     words: preference questions, interview kit starter questions, still
     a draft) and confirms the Natural Sciences figure (ATLAS shows the
     brochure's 43.5% advanced degree and names its conflicting
     "Graduate Education 50%" as a conflict, not as a figure)
  2. Owner decisions from `reports/ATLAS finishing and launch
     priorities.md`: analytics (none so far), translations, contacting
     Minerva, name and visual identity, first-visit acknowledgment,
     where to announce
  3. Still to build from that report: axe and screen-reader pass, a
     "Start here" entry, SEO basics (sitemap, robots, canonical),
     low-cost internationalization, a maintainer handoff note
  4. Decide the platform set, then DECISIONS.md; fill in AGENTS.md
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

Document explicitly-rejected ideas so future sessions don't
re-litigate them. "We thought about this and chose not to design it
now" is far more useful than silently re-arriving at the same answer.

When a request gets declined, write a row. Format:
`**Idea**: Why declined. Revisit when …` (revisit condition lets
the entry retire when circumstances change).

| Idea | Why declined | Revisit when |
|---|---|---|
| <!-- e.g. Web push notifications | Too-inconsistent UX across browsers; APNs/FCM cover the need on mobile | iOS + Android push ship and a real cross-platform request appears --> | | |

---

## Session log

<!-- Append-only. Format: state found → work done → state left.
     Keep entries short: one paragraph per session. Older entries are
     in docs/SESSION-LOG.md, word for word. -->

**2026-12-01: catalog 2026.v411 and the docs.** Found: the weekly
freshness check reported catalog revision 2026.v411 (published
2026-11-27; minerva.edu/academics/course-catalog-pdf/ now redirects to
course-catalog-rev-411.pdf), ATLAS still on 2026.v410. Done: the parser
finds section pages from the catalog's own headings and the revision
from its footer (v410 still parses to the identical JSON); parsed v411
(same 5 majors, 28 concentrations, 17 minors, 203 courses, every course
unchanged and one page later; majors list more courses for lottery
priority; Matter and Energy lists CS111 and CS113 as prerequisites);
only Concentration-type courses count toward "3 concentration courses"
(test fails on the old rule); Year 4 tutorials grouped by name with
codes (IL18111 and IL18112 share a title); all 65 course links checked
against the new PDF; catalog source lines dated 2026-11-30. Cost
calculator: the increase applies to Minerva's fees only, and Minerva's
older page ("approximately 5-6%" a year) is quoted beside the input and
watched by the freshness check. Docs: status sections added to the
three reports and the research notes, round 4 added to the pathway
research, this scratchpad restructured. Left: green; owner decisions
above.

**2026-12-01 (later): ATLAS's own look.** Found: the template's placeholder
slate look; motion slow (a new layer done at 970 ms, the map at 1,800 ms)
and animating blur. Done: owner picked research-report Direction B and
palette "Terracotta field notes" (three palettes rendered on the real
explorer, all AA), no overview page, and an in-app Reduce motion switch.
Tokens: terracotta brand colors, `font.display` (system serif), motion
durations and easings, generated to every platform. Motion: layer
entrance 345 ms with no blur, one traveling tab indicator, spring press
release, capped stagger, map 550 ms, completion ring on a pseudo-element,
saved-plan lists and accordions transition in CSS, the tracker draws a
newly met check, sidebar label morphs into the page heading. Reduced
motion swaps for fades. Left: green; owner to play it on a real phone.

**2026-12-01 (privacy):** at the owner's request, no personal name in
the product: the app ID is now `app.atlasplanner.atlas` (was
io.github.<username>.atlas) and the footer reads "Made by the Minerva
University AI Research Team". The repo and site addresses still carry the
GitHub username, which only moving the repo would change.
