# Launching ATLAS to its first real users and learning from them (Dec 17, 2026 to mid-March 2027)

Research date: 2026-12-17. Scope: how a small, unofficial, student-built web app with no accounts and no analytics can find first users and learn from them, applied to ATLAS.

**Method and tool limits (read first).** Only two hosts could be fetched in full from this session: minerva.edu (and its blog) and github.com. Every other host the brief suggested refused to resolve: yaledailynews.com, middleburycampus.com, thetech.com, nngroup.com, support.google.com, user-research.education.gov.uk and elijahumana.github.io. Reddit is also refused by the search tool itself ("domains are not accessible to our user agent"). Findings from those sources come from search-engine summaries of the pages, not the pages themselves. They are marked **[search summary]** and should be checked against the original before anyone quotes them in public. Findings marked **[fetched]** were read on the page. No one was contacted, nothing was signed up for, and no repository file except this note was written.

**Where ATLAS stands (from the repo, not the web).** Live on GitHub Pages under the owner's personal `<username>.github.io` address. All 13 audit defects and the staleness test have shipped (DECISIONS 065). The JSON-LD creator now reads "ATLAS student project (unofficial)" (DECISIONS 067). The footer reads: "Unofficial. ATLAS is not made, checked or endorsed by Minerva University. Made by the Minerva University AI Research Team. Facts link to Minerva's own pages, and nothing you type leaves this browser." (`index.html` line 346). "Report an error" opens a public GitHub issue, and there is no private (mailto) route yet. Still open with the owner: O4 (footer trust lines), O7 (organization move), O9 (private feedback route), O10 (note to Minerva), O11 (where to announce), Search Console, and a phone screen-reader run.

---

## 1. How did comparable student-built course and planning tools find first users, and what made them last or die?

### Takeaway
Comparable tools spread by word of mouth at the moment students needed them (a course "shopping period"), not through marketing. The ones that lasted were adopted by a durable student organization (Yale Computer Society, MIT's SIPB, Berkeley's student government). The ones that faltered depended on one or two people or let their software stack rot. Two cautions transfer directly to ATLAS. CourseTable's first version was blocked partly over its use of Yale's name and look. And the most common cause of death is the maintainer graduating without a handoff.

### Cited Findings

