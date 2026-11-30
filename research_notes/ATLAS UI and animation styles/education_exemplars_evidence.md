# Education exemplars and the evidence on animation, polish and gamification in learning interfaces

Scope note for the report writer: research done 2026-11-30 with web search only. Direct page fetches to rive.app, blog.duolingo.com, blog.khanacademy.org and nngroup.com were refused by this session's network allowlist, so findings from those sites come from search-result summaries, not full-page reads. Facts drawn from background knowledge and not confirmed this session are kept out of "Cited Findings" and marked "[unverified]" in Inferences or Gaps. Evidence strength labels: **[META]** meta-analysis, **[STUDY]** single study, **[GUIDE]** expert/practitioner guidance, **[VENDOR]** company or vendor self-report, **[OPINION]** commentary.

## 1. Which education/learning/decision products have the best-regarded UI and motion, and what specifically makes them feel good?

### Takeaway
The products most praised for motion (Duolingo, Brilliant) use a single runtime-driven character/feedback system (Rive state machines) tied to learner actions, not decorative loops; the products most relevant to ATLAS (course planners like Stanford Carta, MIT Hydrant/CourseRoad, BigFuture) win on information design, not animation, and one of them (Carta) shows that the data you surface can change student behavior in unintended ways.

### Cited Findings

