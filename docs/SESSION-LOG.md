# Session log (rolled from SCRATCHPAD.md)

Older entries, moved here word for word when the scratchpad keeps only
its two most recent. Newest first.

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

**2026-12-17: the link report becomes a pull request.** Found: PRs #63
and #64 merged; the browser gate is clean on GitHub (two runs of identical
code, 0 differences). Owner: "Change the link check", so `main` can
require checks. Built (DECISIONS 072): `link-check.yml` now runs
`tools/propose_link_report.sh`, which pushes the report to
`bot/link-report`, opens or updates one pull request, and dispatches the
unit tests and browser checks on it. Tested the script against a fake gh
and a local remote in five cases (new report, open pull request, no change,
first report, pull requests not allowed). `docs/MAINTAINING.md` now says how
to protect `main` and that merging the monthly report keeps the scheduled
checks alive. Owner to do: allow GitHub Actions to create pull requests,
then protect `main` requiring `unit-tests` and `browser`.

**2026-12-16 (late): a browser gate and a handoff note.** Found: PR #62
merged, live on 2026-12-16.5; the golden master and axe ran only when
the agent ran them. Owner: "build the CI gate and the handoff note".
Built (DECISIONS 071): `.github/workflows/browser-checks.yml` with
`tools/browser_gate.cjs` (axe and page errors, 74 page checks, planted
alt-text and thrown-error controls), `tools/tv_compat_delta.py` (new
old-TV findings only), and the golden master for base and change
(reports; fails only with the `same-behavior` label). Wrote
`docs/MAINTAINING.md`. Verified locally: the gate passes on main and
fails on a planted low-contrast copy (37 problems); the TV delta passes
on identical trees and fails on a planted `inset`; the workflow's own
shell steps ran end to end, and the golden step reported 208
differences without the label, failed with it, and passed with it on
identical runs. The first GitHub run went green without comparing
anything (Pillow missing; a crash exits 1 like "differences"): fixed by
installing Pillow and failing unless compare.py prints its result line,
checked on a planted crash. Then identical code still differed by 1 or 2
screenshots on GitHub (2 pixels, a sidebar icon mid color fade): a 4x CPU
slowdown reproduced variation, so golden screenshots now use Playwright's
`animations: 'disabled'`; that alone left 1 difference, always the desktop
home shot (the first page painted), so each recording now warms up with one
unrecorded load. No site files changed, so no version bump.

**2026-12-16 (night): the modern pass.** Found: PR #61 merged, live on
2026-12-16.4. Owner: "do the best ... modern with modern UI, dynamic
effects all of it", fast and smooth. Ran deep research (report "Fast
dynamic UI effects for ATLAS": crafted effects, native browser support
to Dec 2026 including old TV Chromium, accessible components). Built
(DECISIONS 070): lift on the current question only, balanced and tuned
headings, inline untimed Undo for plan delete and Clear all ticks
(no confirm boxes), a Ctrl+K jump menu over screens, saved plans and
catalog courses, a phone slim bar with a scroll progress line, a
skeleton first load, a theme cross-fade, a sliding appearance switch,
popover and accordion fades, an old-TV spring fallback. Verified: all
unit suites (saved 16 with 2 new) and repo checks pass; golden master
64 files identical to main after removing only the three intended
additions; axe 0 on 60 page checks (11 screens and 4 new states, light
and dark, 375 and 1280 px); load and interaction timings within noise
of main; TV check unchanged; code-review (high) found 2 issues, both
fixed. Not built: the phone bottom sheet (reasons in 070). Owner to
try: Undo and the jump menu with VoiceOver or TalkBack. Version
2026-12-16.5.

