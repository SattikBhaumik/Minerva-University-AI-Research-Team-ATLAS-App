# ATLAS web app: functional and logic audit (2026-12-11)

Scope: the web app at version `2026-12-10.6` (catalog 2026.v411). The live
GitHub Pages copy runs the same code: `version.json` is `2026-12-10.6` and the
md5 sums of `js/app.js`, `js/tools.js` and `js/catalog.js` match the repo.
Method: Playwright with Chromium against `python3 -m http.server 8201`, plus
reading the code and data, plus fetching minerva.edu pages. No repository
file was changed (`git status` clean). Scripts, screenshots, downloaded
`.ics` and backup files are in the session scratchpad
(`/tmp/claude-0/-home-user-Minerva-University-AI-Research-Team-ATLAS-App/34c9fb66-01e9-5581-94db-63a856d46211/scratchpad/audit-logic/`).

Severity scale: **breaks a task**, **wrong information**, **confusing**,
**cosmetic**. Each defect was reproduced in the browser or shown from code.
Suspicions are listed apart.

## Does every screen work end to end?

### Takeaway
Most screens work. Every college works on both the Applicant and Minervan
routes, double majors work, and links from before the double-major change
still open. Five defects break or undo a task: a map link with a
Cornerstone or capstone course code blanks the map and stops Deadlines
loading for the whole visit; "Save to file" leaves out the Course tracker;
links and plans from before 2026-11-21 that used "More colleges" stop at
Year 2; loading a file does not refresh the open screen; and with storage
blocked, added schools and tracker ticks vanish without a word.

### Cited Findings

**B1. A map link with a non-college course blanks the map and breaks Deadlines and Weekly workload for the rest of the visit (breaks a task)**
- Where: `js/tools.js:76-80` (renderMap), `js/catalog.js:58` (concentrations), `js/app.js:234-244` (loadPathways) — [tools.js](../../js/tools.js), [catalog.js](../../js/catalog.js), [app.js](../../js/app.js)
- Steps: open `?view=map&course=FA51`. `IL18101` and `CP192` do the same. Then open Deadlines and Weekly workload from the sidebar.
- Expected: the map shows FA51, or falls back to a default course, as it does for `?course=nonsense`.
- Actual: the map is empty. The console logs `catalog load failed TypeError: Cannot read properties of undefined (reading 'college') at catalog.js:58`. `C.prefixOf('FA51')` is `FA`, which is not a college, so `relevantCourses('FA')` throws. The throw happens inside the `getCatalog().then` that also starts `API.getCalendar()`, so the calendar never loads. Deadlines then says "The calendar is loading or could not be loaded. Reload to try again.", and the Weekly workload "Source" link points at `http://localhost:8201/?view=week`, the page itself, because `handbookUrl` stays empty.
- Reach: no in-app control leads there. A check of every map chip found no prerequisite chip with a non-college prefix, so only a typed or shared URL reaches it.
- Evidence: run3 output `map FA51 {"root":"", "errs":["console.log catalog load failed TypeError ..."]}`; run4 output `after-bad-map: calendar The calendar is loading or could not be loaded`.

**B2. "Save to file" leaves out the Course tracker (breaks a task: ticks are lost on a new device or after the browser is cleared)**
- Where: `js/app.js:503` writes `plans`, `reflect` and `extras: Guides.backupData()`. `js/guides.js:18` lists only journal, interview, schools, week and cost. `atlas_tracker` (`js/tools.js:15`) is in neither — [app.js](../../js/app.js), [guides.js](../../js/guides.js)
- Steps: tick courses in Course tracker, choose Save to file, clear the site data, then Load from file.
- Expected: the ticks, majors and internship hours come back.
- Actual: the file has no tracker data (`hasTracker:false`; extras keys `journal, interview, schools, week, cost`). After restoring, `atlas_tracker` is `null`. The sidebar backup reminder does watch the tracker: changing it shows "Changes since you last saved to a file". So a visitor is told to save, saves, and still does not have the ticks in the file.
- Evidence: run3 `backup-keys {"top":["atlas","version","plans","reflect","extras"],"extras":["journal","interview","schools","week","cost"],"hasTracker":false}` and `restore backup.json {... "tracker":null}`.