**Duolingo (character animation, celebrations)**
- Duolingo's own blog describes designing per-character mouth shapes (visemes) "true to the Duolingo aesthetic," with each character getting its own set reflecting its personality, then animating with separate states for body poses and mouths that run simultaneously. [VENDOR] — [Duolingo blog: World character visemes](https://blog.duolingo.com/world-character-visemes)
- Rive reports Duolingo uses Rive for phonetic lip-sync as its character animation "grew more game-like," and created a "creative technologist" role to bridge designers and engineers so animation ships as authored. [VENDOR] — [Rive blog: Creative technologists, Duolingo's solution to the designer-to-developer handoff](https://rive.app/blog/creative-technologists-duolingo-s-solution-to-the-designer-to-developer-handoff)
- Rive's case study on Duolingo's AI video-call character Lily frames Rive as "what you build in the editor is what ships in your product." [VENDOR] — [Rive blog: Duolingo's AI-powered video call brings Lily to life](https://rive.app/blog/duolingo-s-ai-powered-video-call-brings-lily-to-life)
- Third-party write-ups claim 20+ distinct mouth shapes per Duolingo character; these posts are marketing by a freelance Rive animator. [OPINION, low reliability] — [DEV Community: How Duolingo uses Rive](https://dev.to/uianimation/how-duolingo-uses-rive-for-their-character-animation-and-how-you-can-build-a-similar-rive-mascot-5d19)
- Duolingo's streak is explicitly built on habit research and loss aversion; Duolingo reports learners who reach a 7-day streak are 3.6x more likely to complete their course (company figure, correlational, not independent). [VENDOR] — [Duolingo blog: How the streak builds habit](https://blog.duolingo.com/how-duolingo-streak-builds-habit)

**Brilliant.org (interactive lessons)**
- Brilliant redesigned its game mechanics in early 2023; before that it used a mix of Lottie, After Effects and native code. An engineer compared Rive vs Lottie and Rive won "from both engineering and design perspectives," reducing "duplicative creative effort" for illustrators. [VENDOR] — [Rive blog: How Brilliant.org motivates learners with Rive animations](https://rive.app/blog/how-brilliant-org-motivates-learners-with-rive-animations)
- Brilliant built its math/coding tutor character "Koji" in Rive (first-person account by the Brilliant team). [VENDOR] — [Rive blog: Brilliant builds its math and coding tutor character with Rive](https://rive.app/blog/brilliant-builds-its-math-and-coding-tutor-character-with-rive)
- Agency ustwo worked with Brilliant to make learning "more engaging by combining UX with game design principles," producing reference designs. [VENDOR] — [ustwo: Brilliant case study](https://ustwo.com/work/brilliant)
- Brilliant's own pedagogy page frames lessons around interactive problem solving ("learn by doing") rather than video. [VENDOR] — [Brilliant: How Brilliant teaches math](https://brilliant.org/resources/choosing-brilliant/how-brilliant-teaches-math/)

**Khan Academy (Wonder Blocks design system)**
- Wonder Blocks is Khan Academy's open-source (MIT) React design system; contributors must update the Wonder Blocks Figma project before proposing design changes (design source of truth precedes code). [VENDOR] — [GitHub: Khan/wonder-blocks](https://www.github.com/Khan/wonder-blocks)
- Khan's color tokens are split into three domains: Core, Learning, and Component; Core tokens power most components, and a separate "Learning" domain carries learning-specific meaning. [VENDOR] — [Khan Academy blog: How we rebuilt Khan Academy's color system](https://blog.khanacademy.org/how-we-rebuilt-khan-academys-color-system-from-the-ground-up)
- Engineers estimate they build roughly 20% faster with Wonder Blocks. [VENDOR] — [designsystems.com (Figma): About Wonder Blocks](https://www.designsystems.com/about-wonder-blocks-khan-academys-design-system-and-the-story-behind-it/)

**Course planners (closest analogs to ATLAS)**
- MIT Hydrant is a student-built semester planner maintained by SIPB (MIT's volunteer student computing group), used by undergrads and grad students; code is public under GPLv3. Sibling tools: CourseRoad (four-year planner, SIPB) and CSAIL's Course Pickr. — [GitHub: sipb/hydrant](https://github.com/sipb/hydrant); [GitHub: sipb/courseroad2](https://github.com/sipb/courseroad2); [MIT Libraries: Course Catalogue Pickr](https://libraries.mit.edu/news/course-catalogue-pickr/633/)
- Plan Northwestern, built by an undergraduate from public catalog data, is another student-made planner. — [Northwestern McCormick news, 2022](https://www.mccormick.northwestern.edu/news/articles/2022/02/undergraduate-launches-course-planning-web-application/)
- Stanford Carta (launched 2016, Stanford Pathways Lab) aggregates student evaluations and 15 years of registrar records; course pages show grade distributions, hours per week, number of drops, when/why students took the course, and evaluations. — [Stanford Magazine: Choosing classes with a little help from big data](https://stanfordmag.org/contents/choosing-classes-with-a-little-help-from-big-data); [Stanford Daily 2016](https://stanforddaily.com/2016/11/27/carta-helps-students-plan-stanford-pathways/); [Stanford Pathways: Carta platform](https://pathways.stanford.edu/project/carta-platform/)
- A Stanford study found students who saw grade distributions on Carta had slightly lower GPAs; grade distributions were removed in 2020 and remained suspended (Faculty Senate controls access). [STUDY, as reported by student press] — [Stanford Daily: CARTA use leads to lower grades](https://stanforddaily.com/?p=1142013); [Stanford Daily: Carta removes performance feature](https://stanforddaily.com/2020/05/04/carta-removes-performance-feature-following-grading-policy-changes/); [Stanford Report: Knowing previous students' grades affects GPA](https://news.stanford.edu/?p=20761)

**College/career finders**
- College Board's BigFuture offers career search across roughly 1,000 careers by interest, with "personalized career exploration tools" using interests, skills and local labor-market data, developed with Jobs for the Future (from 2022); SAT score reports now include "Career Insights" linking to BigFuture. [VENDOR] — [College Board: BigFuture Reimagined](https://allaccess.collegeboard.org/bigfuture-reimagined); [BigFuture: Student career pathways](https://bigfuture.collegeboard.org/explore-careers/student-career-pathways); [JFF partnership](https://jff.org/college-board-and-jobs-for-the-future-partner-to-support-learners-to-create-a-big-future)
- College Board reports "early insights" that its career tools increase students' "hope, motivation, and excitement" (self-reported, not a formal evaluation). [VENDOR] — [College Board: Study confirms positive impact on student attitudes about careers](https://allaccess.collegeboard.org/study-confirms-positive-impact-student-attitudes-about-careers-bigfuture)
- A College Board forum piece pitches "a healthier way to plan for college," i.e., positioning the tool against stress. [VENDOR] — [College Board: Healthier way to plan college, 5 ideas](https://allaccess.collegeboard.org/healthier-way-plan-college-5-ideas-bigfuture)

**Apple Swift Playgrounds**
- Apple's core interaction pattern: code on the left, results rendered instantly on the right; complete set of Apple-designed lessons; no prior coding experience required. [VENDOR] — [Apple: Swift Playgrounds](https://www.apple.com/uk/swift/playgrounds/)

### Inferences
- The common thread in the praised motion work (Duolingo, Brilliant) is **state-driven, event-triggered animation**: a character or element reacts to what the learner just did (correct, wrong, finished). For ATLAS, the transferable lesson is not "add a mascot," but "motion only responds to a learner action and reports a state change" (a card arriving after a tab pick, a prerequisite turning satisfied). Rive itself is a runtime dependency (WASM/JS) that may be heavy for mid-range Android and a no-framework site; CSS transitions plus the Web Animations API cover the same feedback role.
- Swift Playgrounds' "action left, immediate consequence right" is the strongest analog to ATLAS's "pick a tab, a new card appears below": the value comes from immediacy and visible cause-effect, not from flourish.
- Carta is the most important cautionary exemplar for ATLAS: surfacing a single optimizable number (grade distribution) shifted student choices toward that metric. ATLAS's cost/deadline and comparison views should be similarly wary of reducing pathway choice to one ranked number.
- Khan's split of a "Learning" color domain from Core/Component maps cleanly onto the project's existing rule that semantic colors carry content meaning only (Decision 012 in AGENTS.md).
- [unverified, background knowledge] Hydrant's interface is dense and utilitarian (sortable class table, weekly calendar grid, hover to preview a class's slots on the calendar before adding). Berkeleytime offers grade-distribution and enrollment charts with side-by-side course comparison. Coursera, Notion, Common App and Roadtrip Nation were not researched this session (see Gaps).

### Gaps
- Could not fetch full Rive/Duolingo/Khan/NN/g pages (network allowlist); concrete details like celebration timings, easing curves, file sizes, and A/B results for Duolingo's lesson-complete animations are not confirmed.
- No sources found this session for Berkeleytime, Coursera's design system, Notion's onboarding/empty states, Common App, Roadtrip Nation (Roadmap), or Minerva University's own site; whether Swift Playgrounds won an Apple Design Award (background memory says 2017) is unconfirmed.
- No independent (non-vendor) evaluation found of any exemplar's animation affecting learning outcomes.

## 2. What does learning science say about animation and visual design in learning interfaces?

### Takeaway
Animation beats static pictures only modestly on average (g about 0.23 to d 0.37) and mainly when the content is itself about change (motion, procedures, sequences); decorative or "seductive" additions reliably hurt learning, while signaling (cues that direct attention to what matters) reliably helps.

### Cited Findings
- **Tversky, Morrison & Bétrancourt (2002), "Animation: can it facilitate?"** Good graphics follow the Congruence principle (structure of the graphic matches the content) and the Apprehension principle (readily perceived and understood). Animations often violate Apprehension because people conceive of events as discrete steps, and continuous motion is too fast or complex to perceive. Many studies showing animation benefits had confounds (animations carried more information or interactivity than the static comparison). Animation may help for "real time reorientations in time and space," and judicious interactivity (pause, replay, control) may overcome its disadvantages. [Foundational review] — [Tversky et al. 2002, PDF (Stanford HCI)](https://hci.stanford.edu/courses/cs448b/papers/Tversky_AnimationFacilitate_IJHCS02.pdf); [alt copy, UW](https://faculty.washington.edu/aragon/classes/hcde411/w13/readings/Tversky_AnimationFacilitate_IJHCS02.pdf)
- **Höffler & Leutner (2007)** [META]: 26 studies, 76 comparisons, overall d = 0.37 (95% CI 0.25–0.49) favoring animation. Effects larger when animation is representational (depicts the topic) rather than decorational (d = 0.40), when highly realistic/video-based (d = 0.76), and for procedural-motor knowledge (d = 1.06). — [Leibniz IPN record](https://www.leibniz-ipn.de/en/research/publications/instructional-animation-versus-static-pictures-a-meta-analysis); [PDF](https://wikicap.ulb.be/images/e/ef/Hoffler_Leutner_2007.pdf)
- **Berney & Bétrancourt (2016)**, Computers & Education 101:150–167 [META]: overall Hedges's g = 0.226 (95% CI 0.12–0.33) favoring animation; smaller than 2007 partly because more comparisons favored static graphics (10% vs 2.6%). — [Univ. of Geneva archive](https://archive-ouverte.unige.ch/unige:92234); [EARLI 2016 paper](https://tecfa.unige.ch/perso/sandra/pdf/Earli2016_berney_betrancourt_FINAL.pdf)
- **Castro-Alonso et al. (2019)** [META]: 46 studies, overall g+ = 0.23 for dynamic over static visualizations. — [Educational Psychology Review, Springer](https://link.springer.com/article/10.1007/s10648-019-09469-1)
- **Ploetzner et al. (2021)** [META reanalysis] recoded Berney & Bétrancourt's data by whether learners had to grasp the specifics of change: animation helped for simple (g = 0.340) and more for complex (g = 0.647) features of change. — [Instructional Science, Springer](https://link.springer.com/article/10.1007/s11251-021-09541-w)
- **Seductive details / coherence principle — Sundararajan & Adesope (2020)**, Educational Psychology Review 32(3):707–734 [META]: 58 studies, 7,500+ students; learners given interesting-but-irrelevant material scored lower. Harm larger on paper than digital and in some subjects (social studies, natural sciences). Only cognitive outcomes measured; possible emotional benefits unexamined. — [WSU news release](https://news.wsu.edu/press-release/2020/03/19/seductive-details-inhibit-learning/); [WSU repository record](https://rex.libraries.wsu.edu/esploro/outputs/journalArticle/Keep-it-Coherent-A-Meta-Analysis-of/99900601155501842); [e-teaching.org summary](https://www.e-teaching.org/materialien/literatur/sundararajan-adesope-2020)
- A 2026 meta-analysis (50 studies, 20,883 students, MASEM) also reports a small negative seductive-details effect attributed to extraneous cognitive load (seen only as a search snippet; not verified). — [EurekAlert](https://www.eurekalert.org/news-releases/1127304)
- **Signaling — Alpizar, Adesope & Wong (2020)** [META]: 29 experiments, 2,726 participants, d = .38 for signaling (cues, highlighting, arrows, headings), with benefits clearest in high-quality studies controlling prior knowledge. — [WSU record: A meta-analysis of signaling principle in multimedia learning environments](https://rex.libraries.wsu.edu/esploro/outputs/journalArticle/A-meta-analysis-of-signaling-principle-in/99900601052901842)
- **NN/g on UI motion** [GUIDE]: motion is most appropriate as subtle feedback for microinteractions and to help users build mental models of state changes and navigation, not for delight or entertainment; use with restraint. — [NN/g: The role of animation and motion in UX](https://www.nngroup.com/articles/animation-purpose-ux/)
- **NN/g on duration** [GUIDE]: 100–500 ms generally; ~100 ms for simple feedback (checkbox, toggle); ~200–300 ms for larger changes like opening a modal; animations are far more often too long than too short. — [NN/g: Executing UX animations: duration and motion characteristics](https://nngroup.com/articles/animation-duration)

### Inferences
- For ATLAS, the evidence supports motion that (a) shows a change of state or place (a new card entering below the tab that caused it, a course moving from "planned" to "done," a prerequisite edge lighting when satisfied) and (b) signals where to look next. This is Tversky's "reorientation in space" case and the signaling principle. It does not support ambient, looping, or decorative motion (confetti, bouncing mascots, parallax heroes), which falls under seductive details/extraneous load.
- The Apprehension principle argues for stepwise reveal (one card at a time, user-paced) over continuous auto-playing sequences, which matches ATLAS's "pick a tab, a new card appears" pattern. User control (no autoplay; user triggers each step) is what Tversky et al. say rescues animation.
- Effect sizes are small and mostly from lab studies of explanatory animations (mechanics, biology), not UI transitions in decision tools; extrapolation to ATLAS is reasonable in direction, not magnitude.
- [unverified, background knowledge] Mayer's Cambridge Handbook of Multimedia Learning lists coherence, signaling, redundancy, spatial contiguity, temporal contiguity, segmenting, pre-training and modality principles; "segmenting" (learner-paced chunks) is the principle closest to ATLAS's card-by-card flow. WCAG 2.1 SC 2.3.3 (Animation from Interactions, AAA) and the CSS `prefers-reduced-motion` media query are the standard accessibility hooks for disabling non-essential motion.

### Gaps
- Did not retrieve the Schneider, Beege, Nebel & Rey (2018) signaling meta-analysis (Educational Research Review) details; cited Alpizar et al. 2020 instead.
- Did not retrieve primary text of Mayer's handbook or Sweller's cognitive load theory sources this session.
- No study found that directly tests UI transition animation (as opposed to instructional animation) on comprehension or decision quality in planning tools.

## 3. When do gamification, celebratory feedback and streaks help or hurt learners?

### Takeaway
Gamification shows small-to-moderate average gains in meta-analysis, but effects are fragile, design-dependent, and can undermine intrinsic motivation when rewards are layered onto already meaningful tasks; streaks work through loss aversion, and critics argue they can decouple "showing up" from learning.

### Cited Findings
- **Sailer & Homner (2020)**, Educational Psychology Review 32:77–112 [META]: cognitive g = .49 (95% CI .30–.69, k = 19, N = 1,686), motivational g = .36 (k = 16, N = 2,246), behavioral effects also positive. Only the cognitive effect held in high-rigor studies; motivational and behavioral effects were less stable. Game fiction and combining competition with collaboration helped behavioral outcomes. Authors: it remains unclear which factors make gamification work. — [Springer](https://link.springer.com/article/10.1007/s10648-019-09498-w); [open PDF, Univ. Augsburg](https://opus.bibliothek.uni-augsburg.de/opus4/files/109056/109056.pdf)
- Another meta-analysis of gamification in educational settings (2023) exists in PMC for cross-checking (not read in detail). — [PMC10591086](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10591086/)
- **Hanus & Fox (2015)**, Computers & Education 80:152–161 [STUDY]: 71 students over a 16-week semester; the gamified course (badges, leaderboards) showed lower intrinsic motivation, satisfaction, empowerment, and lower final exam scores than the non-gamified course. Authors linked this to research that rewards for already interesting tasks undermine intrinsic motivation. — [dblp record](https://dblp.org/rec/journals/ce/HanusF15); [summary in citing paper, PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC8916940)
- Mekler et al. (reported in secondary summaries): points, levels and leaderboards increased performance but had no effect on competence, autonomy or intrinsic motivation. [STUDY, secondary] — [UCLA SMHP resource PDF](https://www.smhp.psych.ucla.edu/pdfdocs/gamil.pdf)
- **Streak critiques** [OPINION]: The Decision Lab ("Streak Creep") argues streaks persist because "breaking it feels like losing something I've already invested in," not because learning became irresistible, and can crowd out intrinsic motivation. — [The Decision Lab: Streak Creep](https://thedecisionlab.com/insights/consumer-insights/streak-creep-the-perils-of-too-much-gamification)
- Speed-running easy lessons to protect a streak "activates the retention mechanism without the learning." [OPINION] — [DEV Community: Why Duolingo's gamification works and when it doesn't](https://dev.to/pocket_linguist/why-duolingos-gamification-works-and-when-it-doesnt-1d4)
- Deceptive Patterns (Harry Brignull's catalogue) lists Duolingo's paid streak repair as a reader-submitted example. [OPINION] — [deceptive.design](https://deceptive.design/articles/when-a-user-uses-duolingo-on-a-series-of-consecutive-days-this-is-called-a-streak-if-users-miss-a-day-they-can-pay-to-repair-it)
- Parent-facing guidance describes streak anxiety in children and frames it as a dark pattern. [OPINION] — [Screenwise: Managing Duolingo streaks](https://screenwiseapp.com/guides/managing-duolingo-streaks-when-gamification-becomes-stressful)
- Counterpoint: UX Magazine argues Duolingo's success is not built on dark patterns and that making streaks easier to keep increased long-term engagement (learning-outcome claim asserted, not cited). [OPINION] — [UX Magazine](https://uxmag.com/articles/the-psychology-of-hot-streak-game-design)
- Duolingo openly cites loss aversion as the mechanism and reports the 7-day/3.6x completion correlation. [VENDOR] — [Duolingo blog](https://blog.duolingo.com/how-duolingo-streak-builds-habit)

### Inferences
- ATLAS's task (choosing a degree pathway, planning courses) is already intrinsically meaningful to an applicant, which is exactly the condition Hanus & Fox flag where extrinsic rewards risk undermining motivation. Points, badges, streaks or leaderboards have weak justification here.
- A one-time, quiet acknowledgment of a real milestone (e.g., "your plan now meets all prerequisites") is informational feedback, not a reward, and is consistent with the evidence; confetti for clicking a tab is a reward for activity, not for thinking.
- No independent study links streaks to learning outcomes; the main pro-streak evidence is Duolingo's own correlational retention figure, which measures persistence, not learning.

### Gaps
- No controlled study found isolating celebratory animation (confetti, mascot cheers) effects on learning or on decision quality.
- No study found on gamification specifically in college advising or course-planning tools.

## 4. What does the evidence say about aesthetics, polish and trust/credibility?

### Takeaway
Visual design strongly shapes first-impression credibility and perceived usability, but it forgives only small problems; polish raises trust whether or not it is earned, which is a responsibility for an advising tool.

### Cited Findings
- **Kurosu & Kashimura (1995), CHI "Apparent usability vs. inherent usability"** [STUDY]: 26 ATM layouts, 252 participants; aesthetic ratings correlated more strongly with perceived ease of use than with actual ease of use. — [Laws of UX](https://lawsofux.com/aesthetic-usability-effect/); [Pratt IxD summary](https://ixd.prattsi.org/2018/02/5403/)
- **NN/g on the aesthetic-usability effect** [GUIDE]: attractive design makes people overlook or forgive minor usability problems, but not large ones; users lose patience when function is sacrificed for looks; participants may praise a design while struggling with it, so watch behavior, not opinions. Cites Kurosu & Kashimura and Don Norman's Emotional Design (2004). — [NN/g: The aesthetic-usability effect](https://www.nngroup.com/articles/aesthetic-usability-effect/)
- **Stanford Web Credibility Project, Fogg et al. (report dated Oct 2002, often cited as 2003)** [STUDY, large]: 2,684 participants evaluated 100 live sites across 10 categories; "design look" appeared in 46.1% of credibility comments (most of any category), then information design/structure 28.5%, information focus 25.1%. Design look mattered most for finance sites (54.6%) and less for health sites. — [Consumer Reports advocacy: How do people evaluate a web site's credibility?](https://advocacy.consumerreports.org/research/how-do-people-evaluate-a-web-sites-credibility); [Wikipedia: Stanford Web Credibility Project](https://en.wikipedia.org/wiki/Stanford_Web_Credibility_Project)

### Inferences
- For teenage applicants judging an unofficial tool about Minerva, look-and-feel will drive the first credibility judgment. Clean, consistent, calm visual design is justified on trust grounds, not "delight" grounds. Since polish raises trust regardless of accuracy, ATLAS's visible sourcing and "last checked" dates matter more as the design gets more polished.
- Finance-category sites showed the highest design sensitivity in Fogg's study; ATLAS's cost and deadline views are the most trust-sensitive surfaces and deserve the most careful typography and number layout.
- The NN/g caveat (people praise looks while struggling) argues for observing real users on real phones rather than collecting "do you like it" feedback, consistent with the project's "owner plays, agent never tests" rule.

### Gaps
- No recent (last 10 years) peer-reviewed studies on credibility of educational or government sites were retrieved this session; Lindgaard et al. (2006, 50 ms first impressions) and Robins & Holmes (2008) are relevant classics not verified here.
- No data found on how 16–19-year-olds specifically judge credibility of college-information tools.

## 5. Which patterns are dark patterns or "engagement for its own sake" for an advising tool aimed at teenagers, and what do critics say?

### Takeaway
Child-rights and design-ethics critics name streaks, variable rewards, limited-time pressure and "extended use" features as persuasive design that harms young users; for a no-account advising tool these patterns have no legitimate function and conflict with ATLAS's agency values.

### Cited Findings
- **5Rights Foundation, "Disrupted Childhood: The Cost of Persuasive Design" (2018, updated 2023)** [ADVOCACY REPORT]: catalogs persuasive design features ("dark patterns," "reward loops," "captology," "sticky," "dwell features," "extended use strategies") common in children's products, links them to sleep deprivation, low self-esteem, social aggression and relationship harm, says the most common attention-monopolizing features have changed little since 2018, and calls for age-appropriate design standards rather than putting responsibility on children and parents. — [5Rights: Disrupted Childhood 2023 (PDF)](https://5rightsfoundation.com/uploads/Disrupted-Childhood-2023-v2.pdf); [EU Better Internet for Kids summary](https://better-internet-for-kids.europa.eu/en/knowledge-hub/stakeholder-policy-contributions/disrupted-childhood-cost-persuasive-design)
- 5Rights research (Ofcom-based) lists "streak-based rewards for repeated or daily use" as a social-influence mechanism and "limited-time rewards and artificial scarcity" as impulsive features linked to financial harm. — [5Rights: New research reveals how children face financial harm online](https://5rightsfoundation.com/new-research-reveals-how-children-face-financial-harm-online/)
- The UK Age Appropriate Design Code (cited in the report) has influenced other jurisdictions, including the California Age-Appropriate Design Code. — [5Rights Disrupted Childhood 2023](https://5rightsfoundation.com/uploads/Disrupted-Childhood-2023-v2.pdf)
- Academic work describes mobile-game reward mechanics as a "variable-rewards schedule approach" designed to keep users "active and hooked." — [arXiv: Mind the Dark, deceptive design awareness for children (2025)](https://arxiv.org/pdf/2506.23017)
- Streak repair for payment and loss-aversion streaks are criticized as coercive (see section 3). — [deceptive.design](https://deceptive.design/articles/when-a-user-uses-duolingo-on-a-series-of-consecutive-days-this-is-called-a-streak-if-users-miss-a-day-they-can-pay-to-repair-it); [The Decision Lab](https://thedecisionlab.com/insights/consumer-insights/streak-creep-the-perils-of-too-much-gamification)
- Carta's grade-distribution effect shows a decision tool can steer students toward an easy-to-optimize metric (lower GPA among viewers; feature suspended). — [Stanford Daily](https://stanforddaily.com/?p=1142013)
- NN/g: motion is for feedback and mental models, not entertainment. [GUIDE] — [NN/g](https://www.nngroup.com/articles/animation-purpose-ux/)

### Inferences
Patterns to avoid in ATLAS, with reason:
- **Streaks, daily-visit counters, "come back" nudges**: loss-aversion mechanics; ATLAS has no accounts and no reason to want daily return; named by 5Rights.
- **Variable/random rewards** (surprise badges, random celebratory messages): reward-loop mechanics; no informational value.
- **Confetti or full-screen celebrations for routine actions** (picking a tab, adding a course): seductive detail and extrinsic reward on an intrinsically meaningful task (Hanus & Fox risk); reserve any acknowledgment for real, user-meaningful states and keep it quiet and brief.
- **Countdown urgency on deadlines styled as pressure** (pulsing red timers): artificial scarcity framing; show deadlines factually with dates.
- **Progress bars implying "completion" of an exploration** ("Profile 60% complete"): pushes finishing over thinking; a pathway explorer has no single correct end.
- **Ranked "best pathway" scores or single-number comparisons**: Carta-style metric steering.
- **Mascot reactions that praise or scold choices**: implies judgment of a personal decision; conflicts with "propose, don't decide."
Patterns supported by the evidence: brief (100–300 ms) transitions that show where a new card came from; signaling of the next relevant element; state-change feedback on prerequisites; user-paced, segmented reveal; honoring `prefers-reduced-motion` [unverified spec detail, see Gaps of section 2]; calm, consistent visual design for credibility.

### Gaps
- No peer-reviewed study found directly on dark patterns in college-admissions or advising tools.
- Did not retrieve Center for Humane Technology, Brignull's book, or the FTC/EU dark-pattern reports this session; 5Rights is the main authority cited.
- Teen-specific evidence on celebration animations (as distinct from social media reward loops) was not found.
