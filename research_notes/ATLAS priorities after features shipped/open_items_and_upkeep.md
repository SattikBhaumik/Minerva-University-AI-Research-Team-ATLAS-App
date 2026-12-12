# Open items beyond code features, and the cost of keeping ATLAS accurate

Checked on 2026-12-12 against the repo at commit 3c0e324 (version 2026-12-12.3). Repo evidence is given as file and line or command. Web sources: docs.github.com, nngroup.com, stanforddaily.com, yaledailynews.com, middleburycampus.com and thetech.com could not be fetched from this session (host blocked). GitHub's docs were read from their source repository on raw.githubusercontent.com instead (marked "GitHub docs source"). Anything else marked "(search snippet)" was seen only in a search summary.

## 1. Status of E1 to E8 and the owner decisions

### Takeaway
None of E1 to E8 is closed. E1 to E4 are small build or writing jobs (about a day in all) with no feature work in them; E5 to E7 are owner actions; E8 is half done (the if-then prompt was approved on 2026-12-12, the interview kit is still a draft). Of the launch report's owner decisions, only "maker's name", "error channel" and (via D5) the logo were settled; analytics, translations, contacting Minerva, name and visual identity, first-visit acknowledgment and where to announce are still open, and SCRATCHPAD "Next actions" lists them as open.

### Cited Findings (repo)

