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
| Kansas City pathway and the "Minerva University System" | Owner, 2026-12-11 (D9): leave out; a one-year pilot and a system with no member schools named serve few visitors and add options | Minerva names member schools or a second city |
| Any line on the 2026 US immigration changes | Owner, 2026-12-11 (D10): say nothing; ATLAS must not interpret immigration law. "Where to ask" lists Minerva's visa address only | Minerva publishes its own guidance page to link |
| Quotes from third-party sources (student newspaper) on visa costs | Owner, 2026-12-11 (D3): students type their own visa and flight lines | A Minerva page publishes figures |
| Grade distributions, admissions "chancing", fit scores, rankings, push reminders, live exchange rates, machine translation, capstone or course-lottery models, a separate EL199 log | Report of 2026-12-10, "Ideas to keep out": harm learning, no public rules, third-party requests, or AI-written copy | New public evidence or rules |

---

## Session log

<!-- Append-only. Format: state found → work done → state left.
     Keep entries short: one paragraph per session. Older entries are
     in docs/SESSION-LOG.md, word for word. -->

**2026-12-12 (later): the remaining defects.** Found: PRs #53 and #54
merged, live on 2026-12-12.3; the report "ATLAS priorities after
features shipped" listed defects A01 to A13 and upkeep gaps U01 to U03.
Owner: fix all of them; decided O2 (day and month only on Applying rows)
and approved five wordings (O3). Built by agent groups (Sonnet for CI,
upkeep, the app shell and cost; Opus for Deadlines), then an
independent Opus check (clock moved to 2027-01-20, 2027-07-20 and
2028-09-01, network off, throttled) and an Opus repair round; a re-check
confirmed. Coordinator re-checked the Year 4 picker in January 2027 and
the end-of-cycle note in July 2027 in Chromium, ran every test, and
bumped the version to 2026-12-12.4 (DECISIONS 065). Left open: template text
remains in `cast/index.html` (TV receiver, unused by ATLAS); whether a
GITHUB_TOKEN commit resets GitHub's 60-day clock can only be seen on
GitHub.
Then the owner chose one date format: "switch every date to the US style
Dec 11, 2026". `readDate`, the notice range, source labels, data prose
and every `toLocaleDateString` (now `'en-US'`) changed; tests updated
first and seen to fail. Checked in Chromium under en-US, en-GB and de-DE:
no day-first or ISO date on any screen (DECISIONS 066). Version
2026-12-12.5.

**2026-12-16: three smoothness fixes.** Found: PRs #57 (JSON-LD names a
student project) and #58 (report "Fast authentic UI design techniques")
merged. Owner said yes to the report's three ATLAS fixes. Measured with
the researcher's scripts (4x CPU, slow 4G with gzip): the Deadlines
footer jumped 0.21 (375 px) and 0.13 (1280 px) as files arrived; the
"?" help button shifted headings 0.035 at 375 px; opening a saved plan
took 88 to 112 ms median with about 60 ms of forced layout. Fixed: the
open screen's footer stays hidden while its files load and the screen is
drawn once when the last one lands (`js/app.js` loadOnce, `main.data-loading`);
the two Deadlines loading lines carry `data-pending`; the heading keeps
the "?" button's room until it arrives (`css/styles.css`); an unanimated
tab pick places its underline in the next frame instead of reading
layout per row (`js/pathways.js` select). After: 0 shift on Deadlines,
FAQ and Cost at both widths, 0 help shift, saved-plan open 72 to 84 ms
median with about 2 ms of layout reads in script (the rest is the one
layout the final scroll needs). Underlines checked on all 8 replayed
rows; axe 0 and no errors on 13 screens. Version 2026-12-16.2.
