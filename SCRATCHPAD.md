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
- **Look**: Direction B, "Crafted editorial" (owner, 2026-12-01;
  DECISIONS.md 054), with an ink blue accent and a quiet sidebar since
  2026-12-16 (DECISIONS.md 069). Colors, the serif heading stack and
  motion timings live in `design-tokens.json`.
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
  1. Owner: in GitHub, allow Actions to create pull requests and protect
     `main` requiring `unit-tests` and `browser` (`docs/MAINTAINING.md`,
     "Protecting main"; an agent session's proxy refuses both)
  2. Owner: verify a URL-prefix Search Console property with the HTML-tag
     method and send the agent the token (it is public; the agent adds the
     meta tag), then submit `sitemap.xml`
  3. Owner: try ATLAS with VoiceOver or TalkBack on a phone (the
     15-minute script is in `docs/MAINTAINING.md`); the agent's
     accessibility-tree pass and an Orca run are done (DECISIONS 073, 075)
  4. Owner decisions from `reports/ATLAS finishing and launch
     priorities.md`: analytics (none so far), contacting Minerva, name and
     visual identity, first-visit acknowledgment, where to announce.
     Decided 2026-12-17: every editorial.json word approved (interview kit
     included), the Natural Sciences figure kept as shown, translations
     through the visitor's own browser (DECISIONS 074)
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

- A phone bottom sheet for course details (2026-12-16): inline
  `<details>` is simpler and keeps the path in view; a top-layer sheet
  beside Safari's toolbar is untested on a real iPhone. DECISIONS 070.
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
| Machine translation by ATLAS (a language picker that translates on the device) | Owner, 2026-12-17: chose the visitor's own browser translator; ATLAS writes no machine text, and the on-device API reaches only desktop Chrome and Edge (DECISIONS 074) | Minerva publishes translations, or a person translates ATLAS's own words and the owner approves them |
| Grade distributions, admissions "chancing", fit scores, rankings, push reminders, live exchange rates, machine translation, capstone or course-lottery models, a separate EL199 log | Report of 2026-12-10, "Ideas to keep out": harm learning, no public rules, third-party requests, or AI-written copy | New public evidence or rules |

---

## Session log

<!-- Append-only. Format: state found → work done → state left.
     Keep entries short: one paragraph per session. Older entries are
     in docs/SESSION-LOG.md, word for word. -->

**2026-12-17 (later): a screen-reader pass, from here.** Found: PR #65
merged; the owner's open items were the two GitHub settings, a
screen-reader pass, Search Console and the editorial review. Owner:
"build the things pending from before", plus language options. Both
GitHub settings are refused by this session's proxy (HTTP 403 on branch
protection and Actions settings), so they stay with the owner. Walked
Chromium's accessibility tree of every screen at 375 and 1280 px:
headings, names, regions and focus on opening a screen were sound, but a
keyboard change that redraws a screen (a tick, a pick, an add or remove)
dropped focus to the page body on eight screens, and the FAQ match count
and the workload and cost totals changed silently. Fixed (DECISIONS 073):
`Tools.keepFocus` wraps each self-redrawing view; `#announcer` repeats
the on-screen result after a pause. The browser gate now checks both,
with a planted dropped-focus control; with the fix switched off it fails
seven steps. Golden master: 0 screenshot differences, focus moved from
BODY to a control in five flow steps, the announcer added. Sitemap: 12
URLs answer 200 live; dates moved to 2026-12-17. Opened PR #66. Then,
with the owner's answers: every `editorial.json` word approved after a
generated review sheet (the interview kit now shows its five starter
questions), the Natural Sciences figure kept, and languages through the
visitor's own browser (DECISIONS 074). Minerva publishes students by
region only (research: no country counts anywhere), so ten languages are
named by region. Built a closed "Read in your language" footer panel from
`editorial.json` "language" (owner approved the words from a
screenshot): Minerva's FAQ quote on English, the ten names in their own
languages (`lang`, `translate="no"`), links to the Chrome, Safari and
Firefox help pages, and which browsers send page text away. The vendor
help hosts are blocked here, so those links were not opened; the monthly
link report now reads `editorial.json`. Tests: approval gating and the
quote matching `faq.json`, each with a control; the gate opens the panel.
Owner to do: the two GitHub settings, a real VoiceOver or TalkBack run,
the Search Console token.

**2026-12-17 (evening): a real screen reader hears ATLAS.** Found: PR
#66 merged and live as 2026-12-17.2 (checked on the live site: language
panel, focus after a tick, five kit questions). Owner: "go ahead and do
them" (the GitHub settings, Search Console, a real screen-reader run).
Retried both GitHub settings: still HTTP 403 from the proxy; no computer
of the owner's is attached, so Search Console (their Google sign-in)
stays with them. Ran Orca 46.1 (installed here; Python 3.12 for its
bindings) on Xvfb with Chromium and real key presses, reading Orca's
speech log: the tour, the first question, choosing Applicant, opening the
tracker from the sidebar (focus on its heading), ticking a course (focus
stayed), the FAQ count, the cost total and the language panel all spoke as
intended. It found three things (DECISIONS 075): "1 answer match"; the
empty announcer read as "statusbar"; the sidebar's live lines rewritten
with identical words after clicks. Fixed all three; the gate now fails on
an identical rewrite (planted control; with the fix reverted it fails).
Re-heard under Orca after the fix. Recipe in `docs/MAINTAINING.md`.
Owner to do: the two GitHub settings, Search Console, VoiceOver or
TalkBack on a phone.
