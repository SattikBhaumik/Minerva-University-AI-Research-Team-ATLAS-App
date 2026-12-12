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


**2026-12-11 (later): 13 new features and the owner's ten decisions.**
Found: PR #49 (the 38 fixes) merged. Owner: "add all of the 14 new
features and 10 owner decisions"; answered D1 to D10 one by one and
chose to build N14 (DECISIONS 063). Built by agent groups (Opus sourced
every Minerva quote and did the plans work, Sonnet the Deadlines, Cost
and Answers screens and the logo and preview pages), then an independent
Opus check re-fetched 100+ quotes (0 missing) and found six problems
(open-by-default cards, "about" on exact dates, scholarships moved off
At Minerva, no what-if on Minors, previews without "(unofficial)", the
blog date above January 12); a repair round fixed all six and a re-check
confirmed. Coordinator then pointed the sitemap back at canonical
?view= addresses, made the blog's .ics entry name the blog, and turned
the sidebar into a region that becomes a dialog only while open (the
aside could not take role=dialog). Verified: 12 unit suites, US English,
tokens, version contract, TV UA; axe 0 on 13 screens at 1280 light and
375 dark and with the phone menu open; no requests leave the site.
Correction to the report: the Parents of Admits page never said "can
apply again in Years 2 through 4"; ATLAS quotes its real words. Left: D5 rests on the owner's word that the team has
Minerva's permission for the logo.
On 2026-12-12 the owner moved the scholarship cards (Minerva's list with
the shortlist, and the search sites) to the Applying tab; checked both
tabs at 1280 and 375 px, axe 0, no errors. Version 2026-12-12.1.
On 2026-12-12 the owner approved the if-then prompt (editorial.json
"ifThen"); it now shows in Reflect's If-then step. Version 2026-12-12.2.