**2026-12-16 (evening): ink accent and a calmer sidebar.** Found: PR #60
merged, live on 2026-12-16.3. Owner asked to see the UI report's
lessons as screenshots first, with no code change. Mocked on the real
screens: three looks, each moving one of cream, serif and clay (white
paper, ink blue accent, Atkinson Hyperlegible Next headings; all 88 text
pairs AA), and four patterns (calmer chrome, phone bottom sheet, jump
menu, skeleton with an undo toast). Owner: "Build ink and chrome".
Built: the ink blue accent through `design-tokens.json` for every
platform; the sidebar on the page background with muted items and a
quiet current-screen fill with a 3 px accent edge; small labels in
their source case at weight 600; one filled button on the finished path
(DECISIONS 069). Verified: every unit suite and repo check passes,
token contrast holds, axe 0 on 44 page checks (11 screens, light and
dark, 375 and 1280 px); golden master against main: 64 files, 4
differences, all that one button's class; screenshots checked by eye.
Native token files were regenerated but not built here. The bottom
sheet, jump menu, skeleton and toast stay mocked, not chosen. Version
2026-12-16.4.

**2026-12-16 (later): shorter, faster code, proven identical.** Found:
PRs #57 to #59 merged, live on 2026-12-16.2. Owner asked to make the
code that renders the site "more efficient, faster and shorter while
still doing the things the site is doing right now". Built a golden
master (now `tools/golden/`): 60 screen snapshots, two 74-step
interaction runs, URLs, storage, downloads, 62 light, dark and print
screenshots; two runs of main matched, and a planted text and CSS change
were both caught (after fixing three harness gaps found that way:
coverage that only saw the last page, screenshots cut at 2,600 px, a
port number in the recorded DOM, plus a print transition caught
midway). Four agents refactored separate files against it, then the
code-review (no important issues) and simplify skills ran, and a fifth
agent applied the simplify fixes. Final full run: 126 files, 0
differences. Code 5,158 to 4,481 lines; all loaded files 127.9 to 108.8
KB gzipped; explorer ready 1.58 s to 1.05 s at 4x CPU and slow 4G
(DECISIONS 068). Version 2026-12-16.3.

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

**2026-12-12: type checking without a build.** Found: PRs #50 to #52
merged, live on 2026-12-12.2. Owner asked whether Rust would make ATLAS
faster (answer: no, compute is a tiny share of load time), which
languages fit (plain JS, Python for data, JSON between), then "do this
upgrade" for JSDoc type checking. Added `jsconfig.json`,
`js/types.d.ts`, `tools/test_types.mjs` and a `Types` workflow; typed
DOM lookups in `js/app.js` (comments only) and the `SavedPlan` shape.
Found on the way: with `strict` off, a `.js` object literal accepts any
property, so the first version missed a misspelled `Tools.TRACKER_KYE`;
each module now returns `Object.freeze({ ... })`, and both planted
mistakes are caught (DECISIONS 064). Verified: 0 type errors, 12 unit
suites, TV UA, axe 0 on 13 screens and the phone menu, no console
errors. Version 2026-12-12.3.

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

**2026-12-09: double major in the pathway.** Found: live on 2026-12-07.3,
all checks green (a full re-check found nothing to fix). Owner asked for
options in the pathway for people who want to double major. Built: after
the Year 2 electives pick, "Keep X as electives, or make it a second
major?" (One major / Double major); Double major shows the second
college's core and the catalog's own sentences, then a second Year 3
concentration row. Older saved plans and links replay as One major
(`addedLater`). The Minors screen shows a plan's second major. Verified
in Chromium at 1280 and 390 px (click-through to the end card, save,
Minors screen, an older link), axe-clean light and dark at 320 px, all
unit tests (new double-major tests with a negative control). See
DECISIONS 057. Left: owner to read the "doubleMajor" words in
editorial.json.

**2026-12-07 (menu on small screens):** owner: the open menu hides the
page; squeeze the page, or blur? Chose a dimmed page (opacity only) plus
an x button, Esc, tap-outside, focus in and back, page inert; squeeze and
blur rejected (DECISIONS 056). Tested at 390, 600 and 760 px, axe-clean
with the menu open, the tour's phone steps unchanged.

**2026-12-07 (plain words):** owner: the "Back up" and "Restore" buttons
are confusing. Now "Save to file" and "Load from file", with the sidebar
messages and the tour's last step in the same words ("Saved to a file
<date>", "Not saved to a file yet", "Loaded N plans from the file"). Ids
and code names unchanged.