**CourseTable (Yale), formerly "Yale Bluebook+"**
- In January 2012, during the course "shopping period", the student-built Yale Bluebook site had about 3,500 users in its first weeks of January, roughly 40% more than the comparable fall period, and 85% of the class of 2015 had used it at least once. — [Yale Daily News, 12 Jan 2012](https://yaledailynews.com/blog/2012/01/12/students-flock-to-yale-bluebook-site/) **[search summary]**
- An earlier student site had been bought by Yale in summer 2012 and moved onto Yale's domain. The registrar said it would stay a shopping tool and not replace official course selection. — [TechCrunch, 16 Jan 2014](https://techcrunch.com/2014/01/16/yale-university-censors-popular-course-evaluation-site/); [Yale Daily News](https://yaledailynews.com/?p=22929) **[search summary]**
- In January 2014 Yale blocked the student site. The registrar had raised concerns by email first, and the administration cited use of Yale's data and name. The founders changed the color scheme, removed the words "Yale" and "Bluebook", renamed the site "CourseTable", and dropped sorting by rating. Yale restored access after student protest and national attention. — [Campus Technology, 22 Jan 2014](https://campustechnology.com/articles/2014/01/22/yale-admits-error-in-handling-student-site-takedown-stands-by-decision.aspx); [Yale Daily News, 15 Jan 2014](https://yaledailynews.com/blog/2014/01/15/xu-uncensor-coursetable/) **[search summary]**
- Reported reach at the time of the block differs by source: Campus Technology said 40% of the student body used it, while the founders put it at about 2,000 undergraduates. — [Campus Technology](https://campustechnology.com/articles/2014/01/22/yale-admits-error-in-handling-student-site-takedown-stands-by-decision.aspx) **[search summary]** (conflicting figures, different times and methods)
- The founders kept maintaining the site themselves "on nights and weekends" after graduating, then handed it to the Yale Computer Society (YCS) in 2019. A founder said "we made a mistake in not transitioning maintenance of the site before we left campus." — [Yale Daily News, 18 Sep 2019](https://yaledailynews.com/blog/2019/09/18/coursetable-taken-over-by-computer-society) **[search summary; the quote is carried from the earlier ATLAS report `reports/ATLAS priorities after features shipped.md`]**
- By 2024 a small group of unpaid YCS volunteers ran it. YCS reported about 6,000 users each semester, and another article reported over 1.5 million page views a semester from the site's own analytics. — [Yale Daily News, 31 Jan 2024](https://yaledailynews.com/blog/2024/01/31/coursetable-grows-in-popularity-adds-new-features) **[search summary]**
- The public repository shows an MIT license, 4,341 commits, 76 open issues and 14 pull requests. Its README lists no feedback form or email, only GitHub Issues and a contributing guide. — [GitHub coursetable/coursetable](https://github.com/coursetable/coursetable) **[fetched]**
- CourseTable keeps a public changelog on Canny. — [coursetable.canny.io/changelog](https://coursetable.canny.io/changelog) **[search result only]**

**Firehose and Hydrant (MIT)**
- The scheduling version of Firehose was built and launched in April 2017 by an undergraduate (class of 2020), who developed and maintained it alone. It was "completely self-funded", and the MIT administration "does not pay for or endorse Firehose". — [The Tech, 7 Dec 2017](https://thetech.com/2017/12/07/firehose-updated) **[search summary]**
- In 2018 a sophomore released FireRoad, an iOS app combining Firehose and CourseRoad. — [The Tech, 8 Feb 2018](https://thetech.com/2018/02/08/fireroad-released) **[search summary]**
- Hydrant is described as an "MIT semester course planning app" at hydrant.mit.edu, licensed GPLv3. Its README gives the exact per-semester update steps (archive the old term file, edit `latestTerm.json` with dates from the Registrar's calendar, rerun the update) and runs a backend data refresh hourly by cron. The only contact it lists, sipb-hydrant@mit.edu, is for people who want to use Hydrant or its name in their own project. — [GitHub sipb/hydrant](https://github.com/sipb/hydrant) **[fetched]**
- MIT's Physical Education & Wellness pages describe Hydrant as built by students and maintained by SIPB, MIT's volunteer student computing group, and link to it. SIPB's September 2025 minutes call it a semesterly course planner with a four-year companion, CourseRoad. — [MIT PE&W, My GIR](https://physicaleducationandwellness.mit.edu/my-gir); [SIPB minutes 2025-09-08](https://stuff.mit.edu/afs/sipb.mit.edu/admin/text/OldFiles/minutes/HISTORY/2025_minutes/minutes.2025-09-08) **[search summary]**
- No source confirmed whether Hydrant directly succeeded Firehose. The search results describe them as separate tools. **[search summary]**

**MiddCourses (Middlebury)**
- It launched in 2014 through the Student Government Association. — [Middlebury Campus, Mar 2014](https://www.middleburycampus.com/article/2014/03/sga-announces-course-evaluation-site) **[search summary]**
- It went offline in 2021 because "the software the website was programmed on became out of date". A new version was rewritten from scratch in Node and TypeScript and announced to return before J-term registration in 2022. — [Middlebury Campus, 2021](https://www.middleburycampus.com/article/2021/03/middcourses-currently-under-maintenance-to-return-next-week); [Middlebury Campus, "remains unavailable"](https://www.middleburycampus.com/article/middcourses-middleburys-students-review-based-course-rating-website-remains-unavailable); [Middlebury Campus, Oct 2022](https://www.middleburycampus.com/article/2022/10/middcourses-to-return-to-campus-before-j-term-registration) **[search summary]**
- The rebuilt MiddCourses is run by MiddDev, a student software group. Only verified students can post, and a student must write two reviews in the last six months to read others' reviews. — [GitHub middcourses2](https://www.github.com/Nicholas-Sliter/middcourses2) **[search summary]**

**Berkeleytime (Berkeley)**
- It describes itself as built, maintained and run by students. Its GitHub organization belongs to the ASUC (student government) Office of the CTO. — [GitHub asuc-octo/berkeleytime](https://github.com/asuc-octo/berkeleytime) (from the earlier ATLAS notes `research_notes/ATLAS finishing and launch priorities/global_reach_launch.md`)

**General**
- Across 36,000+ open-source projects, a 2024 preprint reports that 89% lost their core team at least once. — [arXiv 2412.00313](https://arxiv.org/abs/2412.00313) (carried from the earlier ATLAS report)

### Inferences
- **First users came from timing and peers, not promotion.** Each tool caught a recurring, high-need moment (shopping period, registration) and spread among students who were already together. ATLAS's equivalents are the admissions calendar (deadlines, decision days, the deposit) and the first-year course-planning windows. That makes current Minervans and admitted-class group chats the natural first audience, ahead of cold applicant outreach.
- **Durability came from an organization, not a founder.** CourseTable (YCS), Hydrant (SIPB) and Berkeleytime (ASUC) survive under student organizations. Firehose (one person, self-funded) and MiddCourses (stack rot) show the failure modes. ATLAS has one human committer and a personal-account URL, so O7 (an organization and a second maintainer) is a launch issue, not just an upkeep issue.
- **Name and look are the main institutional risk.** CourseTable's block named Yale's data and name, and the fix was a non-university name, new colors and dropping "Yale". ATLAS uses only public Minerva pages with source links, which lowers the data risk. But the Minerva logo as install icon and a footer that says "Made by the Minerva University AI Research Team" both push toward "looks official" (see question 4).
- **The two endorsed tools (Hydrant, the PE&W link) earned an institutional link without being official.** A university office linking to a student tool is the realistic best case. ATLAS's note to Minerva should ask for corrections and, at most, a link.
- **The "give to get" model (MiddCourses) does not fit ATLAS.** It needs accounts and user-generated reviews, which ATLAS's rules exclude.

### Gaps
- Primary text of every student-newspaper article above was unreachable (hosts blocked). Exact quotes and numbers need checking on the original pages.
- No source gave a structured account of *how* each tool was announced (mailing list, Facebook group, newspaper). The Yale numbers show adoption during shopping period but not the channel.
- No comparable tool aimed at *applicants*, rather than enrolled students, was found. ATLAS's applicant half has no direct precedent in this evidence.

---

## 2. Where do Minerva applicants and students gather, and what are the norms for posting an unofficial tool there?

### Takeaway
Publicly documented gathering points are Minerva-run: online admissions events (workshops, Q&As, "Student Coffee Chat", open houses), in-person Admitted Students Days, and six official social accounts. Student-run spaces exist mainly *after* admission, as class group chats (a Class of 2028 group chat and a Class of 2021 Facebook group are on record). No public evidence was found of an applicant Discord, and r/MinervaUniversity could not be read. Minerva-run events are not places to promote a third-party tool. The realistic channel is current students sharing ATLAS in their own words, in spaces where they already belong.

### Cited Findings

**Minerva-run events (the applicant calendar for the next three months)**
- Minerva's events page filters by Admissions Help, Program Overview, Office Hours, Financial Aid, Student Coffee Chat, Academics, Student Experience, Q&A Session and Open House. Upcoming events (Pacific time) include: Challenges Workshop Dec 23, 2026; "Alumni Insights: Applying to Minerva" Dec 28; Accomplishments Workshop Dec 29; "Cram for Your Minerva App" Jan 6, 2027; Accomplishments Workshop Jan 8 and Jan 14; "Last Minute Q&A" Jan 8 and Jan 11; Financial Aid Overview Feb 2. — [Minerva Events](https://www.minerva.edu/events) **[fetched]**
- Footer social channels: Facebook (MinervaUniversityGlobal), Instagram (@minervauniversity), X/Twitter (@MinervaUni), YouTube (MinervaUni), LinkedIn (school page), TikTok (@minervauniversity). No Discord or WhatsApp link appears. — [Minerva Events](https://www.minerva.edu/events) **[fetched]**
- The most recent Virtual Open House was Saturday, Oct 17, 2026, 6:00 to 8:45 a.m. Pacific, with a student-life block and an admissions block. Registration required accepting Minerva's terms of use and privacy policy. — [Minerva VOH Oct 2026](https://apply.minerva.edu/register/voh-oct-2026) **[search summary]**
- Admitted Students Day in San Francisco is on Saturday, March 20 or Saturday, April 17, 2027, "in or within walking distance of Minerva University's residence hall at 2550 Van Ness Avenue". Travel reimbursement requests are due by April 30, 2027. The page mentions no virtual option and no student ambassadors. — [Minerva Admitted Students Day](https://www.minerva.edu/admitted-students-day/) **[fetched]**
- Earlier cycles had a Tokyo Admitted Students Day and "Virtual Admitted Students Day II/III" registration pages. — [Tokyo ASD 2026](https://apply.minerva.edu/register/tokyo-asd-2026); [Virtual Admitted Students Day II](https://apply.minerva.edu/register/m30-virtual-day-2) **[search result titles only]**
- No public page describing a "student ambassador" program was found. The admissions page mentions no ambassadors or chats with current students. — [Minerva Admissions](https://www.minerva.edu/undergraduate/admissions/) **[fetched]**; search for "Minerva University student ambassador program" returned no such page **[search summary]**
- Minerva has pages for counselors and for nominating a student, so school counselors are an official relay route. — [Meet Minerva counselors](https://www.minerva.edu/undergraduate-program/meet-minerva-counselors); [Nominate a student](https://minerva.edu/undergraduate-program/nominate-a-student) **[search result titles only]**
- Minerva's outreach team describes its aim as an "intentional, thoughtful, and ethical admissions process" and says Minerva "is not simple to describe nor is it the right program for everyone" (Apr 30, 2021, byline "Minerva's Outreach Team"). — [Minerva blog: Establishing an ethical outreach model](https://www.minerva.edu/blog/establishing-an-ethical-outreach-model) **[fetched]**

**Student-run spaces (publicly documented only)**
- A Class of 2028 student wrote: "As soon as I received my acceptance letter and joined the Minerva Class of 2028 group chat" (Minerva Voices, Feb 27, 2025). — [Minerva blog: Meet the Minerva freshmen, Chelsea Sze Yiu Wong](https://www.minerva.edu/blog/meet-the-minerva-freshmen---chelsea-sze-yiu-wong) **[fetched]**
- A Minerva blog post (Nov 26, 2025) mentions "the Minerva Class of 2021 Facebook group". — [Minerva blog: I just know we're going to be friends](https://www.minerva.edu/blog/i-just-know-were-going-to-be-friends) **[fetched]**
- Another unofficial, student-made Minerva guide says admitted students "will be invited to class-specific groups (typically on WhatsApp or similar platforms)". It suggests reaching current students "through LinkedIn, university events, and information sessions". — [Unofficial Minerva guide, resources page](https://elijahumana.github.io/minerva-app/resources.html) **[search summary; host blocked; not an official source]**
- Minerva's founder answered questions in at least two Reddit AMAs, so Reddit is a channel Minerva itself has used. — [Medium: Q&A with Minerva Founder Ben Nelson](https://medium.com/minerva-schools/q-a-with-minerva-founder-ben-nelson-5abaf7acfdf8) **[search summary]**
- A higher-ed marketing column notes that institution-named subreddits are often moderated by alumni or current students. — [Inside Higher Ed](https://www.insidehighered.com/index%2ephp/blogs/call-action-marketing-and-communications-higher-education/reddit-more-influential-higher-ed) **[search summary]**

**Norms for posting a tool (Reddit and general)**
- Reddit's self-promotion "9:1" guidance (about nine ordinary contributions per promotional one) is widely repeated, but its official status is disputed in the sources found. Enforcement is mostly per subreddit, and sidebar rules are "stricter than site-wide rules, never looser". — [Redship: Reddit self-promotion rules 2026](https://redship.io/blog/reddit-self-promotion-rules); [Gleam: Reddit 90/10 rule](https://gleam.io/faq/marketing-and-growth-strategies/promotion/reddit-90-10-rule-explained) **[search summary; marketing blogs, low reliability; Reddit's own pages could not be reached]**

### Inferences
- **Minerva events are for listening, not posting.** Promoting a third-party tool in Minerva's event chat would borrow Minerva's authority, which conflicts with the "must not look endorsed" rule. The owner or team members can attend as listeners, to hear what applicants ask, which is feedback without data collection.
- **The first channel should be student-to-student, inside existing groups.** Admitted-class group chats exist (Class of 2028 chat; WhatsApp per the unofficial guide), but outsiders cannot join them, so a current Minervan or admit who *already belongs* has to share ATLAS in their own words. Each sharer should disclose that it is an unofficial student project.
- **Reddit is a later, owner-personal step.** Read r/MinervaUniversity's sidebar rules first. Post once, from an account with ordinary history, clearly labeled as an unofficial student project, with no tracking parameters. A team account is better than a personal one, given the owner's wish to stay unnamed. If the rules forbid self-promotion, message the moderators (likely students or alumni) and ask before posting.
- **Counselors are a slow, durable relay**, especially at schools in the regions that send many Minervans. But a cold note to counselors could look like Minerva outreach, so it should wait until after the accuracy note to Minerva (O10).
- **Do not DM applicants or ask for their contact details.** That would break "never collect applicant data" in spirit and would look like recruitment.

### Gaps
- r/MinervaUniversity (existence, size, rules, moderators) could not be read: Reddit is blocked for both search and fetch here. The owner should read it directly before O11.
- No public description of "Student Coffee Chat" events was found (only the category name). It is unknown whether current students host them or whether a student host could mention ATLAS.
- No applicant-side (pre-admission) Discord, WhatsApp or Telegram group was found in public sources. Absence of evidence is not evidence of absence. Private groups were not searched, by instruction.
- No size or membership data exists for any of these channels.

---

## 3. How can ATLAS get feedback without analytics, and how should it test with applicants who may be under 18?

### Takeaway
Four channels fit the "collect nothing" rule: small moderated usability sessions (three to five people per audience, about 30 minutes, remote, think-aloud), a private mailto alongside the public GitHub issue, Google Search Console's aggregate search data, and listening at Minerva's public events. For people under 18, research-ethics guidance converges on written parental consent plus the young person's own assent, with stricter care for under-16s and no recording without explicit consent. The cheapest safe course is to run the first rounds with adults: current first-year Minervans, and admits or gap-year applicants who are 18 or older.

### Cited Findings

**Small usability tests**
- Krug's *Rocket Surgery Made Easy* recommends testing "one morning a month" with three participants and debriefing over lunch, on the grounds that watching three people finds most serious problems. The book does not claim statistical validity. — [O'Reilly book page](https://oreilly.com/library/view/rocket-surgery-made/9780321702821); [Krug sample chapter](https://sensible.com/Downloads/rsme-samplechapter.pdf); [Wooster CS320 slides](https://csweb.wooster.edu/dguarnera/cs320/presentations/CS320-RSME.pdf) **[search summary]**
- Nielsen's guidance is that about five users find most usability problems, best run as several small rounds per distinct audience. — [NN/g: Why you only need to test with 5 users](https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/) (carried from the earlier ATLAS report)
- For remote moderated tests, NN/g says participants should be "in a quiet, private location with a good internet connection". Zoom is among the screen-sharing tools it lists. Tasks can be sent as a document (such as a PDF), and NN/g typically uses the think-aloud protocol. It also advises signing in early and recruiting a few extra people, because remote no-show rates can be higher than in person. — [NN/g: Remote moderated usability tests, how to do them](https://www.nngroup.com/articles/moderated-remote-usability-test/); [NN/g: Remote usability tests](https://www.nngroup.com/articles/remote-usability-tests/) **[search summary]**

**Search Console (aggregate, collected by Google, not by ATLAS)**
- The Performance report shows clicks, impressions, CTR and position by query, page, country and device. Queries "not issued by more than a few dozen users over a two-to-three month period" are anonymized: they are left out of the query table but included in chart totals. — [Google Search Central blog, Oct 2022](https://developers.google.com/search/blog/2022/10/performance-data-deep-dive); [Search Console Help: Performance report](https://support.google.com/webmasters/answer/7576553) **[search summary]**
- An Ahrefs analysis of April 2025 data found anonymized queries averaged 46.77% of sites' search traffic, varying widely. — [Ahrefs: anonymized queries](https://ahrefs.com/de/blog/gsc-anonymized-queries/) **[search summary]**
- The report covers 16 months of data. — [Siteimprove help](https://help.siteimprove.com/support/solutions/articles/80001199082-understanding-data-differences-between-siteimprove-and-google-search-console-gsc-faq) **[search summary]**

**Minors: consent, assent, recording**
- NN/g: researchers need "both written parental or guardian consent and verbal assent from the child or teen". Ages 7 to 12 are usually fine with a parent nearby, and teens are typically fine alone. — [NN/g: Research with minors, consent](https://www.nngroup.com/articles/research-minors-consent/); [NN/g: Usability testing with minors](https://www.nngroup.com/articles/usability-testing-minors/) **[search summary]**
- UK Department for Education user-research guidance: "You must always have the consent of a parent or legal guardian before asking for a child or young person (up to the age of 16) to participate in your research", and consent documents may need rewriting so young people can follow them. — [DfE user research: Research with children and young people](https://user-research.education.gov.uk/guidance/ethics-and-safeguarding/research-with-children-and-young-people); [DfE: When to gather consent from a parent](https://user-research.education.gov.uk/guidance/informed-consent-26/3) **[search summary]**
- For 16 to 17 year olds the guidance differs. The NSPCC says parental consent "should be considered carefully" and, if not sought, the choice should be justified. Loughborough requires parental consent for all under-18s. — [NSPCC Learning](https://learning.nspcc.org.uk/research-resources/briefings/research-with-children-ethics-safety-promoting-inclusion); [Loughborough University](https://lboro.ac.uk/internal/research-ethics-integrity/research-ethics/guidance-investigators/children/) **[search summary]**
- Bentley University's UX Center asks for separate consent for any audio or video recording. Its practice was to keep two researchers, or one researcher plus a parent or guardian, with a minor. — [Bentley UX Center: Usability testing with minors](https://bentley.edu/centers/user-experience-center/usabilitytestingwithminors) **[search summary]**
- Assent is a child's "affirmative agreement", and "mere failure to object should not ... be construed as assent". — [Northwestern IRB guidance](https://irb.northwestern.edu/docs/research-with-children-general-1903.pdf) **[search summary]**
- Research consent and GDPR consent are separate. Under GDPR, consent must be opt-in. — [UCL legal services: research with children guidance](https://www.ucl.ac.uk/legal-services/sites/legal_services/files/research_with_children_guidance_v1.2.pdf) **[search summary]**
- The UK treats under-18s as children for data protection, and the age of digital consent ranges from 13 to 16 across the UK and EU. — [ICO: children and the UK GDPR](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/children-and-the-uk-gdpr/what-are-the-rules-about-an-iss-and-consent) (carried from the earlier ATLAS report)
- Minerva runs its own IRB application site. — [irb.minerva.edu](https://irb.minerva.edu/application/attestation) **[search result only]**

**Public versus private feedback routes**
- GitHub Pages logs visitor IP addresses "for security purposes", which the maker cannot turn off. — [GitHub docs source](https://raw.githubusercontent.com/github/docs/main/content/pages/getting-started-with-github-pages/what-is-github-pages.md) (carried from the earlier ATLAS report)
- ATLAS's "Report an error" currently opens a prefilled *public* GitHub issue, which needs a GitHub account. No mailto route exists (O9 open). — repository `index.html` and `reports/ATLAS priorities after features shipped.md` (O9)

### Inferences
- **Round 1 (January): three to five first-year Minervans, all adults.** They are the easiest to reach through the owner's own network, need no parental consent, and can test the Plan tools (tracker, minors, workload, cost) right as the spring term starts. Three tasks in 30 minutes, for example: (1) "Find which Year 2 courses your intended major requires and save a plan." (2) "Work out your four-year cost with your own aid." (3) "Find the next deadline that applies to you and add it to your calendar." Run the session over Zoom or Meet with screen sharing and think-aloud. Write notes by hand, and record only with explicit, separate consent. Debrief the same day, listing the top three problems. Store nothing about the participant beyond a first name in the owner's own notes, deleted after the fixes ship.
- **Round 2 (February to March): three to five applicants or admits.** Recruit only people who are 18 or older, or else get written parental consent plus the young person's own assent, using a one-page plain-language sheet. Do not record minors at all. Keep a parent present or reachable, and have two team members on the call. This also keeps the team clear of the strictest regimes (UK under-16 parental consent; GDPR opt-in for data).
- **IRB question.** If the team ever means to publish what it learns (a paper or a "research team" write-up), Minerva's IRB may apply because the team presents itself as a research team. Informal product testing aimed only at fixing ATLAS is usually treated differently. This is a general-knowledge inference about the US Common Rule's "generalizable knowledge" test (45 CFR 46.102), which was not fetched here, so the owner should check with irb.minerva.edu before calling anything "research".
- **Add a private route (O9) before any public announcement.** Applicants may not have, or want, a GitHub account, and a public issue can expose an applicant's name. A `mailto:` to a team address (not the owner's personal address) keeps ATLAS itself collecting nothing. The mail lives in the team's inbox, which the privacy line should say.
- **Search Console is the only reach signal compatible with the rules.** Verify it now, even before announcing, so the data history starts accumulating. Expect small numbers. For a niche site, many queries will be anonymized, so read pages and countries rather than queries. Never add `utm_` tags to shared links.
- **Listening is feedback too.** Attending Minerva's public Q&As (Jan 8 and Jan 11 "Last Minute Q&A", Feb 2 Financial Aid Overview) and writing down applicants' recurring questions, without recording or naming anyone, gives a demand signal for ATLAS's FAQ and Plan screens.

### Gaps
- NN/g, DfE and Search Console help pages could not be opened. All quotes above are from search summaries and should be checked.
- Whether Minerva's IRB requires review for student product testing is unknown.
- No evidence was found on how other privacy-first student tools measure impact without analytics. CourseTable, by contrast, *does* use analytics (1.5 million page views reported).

---

## 4. What should an honest "unofficial student project" announcement say, how should the team ask Minerva for an accuracy check, and what do university trademark and logo rules usually cover?

### Takeaway
University policies agree on one core limit: a student may not use the university's name or marks in a way that states or implies endorsement or affiliation. Permissions are typically written, scoped to a specific use, and do not carry over to future uses. The CourseTable precedent shows the practical risk: a name and look too close to the school's. ATLAS's announcement and its note to Minerva should both say plainly what ATLAS is and is not. The note should ask for corrections, not approval, and promise not to describe ATLAS as "checked by Minerva" afterwards.

### Cited Findings

**Typical university rules on names and logos**
- Utah State: "Use of logos and trademark that states, or implies, university endorsement of or affiliation with third-party entities, products, services, viewpoints ... is not permitted." Using its name with a student organization's name "implies association with the university". — [Utah State brand standards: use](https://www.usu.edu/brand/standards/trademark-licensing/use); [USU registered student groups toolkit](https://www.usu.edu/brand/toolkit/guides/logo-application/branded-goods/registered-student-groups-clubs) **[search summary]**
- Boston University: registered organizations "may not use the marks in any way that would constitute an endorsement, approval, or underwriting ... by Boston University". — [BU trademark licensing](https://bu.edu/brand/guidelines/logos/trademark-licensing) **[search summary]**
- University at Buffalo: "Prior authorization to use the university's name or marks does not constitute authorization for use in the future". When an individual is identified by university affiliation, "there must be a disclaimer that the individual's views may not represent those of the university". — [UB policy guidance for trademarks and licensing](https://www.buffalo.edu/administrative-services/policy-compliance-and-internal-controls/policy/ub-policy-lib/trademarks-licensing/guidance-trademarks-licensing.html); [UB co-branding](https://www.buffalo.edu/brand/TrademarksLicensing/nil/co-branding.html) **[search summary]**
- University of Washington: only registered student organizations and official units may use its marks with their names, in formats like "ABC Club at UW". — [UW Trademarks & Licensing](https://washington.edu/trademarks/?p=132) **[search summary]**
- University of Colorado: "Prior written permission is needed ... for use of the University name or marks", including for independent student groups. — [CU student guide for using the trademarks](https://www.colorado.edu/compliance/policies/student-guide-using-trademarks) **[search summary]**
- University of Melbourne: approved student requests receive a license with an end date, after which use must stop. Personal and for-profit uses are barred. — [Melbourne brand hub: advice for students](https://brandhub.unimelb.edu.au/resources/advice-for-students) **[search summary]**
- Carnegie Mellon: non-commercial course projects need no license, but the student should notify the trademark office before starting. — [CMU policy on use of trademarks](https://www.cmu.edu/policies/administrative-and-governance/use-carnegie-mellon-trademarks.html) **[search summary]**
- Michigan bars student use of its marks on items such as resumes and dissertations. Iowa lists student use as prohibited. — [Michigan brand: policies & permissions](https://brand.umich.edu/?p=793); [Iowa licensing permissions guide](https://licensing.uiowa.edu/permissions-guide) **[search summary]**
- No search turned up standard template wording for "limited, non-exclusive, revocable" student logo permissions. **[search summary]**
- "MINERVA UNIVERSITY" is a registered word mark. Nominative fair use favors using no more of the mark than needed and nothing that suggests sponsorship. — [Justia trademark record](https://trademark.justia.com/883/88/minerva-88388525.html); [INTA](https://www.inta.org/?p=912) (carried from the earlier ATLAS report)
- Even a student group that university offices link to (Hydrant/SIPB) asks others to contact it before using *its* name. — [GitHub sipb/hydrant](https://github.com/sipb/hydrant) **[fetched]**
- When MIT's Firehose was covered, the student paper stated the administration "does not pay for or endorse" it. That is the plain form of an unofficial-status line. — [The Tech, 2017](https://thetech.com/2017/12/07/firehose-updated) **[search summary]**
- Minerva publishes admissions@minerva.edu for admissions questions. — [Minerva Admissions](https://www.minerva.edu/undergraduate/admissions/) **[fetched]**

### Inferences
- **What the logo permission probably covers, and what to confirm in writing.** By the pattern above, a permission is usually (a) for a named use, (b) possibly time-limited, (c) revocable, and (d) not a blanket grant for future uses or new contexts. The owner's private record should therefore say who granted it, when, and which uses it names: install icon, link-preview image, footer, announcement graphics. It should also say whether it survives a move to a GitHub organization or a new maintainer, and whether it covers social posts. If the grant was oral or vague, the note to Minerva (O10) is the place to ask for one written line. Until then, the safest posture is to keep the logo out of announcement images.
- **"Minerva University AI Research Team" is the strongest remaining "official" signal.** The JSON-LD creator was renamed (DECISIONS 067), but the visible footer still says "Made by the Minerva University AI Research Team". By the Utah State and Washington pattern, a group name containing the university's name implies association unless the group is a recognized unit. If the team is not a Minerva-recognized organization, the owner should consider "Made by Minervans, as an independent student project", or confirm the team's status with Minerva. The owner decides the wording (no AI-written copy).
- **The footer's "not ... checked ... by Minerva" constrains the accuracy note.** If Minerva staff send corrections, ATLAS should not switch to "checked by Minerva", which would imply endorsement. Something like "corrections from Minerva staff are applied when received" keeps the facts honest. The note should promise this in advance.
- **Elements an honest announcement needs.** These are content elements for the owner to write in their own words, not copy:
  1. What ATLAS is, in one sentence: a free planner for Minerva applicants and first-years, built from Minerva's own public pages.
  2. Unofficial status: not made, checked or endorsed by Minerva, with "check anything important with Minerva" and the admissions address.
  3. Privacy, stated as checkable facts: no accounts, no analytics, nothing typed leaves the browser; GitHub hosts the site and logs IP addresses for security.
  4. Provenance: every fact links to its Minerva source with an "as of" date, and no ATLAS text is AI-written.
  5. What feedback is wanted, and through which private and public routes.
  6. Who maintains it, named as a team or organization rather than a person.
  
  Leave out: the Minerva logo, "official", "portal", Minerva's colors in images, any applicant-outcome claims, and tracking links.
- **The accuracy note to Minerva (O10) should include:**
  - What ATLAS is.
  - That it quotes and links only Minerva's public pages.
  - A short list of specific questions: the RD I date conflict (D1); a written line on the logo permission's scope; whether a term-by-term course-offering list exists; who handles corrections.
  - An offer to remove or correct anything Minerva flags.
  - An explicit statement that the team is not asking for endorsement and will not describe ATLAS as reviewed or approved by Minerva.
  
  Send it *before* the wide announcement, so a correction or objection lands while few people have the link.

### Gaps
- No Minerva brand or trademark policy for third parties was found, so Minerva's own rules are unknown.
- The terms of the owner's existing logo permission are not in the repository. The earlier report noted D5 "rests on the owner's word alone".
- No source gave a model "unofficial student tool" announcement text, so the elements above are synthesized from university policies and comparable tools.
- Not legal advice. The owner's jurisdiction is unknown.

---

## 5. Does launching right after Early Action decisions (Dec 18) or before the May 1 enrollment deadline matter for reach?

### Takeaway
There is no direct evidence on launch timing for applicant tools. Indirect evidence points one way, though. Student tools spread at the moment of need (Yale Bluebook's January shopping period), and many admitted students make their enrollment decision in March and April, with a sizable share deciding after May 1. Minerva's own calendar gives ATLAS three distinct audiences in the next three months: EA admits (Dec 18), RD I applicants finishing by Jan 12 and admitted on Feb 26, and RD II applicants finishing by Mar 2. That argues for a staged launch tied to those dates rather than one big post on decision day.

### Cited Findings
- Minerva's 2026-27 cycle: Early Action deadline November 1, "Decision By" December 18. Regular Decision I deadline January 12, decision by February 26. Regular Decision II deadline March 2, decision by April 12. Binding admits are "required to enroll within 10 days of receiving their admissions decision". — [Minerva Admissions](https://www.minerva.edu/undergraduate/admissions/) **[fetched; the page names no class year]**
- "All admitted students are required to pay the Enrollment Deposit by May 1, 2027, to secure their place at Minerva." — [Minerva Admit Welcome](https://www.minerva.edu/admit-welcome/) (as quoted in ATLAS's `data/catalog/admissions.json`)
- Admitted Students Days: March 20 and April 17, 2027, San Francisco. — [Minerva Admitted Students Day](https://www.minerva.edu/admitted-students-day/) **[fetched]**
- Minerva's academic calendar (from ATLAS's own data): fall semester ends Dec 18, 2026; Spring Elevation Jan 8, 2027; spring semester starts Jan 11; spring course drop deadline Feb 5; spring break Feb 15. — repository `data/catalog/calendar.json` (Minerva 2026-27 academic calendar)
- Encoura/Eduventures survey work: "nearly half of all admitted students say they decided where to enroll by March" without having paid deposits, and about 14% decide after May 1. — [Encoura: When students choose enrollment](https://encoura.org/resources/wake-up-call/when-students-choose-enrollment) **[search summary; 2019-era data]**
- Yale Bluebook reached about 3,500 users in the first weeks of the January shopping period and 85% of one class. — [Yale Daily News, 2012](https://yaledailynews.com/blog/2012/01/12/students-flock-to-yale-bluebook-site/) **[search summary]**

### Inferences
- **Do not launch on Dec 18.** Decision day is emotional, and half the audience (deferred or rejected applicants) gains nothing from a planner that day. A launch then would also fall in Minerva's own end-of-semester crunch (fall semester ends Dec 18).
- **EA admits are a small, real first audience in late December.** Binding EA admits must enroll within 10 days, so cost and plan tools matter to them right away. They arrive through admitted-class group chats, which only a current member can reach.
- **For RD I applicants, Jan 1 to Jan 12 is a crunch.** ATLAS's applicant tools (Deadlines, Minerva's answers) fit, but the "never overwhelm applicants" value argues for being findable, not pushed: Search Console and sitemap, plus Minerva's own workshops, which ATLAS should not compete with.
- **The window with the most decision weight is Feb 26 to May 1** (RD I admits, then RD II admits on Apr 12, Admitted Students Days on Mar 20 and Apr 17). ATLAS's Decide and Plan tools (compare plans, four-year cost, pathways) serve exactly the "decided by March, deposit by May 1" period. So the main announcement should land by about Feb 26, with the second usability round done before it.
- **For first-year Minervans, the moment is Jan 8 to Feb 5** (Elevation, term start, drop deadline), the closest analogue to Yale's shopping period. That makes January the best month for the student-facing soft launch and the first usability round.

### Gaps
- No evidence on search interest over time for "Minerva University" (Google Trends could not be fetched), so the size of each window is unknown.
- The Encoura figures are about US admitted students generally, from around 2019. Nothing specific to Minerva's international pool was found.
- No evidence that launching earlier or later changes a student tool's eventual reach. The inferences above rest on audience need, not measured reach.

---

## 6. The ordered launch and feedback plan for Dec 17, 2026 to mid-March 2027, with evidence and risks

### Takeaway
Launch in four steps that follow Minerva's calendar. First, close the three pre-launch gates while nobody has the link: organization and name, a private feedback route, and Search Console. Second, a January soft launch and first usability round with adult first-year Minervans. Third, the accuracy note to Minerva and a second usability round with admits and applicants, observing consent rules. Fourth, a main announcement through student relays by about Feb 26 (RD I decisions), with a Reddit post only after reading the subreddit's rules. Measure only what needs no collection: test findings, issue and mail counts, Minerva's corrections, and Search Console aggregates.

### Cited Findings
(The evidence for each step is cited in sections 1 to 5. These additional facts bear on ordering and risk.)
- GitHub does not redirect GitHub Pages sites when a repository is transferred: "we don't redirect GitHub Pages associated with the repository". — [GitHub docs source: transferring a repository](https://raw.githubusercontent.com/github/docs/main/content/repositories/creating-and-managing-repositories/transferring-a-repository.md) (carried from the earlier ATLAS report)
- In a public repository, scheduled workflows are disabled after 60 days without repository activity. ATLAS's monthly link-report pull request is its keep-alive (DECISIONS 065, 072). — [GitHub docs source](https://raw.githubusercontent.com/github/docs/main/content/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows.md) (carried from the earlier ATLAS report); repository `DECISIONS.md`

### Inferences: the plan

| Step | When | What | Who | Evidence (section) | Main risk if skipped |
|---|---|---|---|---|---|
| 0a | Now to Dec 31 | **Decide O7 before anyone gets the link.** Move the repository to a GitHub organization (a team or club name) and publish under the organization's `github.io` address, leaving a forwarding page at the old one. This also takes the owner's personal username out of every shared link, the sitemap and Search Console. | Owner | 1 (survival under organizations), 6 (no Pages redirect) | Every shared link carries the owner's personal name, breaking later; a single maintainer graduates (CourseTable, MiddCourses) |
| 0b | Now to Dec 31 | **Verify Search Console** (URL-prefix, HTML tag) on the final address and submit `sitemap.xml`, so aggregate data starts accumulating. | Owner, then agent adds the tag | 3 (aggregate, anonymized) | No reach signal at all; data history starts late |
| 0c | Now to Dec 31 | **Add a private feedback route (O9):** a `mailto:` to a team address beside the public issue link. Add the GitHub IP-logging line (O4). Owner writes and approves the words. | Owner (words), agent (build) | 3 | Applicants post personal details in public issues, or send nothing |
| 0d | Now to Dec 31 | **Settle the "official" signals:** the footer's "Minerva University AI Research Team" wording, and a dated written record of the logo permission's scope. | Owner | 4 (endorsement rule; permissions scoped and non-transferable) | Looks endorsed; CourseTable-style objection |
| 1 | Jan 2 to Jan 31 | **Soft launch to first-year Minervans** through a current student's own message in their class group, plus **usability round 1:** three to five adult first-years, 30-minute remote think-aloud, three tasks, same-day debrief, fixes shipped within a week. Owner also does the phone screen-reader run. | Owner and team; agent fixes | 1 (moment of need), 3 (Krug, NN/g), 5 (term start Jan 11, drop Feb 5) | Launching to applicants with untested flows |
| 2 | Jan 13 to Feb 10 | **Send the accuracy note to Minerva (O10)** after round 1's fixes and after the RD I deadline, when admissions is less busy. Ask for corrections, not endorsement. Promise not to say "checked by Minerva". | Owner | 4 | A correction or objection arrives after wide sharing |
| 3 | Feb 1 to Feb 25 | **Usability round 2: applicants and admits.** Three to five people aged 18 or over, or with written parental consent plus assent, no recording of minors, two team members present. Re-test the Applying, Cost and Decide tools. Read Search Console for the first time (pages, countries; queries will be sparse). | Owner and team | 3 (minors guidance) | Ethics breach with minors; decide-season tools untested |
| 4 | Feb 26 to Mar 17 | **Main announcement** timed to RD I decisions. Current students and admits share it in their own words in groups they belong to, using one owner-approved share sentence and no tracking links. Optionally, one disclosed post on r/MinervaUniversity after reading its rules or asking its moderators. A one-page "what ATLAS is and is not" for student relays before the Mar 20 Admitted Students Day (shared by students, not at Minerva's event). | Owner, student relays | 2 (channels, norms), 5 (decision window) | Spam removal or bans; appearing to recruit for Minerva |
| Ongoing | Monthly | **Learning log:** each month, a short dated entry with the issue and mail count, Minerva corrections, usability findings, Search Console pages and countries, and questions heard at Minerva's public Q&As. No individual data. | Owner | 3 | Feedback is anecdotal and lost |

**Risks, ranked**
1. **Owner's personal name spreads with the link.** The site lives under the owner's personal GitHub username. Every share multiplies it, and GitHub will not redirect Pages after a transfer. Mitigation: step 0a before any sharing.
2. **Looking endorsed.** The Minerva logo as install icon, plus a maker name containing "Minerva University", plus the possibility of Minerva corrections being read as approval. Mitigation: step 0d, keeping the logo out of announcement images, and the accuracy-note promise. Precedent: CourseTable's 2014 block.
3. **Testing with minors.** Consent rules vary (under-16 parental consent in UK guidance; some institutions require it for all under-18s). Mitigation: adults first; consent plus assent and no recording for minors; check Minerva's IRB if anything will be published.
4. **Public feedback exposes applicants.** GitHub issues are public and tied to accounts. Mitigation: the private mailto route, and the existing "do not post personal details" warning.
5. **Community norms.** Self-promotion limits on Reddit and relays that read as recruitment. Mitigation: student relays in their own words, one disclosed post, no DMs, no tracking.
6. **Overwhelming applicants during crunch.** Jan 1 to 12 and Feb 26 to Mar 2 are deadline periods. Mitigation: be findable (search) rather than pushed during deadlines.
7. **Single-maintainer decay after launch.** Mitigation: O7, and a named freshness owner and second writer before the summer re-read (June to August 2027).
8. **Low signal.** With no analytics, numbers will be small and noisy. Mitigation: treat usability findings as the primary evidence, as Krug and NN/g intend, and Search Console as a rough reach check only.

### Gaps
- Whether a GitHub organization name, the owner's anonymity wish and the logo permission can all be satisfied together depends on the owner's conversations with Minerva and the team. This cannot be resolved by research.
- Real channel sizes (group chats, the subreddit) are unknown, so no reach target can be set honestly.
- The three-month plan stops before the Apr 12 RD II decisions, the Apr 17 Admitted Students Day and the May 1 deposit. A second plan should cover March to May.