**B3. Links and saved plans from before 2026-11-21 that used "More colleges" stop at Year 2 (breaks a task for those links)**
- Where: commit `2f7dad1` removed the `more` options at `y2e-*-1` and `y3-*-1` and gave those nodes no `addedLater`. `js/pathways.js:543-551` and `js/catalog.js:140-154` stop walking at an unknown value. DECISIONS.md lines 1395-1399 ("Any future inserted choice needs an `addedLater` default, or old links break") covers inserted choices only, not removed ones.
- Steps: open `#path=applicant.world.ns.ok.ok.ns110u.more.b.more.earth-and-environmental-systems.ok.grad` (the old shape). Or load a backup holding that path, then open Compare.
- Expected: the old plan opens in full, mapping `more`+`b` to `b`.
- Actual: 7 layers. The explorer stops at "Where would your Year 2 electives come from?" and rewrites the hash to `#path=applicant.world.ns.ok.ok.ns110u`. In Compare, the plan shows only Start, interests and Year 2 physics, with no concentration and no Year 3.
- Reach: small. Saved plans arrived in `24706f4` on 2026-11-21 and `more` was removed late the same day, but links shared before that are affected.
- Evidence: run1 `old-more-link {"layers":7,"end":false,"hash":"#path=applicant.world.ns.ok.ok.ns110u"}`; run3 `compare-old-more-plan Older more plan | Start: Applicant | Your interests ... | Year 2 · Direction · Tokyo: Physics of the Universe | After Minerva ...`.

**B4. Load from file does not refresh the screen that is open (confusing)**
- Where: the `restore-input` handler at `js/app.js:512-536` calls `renderSaved()` but not `renderTool(currentView)`.
- Steps: with no plans, open Compare plans, then Load from file with 2 plans.
- Expected: Compare shows the two plans.
- Actual: the sidebar says "Loaded 2 plans from the file." and the counts change, but Compare still says "Save at least two plans ..." until you leave and come back. Reflect, Minors, Cities notes, Schools, Week and Cost behave the same way.
- Evidence: run3 `restore oldarray.json {"note":"Loaded 2 plans from the file.","counts":["1","1"],"compareShows":"Save at least two plans ..."}`.

**B5. With storage blocked, a school, criterion or tracker tick disappears as soon as it is added (confusing)**
- Where: `js/guides.js:176` (`save()` then `redraw()` reloads from storage), `js/tools.js:199` (`update` saves, then re-renders from `loadTracker()`), and Reflect `js/tools.js:464`.
- Steps: block localStorage (private mode or blocked cookies), open Compare schools, type a school and press Enter. In Course tracker, tick a box.
- Expected: it stays for the visit, as Week and Cost do (they keep values in memory), or a message says it cannot be kept.
- Actual: the school vanishes and the page goes back to "Add at least one school and one criterion". The tick unticks at once. The only hint is the sidebar line "Saving is unavailable in this browser."
- Evidence: run4b `blocked: schools after add Add a school | Add a criterion | Add at least one school ...`; `blocked: tick stays ticked false`.

**Working end to end (checked, no defect)**
- Minervan "I know my major" route for all five colleges: 12 layers each, the end card and summary are right, and the hash survives a reload (`dbg.js`; run1 ns, ss).
- Applicant route with Double major for NS, CS, SS, AH and B: 13 layers and an end card each (run1 `applicant-double-*`).
- Links from before the double-major change replay through `addedLater`: `...ns110u.cs.cells-and-organisms...` gets `one` inserted and reaches the end (run1 `old-pre-double-link`).
- Save three plans (names built correctly, including "(second major)"), rename, a blank rename keeping the old name, delete with confirm, and 300 saved plans all work (run1, run5). An HTML-looking name is shown as text, not markup.
- Compare, Reflect and Minors with 0, 1 and 3 plans show the right empty or full states (run2).
- Back and forward between screens, and home → map → back keeps the path (run1 `history`, `home->map->back`).
- Deadlines .ics downloads as `atlas-minerva-dates-class-of-2030.ics` (2026 start) with 51 events. Year-rule dates move with the start year (2023 start: "Submit intended primary major(s) (Year 1)" on 2024-01-31).
- FAQ search: no results shows "No answer on Minerva's FAQ page uses those words"; `(`, `"`, `.*` and `<b>` are matched as literal text, with no errors.
- The "?" help exists on all 12 views and Esc closes it. The tour runs 4 steps plus a closing card and returns focus to "Take the tour". Light, Dark and System appearance persist and set both `theme-color` metas.
- Offline: after the service worker installed (23 cached entries), all screens rendered with the network off and the "Offline" note showed (run5).
- The `data/pathways.json` rebuild in a scratch copy matches the committed file. All 8 `js/*.test.js` files pass.