**2026-12-07: Guide me tour.** Owner asked for a first-visit tour with Next
and "Skip the Tour". Built `js/tour.js`: welcome card, 14 steps (roles,
explorer, each of the 10 sidebar screens, backup), spotlight ring plus a
card beside it (a bottom sheet on phones, which open the sidebar for
sidebar steps), Back/Next/Skip, Esc, arrow keys, focus trap, page inert,
"Take the tour" link in the sidebar footer. Shown once on a bare first
visit only; the words are in editorial.json ("tour", the owner's to
edit); `js/tour.test.js` keeps it in step with the sidebar. Verified in
Chromium on every step at desktop and phone, axe-clean with the tour
open. See DECISIONS 055. Left: green; owner to read the wording.

**2026-12-01 (access and search):** axe-core over every view (light,
dark, 320 px, details open) went from 5 rules violated to 0 (heading
levels, saved-toggle names, unique region names, tracker icons, blocked
minor contrast); keyboard pass clean (visible focus on every control,
skip link, explorer by keys). Added "Start here" (keeps a pathway in
progress) and "Start a pathway" in empty states; canonical, per-view
description and og:url, WebApplication JSON-LD, `sitemap.xml` (test
keeps it in step with the screens), a noscript line. Left: green; a real
screen-reader pass and Search Console are the owner's.

**2026-12-01 (privacy):** at the owner's request, no personal name in
the product: the app ID is now `app.atlasplanner.atlas` (was
io.github.<username>.atlas) and the footer reads "Made by the Minerva
University AI Research Team". The repo and site addresses still carry the
GitHub username, which only moving the repo would change.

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