| ID | Item | Status on 2026-12-12 | Effort | Evidence |
|---|---|---|---|---|
| E1 | `translate="no"` on course codes, college names, ATLAS; explicit time zones on deadlines | Not built | S (2 to 4 h) | `grep -c 'translate="no"' index.html` returns 0; the only "translate" in `js/` is a CSS transform (`js/pathways.js:293`). Dates use `toLocaleDateString` with no `timeZone` (`js/tools.js:791`, `:826`, `:830`). `data/catalog/admissions.json` carries no time of day or zone for any deadline, so ATLAS cannot show one without a Minerva source |
| E2 | Privacy note that GitHub Pages logs visitor IPs | Not built | S (under 1 h incl. owner wording) | Footer (`index.html:338`) says only "nothing you type leaves this browser" |
| E3 | "No ATLAS copy is AI-written" statement, public changelog | Not built | S (1 to 2 h; wording is the owner's) | No such text in `index.html`; no CHANGELOG file at repo root (`ls`). The merged PR titles (#39 to #53) already read as a plain changelog that could be linked |
| E4 | Maintainer handoff note, named freshness owner | Not written | S (2 to 3 h) | No ATLAS handoff file; `README.md` has no ATLAS mention (still the template README); `LICENSE` reads "Copyright (c) 2026 Ben Wilkoff and contributors" (template author); `git log` authors: Claude 79 commits, Sattik Bhaumik 52, i.e. one human committer |
| E5 | Real screen-reader pass (VoiceOver iOS, NVDA or TalkBack) | Owner action, open | M (2 to 3 h) | SCRATCHPAD Next action 3; launch report item 2 says axe 0 and a keyboard pass are done, screen reader not |
| E6 | Usability rounds, 3 to 4 people per audience | Owner action, open | M (two half-days) | No session notes anywhere in `docs/` or `reports/` |
| E7 | Safari "add to Home Screen" note checked on a real iPhone | Owner action, open | S (30 min) | The note exists (`js/app.js:392`: "Safari can clear this after 7 days without a visit: save to a file, or add ATLAS to your Home Screen"); no record of a device check |
| E8 | Owner review of `editorial.json` | Partly done | S (1 to 2 h) | `ifThen.status` = "approved" (DECISIONS 063, 2026-12-12); `interviewKit.status` = "draft"; the other sections (questions, tour, doubleMajor, role, years) carry no status field, so the file cannot say which wording was approved. SCRATCHPAD Next action 1 also asks the owner to confirm the Natural Sciences 43.5% vs "Graduate Education 50%" conflict |

Other owner items still open:

| Item | Status | Evidence |
|---|---|---|
| Google Search Console sitemap submission | Open | SCRATCHPAD Next action 3; launch report item 12 |
| Analytics | Open in the record, de facto "none" | SCRATCHPAD Next action 2 |
| Translations | Open | Same; launch report lean is "none, rely on browser translation" |
| Contacting Minerva | Open; D1 (conflicting RD I date, January 5 vs January 12) is now a concrete accuracy reason to write | DECISIONS 063 D1; next-features report, "Decisions only the owner can make" |
| Name and visual identity | Partly settled: D5 put Minerva's logo in icons and preview images on the owner's statement of permission | DECISIONS 063 D5; footer `index.html:339` "Minerva University logo used with permission." No written record of the permission is in the repo; SCRATCHPAD session log says "D5 rests on the owner's word" |
| First-visit acknowledgment | Open; a per-screen dimming box was rejected (SCRATCHPAD Out of scope, DECISIONS 058) | |
| Where to announce | Open | |
| Platform set (M0) and AGENTS.md identity | Open; AGENTS.md still titled "[APP NAME]" | SCRATCHPAD Next action 5; AGENTS.md line 1 |

### Inferences
- E1's time-zone half cannot be done honestly until Minerva states a time and zone; the cheap, safe half is `translate="no"` plus a line that Minerva's pages give no time of day. This is a further question for the Minerva note.
- E2, E3 and E4 together are one short evening of work, and they are the remaining items that make the trust footer complete. E4 matters most because one human committer plus an agent is a bus factor of one.
- E8 would be easier to close for good if each `editorial.json` section carried a `status` and `approvedOn`, as `ifThen` already does.
- The logo permission (D5) is the item with the most downside if it is ever questioned: the permission exists only as the owner's word. A dated copy of the permission (email or message, private, not in the public repo) and one line in DECISIONS saying where it is kept would protect the next maintainer. DECISIONS 063 already says what to do if permission is withdrawn.

### Gaps
- Whether the owner has done any of E5 to E7 privately is not recorded; absence in the repo is not proof they were not done.

## 2. Yearly upkeep: what goes stale, what the weekly check catches

### Takeaway
ATLAS's facts are tied to one admissions cycle (Class entering 2027), one academic year (2026-27) and one cost year (2027/28). Most of the Applying tab is in the past after 8 May 2027, the student calendar ends 20 August 2027, and the whole site needs a re-read every summer. The weekly freshness check is good at noticing that a watched Minerva page changed, but it cannot notice that time has passed, does not look at 60 third-party scholarship links or 30 of 31 story links, and depends on someone reading one GitHub issue.

### Cited Findings (repo)

Data files, read dates and when each goes stale (read with `python3` over `data/catalog/*.json`):

| File | Read on | Covers | Goes stale | Watched weekly? |
|---|---|---|---|---|
| `admissions.json` | 2026-12-11 | Three rounds: EA Nov 1 / aid Nov 8 / decision Dec 18 (2026); RD I Jan 12 / Feb 26 (2027); RD II Mar 2, aid Mar 9, decision Apr 12 (2027); "Accept your financial aid package by May 8"; CSS Profile opens Oct 1, 2026. Years are `yearInferred: true` (machine guess) except the CSS Profile line | EA already past; all rounds past after Apr 12, 2027; aid acceptance after May 8, 2027 | Yes: admissions page and the 5-tips blog are fingerprinted; 4 of 5 source URLs covered |
| `calendar.json` | 2026-11-22 | 34 events, 2026-08-10 to 2027-08-20 | After 2027-08-20 (End of Academic Year); Quinquatria still "TBD" | Yes (academic calendar page, handbook PDF) |
| `costs.json` | 2026-11-30 | 2027/2028 cost of attendance, total 59,600; increase line "approximately 5-6%" from an older page read 2026-12-01 | When Minerva publishes 2028/29 (date unknown) | Yes (financial aid page; old tuition page) |
| `catalog-2026.v411.json` | parsed from rev 411 PDF | Courses, prerequisites | On a new catalog revision | Yes: `catalogLatest` redirect must still point at `course-catalog-rev-411.pdf` (`tools/check_freshness.py` EXPECTED_REVISION) |
| `rotation.json` | 2026-11-22 | Berlin 2026-27; "Cities 3 and 4 to be announced" | When Minerva names later cities (rotations set a year ahead) | Yes (Global Immersion, Admit Welcome, Parents of Admits) |
| `scholarships.json` | 2026-11-22 | 28 external programs, deadline text like "Deadline: January" | Every program's own cycle | Only Minerva's scholarships page; 28 third-party URLs never checked |
| `scholarship-sites.json` | 2026-12-10 | 32 search sites | Link rot | Not checked at all (0 of 32 URLs) |
| `stories.json` | (no readOn) | 31 Minerva URLs | Link rot, removed stories | 1 of 31 covered |
| `faq.json` | 2026-12-10 | Minerva FAQs | On any FAQ edit | Yes (FAQs page); 8 of 25 Minerva URLs covered |
| `outcomes.json` | 2026-11-21 | Headline percents per college | When the majors page changes | Yes, by headline text match |
| `stay-on-track.json` | 2026-12-11 | Handbook lines with page numbers | New handbook (2027-28) | Yes (handbook PDF text hash) |
| `glossary.json`, `masters.json`, `research.json` | various | | | Partly (4 of 5, 1 of 3, research via its source check) |
| `fingerprints.json` | 2026-12-10 | 12 watched pages | Must be re-baselined with `--update-fingerprints` after every human re-check | n/a |

What `tools/check_freshness.py` does (docstring, lines 1 to 30): every URL in `links.json` must answer 200; `catalogLatest` must still redirect to rev 411; each college's headline percent and text must still be on the majors page; brochure and `research.json` sources must answer 200; 12 watched pages are fetched, normalized (Webflow "Last Published" stamps and scripts dropped) and SHA-256 compared; the handbook link is re-found from its landing page. Exit 1 opens or updates one issue titled "ATLAS data freshness: Minerva changed something"; a later clean run closes it; exit 2 (nothing reachable) fails the run (`.github/workflows/atlas-freshness.yml`). Runs Mondays 06:17 UTC; the last three runs (2026-11-23, 11-30, 12-07) succeeded (`gh api .../atlas-freshness.yml/runs`). Issue #29 was a real finding that led to new FAQ answers (commit 6c53ef6).

What it does not catch (from reading the code and coverage counts above):
- Time passing. No check compares today with the last date in `admissions.json` or `calendar.json`; a page that Minerva leaves unchanged into a new cycle raises nothing, and `yearInferred` dates would then be shown for the wrong year.
- New Minerva pages. The RD I conflict came from a new blog post (2 December 2026); a new post or page with a conflicting date is invisible until someone adds it to the watch list.
- Third-party links: 28 scholarship URLs, 32 search sites, 30 of 31 stories.
- What changed. A hash says "something changed", not what; a human must diff and re-read, then re-baseline.
- Wrong pages that still answer 200 (a URL that now redirects to a generic page).
- A stopped schedule: "In a public repository, scheduled workflows are automatically disabled when no repository activity has occurred in 60 days" ([GitHub docs source](https://raw.githubusercontent.com/github/docs/main/content/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows.md); [docs.github.com page](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows)). A quiet summer with no commits would switch the freshness check off exactly when Minerva updates its pages.
- No reader. The issue notifies repo watchers only; there is no named freshness owner (E4).

### Inferences: an upkeep calendar for one student owner (hours are my estimates)

| When | Task | Hours |
|---|---|---|
| Weekly, Monday (only when the freshness issue is open) | Read the issue, open the changed page, compare with the data file, fix or note "cosmetic", run `--update-fingerprints`, close | 0.5 to 2 per finding; most weeks 0 |
| Monthly, first week | Glance at open "Report an error" issues; run a link check over scholarship, search-site and story URLs (a script would make this 10 minutes); make any commit so the 60-day rule never bites | 0.5 to 1 |
| Late January 2027 | After RD I passes: confirm D1 resolved; check that past rounds show as passed | 0.5 |
| May 2027 (after May 8) | Applying tab is all past: decide whether to show "next cycle dates not yet published" rather than stale dates | 1 |
| June to August 2027 (main yearly re-read) | Re-read admissions page for the 2027-28 cycle (rounds, CSS Profile date); new academic calendar 2027-28; new handbook (stay-on-track page numbers); costs 2028/29 if published; rotation cities; catalog revision; re-run `tools/build_pathways.py`, bump `?v=` and `version.json`, re-baseline fingerprints; re-check all quoted lines (the 2026-12-11 check re-fetched 100+ quotes) | 12 to 20 |
| September 2027 | Scholarships list: third-party deadlines for the new cycle; search sites link check | 2 to 4 |
| Before any semester handoff (each May and December) | Update the handoff note: who owns freshness, where the logo permission is kept, how to run the checks | 1 |
| Yearly total | | roughly 25 to 40 hours, concentrated in summer |

Cheap tool changes that would cut this (not built): a "stale by date" check that fails when the latest admissions date is in the past; link checks over `scholarships.json`, `scholarship-sites.json` and `stories.json` (reporting, not failing); a keep-alive or the monthly commit above.

### Gaps
- When Minerva publishes each year's admissions dates, cost of attendance and academic calendar is not known from any source found; the summer window is an inference from the current read dates.

## 3. How comparable student tools stay maintained or die

### Takeaway
The recurring failure is the founder graduating without handing over; the recurring survivors are tools owned by a student organization or adopted by the university. A newer risk is the university itself asking a tool to stop (Stanford, December 2026; Yale, 2014). ATLAS uses only public pages, which lowers that risk, but its ownership sits in one personal GitHub account.

### Cited Findings
- MiddCourses (Middlebury) went down because its stack needed regular updates and had not been touched since its creators graduated ([Middlebury Campus, 2021](https://www.middleburycampus.com/article/2021/03/middcourses-currently-under-maintenance-to-return-next-week)) (search snippet).
- At Lehigh, MyEd2 stopped working after its developers graduated, while EZ Semester stayed up because graduates with full-time jobs kept it going ([The Brown and White, 2017](https://thebrownandwhite.com/2017/11/05/lehigh-course-scheduling-websites/)) (search snippet).
- CourseTable (Yale): a former creator said "I think we made a mistake in not transitioning maintenance of the site before we [graduated and] left campus"; the site was taken over by the Yale Computer Society in 2019 ([Yale Daily News, 2019](https://yaledailynews.com/blog/2019/09/18/coursetable-taken-over-by-computer-society)) (search snippet). Its repo now sits in a `coursetable` GitHub organization with a contributing guide, a `docs/` folder including deployment notes, and agent instruction files (AGENTS.md, CLAUDE.md); 4,341 commits ([GitHub](https://github.com/coursetable/coursetable)).
- MIT Planner: a single alumnus who could not keep guaranteeing maintenance petitioned the administration for support ([The Tech, 2017](https://thetech.com/2017/02/09/planner-petitions-administration-support)) (search snippet). A student project program lets creators submit projects to student government to be managed after they graduate (same source, search snippet).
- UMBC's Schedule Planner: the student group graduated without maintaining it, and the university later adopted it ([UMBC DoIT](https://doit.umbc.edu/news/?id=65155)) (search snippet). CMU's Stellic began as a student project and was adopted by the university ([CMU News, 2018](https://www.cmu.edu/news/stories/archives/2018/april/course-planning-platform.html)) (search snippet).
- Hydrant (MIT) is owned by the SIPB student organization; its README maps where to change data, behavior and appearance, asks for well-established dependencies, documents the per-semester steps (archive the old schedule, update `latestTerm.json`) and says a cron job runs the data update hourly ([GitHub sipb/hydrant](https://github.com/sipb/hydrant)).
- Stanford's student-run OnCourse and Stanford Root were reported to be shutting down in December 2026 after the university asked them to delete private course data ([Stanford Daily, 2026-12-07](https://stanforddaily.com/2026/12/07/oncourse-stanford-root-shut-down/)) (search snippet; the article itself could not be fetched).
- Open-source research: Avelino et al. conclude abandonment "is a reality even in large open source projects" ([ESEM 2019 PDF](https://pure.tue.nl/ws/portalfiles/portal/128584841/ESEM2019.pdf)) (search snippet). A 2024 preprint over 36,000+ projects reports 89% lost their core team at least once, 70% of those within the first three years, and only 27% of abandoned projects attracted a new core developer ([arXiv 2412.00313](https://arxiv.org/abs/2412.00313)) (search snippet; preprint).
- Moving the repo to an organization breaks the Pages address: "we don't redirect GitHub Pages associated with the repository" ([GitHub docs source](https://raw.githubusercontent.com/github/docs/main/content/repositories/creating-and-managing-repositories/transferring-a-repository.md)). W3C's guide recommends a forwarding page left under the old owner ([W3C](https://www.w3.org/guide/github/repo-transfer.html)) (search snippet).

### Inferences
- ATLAS's handoff kit should be: a one-page maintainer note (what each data file is, the yearly re-read list in section 2, how to run `check_freshness.py`, `build_pathways.py` and the tests, where the logo permission is kept); a named freshness owner and a second person with write access; and, if the AI Research Team is a lasting body, a GitHub organization. Hydrant's README is a good model in length and content.
- If the repo moves to an organization, do it before announcing, because every shared link, the sitemap, canonical URLs, the 13 per-screen preview pages and the Search Console property point at `sattikbhaumik.github.io/...`. Moving later needs a forwarding page in the owner's own `sattikbhaumik.github.io` repo.
- The project is about four weeks old; the 2024 preprint's "first three years" window is where ATLAS is now.
- The LICENSE names the template author; whether the owner wants the copyright line to name the team is an owner question, not a legal finding.

### Gaps
- No example of a Minerva student tool, or of Minerva's stance on student tools, was found.

## 4. Learning whether ATLAS helps, without analytics

### Takeaway
Small, repeated, watched sessions are the honest signal: three to five people per audience, a morning at a time. Add one opt-in, no-tracking feedback route besides the public GitHub issue, since applicants may not have or want a GitHub account.

### Cited Findings
- Nielsen's model: five users find about 85% of problems, assuming each finds about 31%; run several small tests rather than one large one; the formula holds only for comparable users, and with several distinct groups each group needs fewer people ([NN/g, "Why you only need to test with 5 users"](https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/)) (search snippet; page blocked).
- Caveat: in a 1993 study of 60 users, random sets of five found between 55% and 99% of problems; sets of ten raised the floor to 80% ([Behavior Research Methods, doi 10.3758/BF03195514](https://doi.org/10.3758%2fBF03195514); restated in [Fox, FCSM 2015](https://www.fcsm.gov/assets/files/docs/C2_Fox_2015FCSM.pdf)) (search snippet). Fox suggests 5 to 10 per user group for qualitative tests ([FCSM](https://www.fcsm.gov/assets/files/docs/C2_Fox_2015FCSM.pdf)) (search snippet).
- No source was found for "3 to 4 per group" as a number; the earlier reports' figure is a reading of Nielsen's "fewer per group" advice, not a quoted rule (search snippet).
- Krug's "a morning a month": three participants, about half a day, admittedly not statistically valid but enough to see the major problems; recruit loosely ([Rocket Surgery Made Easy, O'Reilly listing](https://oreilly.com/library/view/rocket-surgery-made/9780321702821); [Creative Bloq interview](https://www.creativebloq.com/netmag/steve-krug-diy-usability-testing-6116958)) (search snippet).
- GOV.UK's "Is this page useful?" component has a variant with its analytics tracking disabled (`disable_ga4`) ([GOV.UK component guide](https://components.publishing.service.gov.uk/component-guide/feedback/with_ga4_tracking_disabled)) (search snippet); GOV.UK has written about improving content with anonymous feedback ([Inside GOV.UK, 2015](https://insidegovuk.blog.gov.uk/2015/06/29/improving-content-with-anonymous-feedback/)) (search snippet).
- Repo: the "Report an error" form is a 27-line GitHub issue form (`.github/ISSUE_TEMPLATE/report-an-error.yml`), and the footer says it "opens a public GitHub issue" (`index.html:340`).

### Inferences
- A workable no-analytics plan for one student: one session round per audience per term (three applicants, three first-year Minervans), each a 30-minute screen-share with three tasks ("find the RD I deadline", "plan Year 2 in your college", "check Year 1 cost"), notes kept in `docs/` without names. About 6 to 8 hours a round including recruiting.
- A second, private channel: a plain `mailto:` to a team address, or a short opt-in form, labeled as optional. Any hosted form (Google Forms and the like) sends data to a third party and would need its own line in the privacy note; a mailto keeps ATLAS itself collecting nothing.
- GOV.UK's yes/no widget is useful as a pattern but needs a server to receive answers, which ATLAS has none of; not recommended now.
- Counting issues opened, and asking session participants "would you send this to a friend applying?", are the only aggregate-free signals available.

### Gaps
- No study of usability testing with 16 to 19 year old applicants was found.

## 5. Privacy and legal hygiene still missing

### Takeaway
One fact in the footer is incomplete: GitHub logs every visitor's IP address, so "nothing you type leaves this browser" is true but a visit itself is not invisible. The logo permission needs a private, dated record. A short "about this site" disclaimer exists in the footer; a terms page is optional.

### Cited Findings
- GitHub docs: "When a GitHub Pages site is visited, the visitor's IP address is logged and stored for security purposes, regardless of whether the visitor has signed into GitHub or not" ([GitHub docs source](https://raw.githubusercontent.com/github/docs/main/content/pages/getting-started-with-github-pages/what-is-github-pages.md); [docs.github.com page](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)). The privacy statement says such logs are for security, not tracking or marketing ([GitHub General Privacy Statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement)) (search snippet). No retention period was found.
- Pages limits: published sites at most 1 GB; soft bandwidth limit of 100 GB a month; Pages "is not intended for or allowed to be used as a free web-hosting service to run your online business ... or providing commercial software as a service" ([GitHub docs source](https://raw.githubusercontent.com/github/docs/main/content/pages/getting-started-with-github-pages/github-pages-limits.md)). ATLAS is free and non-commercial, so it fits.
- Other static-site owners publish a privacy note that says the host may log IPs even though the site stores nothing ([example privacy.md](https://www.github.com/LibrariesHacked/fine-free-libraries/blob/main/privacy.md)) (search snippet).
- Report an error opens a public issue, which exposes the reporter's GitHub username (footer text, `index.html:340`).
- Trademark: "MINERVA UNIVERSITY" is a registered word mark ([Justia](https://trademark.justia.com/883/88/minerva-88388525.html)), as cited in the launch report. The repo's only record of logo permission is the owner's statement (DECISIONS 063 D5; footer `index.html:339`).
- Comparable: CourseTable was blocked by Yale in 2014 over data Yale called copyrighted, before Yale restored access ([Campus Technology](https://campustechnology.com/articles/2014/01/22/yale-admits-error-in-handling-student-site-takedown-stands-by-decision.aspx)) (as cited in the launch report); Stanford's December 2026 request concerned private course data (section 3).

### Inferences
- E2 wording could be one sentence added to the footer: GitHub, which hosts ATLAS, logs visitors' IP addresses for security; ATLAS itself stores nothing, and Report an error is public on GitHub. Owner's words to decide.
- Store the logo permission (who granted it, when, scope: icons, preview image, footer) somewhere private and durable, and note its location in DECISIONS 063. If permission was verbal, ask for it in writing in the same note to Minerva that raises D1.
- A full terms page is not needed for a free, unofficial, no-account site; the existing footer already says unofficial, not checked or endorsed, and facts link to Minerva. Adding "information may be out of date; Minerva's own pages and staff decide" plus the "as of" dates covers the main risk. This is a judgment, not legal advice; the owner's jurisdiction is unknown.

### Gaps
- GitHub's IP log retention period and whether Pages logs fall under the general privacy statement's retention terms were not found.
- No Minerva policy on third-party use of its name or logo was found.
