# ATLAS web app: quality audit after the 2026-12-11/12 feature round

Scope: the current working tree (commit 3c0e324, asset version 2026-12-12.3), served locally with `python3 -m http.server 8501` and driven in headless Chromium (Playwright). Today is 2026-12-12. Every script, seed file, downloaded .ics and screenshot is in
`/tmp/claude-0/-home-user-Minerva-University-AI-Research-Team-ATLAS-App/34c9fb66-01e9-5581-94db-63a856d46211/scratchpad/research3/audit/` (called "audit/" below). Sources are repository files (paths relative to the repo root) or the audit script that reproduced the behavior. No repository file was modified.

Severity scale used throughout: **S1 breaks a task**, **S2 wrong information**, **S3 confusing**, **S4 polish**.

Ranked summary (details and evidence in the sections below):

| # | Sev | Finding |
|---|---|---|
| 1 | S1 | Offline, every per-screen preview page (`/calendar/`, `/cost/`, `/tracker/` ...) opens as an unstyled, script-less page |
| 2 | S1 | Year 4 students cannot pick their class (fall 2023) on At Minerva from 1 Jan 2027; a `?start=2023` link silently falls back to 2026 |
| 3 | S2 | The At Minerva .ics for an applicant ("class-of-2031") contains 33 dates from the 2026-27 calendar that do not apply to them |
| 4 | S2 | After 15 Jun 2027 the Applying tab is all past rows, no "today" line, no note that the cycle ended, and still offers the .ics |
| 5 | S2 | Admission years are inferred by ATLAS (`yearInferred: true`) but shown and exported as fact; the flag is never surfaced |
| 6 | S2 | Four-year cost can double count visas and flights (generic "flights and visas" field plus per-city fields plus Minerva's $740 Year 1 visa line) |
| 7 | S2 | Owner decision D5 "(unofficial) stays in every title" is broken in-app: `?view=` titles read "Deadlines · ATLAS" |
| 8 | S3 | Restore messages: a file with notes but no `plans` array is "not an ATLAS file"; success only counts plans; after a restore the sidebar says "Not saved to a file yet." |
| 9 | S3 | Scholarship timeline marks September deadlines "passed for this cycle" in July, weeks before they occur |
| 10 | S3 | The "aid documents" checklist puts checkboxes on facts that are not documents (school code, "no fee waivers") |
| 11 | S3 | Unit tests (12 files, all passing) never run in CI; only the type check does |
| 12 | S3 | Non-catalog screens (Cost, FAQ, Week, Schools, Applying) wait for the 230 KB catalog before rendering |
| 13 | S4 | Mixed date formats, past events in exported .ics, if-then accepts past dates, marked scholarships not grouped, template leftovers, duplicated helpers |

---

## Which new features have bugs, edge cases, or confusing behavior?

### Takeaway
No crashes, no console errors, no horizontal overflow and no axe violations across 13 views x 2 widths x 2 color schemes x empty/seeded storage. The real problems are around time and context: the offline fallback for preview pages, the At Minerva class picker and .ics content, the all-past Applying tab, inferred years shown as fact, and double counting in Four-year cost.

### Cited Findings
- **Sweep result (clean):** `audit/sweep.cjs` loaded home, map, tracker, compare, minors, reflect, calendar (both tabs), cities, faq, week, schools, cost at 1280px and 375px, light and dark, empty and seeded storage (`audit/seed.json` fills every backup key). Zero page errors, zero console errors, no `scrollWidth > clientWidth`, no "loading or could not be loaded" left on screen. The only element wider than 375px is the Reflect criteria table (463px), which sits inside `.reflect-table-wrap` and scrolls inside its card, so the page itself does not scroll sideways. Source: [audit/sweep.cjs](audit/sweep.cjs)
- **S2: At Minerva .ics mixes years for applicants.** `renderCalendar` builds `all` from every fixed `CAL.events` entry (the 2026-27 academic calendar, 2026-08-10 to 2027-08-20) plus rule dates for the chosen start year, whatever that year is. Source: [js/tools.js:881-882](js/tools.js). Reproduced in `audit/interact.cjs`: `?view=calendar&tab=minerva&start=2027` downloads `atlas-minerva-dates-class-of-2031.ics` with 51 events, 33 of them before 2027-08-01 (first one 2026-08-10), i.e. term dates of a year the applicant is not enrolled in. The default start year for an applicant is 2027 ([js/tools.js:742](js/tools.js) `defaultStartYear`), so this is the default applicant experience on At Minerva. The on-screen list has the same mix (51 rows, 12 already past on 2026-12-12). Source: [audit/minerva-2027.ics](audit/minerva-2027.ics)
- **S1: class picker drops Year 4 in January.** The start-year options are `thisYear - 3 .. thisYear + 1` ([js/tools.js:873](js/tools.js)). With the clock at 2027-01-20 (`audit/clock.cjs`, `page.clock.install`) the select offers `[2024, 2025, 2026, 2027, 2028]`; a student who started in fall 2023 is in Year 4 until May 2027 but cannot choose 2023, and `?start=2023` is ignored without a message ([js/tools.js:874-875](js/tools.js)). The only Year 4 spring rule is "Manifest (May term)" ([data/catalog/calendar.json](data/catalog/calendar.json) rules), so the loss is small in content but the screen offers the wrong class. Source: [audit/clock.cjs](audit/clock.cjs)
- **S3: "I started at Minerva in fall" for an applicant.** The select label is past tense ([js/tools.js:877](js/tools.js)) while an applicant's default is next fall (2027 on 2026-12-12). Source: [js/tools.js:877](js/tools.js)
- **S2: inferred years shown as fact.** In `admissions.json`, the Early Action and RD I/II dates, the enrollment agreement, aid acceptance and deferral dates carry `yearInferred: true` (Minerva's pages give "November 1", "January 12" without a year). `yearInferred` is read only by `js/data.test.js:67`; nothing in `js/*.js` shows it, so the screen headings ("November 2026", "January 2027") and the .ics present ATLAS's inference as Minerva's date. Sources: [data/catalog/admissions.json](data/catalog/admissions.json), `grep -rn yearInferred js/` (only the test).
- **S1/S2: Four-year cost double counting.** `costYears` adds the generic "Your flights and visas each year" (`travel`) and each per-city "Visa, Year N" and "Flights, Year N" field into the same "Yours" column. Sources: [js/guides.js:361](js/guides.js), [js/guides.js:367](js/guides.js), field labels at [js/guides.js:515](js/guides.js) and [js/guides.js:536](js/guides.js). Separately, Minerva's "Visa and Immigration Fees approximately $740" is already counted in Year 1 listed extras ([data/catalog/costs.json](data/catalog/costs.json) `counted`), so a Year 1 visa typed in "Visa, Year 1 San Francisco" is counted twice. Reproduced with `audit/seed.json` (travel 2000, other 1000, Year 1 visa 200 and flight 900): Year 1 "Yours" reads $4,100, Year 2 $3,000 (accessibility tree in [audit/aria-cost.txt](audit/aria-cost.txt)). Nothing on screen says the generic field and the per-city fields overlap.
- **Currency (works):** with rate 0.95 and code EUR each cell shows the USD figure with "EUR ..." beneath; the 375px stacked table is legible in dark mode (`audit/shots/cost-table-375.png`). The heading "Four years, after your aid: $190,956 to $192,956" stays USD only. Source: [audit/costshot.cjs](audit/costshot.cjs)
- **S3: aid documents checklist ticks facts.** `aidCard` renders every `aidFacts` entry as a checkbox ([js/guides.js:406-412](js/guides.js)); the entries include "Use Minerva School Code: 6033", "Minerva does not offer CSS Profile fee waivers." and "Financial aid applications are only considered during your admissions cycle...", which are facts, not documents to gather. Only "Income statements" and "Parent or guardian bank statements" are documents. Source: [data/catalog/admissions.json](data/catalog/admissions.json) `aidFacts`.
- **S3: scholarship shortlist.** Marks work and persist (`audit/interact.cjs`, summary reads "External scholarships Minerva lists (28) · 1 marked"), but marked programs stay in deadline order among 28 items; there is no way to see only the marked ones, and a month-only deadline ("Deadline: January", the marked Masason Foundation in the seed) sorts to the very end. Sources: [js/tools.js:922-944](js/tools.js), `audit/shots/sch-375.png`.
- **If-then step (works, polish):** typing obstacle, action and a date shows "Add to my calendar (.ics)"; the file is valid RFC 5545 (folded at 75 octets, commas and semicolons escaped). A past date (2026-12-01) is accepted with no hint and exported. The UID is built from date plus title ([js/tools.js:713](js/tools.js)), so editing the wording and re-downloading creates a second event in the visitor's calendar instead of updating the first. Source: [audit/interact.cjs](audit/interact.cjs) output.
- **Main/Alternative marks (work):** sidebar order is Main, Alternative, then the rest, labelled "Main · Dec 10, 2026"; a third Alternative is disabled; focus returns to the rank select after a change. Sources: [js/saved.js:91-104](js/saved.js), [js/tools.js:514-521](js/tools.js).
- **Copy link (works):** in headless Chromium without clipboard permission the fallback shows a selected read-only input with `http://localhost:8501/#path=minervan.deciding.build.b` and the live region says "Copy the selected link." The link carries choices only (owner D7). Source: [js/app.js:527-545](js/app.js).
- **What-if major (works):** with majors NS and CS the "Other major" list offers AH, B, SS only and shows NS (your major) beside the chosen one, nothing saved. Source: [js/tools.js:343-366](js/tools.js).
- **Terms and Where to ask (work):** both fold open in Minerva's answers with quotes and sources and "Read 11 Dec 2026". The first Where to ask line pairs admissions@minerva.edu with the quote "Questions about transferring?", which a first-year applicant may read as "this address is only for transfers". Source: [data/catalog/admissions.json](data/catalog/admissions.json) `contacts`.
- **Master's on After Minerva (confusing placement):** the MDA and CDA program quotes are appended to the same `facts` list as the NS brochure statistics, directly after "Data collected from 46 NS college graduates from 2019 to 2025", so they read as part of that brochure's data. Source: `data/pathways.json` node `after-NS`, option `grad` (built by [tools/build_pathways.py](tools/build_pathways.py) from `data/catalog/masters.json`).
- **D5 regression, S2:** owner decision D5 says "(unofficial)" stays in every title ([DECISIONS.md:1554](DECISIONS.md)). The preview pages comply ("Deadlines · ATLAS (unofficial)", [calendar/index.html:6](calendar/index.html)), but in-app view titles and `og:title` are set to `${heading} · ATLAS` ([js/app.js:152](js/app.js)). Reproduced in `audit/titles.cjs`: `?view=calendar` gives "Deadlines · ATLAS", `?view=cost` gives "Four-year cost · ATLAS", navigating to FAQ gives "Minerva's answers · ATLAS". Browser tabs, bookmarks and history entries therefore lack "(unofficial)" on every screen except home.
- **Minerva logo icons:** files match the manifest sizes; the maskable icon's mark spans pixels 123 to 388 of 512, inside the 51 to 461 safe zone. Source: [icons/SOURCE.txt](icons/SOURCE.txt), check in this session with PIL. Risk only: an installed home-screen icon is Minerva's ring with the name "ATLAS", which a student could take for an official Minerva app; the "(unofficial)" title gap above makes that more likely.

### Inferences
- The At Minerva tab was designed for enrolled students; when its default switched to "next fall" for applicants (N-round), the fixed 2026-27 events were not filtered to the chosen class, so items 2 and 3 in the summary are one design gap: events should be filtered to the academic years the chosen class is enrolled in, and the picker range should be "classes still enrolled" (thisYear - 4 in spring).
- The cost double count is a wording problem as much as a math one: either the generic field should become "Other travel" once per-city fields exist, or the per-city fold should replace it.

### Gaps
- Real screen-reader output (VoiceOver, TalkBack) was not tested; only the Chromium accessibility tree.
- Clipboard success path (permission granted) was not exercised; only the fallback.
- Safari-specific behavior (7-day storage eviction note, `isSafari` branch in [js/app.js:378](js/app.js)) not tested; Chromium only.

---

## Backup round trip: does every stored key survive Save, clear, Load, including version-3/4 files?

### Takeaway
Yes for content: all 11 backed-up keys come back identical except saved-plan ids (regenerated, harmless because Reflect keys by path). Older version-3 files and plain arrays load. The weak spots are the messages and the "no plans" case.

### Cited Findings
- The backup key list is one function: `atlas_saved_paths`, `atlas_reflect`, `atlas_tracker`, `atlas_shortlist` and the six `Guides.KEYS` (journal, interview, schools, week, cost, aid_docs). Sources: [js/app.js:358](js/app.js), [js/guides.js:18](js/guides.js). Keys deliberately not backed up: `app_theme`, `atlas_motion`, `atlas_tour`, `atlas_backup`.
- Round trip, reproduced in `audit/backup.cjs` (seed every key, click `#backup-btn`, clear storage, `setInputFiles('#restore-input')`): note "Loaded 3 plans from the file."; atlas_journal, week, cost, schools, reflect, aid_docs, tracker, interview, shortlist byte-identical. `atlas_saved_paths` differs only in new `id`s and an added `"renamed": false`; rank and if-then text survive. Source: [js/saved.js:164](js/saved.js) regenerates ids. Reflect notes and ratings are keyed by `path.join('.')` ([js/tools.js:492](js/tools.js)), so they reattach. Bookmarked `?plan=<id>` or `?ra=<id>` URLs from before the restore no longer select the same plan (S4).
- Version-3 file (shape from commit 44a7c66: `plans`, top-level `reflect`, `extras` without aidDocs, no tracker or shortlist): loads all plans, reflect, journal, interview, schools, week, cost; cost gains `rate: 0, code: "", trips: {}`. A plain array file (version 1) also loads. Source: [audit/backup.cjs](audit/backup.cjs) output, [js/guides.js:619-660](js/guides.js).
- **S3:** a file with notes and tracker but no `plans` array (`audit/noplans.json`) is rejected as "That file is not an ATLAS file." because every other restore step runs only `if (ok)` from `SavedPaths.importAll(parsed.plans)`, which returns `ok: false` for a non-array. Sources: [js/app.js:582-591](js/app.js), [js/saved.js:144](js/saved.js). ATLAS's own files always include `plans`, so this bites only hand-edited or future-format files.
- **S3:** the success message counts plans only ([js/app.js:598](js/app.js)). Loading a file whose plans are already here but whose tracker ticks, notes or shortlist are new says "Loaded 0 plans from the file." Reproduced by loading the same file twice.
- **S3:** merge rules are silent: when `atlas_cost` or `atlas_week` already exist, the file's values are skipped entirely ([js/guides.js:644-648](js/guides.js), [js/guides.js:655-657](js/guides.js)). Reproduced: with `atlas_cost = {"aid":5}` present, loading the full backup leaves `{"aid":5}`. Nothing tells the visitor that their file's cost numbers were not applied.
- **S4:** right after a successful Load, the sidebar backup note says "Not saved to a file yet." although the data just came from a file (the `atlas_backup` mark was cleared with storage and Load does not set it). Source: [js/app.js:576-600](js/app.js) (only Save calls `markBackedUp`, [js/app.js:571](js/app.js)).
- **S4:** week restore copies `own` entries without validating their shape (`slice(0, 8)` only), unlike cost and aidDocs which sanitize. Source: [js/guides.js:657](js/guides.js).

### Inferences
- The merge-not-overwrite policy is sound for privacy and safety, but a one-line summary ("Added 2 plans, 14 ticks; kept your own cost numbers") would make it legible.

### Gaps
- Firefox/Safari download and file-input behavior not tested.

---

## Time-sensitive data: what goes stale first, and what happens on screen?

### Takeaway
The Applying tab is the first thing to go stale: Early Action decisions land on 18 Dec 2026, RD I closes 12 Jan 2027, and after 15 Jun 2027 every row is past with no message. The At Minerva fixed calendar runs out on 20 Aug 2027. Costs stay plausible longest. Nothing on screen or in tests flags staleness by date; the weekly freshness check only notices when Minerva's pages change.

### Cited Findings
- Staleness order (from the data files): Early Action decision 2026-12-18 (6 days away); RD I deadline 2027-01-12 (blog says 2027-01-05); RD II 2027-03-02, decision 2027-04-12; enrollment deposit 2027-05-01; deferral petition 2027-06-15, the last dated Applying row. Academic calendar events end 2027-08-20. Costs are "2027/2028". Sources: [data/catalog/admissions.json](data/catalog/admissions.json), [data/catalog/calendar.json](data/catalog/calendar.json), [data/catalog/costs.json](data/catalog/costs.json). readOn dates range from 2026-11-21 (outcomes) to 2026-12-11 (admissions, glossary, masters, stay-on-track).
- Simulated clocks (`audit/clock.cjs`, `page.clock.install` at 10:00 local; Applying, At Minerva with and without an applicant path, Cost):
  - 2027-01-20: Applying 6 of 14 rows past, next "Feb 26 RD I decision by". Fine.
  - 2027-05-10: 13 of 14 past, next "Jun 15 Deferral petition".
  - **2027-07-20, 2027-08-15, 2027-12-01, 2028-09-01: Applying 14 of 14 rows past, no "Today" line, no note that the cycle ended or that next cycle's dates are not yet read, and the "Add to my calendar (.ics)" button still exports 15 past events.** The "Today" marker only appears when at least one row is upcoming ([js/tools.js:816-826](js/tools.js)).
  - At 2027-12-01 the scholarship list has rolled into the new cycle ("December 05 · in 4 days") while the admissions rows above it are all from the old cycle: two different cycles on one tab.
  - At Minerva after August 2027: the 2026-27 term rows are all past and still listed; only rule-derived rows (for example "about Nov 15 Course preference and lottery") are upcoming.
  - Cost: "Minerva's estimate for 2027/2028" at every date, including 2028-09-01; the Year columns are unlabeled by academic year, so in late 2027 an applicant for fall 2028 sees 2027/28 figures as Year 1 (mitigated by the "yearly increase you assume" input).
- **S3: scholarship "passed for this cycle".** The cycle turns over on 1 August ([js/tools.js:727](js/tools.js)), so at 2027-07-20 "Deadline: September 05" is marked "passed for this cycle" although it is 47 days away; at 2027-05-10 the same label appears for every program. This is encoded in a test ("scholarships: the cycle turns over in August", [js/tools.test.js](js/tools.test.js) test "scholarships: the cycle turns over in August"), so it is intended, but the wording reads as "missed". Source: [audit/clock.cjs](audit/clock.cjs) output.
- The freshness workflow watches the admissions, aid, admit-welcome, parents, scholarships, blog, calendar, handbook, FAQ, global immersion and graduate pages weekly (Monday 06:17 UTC) and reports a change, not an elapsed date. Sources: [data/catalog/fingerprints.json](data/catalog/fingerprints.json), [.github/workflows/atlas-freshness.yml](.github/workflows/atlas-freshness.yml), [tools/check_freshness.py](tools/check_freshness.py). No test fails when every admissions date is in the past (`grep` of js/data.test.js shows shape checks only).

### Inferences
- A date-based guard (a data test that fails, or a screen note that appears, once the last Applying date is past) would turn the June 2027 cliff into a maintenance task instead of a silent wrong screen. The same guard fits the calendar (last event 2027-08-20) and costs (academicYear older than the next fall).
- Minerva typically republishes admissions dates for the next cycle in late summer; the freshness check should catch the page change, but only if someone re-derives the data in time.

### Gaps
- When Minerva will publish 2027-28 admissions dates or 2028/29 costs is unknown; no source found in the repo.

---

## Performance: first-load bytes, largest files, request count

### Takeaway
Home is light enough: 16 requests, about 893 KB raw or about 177 KB gzipped (GitHub Pages compresses), and the explorer renders in about 3.8 s on a 1.6 Mbps / 150 ms profile with the local server sending uncompressed bytes. The avoidable cost is that screens which never use the course catalog wait for it.

### Cited Findings
- `audit/perf.cjs` (CDP network events, service worker blocked): home = 16 requests, 895,720 bytes encoded, explorer visible at 133 ms unthrottled, 3,835 ms throttled (1.6 Mbps, 150 ms latency), LCP 3.5 s throttled. Largest: `data/pathways.json` 383,111 B, `data/catalog/catalog-2026.v411.json` 229,955 B (fetched at idle on home, [js/app.js:236-239](js/app.js)), `js/tools.js` 57,928 B, `css/styles.css` 46,856 B, `js/app.js` 37,482 B, `js/guides.js` 35,431 B, `index.html` 25,444 B.
- gzip -6 estimates (what GitHub Pages serves): home total 177,314 B; pathways.json 48 KB, catalog 47 KB, tools.js 17 KB. The 8 lazily loaded data files add 96,672 B raw / 27,626 B gzipped. Source: shell measurement in this session.
- First visit with the service worker allowed (`audit/perf2.cjs`): 50 requests, 1,177,339 response bytes; 34 of them are the worker's precache (every `?v=` asset plus all 11 data files plus manifest and icons, [sw.js:38-50](sw.js)). So a first-time phone visitor downloads every screen's data on the first visit (skipped on Save-Data, [sw.js:45-46](sw.js)).
- **S3: catalog gate.** `renderTool` returns early until the catalog has loaded (`if (!toolsReady) ... return;`, [js/app.js:242](js/app.js)), even for Cost, Minerva's answers, Weekly workload, Compare schools and the Applying tab, which do not use the catalog. Throttled, those screens first show content after 4.9 to 5.4 s (`audit/perf2.cjs`: cost 5,118 ms, faq 5,405 ms, week 4,904 ms, schools 4,902 ms, applying 5,209 ms).
- `admissions.json` is fetched under two lazy keys (`admissions` for Deadlines, `guidesAdmissions` for Cost and FAQ), so a visit to both screens requests it twice; the second is a cache hit once the worker is active. Source: [js/app.js:204](js/app.js), [js/app.js:207](js/app.js).
- `pathways.json` composition: `nodes` 266 KB, `courseInfo` 30 KB (67 courses), `tour` 3 KB, compact JSON; the file on disk is 383 KB, so about 80 KB is whitespace (negligible after gzip). Source: python measurement in this session.

### Inferences
- Worth fixing: decouple non-catalog screens from `toolsReady` (render Guides screens as soon as their own data arrives). Not worth fixing: minifying pathways.json or splitting tools.js for bytes; gzip already brings home to about 177 KB.

### Gaps
- No measurement on the live GitHub Pages origin (gzip, HTTP/2, CDN); local numbers overstate bytes about fivefold.

---

## Code health: duplication, dead code, test gaps, file size, what the type checker cannot see

### Takeaway
Logic is well unit-tested (12 test files, all pass), but none of them run in CI, two 1,000-line render modules carry duplicated helpers, and the type check sees little beyond cross-module property names.

### Cited Findings
- **S3: tests never run in CI.** All 12 `js/*.test.js` files pass locally (`node js/<file>.test.js`, this session). No workflow runs them: `grep` of `.github/workflows/` finds only `tools/test_types.mjs` (types.yml), `tools/test_design_tokens.mjs` and `tools/test_version_contract.py`. CONTRIBUTING lists only `node js/api.test.js` as the web test. Sources: [.github/workflows/types.yml](.github/workflows/types.yml), [CONTRIBUTING.md:23](CONTRIBUTING.md).
- Untested logic: the backup handler, `atlasSignature`, `backupKeys`, the restore message and the `if (ok)` gating live inside the `app.js` IIFE and have no unit test ([js/app.js:356-391](js/app.js), [js/app.js:563-600](js/app.js)); `renderApplying`, `renderScholarships`, `recentRole`, `calList` (the "Today" marker) and the At Minerva event filter have no test. The offline fallback for preview pages is untested (`js/pages.test.js` checks only that the worker never caches a stub as the app). Tested well: scholarshipTimeline, defaultStartYear, calendarTab, admissionEvents, icsFor and fold, whatIf, pickPlans, restoreTracker, restoreShortlist, restoreData, costYears, currency, aidTicks, setIfThen, setRank, importAll, shareLink.
- Size: `js/tools.js` 1,037 lines / 57,733 B renders seven screens (map, tracker, compare, minors, reflect, calendar with both tabs and scholarships) and owns storage helpers and .ics; `js/app.js` 750 lines; `js/guides.js` 666 lines. Source: `wc` in this session.
- Duplication: `SHORT` source-name map twice ([js/tools.js:755](js/tools.js), [js/guides.js:392](js/guides.js)); `readDate` twice with different month tables ([js/tools.js:30](js/tools.js), [js/guides.js:34](js/guides.js)); `stored` / `unsaved` storage wrapper twice ([js/tools.js:189-196](js/tools.js), [js/guides.js:36-45](js/guides.js)); `el` four times (tools, guides, pathways, tour); link helpers twice (`extLink` [js/tools.js:790](js/tools.js), `link` [js/guides.js:27](js/guides.js)).
- Dead template code: `API.post`, `getAuthHeaders`, `refreshIfNeeded`, `BASE_URL` and "FILL IN" comments ([js/api.js:15-60](js/api.js), [js/api.js:125-126](js/api.js), [js/api.js:156](js/api.js)); commented auth flow, `currentItem`, `playerMuted`, `?item=`, `?mute=`, `?door_seconds=` ([js/app.js:51-54](js/app.js), [js/app.js:173-187](js/app.js), [js/app.js:729-736](js/app.js)); `cast/index.html` title "App Name ... Cast Receiver"; `cast-sender.js` CAST_APP_ID placeholder ([js/cast-sender.js:33](js/cast-sender.js)).
- What the type checker cannot see: `jsconfig.json` has `"strict": false` ([jsconfig.json:8](jsconfig.json)), so no null checks and no implicit-any errors; `js/tools.js`, `js/guides.js`, `js/pathways.js` and `js/catalog.js` contain zero JSDoc annotations (`grep -c "@param\|@returns\|@type"` = 0), and every data file arrives as `any` (`let ADM = null`, `let CAL`, `DATA.costs`, [js/tools.js:1018-1021](js/tools.js)). A renamed field in admissions.json, calendar.json or costs.json, or a wrong argument order to `select(label, options, onChange)`, passes the check; `js/data.test.js` covers only admissions, stay-on-track, glossary and masters shapes.

### Inferences
- Adding one workflow step (`for f in js/*.test.js; do node "$f"; done`) is the cheapest high-value fix in this audit.
- Splitting `tools.js` by screen (calendar and scholarships out first) would make the newest, least-tested code easier to test.

### Gaps
- No coverage tool was run; "untested" means no test references the function by name.

---

## Offline after one visit

### Takeaway
Every `?view=` screen works offline. The per-screen preview pages do not.

### Cited Findings
- **S1:** the worker's navigation fallback returns the cached root page for any failed navigation ([sw.js:82](sw.js)). For `/calendar/`, `/cost/`, `/tracker/` (and `calendar/?tab=applying`) that HTML is served at the subfolder URL, so its relative `css/...`, `js/...` and `data/...` URLs resolve to `/calendar/css/styles.css?v=...` and similar, which are not cached and fail. Reproduced in `audit/offline.cjs` (one online visit, worker controlling, 33 cache entries, then `context.setOffline(true)`): `?view=calendar&tab=applying`, `?view=cost`, `?view=faq`, `?view=cities`, `?view=tracker` render (only `version.json` fails, as designed); `/calendar/`, `/cost/`, `/tracker/` render in "Times New Roman" with `calendar/css/styles.css`, `calendar/js/api.js` etc. failed, so no app runs. These are the links people share (owner D6), so a shared or bookmarked screen link opened later without signal breaks.

### Inferences
- The fallback could return a redirect to `./?view=<folder>` (or a `<base href="../">`-style stub) when the path is not the root.

### Gaps
- iOS Safari home-screen standalone mode offline not tested.

---

## Accessibility beyond axe: keyboard walk, focus order, accessible names

### Takeaway
axe-core reports zero violations on the new screens with every fold opened, light and dark, 1280px and 375px. Names and focus are good; the friction is repetition and order on the Applying tab.

### Cited Findings
- axe-core (repo copy given in the brief) on `main` of Applying, At Minerva, Cost, Tracker, Reflect and FAQ with all `<details>` opened: no violations in any of 4 configurations. Source: [audit/a11y.cjs](audit/a11y.cjs).
- Keyboard walk (Tab from the view heading, 30 stops): Applying reaches help "?", Applying (pressed=true), At Minerva (pressed=false), the .ics button, then 26 consecutive links named only "Admissions", "Financial aid", "Admit welcome" before any scholarship control; the 28 scholarship mark selects come after roughly 45 stops. Every focused element had a visible focus style. Source: [audit/a11y.cjs](audit/a11y.cjs) output.
- Names: scholarship selects "Your mark for <program>", rating selects "Rating for <plan>, <criterion>", copy/rename/delete buttons name the plan, the rank select is "Mark this plan", the tab group is labelled "Deadlines for" with `aria-pressed` buttons, and the storage notes are `aria-live="polite"` ([index.html:157-158](index.html)). Sources: [js/tools.js:937](js/tools.js), [js/tools.js:854-868](js/tools.js), [js/app.js:478-526](js/app.js).
- S4: the source links repeat the same names on every row ("Admissions, Financial aid"), so a links list in a screen reader shows 20+ identical entries; the cost table has no caption ([audit/aria-cost.txt](audit/aria-cost.txt)).
- S4: dates use two formats side by side: list rows use the locale (`toLocaleDateString(undefined, ...)`, "Dec 18", sidebar "Dec 10, 2026") while read dates use the fixed "11 Dec 2026" ([js/tools.js:791](js/tools.js), [js/app.js:471](js/app.js), [js/tools.js:30](js/tools.js)); visible together in `audit/shots/seed-375-dark-calendar-applying.png`.

### Inferences
- Moving scholarships above the dated list, or folding the per-row source links into one sources line per round, would cut the Applying tab's tab stops by about half.

### Gaps
- No real screen reader; the owner's VoiceOver/TalkBack pass (SCRATCHPAD next action 3) is still the only way to hear announcement order.