**2026-11-30 (owner: "do all")**: offline copy (`sw.js`, versioned
cache, network-first pages, `js/offline.test.js` guards the data list);
backup reminder in the sidebar (fingerprint of atlas_* keys vs the last
backup, Safari 7-day note); map "In words" text twin; site footer:
unofficial, "Made by Sattik Bhaumik with the Minerva University AI
Research Team" (owner's choice), Report an error = prefilled public
GitHub issue (`.github/ISSUE_TEMPLATE/report-an-error.yml`); Four-year
cost from `data/catalog/costs.json` (Minerva's 2027/28 figures; the
increase is the visitor's own assumption). Freshness check found
catalog rev 411: ATLAS still parses 2026.v410.

- **2026-11-30 (feel and speed)**: tabs give under a press, the
  underline slides from the old pick toward the new one, changing an
  earlier answer fades the old path before the new one manifests, and
  finishing a path runs a pulse down the line. Haptics mapped once in
  `js/haptics.js` (Android only on web). pathways.json preloaded; FAQ,
  rotation and scholarships load when their view opens. Throttled phone,
  gzip: first tabs 1140 -> 910 ms, 154 -> 136 KB.
- **2026-11-29 (audit)**: fixed a blank site when the browser blocks
  storage (one unguarded localStorage read at the top of app.js; now
  guarded, and `js/storage-guard.test.js` fails on any unguarded access).
  Also: saved plans open in the explorer from any tool view; Back on a
  direct `?view=` link; tab titles per view; Deadlines clamps `start=`,
  greys past dates, marks today; pinch zoom allowed; real link-preview
  text; live workload totals with a legend; minors icon; long FAQ links
  wrap on phones; larger tracker checkboxes; focus moves to the new
  view's heading on navigation (screen readers); saving asks for
  persistent storage. Trust block (named maker, contact, report an
  error) waits on the owner: see `reports/ATLAS finishing and launch
  priorities.md`.
- **2026-11-22 (research ideas, round 2)**: sidebar tools grouped
  Explore / Plan / Decide. New in `js/guides.js`: Cities (rotation.json,
  notes per city), Minerva's answers (faq.json, 105 items verbatim),
  Weekly workload (handbook 6.13 + EL199 cap), Compare schools (blank
  grid). Deadlines: conflicts as bullets, 28 scholarships (no years on
  Minerva's page, so not in the .ics). Interview kit beside stories; its
  starter questions in editorial.json are a DRAFT until the owner
  approves. Backups are version 3 (`extras`).
- **2026-11-22 (research round)**: report `reports/New ATLAS features
  for students.md`. Built: guess-then-reveal outcomes, reflect on plans
  with advisor print, deadlines calendar (.ics) from
  `data/catalog/calendar.json`, credits and Years 3-4 planner in the
  tracker, freshness fingerprints for handbook, calendar and financial
  aid pages (`data/catalog/fingerprints.json`). Cost calculator skipped
  at owner's request. Minervan needs are inferred from the handbook:
  validate with real Minervans.
- **2026-11-24**: first working versions of the seven "build next" ideas:
  prerequisite map, Minervan course tracker, compare plans, backup and
  print for saved plans, minors and double majors, Minerva-featured
  stories per college (`data/catalog/stories.json`), weekly freshness
  check (`tools/check_freshness.py`, `.github/workflows/atlas-freshness.yml`).
  Manifest start_url/scope fixed to `./`. Polish pass still to do.
- **2026-11-22**: two audiences. Sidebar tabs Applicant / Minervan and
  a first question "Which describes you?". Applicants: interest funnel.
  Minervans: "settled on a major?" -> pick a college directly, or the
  interest funnel. Course box shows shared courses once. Wording lives in
  `data/catalog/editorial.json` (role, minervan).
- **Last session**: 2026-11-21. Parsed the official Course Catalog
  2026.v410 (PDF from owner) into `data/catalog/`; `tools/build_pathways.py`
  now generates `data/pathways.json` for all five colleges: two preference
  questions point to a likely college, then Years 1 to 4 and After
  Minerva, ending in a plan with course codes. Five Haiku agents checked
  each college against the catalog (all correct, 3 wording fixes); a
  Sonnet agent transcribed outcomes. Rerun the generator after any edit
  to data/catalog/, then bump ?v= in index.html.

**2026-08-24: Windows scaffold + Tidbits lessons ported.** Found: sixth-gen
template with docs/windows/ present but no `windows/` source scaffold, a
WINDOWS-STORE-SUBMISSION.md that was an unadapted Tidbits copy (real Store
IDs), a playbook describing a pre-ship layout, and no vendored Windows skill.
Done: committed the `windows/` scaffold (AppName.Core / .App / .HeadlessTests /
.Windows: the as-shipped Tidbits architecture with every version gotcha
pre-solved; builds clean, 11 headless tests pass, shell PNGs verified light +
dark at 1180×760 and the 900×680 floor, versions stamped from
AppVersion.xcconfig); generalized WINDOWS-STORE-SUBMISSION.md (placeholders +
§0 checklist, all 12 gotchas + IAP §7 kept); rewrote WINDOWS-PLAYBOOK.md to the
as-built flat layout (.NET 10, TFM-isolation, DPAPI, narrow-width shell
renders, network-race flag); added the `windows-production-gotchas` skill;
added a `## Windows app` CLAUDE.md section + Windows columns in both design
tables; appended DECISIONS 035–039 (anonymous-account deletion, query-not-load,
generator merge guards, randomness-outside-selection, per-store billing
shapes); README tree/step-12 + CONTRIBUTING now name the scaffold. Left: green;
Store assets (7 PNGs) intentionally not generated (per-app branding);
first-Windows-run baselines armed via `-f update_baselines=true` as documented.

**2026-08-24 (second pass): parity + store-approval hardening.** Found: the
scaffold wave left three lesson families unported: multi-store IAP release
choreography, Play pre-launch/publish traps, and the parity-audit method
lessons. Done: new `docs/store/IAP-RELEASE-CHOREOGRAPHY.md` (financial
paperwork as owner-only critical path, one-review-submission-per-IAP-product /
ship serially, the Ready-to-Submit trap, per-platform License Agreement,
empty-success vs thrown-error, per-store query shapes, real-provisioning-only
purchase verification, the launch-order checklist); store-submission-playbook
gained the IAP section + the internal-track-has-no-pre-launch-report /
Test-Lab-yourself / refused-to-auto-submit / all-or-nothing-submit bullets;
play-cli-submission gained Rules 7–8 (Console stalls, testlab-android.sh);
cross-platform-parity-discipline gained the degenerate-outcome audit pass
(tie/zero/empty/cold-quit), the both-directions stale-⏳ check (false docs vs
false cells), and the failure-class organization for whole-platform-port
audits; tvos-platform-patterns gained the SignInWithAppleButton-in-Form
swallowed-click gotcha; CLAUDE.md table + README tree point at the new doc.
Left: green.
