# Maintaining ATLAS

For whoever looks after ATLAS next. It says what keeps the site honest, what
goes stale and how to refresh it, and how to ship a change without breaking
it. The rest of `docs/` is the template ATLAS grew from; this page is the
ATLAS-specific part. Decisions and their reasons are in `DECISIONS.md`.

## What ATLAS is, and the rules that hold it

ATLAS helps Minerva University applicants and new Minervans explore
pathways, plan courses and check costs and dates. It is an unofficial
student project: a static site (HTML, CSS and JavaScript, no build step)
that GitHub Pages publishes straight from `main` (`.nojekyll`, no
workflow). The live address is the canonical link in `index.html`.

These rules come from the owner. Each names what holds it.

| Rule | Held by |
|---|---|
| Never collect or send applicant data: no accounts, no analytics; saved plans and notes stay in the browser | By design, with no automatic check yet: `js/api.js` is the only code that fetches, and it reads only the site's own files |
| Every fact comes from Minerva's own catalog or website, with its source and date shown | `tools/build_pathways.py` copies text from `data/catalog/` with its source; `js/data.test.js` and `js/pathways.test.js` check the shapes and that every course code is in the catalog |
| No AI-written lists or copy. ATLAS's own words live only in `data/catalog/editorial.json`, and the owner approves them | Review by the owner; the sections with a `status` are also held back by `tools/build_pathways.py` until it says `approved` |
| Never overwhelm an applicant: at most three options per choice (owner-approved exceptions are listed in DECISIONS.md), lists folded by default | `js/pathways.test.js` |
| "(unofficial)" stays in titles, and the footer says Minerva did not make or check ATLAS | `js/pages.test.js` |
| US English and US dates ("Dec 11, 2026") | `tools/test_us_english.py`, DECISIONS.md 066 |
| Owner decisions D1 to D10 (for example: no Kansas City, nothing about the 2026 US immigration changes) | DECISIONS.md 063 lists them |
| Accessible: axe-clean on every screen, keyboard-complete, reduced motion respected | `tools/browser_gate.cjs` on every pull request |

## Where the data lives

Everything a visitor reads is in `data/`. `data/pathways.json` is generated;
never edit it by hand.

| File | What it holds | Where it comes from |
|---|---|---|
| `catalog/catalog-2026.v411.json` | Courses, majors, concentrations, minors | The course catalog PDF, parsed by `tools/parse_catalog.py` |
| `catalog/outcomes.json` | Each college's outcome figures, word for word | Minerva's majors pages and brochures |
| `catalog/editorial.json` | ATLAS's own words (see the rule above) | People only; the owner approves |
| `catalog/admissions.json` | Application rounds and their dates | Minerva's admissions and financial aid pages |
| `catalog/calendar.json`, `stay-on-track.json` | Academic calendar, handbook deadlines | The academic calendar page, the student handbook |
| `catalog/costs.json` | Cost of attendance for one year | Minerva's cost page |
| `catalog/rotation.json` | The cities by year | Minerva's global immersion pages |
| `catalog/faq.json`, `glossary.json` | Minerva's FAQ and terms, verbatim | Minerva's FAQ page |
| `catalog/scholarships.json`, `scholarship-sites.json`, `stories.json`, `masters.json`, `research.json` | Lists Minerva publishes, and outside scholarship search sites (DECISIONS.md 061) | Each entry carries its own URL |
| `catalog/links.json`, `fingerprints.json` | Every source URL; the text fingerprints of watched pages | Used by the weekly freshness check |
| `pathways.json` | The pathway explorer's data | `python3 tools/build_pathways.py` |

## Every week: the freshness issue

`.github/workflows/atlas-freshness.yml` runs `tools/check_freshness.py` on
Mondays. When Minerva changed something ATLAS was built from, it opens (or
updates) one issue, "ATLAS data freshness: Minerva changed something", and
it closes that issue itself once a later run is clean. What each finding means:

| Finding | What to do |
|---|---|
| A link no longer answers | Find the page's new address on minerva.edu, update `catalog/links.json` (or the entry that holds it), and rebuild if it is a pathway source |
| The catalog moved to a new revision | Follow "A new course catalog" below |
| A college's outcome text or figure changed | Copy the new wording exactly into `catalog/outcomes.json`, rebuild, and check that its `atlasFlag` note (where two Minerva sources disagree) still holds |
| A watched page changed (calendar, financial aid, handbook) | Re-read that page, fix the data derived from it, then `python3 tools/check_freshness.py --update-fingerprints` |
| A dataset ran out of dates | Follow "A dataset runs out" below |

## Every month: the link report pull request

