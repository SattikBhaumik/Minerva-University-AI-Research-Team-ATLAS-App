# What Minerva applicants, admits, families and Minervans still need that ATLAS does not offer (as of 12 December 2026)

Scope note. Built features (PARITY.md, the feature list in the assignment) and the rejected list ("Ideas to keep out" in `reports/ATLAS next features and open fixes.md` and SCRATCHPAD "Out of scope": grade distributions, chancing, fit scores, rankings, push reminders, live exchange rates, machine translation, Capstone or lottery models, a separate EL199 log, Kansas City pathway, any line on 2026 US immigration changes, third-party visa quotes) are not re-proposed. Coverage of the existing data files was checked by grep on 12 December 2026: `data/catalog/` has no mention of CPT, OPT, leave of absence, academic probation, the vaccination list (only a cost line), or the Prepare modules beyond a contact address.

Method limits. Reddit (r/MinervaUniversity, r/ApplyingToCollege) could not be read: www.reddit.com is blocked by this session's network proxy (HTTP 403), and web search returned no Reddit threads, only spam pages and one personal Substack. College Confidential and Quora returned no Minerva threads in search. So "what applicants ask" rests on Minerva's own pages (which list the questions Minerva itself chose to answer) and the 2026-27 handbook, not on forum frequency. Treat every ranking below as evidence of a documented rule or stated need, not of measured demand.

## Q1. What do applicants, admits and families ask about now (late 2026 cycle), and which of these can ATLAS not answer?

### Takeaway
Minerva's own admit and parent pages are almost entirely logistics: sign, pay, accept aid, visas, housing deposit, health insurance, laptop, summer assessments, and contacts. ATLAS already covers the dated steps and cost lines; what it cannot answer is the pre-arrival work an admit must finish (Prepare modules, vaccination history, equipment, summer assessments) and the parent questions Minerva's parent page leaves out (mental health support, how families stay in touch).

