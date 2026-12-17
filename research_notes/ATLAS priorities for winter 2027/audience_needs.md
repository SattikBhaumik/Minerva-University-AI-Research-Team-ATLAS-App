# What applicants, Early Action admits and first-year Minervans need from ATLAS between Dec 18, 2026 and summer 2027

Scope and method. Read first: `SCRATCHPAD.md` (Current state, Out of scope), `reports/ATLAS priorities after features shipped.md` (Dec 12, 2026; W01 to W07), `PARITY.md` (shipped web features), `DECISIONS.md` 063 and 065, and the data files `data/catalog/admissions.json`, `calendar.json`, `stay-on-track.json`, `rotation.json`, `fingerprints.json`. On Dec 17, 2026 I downloaded Minerva's admit-welcome, admissions, financial-aid, parents-of-admits, events, blog and academic-calendar pages and the 2026-27 Undergraduate Student Handbook PDF, and read them as text (handbook via `pdftotext`; page numbers below are PDF pages, which match the printed page numbers). Every Minerva page fetched shows a Webflow "Last Published" stamp of **Dec 16, 2026** (13:23 UTC site-wide; admit-welcome 18:07 UTC), so a stamp alone does not prove a page's content changed. The handbook PDF still has `Last-Modified: Thu, 10 Sep 2026` (no newer handbook found).