### Inferences
- B1 and B4 have the same root: tool rendering and data loading share one promise chain and one render path, so one throw or one missed re-render spreads to other screens. Rendering the map with a fallback (as `?course=nonsense` already does) and calling `renderTool(currentView)` after a restore would fix both.
- B3 is the inverse of the `addedLater` rule. A removed option needs a mapping too (`more` → the next layer's value), and DECISIONS.md does not yet say so.

### Gaps
- Only Chromium was driven. Safari, where the backup reminder adds a 7-day warning, and Firefox were not.
- The first-visit tour does not start under automation (by design, `?tour=1` forces it), so the real first-visit timing was not seen.
- Printing was checked as an emulated print-media screenshot and a PDF, not on paper.

## Is the information right?

### Takeaway
Costs, scholarship deadlines, academic-calendar dates and the catalog
revision all match minerva.edu today. One real factual error: AH144 and AH166
are shown as needing AH111 and AH112, which the catalog says they do not
need. The tracker and Minors screens also show misleading states: done marks
for zero credits, and a Natural Sciences major assumed for visitors who never
set one. One internal link in catalog text is a 404.

### Cited Findings

**W1. AH144 and AH166 are shown as needing AH111 and AH112, but the catalog says they need no core course (wrong information)**
- Where: `js/catalog.js:44-47` and `tools/build_pathways.py:71-75` drop Cornerstone alternatives from a prerequisite clause and keep the rest. For a clause like "MC51 or AH51 or AH112", that turns an alternative into a requirement — [catalog.js](../../js/catalog.js), [build_pathways.py](../../tools/build_pathways.py)
- Expected: since everyone takes MC51 and CX51 in Year 1, these courses need nothing more. The catalog's own text: AH166 "No Core class prerequisite, but completion of AH112 or AH113 is recommended. Prerequisites: MC51: Multimodal Communications or AH51: Multimodal Communications or AH112". AH144 "This Concentration course does not have a prerequisite Core course. Prerequisites: CX51: Complex Systems or SS51: Complex Systems or AH111" — [Minerva Course Catalog 2026.v411 PDF](https://minerva.edu/academics/course-catalog-pdf/)
- Actual:
  - The pathway shows "AH166 Artistic Communication from Page to Practice · needs AH112" and "AH144 Ethical Worldviews, Moral Dilemmas · needs AH111", 10 times each in `data/pathways.json`, including the printed plan.
  - The map's "In words" for AH166 reads "needs AH112 The Arts and Social Change".
  - Course tracker "Open to you now" for an AH major with all Cornerstones ticked lists only AH110 to AH113, never AH144 or AH166.
- Evidence: run6 `map AH166 In words | AH166 ... needs AH112 The Arts and Social Change.`; run6 `tracker AH open now ... AH110 ... AH113 | Ticks stay ...`. A scan of all 203 courses found exactly these two mixed clauses.

**W2. Course tracker shows done marks for "0 of 120 attempted credits" and "Internship (EL199): 0 credits" (confusing / wrong information)**
- Where: `js/tools.js:263-266` uses `ok = attempted <= 120` and `ok = el <= 8`, so a fresh tracker shows two green checks.
- Evidence: run2 `tracker-done-marks-empty ["...","DONE 0 of 120 attempted credits (what tuition covers)","todo 0 of 120 credits toward the degree","DONE Internship (EL199): 0 credits; at most 8 ..."]`.

**W3. Minors (and the tracker) assume a Natural Sciences major for anyone who never set one (wrong information)**
- Where: `js/tools.js:187`, where `loadTracker()` defaults to `majors: ['NS']`. Minors uses the tracker by default (`js/tools.js:373-380`).
- Steps: with no tracker data, open Minors & double majors.
- Actual: "Major: Natural Sciences · 0 courses counted" and the three NS minors say "Not available: a minor must be in a different college from your major", even for an applicant who never chose NS.
- Evidence: run6 `minors no tracker {"line":"Major: Natural Sciences · 0 courses counted...","blocked":["Earth and Environmental Systems","Cells and Organisms","Matter and Energy"]}`.

**W4. The tracker accepts the same college as first and second major (confusing)**
- Where: `js/tools.js:202` does not stop the second major from equaling the first, and the "Major" select does not check against the second.
- Steps: Major Natural Sciences, Second major Natural Sciences.
- Actual: stored `{"majors":["NS","NS"]}`, and two identical "Natural Sciences major" cards appear.
- Evidence: run2 `tracker-second-same-as-first`.

**W5. The four-year cost repeats one-time and Year-One-only items in every year (wrong information, small)**
- Living costs of $5,600 are counted in all four years, but Minerva's note says the figure "includes $600 set up costs" — [Minerva: Understanding the Full Cost](https://www.minerva.edu/undergraduate/financial-aid/). `js/guides.js:338-339` adds it every year, an extra $1,800 over four years.
- "US Income Tax Filing ~$50 annually" is listed only under Minerva's "Year One" extras. The "Years Two to Four" list has flights, visas, health insurance, emergency savings and scholarship tax only — [Minerva: Understanding the Full Cost](https://www.minerva.edu/undergraduate/financial-aid/). ATLAS shows "counted in every year". "Annually" arguably supports ATLAS, so this is a judgment call for the owner.

**Information checked and found right**
- Cost of attendance 2027/2028: Tuition and Program Fee $31,300, Residential Services Fee $19,900, Student Services Fee $2,800, Estimated Living Costs $5,600, Total $59,600, and the financial-aid warning text all match — [Minerva: Understanding the Full Cost](https://www.minerva.edu/undergraduate/financial-aid/). The 5-6% yearly increase quote matches — [Minerva: Tuition & Fees (old page)](https://www.minerva.edu/undergraduate/tuition-fees-old/).
- All 28 scholarships and their deadline texts match Minerva's list — [Minerva: Scholarships](https://www.minerva.edu/scholarships/).
- Every 2026-27 undergraduate date checked matches. Examples: First Day of Fall Semester Sep 7, 2026; Fall Course Drop Deadline Oct 2; Winter Break Dec 19 - Jan 7; Graduation May 25, 2027; Manifest Move-Out May 27 by noon. Quinquatria Break is "TBD" on the web calendar; ATLAS lists the handbook's Mar 22-26 and names the conflict — [Minerva: Academic Calendar](https://www.minerva.edu/academic-calendar/).
- The live catalog PDF is still "Revision 2026.v411 - 2026-11-27". Spot-checked prerequisites (NS162, CS166, CS114, SS154, B199, NS154) match the data — [Course Catalog PDF](https://minerva.edu/academics/course-catalog-pdf/).
- Cities: Stop 4 reads "A European City · Past cities include Berlin and London", as ATLAS says — [Minerva: Global Immersion](https://www.minerva.edu/global-immersion/).

**External links (196 unique URLs in `data/catalog/*.json`, `data/pathways.json` and `index.html`)**
- 158 returned 200. 35 hosts are blocked by this sandbox's network, so they were **not checked**: most scholarship program sites, YouTube, Instagram and schema.org.
- 404: `https://my.minerva.edu/academics/curriculum/integrated-learning/il199/`. It appears only in IL199's description in `data/catalog/catalog-2026.v411.json:2715` (Minerva's own catalog text) and not in `data/pathways.json`, so no screen shows it today.
- These FAQ answer links (Minerva's FAQ, quoted as written) land on a login page: `https://www.minerva.edu/financial-aid-center/` → `/application/login/?next=/financial-aid-center/`, and `https://my.minerva.edu/student-life/cities/` → login. One is plain `http://www.minerva.edu/application/login/`.
- `https://www.scholarshipregion.com/` returned 502 once and 200 on retry, so it is transient.
- "Report an error" goes to GitHub's sign-in page (403 without a session), as expected.

### Inferences
- W1 is the only factual error found in the course data. It sits in two parallel implementations (JS and Python) of the same rule, so a fix has to land in both, plus `data/pathways.json` regenerated. A golden test on AH144 and AH166 would hold it.
- W2 and W3 come from defaults chosen for code convenience (a check mark for "within cap", NS as the default major) that read as facts on screen.

### Gaps
- Whether EL199 credit can be earned more than once (for example 480 hours = 8 credits) was not checked against the handbook. See the suspicions below.
- Outcome percentages (brochures on cdn.prod.website-files.com) and the FAQ text were not re-compared word by word.
- The 35 sandbox-blocked hosts need a check from an open network.

## Edge cases: storage, long names, many plans, narrow screens, keyboard, dark mode

### Takeaway
Narrow screens, offline use, many plans and dark-mode contrast hold up. The
problems are in input handling (out-of-range numbers stay on screen),
Reflect's criteria (a shared name means shared ratings), state that is lost
when you leave a screen, a backup reminder set off by settings alone, an
inaccessible rating table, and a hamburger icon that disappears at 320px.

### Cited Findings

**E1. Cost and Weekly workload number boxes keep showing a value the sum does not use (confusing)**
- Where: `js/guides.js:375` (cost), `:265` and `:281` (week) clamp the stored value but leave the input text alone.
- Actual: "Yearly increase" 100 shows 100 while the table uses 20% (stored `"increase":20`). Aid -5000 shows -5000 with the sum unchanged. Courses -3 shows "-3" with "0 × (...)", and courses 99 computes with 6. After a reload the boxes show the clamped values. Decimal courses are accepted ("2.5 × (3 h of seminars ...)").
- Evidence: run2 lines `cost in1=100 100 => ... $72,850 ... (20%)`, `cost-stored {"aid":0,"increase":20,...}`, `week courses=-3 ... input=-3`.

**E2. Reflect: criteria with the same name share their ratings; a 7th criterion and the Enter key do nothing (confusing)**
- Where: ratings are keyed by criterion name (`js/tools.js:486-488`), the limit of 6 is silent (`:464`), and there is no Enter handler. Compare schools adds on Enter (`js/guides.js:178`).
- Evidence: run2 `reflect-dup-ratings ["2,5,0,0","2,5,0,0"]` (rating one "cost" row set the other); `reflect-criteria` stored 6 of 7; `reflect-enter-adds null`.

**E3. Reflect rates only the first three saved plans, with no way to choose which (confusing)**
- Where: `js/tools.js:467` (`plans.slice(0, 3)`). With 4 or more plans, the selected plan can be one with no rating column, and its advisor printout then shows "rated - of 5" for every criterion.

**E4. Compare: choosing the same plan for A and B silently shows a different plan (confusing)**
- Where: `js/tools.js:322`. Selecting Plan B = "Plan 0" while A is Plan 0 sets `?b=p0`, but B shows Plan 1 (run2 `compare-pick-B-equals-A {"a":"p0","b":"p1"}`).

**E5. Leaving a tool through the sidebar forgets its selections (confusing)**
- Where: `js/app.js:131` pushes `?view=<name>` without the tool's own parameters (`plan`, `a`, `b`, `from`, `second`, `course`, `start`).
- Evidence: Reflect set to Plan 2, open FAQ, then Reflect again → `{"url":"?view=reflect","sel":"p0"}` (run6). The back button does restore them.

**E6. The backup reminder appears with no plans or notes, only settings (confusing)**
- Where: `js/app.js:321-333`. The fingerprint covers every `atlas_*` key, including `atlas_motion` (Reduce motion) and `atlas_tour`, which "Save to file" never writes.
- Evidence: fresh browser, tick Reduce motion → sidebar "Not saved to a file yet." (run3 `after-reduce-motion-backup-note`).

**E7. When storage is full, the save button and the sidebar disagree (confusing)**
- Where: `js/app.js:405` estimates room from a 5,000,000-character guess (`js/saved.js:20`).
- Evidence: with `setItem` throwing QuotaExceededError, the button says "Could not save in this browser" while the sidebar says "3 plans saved · room for about 21,000 more" (run6).

**E8. Reflect's weight and rating selects have no accessible name (accessibility; confusing for screen-reader users)**
- Where: `js/tools.js:479-489`. axe-core flags `select-name` on 4 nodes in both light and dark themes. It was the only axe violation on all 12 screens (run4b).

**E9. At 320px the Menu button's hamburger icon shrinks to 0-7 px (cosmetic)**
- Measured SVG width: home 0 px, FAQ 0 px, Reflect 3.4 px, Cost 7.2 px (it should be 18). The heading takes the room and the flexed icon shrinks. Seen in the screenshot `menu-combo.png`.

**E10. Smaller cosmetic and interoperability issues**
- Returning home from a tool puts a stray `?` in the address: `http://localhost:8201/?#path=applicant` (`js/app.js:131`; run6).
- Printing a plan includes the unrevealed "Before you look" guess slider at 50%, because the print CSS (`css/styles.css:558-564`) does not hide `.pw-guess` (`print-combo.png`).
- The `.ics` file does not fold lines at 75 octets (52 lines are longer, against RFC 5545 §3.1), and event UIDs are `atlas-<date>-<index>`, so UIDs shift when the data or start year changes (`js/tools.js:557`). Most calendar apps accept this, but re-imports can duplicate events.
- Weekly workload: when the total is over 168 h, the bar segments add up to 146% and the last segment is clipped. The "That is more than the 168 hours in a week" line does show.
- Compare schools accepts duplicate names ("Minerva" twice). A 60-character unbroken name widens the grid, which scrolls inside its box with no page overflow (`schools.png`).
- `?view=bogus` shows Pathways but leaves the internal `currentView` as `bogus` (`js/app.js:95,114`), which triggers a needless extra history entry when you later press a role button. No visible failure.

**Edge cases that held up**
- 320px wide: no horizontal page overflow on any of the 12 screens, with long plan names, 3 schools and a criteria table (run4 `320px overflow`, all `docW:320`).
- Dark mode: no axe contrast violations on any screen, including Reflect, Schools, Week, Cost and Deadlines (run4b).
- 300 saved plans load; Compare and Reflect render their selects (run5). Rename caps at 80 characters.
- Blocked storage: the app loads, all screens render, Save reports "Could not save in this browser", and there are no page errors (run4).
- Keyboard: arrow keys move between pathway tabs and Enter picks. Every tab is a Tab stop (no roving tabindex); that is not a failure.

### Inferences
- E1, E2, E4 and B5 share a pattern: the code corrects or refuses input silently instead of showing the corrected value or saying why. One small "show what was used" rule would cover all of them.
- E6 and B2 are two sides of one mismatch: the backup fingerprint (every `atlas_*` key) and the backup contents (an explicit list) are defined separately. Deriving both from one list would fix both.

### Gaps
- Real localStorage quota behavior (Safari's limit, eviction) was simulated by a throwing `setItem`, not reproduced.
- No real screen reader was used. The axe and keyboard checks are only a floor.
- The tour and Help were not driven at 320px.

### Suspicions (not confirmed as defects)
- **Internship credits may be capped too low.** `js/catalog.js:195` gives at most 4 EL199 credits whatever the hours (480 h → "4 credits"; run2 `tracker-480h`), and the "at most 8" check can never fail. If the handbook lets EL199 be earned more than once, both are wrong. Not checked against handbook section 6.13.
- **The tracker's "3 concentration courses" row** counts any three of the college's concentration courses, not three from one concentration. That may be the intended simplification, since the catalog lets students design a concentration with faculty guidance.
- **Default start year on Deadlines** is the current academic year (2026). An applicant in December 2026 would start in 2027 and must change it. This may be intended, since the screen is aimed at Minervans.