`.github/workflows/link-check.yml` checks the third-party links ATLAS shows
(scholarships, scholarship sites, stories) on the 3rd of each month and
opens one pull request, "Link report: monthly check", from the branch
`bot/link-report` (`tools/propose_link_report.sh`; the same pull request is
updated if last month's is still open). It starts the unit tests and the
browser checks on that branch itself, because a pull request opened by a
workflow starts none. Read the dead links it lists, fix the data if needed,
and **merge it**: that merge is the repository activity that keeps every
scheduled check running (GitHub switches them off after 60 quiet days, and
emails a warning first). It needs Settings > Actions > General > "Allow
GitHub Actions to create and approve pull requests".

## Recipes

### A new course catalog

The catalog revision is written in several places, so a new one is a
deliberate change, not a re-run. With the new PDF in hand:

1. `pdftotext -layout course-catalog-rev-NNN.pdf catalog.txt`
2. `python3 tools/parse_catalog.py catalog.txt data/catalog/catalog-YYYY.vNNN.json`
   (it finds the section pages and the revision itself)
3. Point every reference at the new file and revision. Eleven files name
   it today (`grep -rln v411 js tools sw.js data/catalog/links.json`):
   `tools/build_pathways.py` (`CAT` and `CATALOG_SRC`), `js/api.js`
   (`getCatalog`), `sw.js` (the precache list), `data/catalog/links.json`
   (`catalogPdf`), `tools/check_freshness.py` (`EXPECTED_REVISION`),
   `js/tools.js` (the printed advisor sheet names the catalog), the three
   tests that name it, and two comments (`js/catalog.js`,
   `tools/parse_catalog.py`).
4. `python3 tools/build_pathways.py`
5. Read the diff of `data/pathways.json`: renamed, added or removed
   courses, and any prerequisite that changed. The tests catch a course code
   that no longer exists; they cannot tell you whether a change matters to
   an applicant.
6. Ship it as below.

### A dataset runs out

`tools/test_staleness.py` fails (in CI and in the weekly issue) once the
last admissions date or calendar event has passed, or once the cost year
has begun. Re-read the source page, update `admissions.json`,
`calendar.json` or `costs.json` with the new dates or figures and their
"read on" date, and run `python3 tools/test_staleness.py` again.
`TODAY=2027-09-01 python3 tools/test_staleness.py` shows what will fail
next.

### Changing ATLAS's own words

Edit only `data/catalog/editorial.json`, and only with the owner's
approval. The sections that carry a `status` (the interview kit, the
if-then prompt, the short wordings, the language help) reach the site only
when it is `"approved"` with an `"approvedOn"` date: add new wording there
as `"draft"`. The other sections (the questions, year labels, tour) are
live as soon as they merge; the `approved` entry records when the owner last
read them all (2026-12-17). Rebuild afterwards: `python3 tools/build_pathways.py`.

The language help (`language`) quotes Minerva's FAQ on English; a test
fails if the quote stops matching `faq.json` word for word. Its browser help
links are in the monthly link report.

### Changing the look

Colors, fonts and motion timings live in `design-tokens.json`. Edit it,
run `node tools/design_tokens.mjs`, then `node tools/test_design_tokens.mjs`
(it fails on drift or a text pair below WCAG AA). Never hand-edit a
`BEGIN design-tokens` block. Why the look is what it is: DECISIONS.md 054,
069 and 070.

## Shipping any change

1. **Bump the version**: the same new value in every `?v=` in `index.html`
   and in `version.json` (`python3 tools/test_version_contract.py` checks
   they agree). The offline copy (`sw.js`) is cached per version, so
   without a bump returning visitors keep the old files.
2. **Run the checks** below that touch what you changed.
3. **Open a pull request.** GitHub runs the checks on it, including the
   browser checks.
4. **Merge.** Pages publishes `main` within a few minutes; a page already
   open reloads itself once when it sees the new `version.json`.

### The browser checks on every pull request

`.github/workflows/browser-checks.yml` runs the site in Chromium:

- `tools/browser_gate.cjs`: zero axe violations and zero page errors on
  every screen (read from `index.html`, so a new screen is included
  automatically), light and dark, 375 and 1280 px, plus the states only a
  click reaches. It also checks what a screen reader needs and axe cannot
  see: after a keyboard change that redraws a screen (a tick, a pick, an
  added row), focus stays on a control in `<main>`, results that change
  as people type reach the `#announcer` line, and the sidebar's live lines
  are not rewritten when their words have not changed. It plants a missing alt
  text, a thrown error and dropped focus first and refuses to pass if it
  misses any. Red means a real accessibility or script problem.
- `tools/tv_compat_delta.py`: no TV-compatibility finding that the base
  branch did not have. (`tools/test_tv_compat.py` alone fails on `main` for
  eight older findings.)
- The golden master (`tools/golden/`): records the base and the change (60
  screens, two 74-step interaction runs, storage, downloads, 62
  screenshots) and lists every difference in the run summary, with the
  screenshots as an artifact. Most changes alter the screen on purpose, so
  this only reports. **For a refactor, add the `same-behavior` label**: the
  run then fails on any difference, which is how "shorter, same behavior"
  gets proven (DECISIONS.md 068).

To run the same checks locally (Node 22, Playwright and axe-core on
`NODE_PATH`, Pillow for `compare.py`, the site served on a local port):

```
python3 -m http.server 8781
node tools/browser_gate.cjs http://127.0.0.1:8781/
node tools/golden/golden.cjs /tmp/golden-a http://127.0.0.1:8781/
```

### Protecting `main`

With the link report arriving as a pull request, nothing pushes to `main`
directly, so `main` can require the checks (Settings > Branches > Add rule,
or the "Protect this branch" banner, with the pattern `main`):

- Tick "Require status checks to pass before merging" and pick `unit-tests`
  and `browser`. Do not pick Types or Design Tokens: they run only when
  their files change, so a pull request that does not touch them would wait
  for them forever.
- Leave "Require approvals" off while one person maintains ATLAS: GitHub
  does not let you approve your own pull request.
- Leave force pushes and deletion blocked (the default).

An agent session cannot do this for you: its GitHub proxy refuses writes
to branch protection and every Actions settings page (tried 2026-12-17).
The same goes for Settings > Actions > General > Workflow permissions >
"Allow GitHub Actions to create and approve pull requests", which the
monthly link report needs. Two dormant workflows push to `main` directly
(`play-release.yml`, `pulse.yml`); once `main` is protected they would be
refused, which is fine while ATLAS stays on the web.

### All the checks

| Command | Guards |
|---|---|
| `for t in js/*.test.js; do node "$t"; done` | Every module's behavior, the pages, the data's shape |
| `node tools/test_types.mjs` | JSDoc types across `js/` (TypeScript checks, nothing is compiled) |
| `node tools/test_design_tokens.mjs` | Generated token files match; text contrast holds |
| `python3 tools/test_us_english.py` | One spelling locale in everything a visitor reads |
| `python3 tools/test_version_contract.py` | `?v=` and `version.json` agree |
| `python3 tools/test_staleness.py` | No dataset has run out of dates |
| `python3 tools/test_check_links.py` | The link checker itself |
| `python3 tools/check_workflow_gates.py` | Workflows follow `docs/CI-FLEET.md` |
| `python3 tools/tv_compat_delta.py BASE_DIR` | No new old-TV breakage |
| `node tools/browser_gate.cjs URL` | axe, page errors, focus after keyboard changes, announced results |

## Only a person can do these

- Approve ATLAS's own words in `editorial.json`.
- Try new features with VoiceOver (iPhone) or TalkBack (Android), and on a
  real iPhone in Safari: the checks above run in desktop Chromium. The
  script below takes about 15 minutes.
- Keep `sitemap.xml` submitted in Google Search Console.
- Merge the monthly link report pull request, which also keeps the
  scheduled checks alive.
- Decide what ATLAS should become: the open owner decisions are in the
  Current state section of `SCRATCHPAD.md`.

### Hearing ATLAS through Orca, from any Linux machine

Orca is a real screen reader, and it writes everything it says to a log.
On 2026-12-17 it ran ATLAS in Chromium on a virtual display, in a cloud
session with no phone (DECISIONS.md 075). To repeat it (Ubuntu; Orca's
Python bindings need the system Python, 3.12 there):

```
sudo apt-get install -y orca at-spi2-core dbus-x11 xdotool xvfb
Xvfb :99 & export DISPLAY=:99
eval "$(dbus-launch --sh-syntax)"
/usr/libexec/at-spi-bus-launcher --launch-immediately &
dbus-send --session --dest=org.a11y.Bus /org/a11y/bus \
  org.freedesktop.DBus.Properties.Set string:org.a11y.Status \
  string:IsEnabled variant:boolean:true
python3.12 /usr/bin/orca --debug-file=/tmp/orca.log &
chromium --force-renderer-accessibility http://127.0.0.1:8781/ &
xdotool key Tab Return h        # real key presses reach Orca
grep "SPEECH OUTPUT" /tmp/orca.log
```

It hears what Orca would say, not VoiceOver or TalkBack, so the phone
check below still matters.

### A screen-reader check, about 15 minutes

The browser gate reads Chromium's accessibility tree, the same tree a
screen reader reads, but it cannot hear one. Once per release, on a phone:

1. Turn on VoiceOver (Settings > Accessibility > VoiceOver) or TalkBack.
   Open ATLAS in Safari or Chrome.
2. Swipe right through the home screen to the heading "Explore a Minerva
   pathway". Next you should hear the note, then "Which describes you?"
   and two tabs.
3. Double-tap Applicant. You should hear it selected; swipe on and the
   next question follows its explanation.
4. Open the menu, pick Course tracker. Focus should land on the heading
   "Course tracker". Open Year 1 Cornerstones and double-tap a course: you
   should stay on that course, not jump to the top.
5. Open Minerva's answers and type "visa". After a pause you should hear
   how many answers match.
6. Open Four-year cost, change the aid figure. After a pause you should
   hear the new four-year total.
7. Anything that sends you back to the top, reads a control without a
   name, or stays silent where the screen changed: report it with the
   screen and the step.

## Where the history is

- `DECISIONS.md`: every decision, why first.
- `SCRATCHPAD.md`: the current state and the two latest work sessions;
  older sessions are in `docs/SESSION-LOG.md`.
- `PARITY.md`: what exists, feature by feature.
- `reports/`: the research behind the features and the look.