Coverage check of ATLAS (grep of `data/catalog/*.json` and `js/*.js`, Dec 17, 2026): **no** mention of CPT, leave of absence, academic probation, the provisional Cornerstone grade, counseling/CAPS, the Residential Agreement, the Financial Aid Questionnaire (only inside `faq.json`), the school official's academic form, certified translations, Admitted Student Day events, or the application workshops. Already covered: the after-decision rows, the RD I conflict (D1), aid documents and facts, application tips, Jan 31 major declaration (handbook 6.5.5), the March course lottery (6.18.1, month only), the March 15 petition and March 31 Enrollment and Housing Commitment (2.2.1), Stay on track lines (EHC binding, off-rotation, F-1 and rotation, eight-semester limits), and the cost extras (laptop, vaccinations, insurance). So **W01 to W07 from the Dec 12 report are all still open** (W05's dates have moved; see Q2), and the owner ruling O1 (whether D10 covers the handbook's CPT, EL199 and leave lines) is still not recorded in DECISIONS.md.

---

## Q1. What do Minerva's own pages ask of admits after a decision, which items does ATLAS not cover, and what does the 2026-27 handbook say happens if an item is missed?

### Takeaway
The most urgent finding is a defect, not a feature: Minerva rewrote its admit page on Dec 16, 2026, two days before Early Action decisions (Dec 18), and two of ATLAS's quoted after-decision steps are no longer on it, including the **May 8** aid-acceptance date, which the page now folds into **May 1**. Beyond that fix, the open admit needs are the dated admitted-student events (Jan 14 to Apr 24, 2027) and a quoted "what the first summer asks" list whose value comes from the handbook's consequences (no class registration, no housing, a $5 daily fine), not from duplicating the Prepare checklist Minerva itself runs on myMinerva from May to August.

### Cited Findings

**The admit page changed (read Dec 17, 2026; page stamped "Last Published: Wed Dec 16 2026 18:07:02 GMT")**
- Step 01 now reads: "Choose Minerva. Pay the enrollment deposit, sign the enrollment agreement, and accept your financial aid package (if applicable) by May 1." — [Minerva Admit Welcome](https://www.minerva.edu/admit-welcome/)
- ATLAS's `admissions.json` (`readOn` 2026-12-11) quotes "Sign the enrollment agreement by May 1" (`agreement`) and "Accept your financial aid package by May 8 (if applicable)" (`aid-accept`, start 2027-05-08), both sourced to the admit page. **Neither string is on the page as fetched Dec 17, 2026** (exact-string grep of page text and raw HTML: 0 hits for "May 8" and 0 for "Sign the enrollment agreement by May 1"). ATLAS's .ics therefore exports an aid-acceptance date of May 8 that Minerva's current page does not state. — [Minerva Admit Welcome](https://www.minerva.edu/admit-welcome/)
- Still on the page, word for word as ATLAS quotes them: "All admitted students are required to pay the Enrollment Deposit by May 1, 2027, to secure their place at Minerva."; "Students have until June 15 to file a petition to defer their matriculation to a future year."; "Appeals must be submitted within 10 calendar days of the financial aid decision release date." — [Minerva Admit Welcome](https://www.minerva.edu/admit-welcome/)
- The contact list changed: it now reads "Enrollment Process Questions enroll@minerva.edu", "Financial Aid & Finances newstudentaid@minerva.edu", "General Questions and Technical Issues prepare@minerva.edu", "Summer Assessments & Prep Questions summerprep@minerva.edu", "F-1 Visa Questions visas@minerva.edu", and a new "City Information, Move-in Dates, & More my.minerva.edu". ATLAS's `contacts` still has "Financial Aid" for newstudentaid@ and "Finances & Term Bill" for bursar@, which is no longer in that list (bursar@ appears only inside FAQ answers). — [Minerva Admit Welcome](https://www.minerva.edu/admit-welcome/)
- Minerva's own FAQ answers on the same page disagree with each other: one says "Once your enrollment deposit has cleared and been received, you'll get a confirmation email", another says "Automatic confirmation emails are not currently available"; one sends deposit-deadline exceptions to enroll@minerva.edu, its duplicate to bursar@minerva.edu. — [Minerva Admit Welcome](https://www.minerva.edu/admit-welcome/)
- Order of the steps: "Once students and parents sign the Enrollment Agreement, the enrollment deposit link will be activated." and "you, along with a parent or guardian if you are under 18, will sign the Enrollment Agreement." Also: "The May 1 enrollment deposit deadline is firm, and extensions are not generally available." and "If you are offered a spot after being waitlisted, your enrollment deadline will be specified in the email you receive." — [Minerva Admit Welcome](https://www.minerva.edu/admit-welcome/)
- Binding Early Action: "If admitted, binding students will be required to enroll within 10 days of receiving their admissions decision." — [Minerva Admissions](https://www.minerva.edu/undergraduate/admissions/); the admit FAQ words it "within 10 days of your admission notification date" — [Minerva Admit Welcome](https://www.minerva.edu/admit-welcome/). Early Action "Decision By: December 18" — [Minerva Admissions](https://www.minerva.edu/undergraduate/admissions/)

**Dated events for admitted students (admit page carousel, page 1 of 3, read Dec 17, 2026)**
- "Financial Aid for Admitted Students" 6:00 AM PT on Jan 14, Mar 16 and Apr 15, 2027; "Virtual Admitted Students Day I" Jan 16, "II" Mar 13, "III" Apr 24, 2027; "Admitted Students Day in San Francisco I" Mar 20 and "II" Apr 17, 2027; "Admitted Students Day in Tokyo" Apr 3, 2027. Registration links point to apply.minerva.edu (e.g. [m31-vasd-1](https://apply.minerva.edu/register/m31-vasd-1)). Step 02 of the page: "Sign up and attend an event specifically tailored to admitted students, and connect with your future classmates on Telegram." — [Minerva Admit Welcome](https://www.minerva.edu/admit-welcome/)

**What the summer asks (admit page)**
- "Prepare for San Francisco. From May to August, use your Prepare checklist on myMinerva and Minerva's emails to organize your move. • Complete Academic Summer Prep and assessments. • Connect with your cohort. • Work through visa and pre-arrival tasks." — [Minerva Admit Welcome](https://www.minerva.edu/admit-welcome/)
- "you are required to supply a laptop and headset that meet the requirements for use of our learning management system. Though not mandatory, we also recommend purchasing a graphic drawing tablet." Year One costs list "Laptop and Equipment $800–$2,000", "Vaccinations variable", "Health Insurance $700–$800 per semester", "Security Deposit $1,000 (refundable, less enrollment deposit)" (ATLAS's cost screen already carries these). — [Minerva Admit Welcome](https://www.minerva.edu/admit-welcome/); [Minerva Tuition & Financial Aid](https://www.minerva.edu/undergraduate/financial-aid/)
- Year 1 housing named: "First-year students live at the 2550 Van Ness Residence Hall in San Francisco"; "Second-year students live at the Tokyo Shinagawa Residence Hall"; "*Rotations get decided at least one year in advance". — [Minerva Admit Welcome](https://www.minerva.edu/admit-welcome/)
- Visa steps on the admit page: "1. Confirm the documents needed for your Form I-20. 2. Once it is issued, follow the official steps for the SEVIS fee, DS-160, and any required interview. 3. Follow your U.S. embassy or consulate's instructions." — [Minerva Admit Welcome](https://www.minerva.edu/admit-welcome/) (D10 territory; see Q5)

**What the handbook says happens if an item is missed** (all from [Undergraduate Student Handbook 2026-2027](https://cdn.prod.website-files.com/69f4c03133fa120f04215dc8/6aa2bf4b099aced44e3caac4_Undergraduate%20Student%20Handbook%202026-2027.pdf), PDF last modified Sep 10, 2026)
- 3.1 Prepare (p. 36): "Prepare modules are opened to students twice each academic year, and each module within has a clearly listed deadline by which you must submit or review the required information. Students require access to Prepare to enroll in courses and housing for the coming academic term."
- 5.14.1.15 Not Completing Prepare Modules on Time (p. 86): "Students will not be registered for, or may lose access to, classes until Prepare modules are completed. Any absences as a result of this action may negatively impact students' scores or ability to receive a passing grade for the course."
- 5.14.1.15a Residential Agreement (p. 87): "Students failing to sign and complete their Residential Agreement module will be subject to a daily $5 fine at the start of the term, and after failing to sign the Residential Agreement may have their housing rights revoked; in such instances students are not eligible for a refund relating to their housing or residential fees."
- 4.6.2 Immunizations and Vaccinations (p. 54): required MMR, varicella, Hep A, Hep B, polio, Tdap, and "meningococcal conjugate vaccine (MenACWY) is required for students aged 21 and younger. Students must submit their vaccination history in Prepare." ... "Students who do not have the required immunizations and vaccinations will not be allowed to reside, or continue to reside, in Minerva housing." ... "Students with documented medical reasons may apply for an exemption from this policy."
- 4.6.1 Pre-departure Information (p. 54): "Incoming first-year students are provided a dedicated SF Pre-Departure Guide, which they receive over the summer."
- 5.14.1.1 (p. 84): students who miss Foundation Week, Elevation or Continuum must do make-up work; "Should a student fail to complete this, the student will receive an account hold and be unable to gain access to the next Prepare process until doing so. Foundation Week expenses are not refundable as per the refund schedule in section 2.1.7."
- 2.1.7 Withdrawal and Refund Schedule (p. 21): the table's first row reads "Prior to August 15, 2026 for the Incoming Class* 95% of Fall fees*" and "*Foundation Week expenses are non-refundable." This is dated for the class that entered in fall 2026, not the class entering 2027.
- 4.8.3 CAPS (p. 60): "Students are highly encouraged to use CAPS and the other services as needed throughout their Minerva journey. To learn more, including how to make an appointment or how to get urgent help ... please visit the CAPS page on myMinerva."
- The parents page (re-read Dec 17, 2026) still offers "24/7 emergency support lines" and health insurance but no counseling or mental-health line, and still shows "Annual cost of attendance (2024-25)" $56,200 (ATLAS already shows that conflict). — [Minerva: For Parents of Admitted Students](https://www.minerva.edu/parents-of-admits/)

### Inferences
- **Fix first, before or right after Dec 18**: update the `agreement` and `aid-accept` rows to Minerva's new single sentence (or show the change as a conflict until Minerva confirms), drop the May 8 date from the .ics, and refresh the contact labels. Early Action admits open the Applying tab from Dec 18; a wrong acceptance date in their calendar file is S2 "wrong information". The weekly freshness check watches the admit page (`fingerprints.json`) and should flag it on its next run, but that run may come after Dec 18.
- The "10 days" rules (binding enrollment, aid appeal) are the first deadlines an Early Action admit meets, and ATLAS shows them with `start: null` because the start is personal. A visitor-typed decision date plus Minerva's sentence beside the computed date is visitor input plus Minerva's words. Caveat: the appeal rule says "10 calendar days"; the binding rule says only "10 days", so a computed binding date adds a reading Minerva did not state. Show the quote with the date, or compute only the appeal date.
- Minerva runs the real Prepare checklist on myMinerva from May to August. So an ATLAS "before you arrive" list (W02) should not copy that checklist item by item; it would drift. What ATLAS can add, before May 1, is the **consequences** in the handbook's words (registration, housing, a $5 daily fine), the equipment and vaccination lines, and the contacts. That helps an admit judge the summer's workload while still deciding, which is when it matters.
- The admitted-student events are Minerva's own step 02 and are dated facts. They change often, which makes a link safer than a list. If listed, show at most the next three, quoted at build time and under freshness watch.

### Gaps
- Whether Minerva moved aid acceptance to May 1 on purpose or simply shortened the sentence is not stated anywhere on the page. The financial-aid page gives no acceptance date. Only enroll@ or newstudentaid@ can say (fits the owner's note to Minerva, O10).
- Carousel pages 2 and 3 of admitted-student events were not read (client-side slider; only page 1 is in the HTML).
- What "Academic Summer Prep and assessments" consist of is not public.
- The 2027-28 handbook (refund dates and Prepare rules for the class entering 2027) is not published; no newer handbook found as of Dec 17, 2026.

---

## Q2. What do Regular Decision applicants still need before their deadlines, and what do Minerva's pages say today about the RD I date conflict, RD II and aid documents?

### Takeaway
The RD I conflict is still live on Dec 17, 2026: the admissions and aid pages say January 12 (aid January 12), and the Dec 2 blog still says Jan. 5, 2027. Minerva's own event listings now add circumstantial support for January 12. What applicants still lack in ATLAS is the dated support sessions Minerva runs before the deadline, which Minerva links to completion, the three-step aid order (CSS Profile, then the Financial Aid Questionnaire, then documents), and a short, closed list of the application's parts.

### Cited Findings

**Deadlines re-checked Dec 17, 2026**
- Admissions page table: Early Action "November 1 / November 8 / December 18"; Regular Decision I "January 12 / January 12 / February 26"; Regular Decision II "March 2 / March 9 / April 12" (admissions deadline / financial aid deadline / decision by). No years shown. — [Minerva Admissions](https://www.minerva.edu/undergraduate/admissions/)
- The same table, identical values, on the aid page under "When Decisions are Made". — [Minerva Tuition & Financial Aid](https://www.minerva.edu/undergraduate/financial-aid/)
- The blog index still teases the Dec 2, 2026 post with "Minerva University's Regular Decision I deadline is Jan. 5, 2027." — [Minerva blog index](https://www.minerva.edu/blog/); [Applying to Minerva? 5 Tips Before You Hit Submit](https://www.minerva.edu/blog/applying-to-minerva-5-tips-before-you-hit-submit/)
- Minerva's events page lists "Cram for Your Minerva App with Amber", Jan 6, 2027, 10:00 am PST, "designed to assist prospective students in completing the Regular Decision application"; "Last Minute Q&A With Alena", Jan 8, 2027, 10:00 am PT; and "Last Minute Q&A With Alexandra", Jan 11, 2027, 5:00 am PST, "a last-minute Q&A to get your final questions answered before the deadline." — [Minerva Events](https://www.minerva.edu/events/)

**Support sessions before the deadlines (events page 1, read Dec 17, 2026)**
- "Application Support: Challenges Workshop" Dec 23, 2026, 7:00 am PT; "Alumni Insights: Applying to Minerva" Dec 28, 2026, 10:00 am PT; "Application Support: Accomplishments Workshop" Dec 29, 2026, 7:00 pm PT, Jan 8, 2027, 5:00 am PT, and Jan 14, 2027, 5:00 pm PT; "Financial Aid Overview" Feb 2, 2027, 6:00 am PT ("terminology, application process, required documentation, common mistakes, and best practices"). — [Minerva Events](https://www.minerva.edu/events/)
- Minerva's own claim for these sessions: "Join our application workshops and live Q&A sessions to understand the process, get practical guidance, and ask your questions before you submit. 6× more likely to complete their application. 2 in 3 attendees completed every challenge". — [Minerva Admissions](https://www.minerva.edu/undergraduate/admissions/)
- The admit page no longer lists the December workshops (it lists admitted-student events only), so ATLAS's W05 source moved to the events page. — [Minerva Admit Welcome](https://www.minerva.edu/admit-welcome/)

**Application parts (admissions page)**
- Who can apply: "Be completing or have completed secondary school", "Be prepared to enroll in a full-time, four-year degree program", "Demonstrate proficiency in English". — [Minerva Admissions](https://www.minerva.edu/undergraduate/admissions/)
- "You can start your application through the Common Application or directly on our website. We recommend applying directly through Minerva for the most seamless experience." Then "the Minerva Challenges ... These challenges are timed and structured, but require no prior preparation." "Standardized tests are not required." — [Minerva Admissions](https://www.minerva.edu/undergraduate/admissions/)
- Transcripts: "Submit transcripts covering your most recent three years of coursework"; "Official transcripts should be sent directly by your school counselor, registrar, or other authorized school official."; "A school official must still complete the required academic form."; "If your transcripts are not in English, you may be asked to provide certified translations." — [Minerva Admissions](https://www.minerva.edu/undergraduate/admissions/)
- Policies: "You may submit only one application per admissions year". — [Minerva Admissions](https://www.minerva.edu/undergraduate/admissions/)

**Financial aid (aid page, re-read Dec 17, 2026)**
- Three steps: CSS Profile ("Minerva does not offer CSS Profile fee waivers. Your financial aid application cannot be processed until the CSS Profile is completed and submitted, including payment of the required CSS Profile fee."), "Step 2 — Financial Aid Questionnaire ... After submitting the CSS Profile, you will complete the Minerva Financial Aid Questionnaire", "Step 3 — Upload required documents" (income statements; parent or guardian bank statements, last 12 months). — [Minerva Tuition & Financial Aid](https://www.minerva.edu/undergraduate/financial-aid/)
- "If applying early and the most recent tax documents are not yet available, you may submit your latest available income statements." and "We strongly recommend allowing yourself several weeks to complete and submit your application before the deadline." — [Minerva Tuition & Financial Aid](https://www.minerva.edu/undergraduate/financial-aid/)
- "Students cannot apply for financial aid after admissions decisions have been released. There are no extensions or exceptions." and "Important: If you will only be able to attend Minerva with financial aid support, you must apply for financial aid before receiving your admissions decision." — [Minerva Tuition & Financial Aid](https://www.minerva.edu/undergraduate/financial-aid/)
- "Need-aware: financial aid availability may be considered in admissions decisions"; "Minerva does not offer full-ride financial aid packages." — [Minerva Tuition & Financial Aid](https://www.minerva.edu/undergraduate/financial-aid/)

### Inferences
- D1 (show both RD I dates, January 12 first) still matches Minerva's pages. Sessions on Jan 6, 8 and 11 billed as before "the deadline" make Jan. 5 unlikely, but that is my inference, not Minerva's statement. ATLAS should keep showing both and not conclude. The owner could cite the events in the D1 question to Minerva (O10).
- For an RD I applicant, the aid deadline equals the admissions deadline (Jan 12), and the aid page says to allow "several weeks". An applicant reading ATLAS on Dec 18 has about three and a half weeks. The missing Questionnaire step is the item most likely to be forgotten, because it comes after the CSS Profile and is Minerva's own form.
- The workshop rows are the update to W05: Dec 23, Dec 28, Dec 29, Jan 6, Jan 8 (two), Jan 11 and Jan 14 (RD II), plus Feb 2 (aid). Showing the **next three** keeps to the three-option rule. Every date passes within eight weeks, so they need the same "passed" handling as other rows, and the events page must join the freshness watch. A plain link to Minerva's events page is the zero-upkeep alternative.
- An application-parts list (form, challenges, accomplishments, transcripts plus the school official's form) is four Minerva sentences. It fits a closed fold beside the existing tips and should not be shown to someone who has already applied (Early Action admits).

### Gaps
- Events page 2 ("Next") was not read, so later RD II sessions are unknown.
- The time of day of any deadline is still not published (as in the Dec 12 report).
- No Minerva source says how the "6×" and "2 in 3" figures were measured; treat them as Minerva's claim, not evidence.

---

## Q3. What do first-year Minervans need in spring 2027 (major declaration, Year 2 course selection, rotation logistics, internship and EL199 rules, leave rules)?

### Takeaway
ATLAS already carries the spring dates (Jan 31 intended major, the March lottery, March 15 petitions, the March 31 Enrollment and Housing Commitment). What it lacks are the handbook rules a first-year meets this term with real costs: the provisional Cornerstone grade and the first-year probation triggers (fall grades have just posted), the summer 2027 work rules (first-years are "strictly prohibited from working off-campus in any capacity" until a full academic year, and EL199 opens "after the student's first ... year"), the leave rules, and the account-hold chain that can block the next Prepare and the EHC. The work, leave and CPT lines name visas, so they wait on O1.

### Cited Findings
(All from [Undergraduate Student Handbook 2026-2027](https://cdn.prod.website-files.com/69f4c03133fa120f04215dc8/6aa2bf4b099aced44e3caac4_Undergraduate%20Student%20Handbook%202026-2027.pdf) unless marked; spring term dates from ATLAS's `calendar.json`, sourced to [Minerva Academic Calendar](https://www.minerva.edu/academic-calendar))

**Grades and standing (time-sensitive: "Last Day of Fall Semester" Dec 18, 2026; spring classes Jan 11 to Apr 15, 2027)**
- 6.21.1 Cornerstone Grading (p. 108): "Students admitted in Fall 2023 onward will have each Cornerstone course viewed as a year-long course that spans two semesters. At the end of the first semester, students will receive a provisional Pass, In Progress, or No Pass grade on their transcript. These provisional grades will be updated and replaced at the end of the second semester with a final letter grade based on the arithmetic average course score over both semesters."
- 6.23.2 Academic Probation (p. 113): probation may be imposed when "At the end of the fall semester of the student's first year, the student earns a No Pass (NP) grade in one or more courses" or "At the end of the spring semester of the student's first year, the student earns a No Pass (NP) grade in one Cornerstone course. Student will remain on probation until their Cornerstone course grade is improved to passing"; "Students placed on academic probation should meet with their college advisors"; "the status record remains a permanent part of the student record"; "Students on Academic Probation are not eligible for CPT."

**Major and Year 2 courses**
- 6.5.5 (p. 93): "Students are required to officially submit their intended major(s) in January of Year 1." Table: "Submit intended primary major(s) January 31 - Year 1"; concentration, second major or minor "by January of Year 2"; "changing your major in Year 3 may result in the inability to complete all requirements within four years, and may increase the cost and affect financial aid eligibility". (Already in ATLAS's calendar rules.)
- 6.18.1 (p. 102): "Initial course preference typically begins in November (for spring) and March (for fall of next academic year). The course preference process is allocated via a lottery process"; "First-year students are in a set curriculum and are auto-enrolled in all courses."; "Not all Cores and Concentrations will necessarily be offered each semester, so students should carefully plan out their year looking at the course offerings for each semester." So March 2027 is a first-year's first lottery (for Year 2). (Already in ATLAS, month only; the term-by-term offering list is still not public.)

**Year 2 commitment and rotation**
- 2.2.1 (p. 23): "we require that students commit to enroll at Minerva and to their housing by March 31 for the next academic year"; petitions to live in another city "generally by March 15". (Already in ATLAS.)
- 4.6 (p. 54): "The Enrollment and Housing Commitment (EHC) serves as a binding commitment ... and is a prerequisite to being registered in classes for the following year. ... Students without access to Prepare due to Holds on their account will need to resolve the Hold-issue before the EHC submission deadline or forfeit the right to re-enroll for the upcoming academic year." (The hold sentence is not in ATLAS.)
- 5.14.1.1 (p. 84): missing Elevation or Continuum without make-up gives "an account hold" and no access "to the next Prepare process until doing so." Spring Elevation is Jan 8 to 10, 2027 and Continuum Apr 9, 2027, both "(MANDATORY)" in ATLAS's calendar.
- 5.14.1.18 (p. 87): "Students who are approved to change city locations after the EHC has been signed will be charged a $300 fee."
- Admit page: "Second-year students live at the Tokyo Shinagawa Residence Hall"; "*Rotations get decided at least one year in advance". — [Minerva Admit Welcome](https://www.minerva.edu/admit-welcome/)

**Summer 2027 work, internships and EL199 (Summer Semester May 3 to Aug 20, 2027)**
- 3.4.9 Employment during F-1 Status (p. 40): "Students who have not maintained F-1 student status for one full academic year (two continuous semesters) do not qualify for off-campus work authorization/CPT. First-year students and students returning from leaves of absence or whose visa status was recently reinstated are strictly prohibited from working off-campus in any capacity. This includes both paid and unpaid work." Also "Minerva limits the weekly work time for work-study students to 7.5 hours per week when classes are in session."
- 3.6 CPT (p. 42): "Only students who have maintained F-1 student status for one full academic year or longer immediately prior to potential CPT, qualify for CPT."; "Students should apply at least two weeks in advance of their internship start date"; "Students may begin an internship only after receiving a Form I-20 with the DSO endorsement authorizing CPT."; "Any unauthorized employment is a serious violation of the student's F-1 visa status, and leads to immediate termination of the student's SEVIS record with no advance notice."
- 6.19.3 (pp. 105-106): "summer or in-semester experiences for which students perform at least 240 hrs or 120 hrs of work ... can fulfill a requirement for one four-unit elective or one two-unit elective for the course EL199"; "The internship/research experience can occur during the summer between semesters as a Minerva student (after the student's first, second or third year) or during a semester beginning in the student's second year."; "No more than eight credits from EL199/EL190 will be accepted."; "Students apply for approval using the Credit for Internship/Research/External Learning Experiences (EL199) Form on the Registrar site on myMinerva".
- 3.7 OPT (p. 42) is headed "Pending Regulatory Update. The requirements in this section are under review due to upcoming rule change by the Department of Homeland Security - 8 CFR Parts 214, 248, and 274a." (This is the 2026 change D10 excludes.)

**Leave**
- 6.17 (p. 100): "The standard maximum leave of absence is two academic semesters; however, students who are approved to take a leave of absence will be permitted to remain on leave for a maximum of four academic semesters."; "Students on leave lose their F-1 visas, access to work-study and US-work sponsorship (CPT)."; while on leave students may not take part in Student Life events.

**Support**
- 4.8.3 CAPS (p. 60), quoted in Q1; 4.9: "The Coaching & Talent Development team ... provides guidance to students on ... term-time and summer internships at Minerva." (p. 60)

### Inferences
- The best fit for this term with **no D10 question** is a "grades and standing" pair in course info or Stay on track: the provisional Cornerstone grade (W06) plus the two first-year probation triggers, quoted, with "meet with their college advisors". Its value is highest now: fall grades have just posted, and the spring NP trigger lands Apr 23, 2027.
- The account-hold chain (4.6 plus 5.14.1.1) belongs beside the existing EHC lines as two quotes, placed next to each other without an ATLAS sentence linking them. The March 31 EHC is a first-year's largest spring commitment.
- The summer work rules (3.4.9, 3.6, 6.19.3) are W01, now sharper: for a first-year the most consequential sentence is 3.4.9's ban on any off-campus work, paid or unpaid, including remote. Whether summer 2027 CPT is possible for a fall 2026 entrant after "two continuous semesters" is a reading of immigration rules that ATLAS must not make. ATLAS can quote and point to the DSO and visas@, nothing more. It needs the owner's O1 ruling first.
- EL199 needs no visa wording: 6.19.3's hours, the "after the student's first ... year" timing and the myMinerva form can be quoted even if O1 excludes the CPT lines. That would be the "EL199 and leave lines, not CPT" middle option of O1.

### Gaps
- 2.1.8 "Leave of Absence and Student Finances" was not read.
- No data on how many first-years land on probation, miss Prepare deadlines or work without authorization, so these are documented-rule needs, not measured ones. Forum demand (Reddit) was blocked in the previous round and not retried.
- Which semester each Core or Concentration course runs remains unpublished (still blocked).

---

## Q4. Does each candidate pass the owner's rules (no collected data, no AI-written text, at most three options per choice, nothing that overwhelms a hesitant applicant), and how do they rank?

### Takeaway
Every candidate below can be built from Minerva's words, the visitor's own input, or owner-approved wording, with ticks kept in the browser. Two need owner input first: O1 (D10's reach) for the work and leave lines, and any new ATLAS sentence (labels, an "updated by Minerva" note) for editorial approval. The follow-through evidence supports small, timely, task-specific steps. Its strongest results come from outreach and institutional data ATLAS will not use, so ATLAS's case rests on Minerva's stated consequences, not on summer-melt effect sizes.

### Cited Findings (evidence on whether such features help; third-party, used only to judge)
- What Works Clearinghouse: summer counseling interventions have "mixed effects on college access and enrollment". — [WWC intervention report (PDF)](https://ies.ed.gov/ncee/WWC/Docs/InterventionReports/wwc_summer_counseling_032718.pdf) (verified in the Dec 12 round)
- Georgia State University's texting experiment (Page and Gehlbach, AERA Open): outreach "customizes outreach according to students' actual progress on each required task" using university data; treated students "3.3 percentage points more likely to enroll ... a 21% reduction in summer melt", with the effect "concentrated among students already committed" and essentially none for students with no stated intention to enroll. — [AERA Open article](https://journals.sagepub.com/doi/full/10.1177/2332858417749220); [Harvard GSE summary](https://www.gse.harvard.edu/news/uk/17/04/smarter-tech-smooth-path-college). **Search-snippet only**: journals.sagepub.com and www.brookings.edu are outside this session's allowed network and could not be fetched.
- U.S. Office of Evaluation Sciences project page title: "Eight personalized text messages to low-income students resulted in a 6% increase in college enrollment". — [OES: Reducing summer melt](https://oes.gsa.gov/projects/reducing-summer-melt) (title only, not opened)
- Removing complexity and uncertainty: Michigan's HAIL letter, which promised aid students would already have received, raised application rates to about 68% from 26% (working-paper figures). — [NBER w25349](https://www.nber.org/papers/w25349.pdf) (search snippet; final AER numbers not confirmed)
- Belonging exercise built from upper-year students' stories plus a short written reflection, delivered before college. — [Yeager et al., PNAS 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC4914175) (from the Dec 12 round)

### Inferences

**Rule-fit table** (D = collects data? AI = ATLAS-written text? 3 = more than three options in a choice? O = overwhelm risk for a hesitant applicant; D10 = touches immigration)

| ID | Candidate | D | AI | 3 | O | D10 | Owner input |
|---|---|---|---|---|---|---|---|
| X1 | Fix the after-decision rows and contacts to the Dec 16 admit page | No | No (Minerva's sentence) | n/a | No | No | Only if a "Minerva changed this" note is wanted (wording) |
| X2 | Ten-day dates from a typed decision date (aid appeal; binding enrollment shown with Minerva's "10 days") | No (date stays in the browser) | Label words | n/a | Low (admits only) | No | Label wording |
| X3 | Next three Minerva events (application sessions for applicants; admitted-student days and aid sessions for admits), or one link | No; links open Minerva's register pages only on click | No | Capped at 3 | Low if capped | No | Choose list vs link |
| X4 | Aid steps in order: add "Financial Aid Questionnaire" between CSS Profile and documents; add "several weeks" and the "latest available income statements" lines | No (ticks local, existing `atlas_aid_docs`) | No | n/a | Low | No | None |
| X5 | Application parts, closed fold (form, challenges, accomplishments, transcripts plus the school official's form, translations) | No | No | n/a | Medium unless closed and hidden after "I've applied" | No | None |
| X6 | W02 reframed: "What the summer asks", consequences quoted (3.1, 5.14.1.15, 5.14.1.15a, 4.6.2, 4.6.1, laptop and headset FAQ, summerprep@) and a link to Prepare on myMinerva | No (ticks local, join backup list) | Heading words | n/a | Low if shown after the decision steps and closed | No (no visa lines) | Heading wording |
| X7 | W06 plus probation: provisional Cornerstone grade and the two first-year triggers (6.21.1, 6.23.2) | No | No | n/a | None (At Minerva) | No, if the "not eligible for CPT" sentence is left to O1 | None |
| X8 | Account-hold chain beside the EHC lines (4.6 hold sentence, 5.14.1.1, 5.14.1.18) | No | No | n/a | None | No | None |
| X9 | W04 family support: the CAPS sentence (4.8.3) in Where to ask | No | No | n/a | Low | No | None |
| X10 | W01 work and internship lines (3.4.9, 3.6, 6.19.3) and W03 leave (6.17) | No | No | n/a | None (At Minerva) | **Yes** | **O1 first**; EL199 alone needs no O1 |
| X11 | W07 belonging stories | No | Needs human-collected stories plus an approved prompt | n/a | Medium | No | People, not code |

**Ranked open needs, Regular Decision applicants (Dec 18, 2026 to Mar 9, 2027)**
1. **X4 aid steps in order**: RD I aid is due the same day as the application (January 12), Minerva asks for "several weeks", and "There are no extensions or exceptions." Needed by about Dec 22 to be useful.
2. **X3 application support sessions** (next three of Dec 23, Dec 28, Dec 29, Jan 6, Jan 8, Jan 11; Jan 14 for RD II; Feb 2 aid). Minerva ties them to completion ("6× more likely"). Each row expires within weeks, so it is worth building only if it ships before Dec 23; otherwise use one link.
3. **Keep the RD I conflict honest** (already built): re-checked Dec 17; no change needed to D1. The Jan 6, 8 and 11 sessions are evidence for the owner's question to Minerva, not for ATLAS to show as a conclusion.
4. **X5 application parts**, closed. Lowest priority; the risk of a long list for a hesitant applicant is real.

**Ranked open needs, Early Action admits deciding by May 1, 2027**
1. **X1 fix the after-decision rows** (May 8 is gone from Minerva's page; everything now says May 1; contacts relabeled). Before or on Dec 18.
2. **X2 the ten-day dates** (binding enrollment, aid appeal), from Dec 18 to about Dec 28.
3. **X3 admitted-student events** (Jan 14 aid session, Jan 16 Virtual Admitted Students Day I, then March to April), next three or a link. Minerva's own step 02.
4. **X6 "What the summer asks"** with the handbook's consequences, before May 1 so the commitment is informed. Shown only after the decision rows.
5. **X9 family support line**: a parent page still without any counseling line.

**Ranked open needs, first-year Minervans, spring 2027 (Jan 11 to Apr 23; summer from May 3)**
1. **X7 Cornerstone provisional grade plus first-year probation triggers**: fall grades are posting now. No D10 issue.
2. **X8 account-hold chain beside the March 31 EHC**: Elevation Jan 8 to 10, EHC Mar 31, Continuum Apr 9.
3. **X10 summer work and EL199 rules**: summer internships are arranged in spring and the summer term starts May 3. The EL199 part can ship now; the 3.4.9 and 3.6 lines and leave (6.17) wait on O1.
4. **X11 belonging stories** (W07): waits on human-collected stories; best evidence, highest people cost.
- Blocked, unchanged: which semester each course runs.

### Gaps
- The GSU, OES and HAIL figures are from search snippets; their hosts (journals.sagepub.com, www.brookings.edu) are blocked in this session. Verify before quoting numbers in any report.
- No study was found on self-directed (pull, no reminders) checklists for admitted students, which is what ATLAS would offer.

---

## Q5. Which candidate ideas should be avoided, and why?

### Takeaway
Avoid anything that predicts, interprets, contacts or collects. Specifically: chances or aid estimates, reminders, runtime fetching of Minerva's event feeds, payment or deposit instructions, any line from the handbook's OPT section or the admit page's visa steps (D10), computed eligibility dates for CPT or work, refund amounts for the class entering 2027 from a table dated for 2026, and copying Minerva's Prepare checklist as if ATLAS were the authority.

### Cited Findings
- The handbook's OPT section is literally the 2026 rule change: "Pending Regulatory Update. The requirements in this section are under review due to upcoming rule change by the Department of Homeland Security - 8 CFR Parts 214, 248, and 274a." (3.7, p. 42) — [Handbook 2026-27](https://cdn.prod.website-files.com/69f4c03133fa120f04215dc8/6aa2bf4b099aced44e3caac4_Undergraduate%20Student%20Handbook%202026-2027.pdf). Owner rule D10 (Dec 11, 2026): say nothing about the 2026 US immigration changes (DECISIONS.md 063; SCRATCHPAD Out of scope).
- The admit page gives its own visa steps ("SEVIS fee, DS-160, and any required interview"). — [Minerva Admit Welcome](https://www.minerva.edu/admit-welcome/). ATLAS's current "Where to ask" lists visas@minerva.edu only (SCRATCHPAD Out of scope).
- Aid is "Need-aware" and "Minerva does not offer full-ride financial aid packages"; Minerva publishes no formula for its packages. — [Minerva Tuition & Financial Aid](https://www.minerva.edu/undergraduate/financial-aid/)
- The refund table's dates are for the class that entered in 2026 ("Prior to August 15, 2026 for the Incoming Class", 2.1.7, p. 21). — [Handbook 2026-27](https://cdn.prod.website-files.com/69f4c03133fa120f04215dc8/6aa2bf4b099aced44e3caac4_Undergraduate%20Student%20Handbook%202026-2027.pdf)
- Minerva runs the authoritative summer checklist: "From May to August, use your Prepare checklist on myMinerva". — [Minerva Admit Welcome](https://www.minerva.edu/admit-welcome/)
- Deposit payment runs through Flywire, Nelnet or wire, with instructions such as "enter 000000 in the Student ID field" (and two different contact addresses for the same question). — [Minerva Admit Welcome](https://www.minerva.edu/admit-welcome/)
- Summer-melt gains came from outreach driven by the institution's own task data, which ATLAS does not have and should not collect. — [WWC (PDF)](https://ies.ed.gov/ncee/WWC/Docs/InterventionReports/wwc_summer_counseling_032718.pdf); [AERA Open, search snippet](https://journals.sagepub.com/doi/full/10.1177/2332858417749220)

### Inferences
Avoid, with reasons:
- **Admissions chancing, fit scores, rankings, grade distributions** (already out of scope): they harm learning and Minerva is need-aware, so any "odds" are invented.
- **An aid or Expected Family Contribution estimator**: no public formula, so any number would be ATLAS's guess presented near Minerva's figures.
- **Push, email or SMS reminders, or any account to receive them** (already out): requires collecting contact data; the effective versions depend on institutional progress data.
- **Fetching apply.minerva.edu or the events feed live in the browser**: a third-party request on page load breaks the privacy-first promise. Quote at build time, link on click.
- **Any line from handbook 3.7 OPT or the admit page's visa steps, and any computed "you become CPT-eligible on ..." date**: 3.7 is the 2026 DHS change (D10). A computed eligibility date is an interpretation of immigration rules even when every input is Minerva's. The 3.4.9 and 3.6 quotes themselves wait on O1.
- **Payment instructions or deposit links** (Flywire Student ID, wire details): money flows are exactly where an unofficial site could mislead or be mistaken for Minerva. Link to Minerva's page only.
- **Copying Minerva's Prepare checklist item by item**: Minerva's live list on myMinerva is the authority and changes; ATLAS's copy would drift. Quote consequences and link instead.
- **Refund calculators from 2.1.7**: the dated row applies to the 2026 entrants; the 2027 rows are not published.
- **Embedding Telegram or registration forms**: third-party scripts and requests; the Telegram chat is a community space ATLAS should not mediate.
- **Machine-translating Minerva's quotes**: already ruled out (DECISIONS 074).
- **Showing more than the next three events, or the application-parts list to admits**: breaks the three-option rule and adds load for hesitant applicants.

### Gaps
- No owner ruling yet on O1, so the boundary between "standing handbook rule" and "immigration interpretation" is unsettled. It decides whether X10 ships.