### Cited Findings
- The admit page lists: sign the Enrollment Agreement and pay the $500 deposit by May 1, accept aid by May 8, defer by June 15, binding admits enroll within 10 days, aid appeals within 10 calendar days. ATLAS already shows all of these in Deadlines > Applying (`data/catalog/admissions.json` `afterDecision`). [Minerva Admit Welcome](https://www.minerva.edu/admit-welcome/)
- The same page asks admits to "supply a laptop and headset" meeting the learning platform's requirements (a drawing tablet "not mandatory"), to "sign up and attend an admit event", and names a "summerprep@minerva.edu" contact for "Summer Assessments & Prep Questions", with no detail on what the assessments are. [Minerva Admit Welcome](https://www.minerva.edu/admit-welcome/); search snippet only for the heading text: [search result for the admit page](https://www.minerva.edu/admit-welcome/)
- The admit page lists three online admissions help sessions this cycle: "Cram for Your Minerva App with Marina" (30 November 2026), "Application Support: Challenges Workshop" (23 December 2026) and "Application Support: Accomplishments Workshop" (29 December 2026). [Minerva Admit Welcome](https://www.minerva.edu/admit-welcome/) (read through a fetch summary on 12 December 2026; confirm dates on the page before use)
- The parents page covers safety ("24/7 emergency support lines"), health insurance in all rotation cities, housing, visits ("Students have winter and summer breaks"), visas, academics, careers ("97% of Minerva graduates complete at least one internship prior to graduation") and a contact (outreach@minerva.edu). It does not mention mental health or counseling, and does not say how families communicate with students or the university. It still shows the 2024-25 total cost of $56,200. [Minerva: For Parents of Admitted Students](https://www.minerva.edu/parents-of-admits)
- The handbook does describe counseling: "Counseling and Psychological Services (CAPS)" with "trained professionals", students "highly encouraged to use CAPS", details and "how to get urgent help" on myMinerva (section 4.8.3, PDF page 60). [Undergraduate Student Handbook 2026-27](https://cdn.prod.website-files.com/69f4c03133fa120f04215dc8/6aa2bf4b099aced44e3caac4_Undergraduate%20Student%20Handbook%202026-2027.pdf)
- Minerva's newest applicant post (2 December 2026) gives five tips, including "Set aside uninterrupted time for Minerva's admissions challenges" (one attempt per timed challenge) and "Ask what a typical week at Minerva looks like"; it repeats the Regular Decision I deadline as January 5, 2027 (the conflict ATLAS already shows as D1). ATLAS already covers the challenge tips (`applicationTips`) and the weekly workload. [Minerva blog: Applying to Minerva? 5 Tips Before You Hit Submit](https://www.minerva.edu/blog/applying-to-minerva-5-tips-before-you-hit-submit)
- Recent blog posts (October to December 2026) are student and alumni profiles; none in the first listing page is about first-year adjustment, rotation logistics or internships (judged from titles and teasers only). [Minerva blog index](https://www.minerva.edu/blog/)
- Minerva's "Deciding to Enroll" PDF, still linked from search results, is dated 18 December 2019 (PDF metadata) and describes "The Minerva Schools at KGI", a "2% acceptance rate" and a course catalog at minerva.kgi.edu. It is out of date and should not be quoted. [Minerva: Deciding to Enroll (PDF)](https://www.minerva.edu/public/media/enrollment-center/Minerva-Deciding-to-Enroll.pdf)

### Inferences
- Admits' open question after the dated steps is "what must I finish before I land in San Francisco?" The pieces exist (Prepare, vaccinations, equipment, summer assessments, SF pre-departure guide) but are spread across the admit page and three handbook sections.
- Families' unanswered question is support, not cost: ATLAS's "Where to ask" lists admissions and enrollment addresses but nothing a parent would read as "who helps if my child struggles". The handbook's CAPS lines are Minerva's own words and could fill that without ATLAS writing anything.
- The two December workshops are dated, free, and help the applicant think through their own application; they fit the existing Applying timeline and .ics export.

### Gaps
- Forum demand (Reddit, College Confidential, Quora, YouTube vlogs) could not be measured: Reddit is blocked by the session proxy and searches returned no usable threads. A human should skim r/MinervaUniversity before ranking is final.
- What the "summer assessments" are (placement, diagnostics, or both) is not public.
- No public Minerva page says how parents are contacted in an emergency beyond "24/7 emergency support lines".

## Q2. What do current Minervans struggle with that a planner could help?

### Takeaway
The handbook's costliest, least visible rules for Minervans after Year 1 are about internships and work authorization (CPT, EL199 hours), leave of absence, and Prepare deadlines. ATLAS counts EL199 hours in the tracker but says nothing about when an internship is allowed or what a leave costs. One documented planning limit ATLAS cannot model: not every course runs every semester, and the public catalog does not say which.

### Cited Findings
- CPT: "Only students who have maintained F-1 student status for one full academic year or longer immediately prior to potential CPT, qualify"; "Students should apply at least two weeks in advance of their internship start date"; must be "in good academic standing" with no past-due balance; "Students may begin an internship only after receiving a Form I-20 with the DSO endorsement authorizing CPT"; "Any unauthorized employment ... leads to immediate termination of the student's SEVIS record with no advance notice"; "an aggregate of 12 months of full-time CPT" ends OPT eligibility (handbook 3.6, PDF page 42). [Handbook 2026-27](https://cdn.prod.website-files.com/69f4c03133fa120f04215dc8/6aa2bf4b099aced44e3caac4_Undergraduate%20Student%20Handbook%202026-2027.pdf)
- EL199: summer work of at least 240 hours or in-semester work of at least 120 hours (with deliverables) can earn a four-unit or two-unit elective; allowed in summers after Year 1, 2 or 3 or in a semester from Year 2; in-semester work limited to "no more than 120 hours, typically working no more than 10 hours per week over 12 weeks"; "Seniors are not allowed to apply for EL199 credit in their last semester"; civic projects done as GL or IL classwork do not count; "No more than eight credits from EL199/EL190"; no more than 16 credits in total from transfer, internship/research and prior learning; apply through the EL199 form on myMinerva (handbook 6.19.3, PDF page 105). [Handbook 2026-27](https://cdn.prod.website-files.com/69f4c03133fa120f04215dc8/6aa2bf4b099aced44e3caac4_Undergraduate%20Student%20Handbook%202026-2027.pdf)
- Leave of absence: by petition to the PRPC; "standard maximum leave of absence is two academic semesters", at most four; "Students on leave lose their F-1 visas, access to work-study and US-work sponsorship (CPT)" (handbook 6.17, PDF page 100). [Handbook 2026-27](https://cdn.prod.website-files.com/69f4c03133fa120f04215dc8/6aa2bf4b099aced44e3caac4_Undergraduate%20Student%20Handbook%202026-2027.pdf)
- Prepare: modules "opened to students twice each academic year", each with "a clearly listed deadline"; "Students require access to Prepare to enroll in courses and housing" (3.1, PDF page 36). Missing them: "Students will not be registered for, or may lose access to, classes until Prepare modules are completed" (5.14.1.15, PDF page 86). [Handbook 2026-27](https://cdn.prod.website-files.com/69f4c03133fa120f04215dc8/6aa2bf4b099aced44e3caac4_Undergraduate%20Student%20Handbook%202026-2027.pdf)
- Vaccinations: MMR, varicella, Hep A, Hep B, polio, Tdap, and MenACWY for students 21 and younger; history submitted in Prepare; students without them "will not be allowed to reside, or continue to reside, in Minerva housing" (4.6.2, PDF page 54). [Handbook 2026-27](https://cdn.prod.website-files.com/69f4c03133fa120f04215dc8/6aa2bf4b099aced44e3caac4_Undergraduate%20Student%20Handbook%202026-2027.pdf)
- Registration: course preference "typically begins in November (for spring) and March (for fall)" by lottery; "Not all Cores and Concentrations will necessarily be offered each semester, so students should carefully plan out their year looking at the course offerings for each semester"; drop deadline is week 4 (6.18, PDF page 102). ATLAS already has these calendar entries; the offering-by-semester data is not in the public catalog (`catalog-2026.v411.json` has no term field). [Handbook 2026-27](https://cdn.prod.website-files.com/69f4c03133fa120f04215dc8/6aa2bf4b099aced44e3caac4_Undergraduate%20Student%20Handbook%202026-2027.pdf)
- Major and concentration declaration deadlines (January 31 of Years 1, 2 and 3; September 30 of Year 4) and the warning that changing major in Year 3 "may increase the cost and affect financial aid eligibility" (6.5.5, PDF page 93) are already in ATLAS's calendar. [Handbook 2026-27](https://cdn.prod.website-files.com/69f4c03133fa120f04215dc8/6aa2bf4b099aced44e3caac4_Undergraduate%20Student%20Handbook%202026-2027.pdf)
- "Degree Planning tools are available at the Academic Advising page on myMinerva" and "Degree planning workshops are offered throughout the academic year" (6.5.1). ATLAS is an unofficial complement to an official tool students already have. [Handbook 2026-27](https://cdn.prod.website-files.com/69f4c03133fa120f04215dc8/6aa2bf4b099aced44e3caac4_Undergraduate%20Student%20Handbook%202026-2027.pdf)
- Cornerstones: for students admitted from Fall 2023, each Cornerstone is a year-long course with a provisional "Pass, In Progress, or No Pass" after the first semester, replaced by a final letter grade averaged over both semesters (6.21.1, PDF page 108). [Handbook 2026-27](https://cdn.prod.website-files.com/69f4c03133fa120f04215dc8/6aa2bf4b099aced44e3caac4_Undergraduate%20Student%20Handbook%202026-2027.pdf)

### Inferences
- The internship rules are the clearest unmet planning need: the tracker counts EL199 hours, but a Year 1 student on an F-1 visa planning a first summer internship has no way in ATLAS to learn the one-academic-year CPT rule, the two-week lead time, or that a leave of absence removes CPT. These are timing rules, which is exactly what a planner shows well.
- A leave of absence interacts with the eight-semester limit already on Stay on track; quoting the LOA lines next to those keeps all "what costs you aid, housing or visa" rules in one place.
- The provisional Cornerstone grade line is a fact a first-year cannot discover by looking and that causes worry at the end of fall; it fits the course-info view as one quoted line. Lower priority.

### Gaps
- Which courses run in which semester is not public; ATLAS cannot warn "this course runs only in spring". A human could ask the Registrar whether a term list can be published.
- OPT and STEM OPT sections (3.7, 3.8) were not read in full; they matter to graduating seniors but carry the same D10 risk.
- No public data on how many Minervans take a leave, miss Prepare deadlines, or lose CPT eligibility, so these are documented-rule needs, not measured ones.

## Q3. What do comparable tools do well that fits ATLAS's constraints?

### Takeaway
Most of what student-built planners do well, ATLAS already has (multi-plan roads, requirement checks, what-if, share by link). The two remaining ideas that fit the rules are showing when a course is offered (blocked on data) and a printable pre-arrival checklist like international offices publish.

### Cited Findings
- MIT CourseRoad, student built and open source, plans the whole degree, shows requirements per major, "when classes are offered", average hours per class from evaluations, and many saved alternative "roads"; a student blog notes it leaves out some graduation requirements and is not built for scenario testing. (Search snippet summaries.) [GitHub: sipb/courseroad2](https://github.com/sipb/courseroad2); [MIT Admissions blog: a walk down courseroad lane](https://mitadmissions.org/blogs/entry/a-walk-down-courseroad-lane)
- MIT's official GPS lets students map a four-year plan, check progress and run "What-If" scenarios, and reminds them that official registration still happens elsewhere. (Search snippet.) [MIT Graduation Planning and Support](https://advising.mit.edu/gps/)
- Yale CourseTable worksheets offer calendar and list views, hide courses with conflicting times, and "Copy worksheet as URL". (Search snippet.) [CourseTable changelog: Fall 23 updates](https://coursetable.canny.io/changelog/fall-23-updates); [Yale Daily News, 31 January 2024](https://yaledailynews.com/blog/2024/01/31/coursetable-grows-in-popularity-adds-new-features)
- University international offices publish printable pre-arrival checklists covering visa documents, housing, finances, health records, travel and orientation; some are fillable PDFs. (Search snippet; PDFs not opened.) [University of Toronto Pre-Arrival Checklist (PDF)](https://studentlife.utoronto.ca/wp-content/uploads/Pre-Arrival-Checklist.pdf); [Ohio State arrival checklist](https://oia.osu.edu/international-students/new-student-check-and-orientation/arrival-checklist); [UT Austin pre-arrival](https://global.utexas.edu/isss/life-at-ut/pre-arrival)

### Inferences
- Section times and conflict checks (CourseTable, Hydrant) do not transfer: Minerva section times are set by lottery inside Forum and are not public.
- Course evaluation hours (CourseRoad) and ratings (CourseTable, Carta) need survey data ATLAS does not have and sit close to the rejected grade-distribution idea; leave out.
- The pre-arrival checklist pattern transfers cleanly if every line is quoted from Minerva and ticks stay in the browser.

### Gaps
- Stanford Carta and MIT Hydrant pages were not fetched this round; their known features (grade distributions, ratings, schedules) are excluded by rule or by missing data anyway.

## Q4. Which learning-science evidence supports a candidate?

### Takeaway
Belonging interventions built from upper-year students' own stories plus a short written reflection have the strongest fit and evidence for the admit-to-first-year transition; checklist and reminder evidence for "summer melt" is mixed and mostly comes from push messages, which ATLAS rejects.

### Cited Findings
- Yeager, Walton and colleagues (PNAS 2016) delivered a pre-college online exercise in the summer: students read survey results and upper-year students' stories that early worries about belonging are common and pass, then wrote about why; reviewed by the What Works Clearinghouse. [PMC: Teaching a lay theory before college narrows achievement gaps at scale](https://pmc.ncbi.nlm.nih.gov/articles/PMC4914175); [WWC study review](https://ies.ed.gov/ncee/wwc/Study/90315). The search summary did not confirm effect sizes; read the paper before quoting any number.
- Walton and Cohen (Science 2011) is the original version with upper-year stories at a selective university. [WWC study review](https://ies.ed.gov/ncee/WWC/Study/81609)
- Summer-melt work by Castleman and Page: about 12 text messages on pre-enrollment steps raised fall enrollment in one site pair (69.9% vs 62.8%) but not in others; WWC rates summer counseling as having "mixed effects on college access and enrollment". [WWC intervention report (PDF)](https://ies.ed.gov/ncee/WWC/Docs/InterventionReports/wwc_summer_counseling_032718.pdf); [IES award summary](https://ies.ed.gov/use-work/awards/reducing-summer-melt-text-messaging-effectiveness)
- If-then planning (d = 0.65) is already used by ATLAS's if-then step, per the earlier report ([Wang et al. 2021, PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC8149892)).

### Inferences
- A belonging piece fits ATLAS only if the stories are Minervans' own words collected or edited by a human (the no-AI-copy rule), and the writing prompt is owner-approved, like the if-then prompt in `editorial.json`.
- A pre-arrival checklist is justified by Minerva's own consequences (no registration, no housing) more than by the summer-melt studies, whose positive results came from push texts.

### Gaps
- No study found on unofficial degree planners' effect on graduation or time to degree.

## Ranked candidates (for the report writer)

Ranking weighs: cost of the missed rule (per Minerva's own text), who is served, evidence, and risk of overwhelming applicants. All are quoted or link-only, stored in the browser, and add no sidebar item.

| Rank | Candidate | Who | Evidence | Fit with ATLAS rules | Applicant-overwhelm risk |
|---|---|---|---|---|---|
| 1 | **Internship and work-permission lines** in At Minerva > Stay on track: the quoted CPT rules (one full academic year in F-1 status, apply two weeks ahead, I-20 endorsement before starting, unauthorized work ends SEVIS record), EL199 limits (240 or 120 hours, not in last semester, 8-credit and 16-credit caps), each with handbook section and page. Link from the tracker's EL199 line. | Minervans, Years 1 to 3; F-1 holders most | Handbook 3.6 and 6.19.3; 97% internship figure on the parents page | Minerva's words only; extends `stay-on-track.json`. Owner check needed: D10 says ATLAS says nothing on 2026 immigration changes; these are standing handbook rules, not news, but the owner should confirm they fall outside D10 | None: lives in the At Minerva tab |
| 2 | **Before you arrive** list after the existing after-decision steps: Prepare modules and their consequence, the vaccination list and the housing consequence, laptop and headset, summer assessments contact, SF Pre-Departure Guide "over the summer"; local ticks; shown only on the Applying tab after the decision steps | Admits and families | Admit page; handbook 3.1, 4.6.2, 4.6.1, 5.14.1.15; international-office checklist pattern | Quoted; ticks in browser; extends `admissions.json` | Low if collapsed under "After you are admitted"; applicants before a decision should not see it first |
| 3 | **Leave of absence lines** on Stay on track next to the eight-semester rule: two semesters standard, four maximum, loses F-1, work-study and CPT | Minervans, families | Handbook 6.17 | Quoted | None |
| 4 | **Support line for families** in Where to ask: the handbook's CAPS sentence and "visit the CAPS page on myMinerva", plus the parents page's "24/7 emergency support lines" | Families, admits | Parents page omits mental health; handbook 4.8.3 | Quoted, link only; no ATLAS advice | Low: one entry in an existing card |
| 5 | **December admissions workshops** (Challenges, 23 December; Accomplishments, 29 December) as dated entries in the Applying timeline and .ics | Applicants this cycle | Admit page list | Dated facts with link; expire after the date | Low: two rows, time-limited; must be marked past after the date (same pattern as F07) |
| 6 | **Provisional Cornerstone grade** line in course info for Cornerstones | First-years, admits | Handbook 6.21.1 | One quoted fact a student cannot discover by looking | None |
| 7 | **First-year worries, in Minervans' words** with one owner-approved writing prompt, saved in Reflect | Admits before Year 1 | Yeager et al. 2016; Walton and Cohen 2011 | Only with human-collected stories and an owner-approved prompt; otherwise do not build | Medium: optional, must not appear before admission |
| Blocked | Which semester each course runs | Minervans | Handbook 6.18.1 says not all run each term; CourseRoad shows this | Needs data Minerva does not publish | n/a |

Do not cite: the 2019 "Deciding to Enroll" PDF (stale names and figures).
