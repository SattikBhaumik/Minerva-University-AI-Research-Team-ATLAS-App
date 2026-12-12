# Reach and platforms: languages, installability, discoverability, distribution, native apps

Research date: 2026-12-12. Network note: this session could not open web.dev, developer.mozilla.org, developers.google.com, hosted.weblate.org, crowdin.com or elijahumana.github.io (blocked by the session's network allowlist). Findings marked **[snippet]** come from search-engine summaries of those pages, not from the page itself, and should be re-checked on the primary page before being quoted. Apple's App Review Guidelines and the live ATLAS manifest were fetched directly.

Repo state checked first (local files, 2026-12-12):
- `manifest.json` (live copy at https://sattikbhaumik.github.io/Minerva-University-AI-Research-Team-ATLAS-App/manifest.json matches the repo): `name`, `short_name` "ATLAS", `start_url` "./", `scope` "./", `display` "standalone", `background_color` and `theme_color` "#FCFAF7", icons 192 any, 512 any, 512 maskable. **No `id`, no `description`, no `screenshots`, no `lang`/`dir`, no `categories`.**
- `index.html`: `lang="en"`, apple-touch-icon, `apple-mobile-web-app-*` metas, canonical, OG tags, `og:locale en_US`, JSON-LD `WebApplication` with `creator` = Organization "Minerva University AI Research Team".
- No `translate="no"` anywhere in `index.html` or `js/*.js` (grep count 0). Nine `Intl`/`toLocale*` uses in `js/`.
- `sitemap.xml` lists 12 `?view=` URLs (D6: `?view=` is canonical; `<view>/index.html` pages exist only for link previews and redirect). **No `robots.txt`** in the repo.
- Earlier report `reports/ATLAS finishing and launch priorities.md` already recommended low-cost i18n (lang, `translate="no"`, `Intl`, logical CSS) and listed translations, contacting Minerva and where to announce as owner decisions. Item 11 (low-cost i18n) is still listed as "still to build" in SCRATCHPAD.md.
- `android/` holds template scaffolding; PARITY.md section "0. Platform set" is still the template placeholder, so the platform decision is open.

---

## 1. Where do Minerva applicants come from, and which 2 to 5 languages would cover the most?

### Takeaway
No public source breaks Minerva applicants or students down by country or language; Minerva publishes only totals ("100+ countries", about 85% from outside the US) and its English-only application rule means every applicant already reads English. A language choice today would be a guess, so the evidence supports asking Minerva admissions for a regional breakdown and letting translation volunteers' demand decide, rather than picking languages now.

### Cited Findings
- Minerva's About page says its students come from 100+ countries. Source: [Minerva About](https://www.minerva.edu/about) **[snippet]**
- About 85% of students are from outside the US (Wikipedia, citing Minerva). Source: [Wikipedia: Minerva University](https://en.wikipedia.org/wiki/Minerva_University) **[snippet]**; conflicting third-party figures: one CollegeData listing gives 23.4% international for 2024-25 and another 87.4%. Source: [CollegeData](https://waf.collegedata.com/college-search/minerva-university/students) (recorded in the earlier ATLAS report; neither confirmed from a Common Data Set)
- 2024-25: 10,864 first-time undergraduate applications, 330 admitted (3.0%). Source: [xuanxiao.org institution profile](https://xuanxiao.org/en/universities/minerva-university) **[snippet, third-party aggregator]**
- Enrollment of 669 students in 2024. Source: [Data USA](https://datausa.io/profile/university/minerva-university) **[snippet]**
- Inaugural class (2015): nearly 11,000 applications from 160 countries; 111 students from 30 countries and territories, fewer than a quarter American; China, India and Vietnam named among the countries without counts. Source: [PR Newswire 2015](https://www.prnewswire.com/news-releases/minerva-schools-at-kgi-welcome-its-inaugural-class-300144551.html) **[snippet]**
- Minerva says it welcomes applicants from all countries; a third-party guide says there are no quotas by country of origin. Source: [Minerva Admissions](https://www.minerva.edu/undergraduate/admissions/) **[snippet]**
- Minerva requires English proficiency and says application Challenges must be done in English with no translation. Source: [Minerva admissions](https://www.minerva.edu/undergraduate/admissions/); [Minerva Challenges advice](https://www.minerva.edu/blog/application-challenges-advice) (cited in the earlier ATLAS report)
- A Crimson Education page advertises a Minerva webinar led by Minerva's head of admissions for East Asia and Oceania, aimed at a Japanese audience, which shows Minerva runs regional recruitment but not its size. Source: [Crimson Education webinar page](https://www.crimsoneducation.org/jp-en/campaign/210918-minerva-webinar) **[snippet]**
- A Korean wiki notes international schools in Korea offering the Minerva Baccalaureate (a recruiting pipeline signal, not a count). Source: [NamuWiki](https://en.namu.wiki/w/%EB%AF%B8%EB%84%A4%EB%A5%B4%EB%B0%94%20%EB%8C%80%ED%95%99%EA%B5%90) **[snippet]**
- No Minerva page in Chinese, Spanish or Portuguese was found; all admissions pages and events found are English. Source: search of minerva.edu, [Minerva Virtual Open House](https://apply.minerva.edu/register/voh-oct-2026) **[snippet]**

### Inferences
- Because the application itself is English-only, translation is a comfort and comprehension aid (especially for parents and for cost and visa reading), not an access requirement. That lowers the urgency and argues for the cheapest honest step first: make browser translation work well (section 2).
- Candidate languages, if the owner wants a hypothesis to test, are those with both a large global secondary-student population that applies to US colleges and a visible Minerva recruiting signal: Simplified Chinese, Spanish, Portuguese (Brazil), Korean, Vietnamese. This list is reasoning, not evidence; none of these has a sourced applicant count.
- Parents and sponsors are a plausible second audience who may read English less well than applicants; cost and deadline screens would matter most to them. Unverified.
- The best data source is Minerva itself: a courtesy note to admissions@minerva.edu (already proposed as an owner decision) could ask for the top applicant regions or languages, without asking for endorsement.

### Gaps
- No nationality or language breakdown of applicants, admits or enrolled students was found; Minerva's Common Data Set was not reached.
- The international share is contested (23.4% vs 85% vs 87.4%); do not print a figure.

---

## 2. Offering other languages honestly under a "no AI-written copy" rule

### Takeaway
Three honest routes exist, in rising cost: (a) make the reader's own browser translation work well (`translate="no"` on course codes, names and quotes' citations; real text nodes; `Intl` formatting), which is the reader's tool and not ATLAS content; (b) human volunteer translation of ATLAS's own small UI string set through Weblate or Crowdin's free open-source plans, labeled as volunteer translations; (c) never ship pre-generated machine translations, and never translate Minerva's quoted words as if they were Minerva's: keep the English quote as the source and, at most, show a labeled human translation beside it.

### Cited Findings
- W3C: the `translate` attribute tells translation tools not to translate content; W3C found all tested translation services honored `translate="no"` on elements, while handling of attribute values is inconsistent. Source: [W3C i18n: Using HTML's translate attribute](https://w3.org/International/questions/qa-translate-flag) (cited in the earlier ATLAS report)
- Weblate offers gratis hosting to eligible libre projects; the stated bar is publicly available source code in a supported repository and a license approved as libre by OSI or FSF; Weblate can also be self-hosted. Source: [Weblate libre news](https://weblate.org/news/archive/weblate-even-more-open-now/); [Hosted Weblate About](https://hosted.weblate.org/about/) **[snippet; primary hosting page blocked]**
- A review says Weblate's free Libre tier is limited to one project and public projects only. Source: [elest.io Weblate review](https://blog.elest.io/weblate-free-open-source-alternative-to-crowdin-lokalise/) **[snippet, secondary]**
- Crowdin's open-source request form lists: an OSI-approved license, publicly available source code, no commercial products related to the project, the requester is the project lead, and agreement to contribute translations to Crowdin's Global Translation Memory. Source: [Crowdin open-source setup request (CDN copy)](https://cdn.crowdin.com/page/open-source-project-setup-request); [Crowdin for open source](https://crowdin.com/product/for-open-source) **[snippet; crowdin.com blocked; pricing page wording ("non-profit projects") conflicts with the form copy]**
- Third-party sources disagree on Crowdin's free limits (unlimited for approved open source vs a 60K hosted words cap). Source: [costbench Crowdin free plan](https://costbench.com/software/localization/crowdin/free-plan/) **[snippet]**
- ATLAS is MIT-licensed (an OSI-approved license) in a public GitHub repository. Source: local `LICENSE` and `git remote` (https://github.com/SattikBhaumik/Minerva-University-AI-Research-Team-ATLAS-App)
- ATLAS currently has zero `translate="no"` markers; it has `lang="en"` and `og:locale en_US`. Source: local grep of `index.html` and `js/`

### Inferences
- ATLAS appears eligible for both Weblate Libre and Crowdin's open-source plan (MIT, public repo, no commercial product). Crowdin's condition that translations feed its Global Translation Memory, and both platforms' built-in machine-translation suggestions, are a risk for the no-AI rule: if used, the project should switch machine suggestions off and state in the contributor guide that machine output is not accepted. Weblate allows disabling machine translation per project (prior knowledge, not re-verified here).
- What to translate: only ATLAS's own UI strings (labels, buttons, `editorial.json`). Minerva's catalog text, handbook lines and FAQ answers are quotes; translating them would put words in Minerva's mouth. Options that keep quotes faithful: keep the English quote always visible and add an optional, labeled "volunteer translation, not Minerva's words" line under it; or leave quotes in English and rely on the reader's browser translation. The second costs nothing and keeps the source authoritative.
- Mark with `translate="no"`: course codes (CS110, AH144), program and concentration names, city names as Minerva spells them, the ATLAS name, and source citations; leave sentences translatable. This also prevents a browser translator from mangling codes that the prerequisite map and tracker depend on visually.
- Review burden: each language needs at least one translator and one second reviewer who reads English; with a few hundred UI strings this is small to start but becomes a maintenance duty every time `editorial.json` or a label changes. Untranslated new strings should fall back to English, never to machine output.
- Infrastructure cost for (b): ATLAS is no-build vanilla JS; it would need a string table (for example one JSON per locale) and a lookup function, plus a language switcher, which conflicts mildly with the "nothing that adds a sidebar item" standing rule. A footer link or a setting under Appearance avoids a new sidebar item.
- Cheapest sequence: ship (a) now; open a Weblate or Crowdin project only after real requests for a language arrive (via the Report an error channel), as the earlier report advised.

### Gaps
- Could not read Weblate's and Crowdin's primary eligibility pages; terms must be checked before applying.
- No evidence found on how well current browser translators (Chrome, Safari, Edge) handle `translate="no"` inside dynamically rendered views in 2026; worth a manual test.

---

## 3. PWA install quality in Chrome, Edge, Safari (iOS 26+, macOS)

### Takeaway
ATLAS's manifest meets the basic Chromium install bar (name, 192 and 512 icons, start_url, standalone display, HTTPS, service worker) and, on iOS 26+, any site added to the Home Screen opens as a web app by default. What it lacks is the richer install UI: no `screenshots`, no `description`, and no explicit `id`. Adding them is a small change that makes the Chrome and Edge install dialog show what ATLAS is before a person commits, which suits the "invite, do not push" stance.

### Cited Findings
- Chrome's Richer Install UI needs at least one screenshot for the matching form factor; `description` is recommended, not required; up to eight screenshots; each side 320 to 3,840 px; the long side at most 2.3 times the short side; screenshots of one form factor share an aspect ratio; JPEG or PNG only; `form_factor` "wide" for desktop, "narrow" for mobile; available from Chrome 94 on Android and Chrome 108 on desktop; sites with no screenshot keep the plain prompt. Source: [web.dev: How to add Richer Install UI](https://web.dev/articles/web-apps/richer-install-ui); [Chrome blog: Richer PWA installation UI](https://developer.chrome.com/blog/richer-pwa-installation) **[snippet; web.dev blocked]**
- Description is shown at the top of the dialog and truncated after about 7 lines (about 324 characters). Source: same sources **[snippet, single source]**
- iOS 26 and iPadOS 26: every site added to the Home Screen from Safari opens as a web app by default, with an "Open as Web App" toggle (on by default) to make a plain bookmark instead; previously this depended on the site's configuration. Source: [WebKit: News from WWDC25](https://webkit.org/?p=16993); [heise](https://heise.de/-10749652); [iDownloadBlog](https://www.idownloadblog.com/?p=1042117); [MacRumors Safari iOS 26 guide](https://www.macrumors.com/guide/ios-26-safari-features/) **[snippet]**
- WebKit Features in Safari 26.0. Source: [WebKit](https://webkit.org/?p=17333) **[snippet; not read in full]**
- Live ATLAS manifest: name/short_name ATLAS, start_url and scope "./", display standalone, theme and background #FCFAF7, icons 192, 512, 512 maskable; no id, description or screenshots. Source: [live manifest.json](https://sattikbhaumik.github.io/Minerva-University-AI-Research-Team-ATLAS-App/manifest.json) (fetched)

### Inferences
- Chromium install criteria (prior knowledge, not re-fetched because web.dev was blocked): `name` or `short_name`, icons of 192 and 512 px, `start_url`, `display` of fullscreen, standalone, minimal-ui or window-controls-overlay, `prefer_related_applications` not true, HTTPS, and some user engagement. Chrome dropped the offline fetch-handler requirement in 2023. ATLAS meets all of these.
- Add `"id": "./"` so the app's identity stays fixed if `start_url` ever changes (for example to `./?source=pwa`); without it Chrome derives the id from `start_url`, and changing it later would create a second installed app.
- Add `description` (Minerva-neutral, the existing meta description works and is not AI-written) and two to four `screenshots` per form factor: narrow (for example 750x1334) and wide (for example 1280x800) captured from the real app in the Terracotta look. These must be real screenshots, not mockups, which keeps faith with the "only essential words" rule.
- Add `lang: "en"` and `dir: "ltr"`, and consider `categories: ["education"]`. Low value but free.
- Safari macOS: since Safari 17 (macOS Sonoma) any site can be added to the Dock as a web app, using the manifest or apple-touch-icon (prior knowledge, not re-verified here). ATLAS already ships an apple-touch-icon.
- Safari storage: the earlier report noted Safari may delete script-written storage after 7 days without a visit, and that Home Screen web apps are treated differently. With iOS 26 making Home Screen installs web apps by default, a gentle "Add to Home Screen" hint is a real data-safety benefit for saved plans, not just a convenience.
- Firefox desktop does not install PWAs from the manifest in the same way (prior knowledge); nothing to do.

### Gaps
- Could not read web.dev's install-criteria page or MDN's "Making PWAs installable"; the criteria list above is from prior knowledge.
- No check was run of Chrome DevTools' "Application > Manifest" install warnings on the live site; the owner can do this in two minutes.

---

## 4. Discoverability: how applicants find tools like this, what Google needs, and the risk of appearing official

### Takeaway
Search basics are mostly in place (titles, descriptions, canonical, OG, sitemap, JSON-LD), but three gaps matter: the site cannot have an effective `robots.txt` because it is a project page under `sattikbhaumik.github.io/<repo>/`, the sitemap still needs to be submitted through a URL-prefix Search Console property (owner task), and the JSON-LD names the creator "Minerva University AI Research Team", which a search engine or reader could take as Minerva itself. Where applicants actually look (Reddit, Discord, ambassadors) could not be verified; another unofficial Minerva student app exists, which suggests a small, word-of-mouth ecosystem.

### Cited Findings
- robots.txt must sit at the root of each protocol and host; a file in a subdirectory is ignored. Source: [Google: How Google interprets the robots.txt specification](https://developers.google.com/search/reference/robots_txt); [Google: Create and submit a robots.txt file](https://support.google.com/webmasters/answer/40361) **[snippet]**
- Search Console: a URL-prefix property covers only URLs under the entered prefix; HTML file verification works for URL-prefix properties but not Domain properties; Search Console does not follow redirects when looking for the file. Source: [Google: Verify your site ownership](https://support.google.com/webmasters/answer/9008080); [Google: Add a website property](https://support.google.com/webmasters/answer/34592) **[snippet]**
- For github.io project sites, use a URL-prefix property with the full project URL and the HTML meta tag method, because you cannot verify the github.io domain. Source: [third-party guide: indexing GitHub Pages subdomain](https://simplearyan.github.io/blog/indexing-github-pages-subdomain) **[snippet, secondary]**
- Google's SoftwareApplication rich result requires `name`, `offers.price` (0 for free) and either `aggregateRating` or `review`. Source: [Google: Software app structured data](https://developers.google.com/search/docs/appearance/structured-data/software-app) **[snippet; exact English required list not confirmed]**
- Earlier ATLAS research: "MINERVA UNIVERSITY" is a registered word mark; nominative fair use favors no logo, no "official" wording and nothing suggesting sponsorship; Yale blocked the student tool CourseTable in 2014 before restoring access. Source: [Justia trademark](https://trademark.justia.com/883/88/minerva-88388525.html); [INTA](https://www.inta.org/?p=912); [Campus Technology](https://campustechnology.com/articles/2014/01/22/yale-admits-error-in-handling-student-site-takedown-stands-by-decision.aspx) (from `reports/ATLAS finishing and launch priorities.md`)
- Minerva founder Ben Nelson has done Reddit AMAs (2017), showing Reddit is a channel Minerva itself has used. Source: [Medium: Q&A with Minerva Founder Ben Nelson](https://medium.com/minerva-schools/q-a-with-minerva-founder-ben-nelson-5abaf7acfdf8) **[snippet]**
- Another unofficial Minerva student app exists on GitHub Pages ("minerva-app", resources page suggesting applicants contact current students via LinkedIn, events and info sessions). Source: [elijahumana.github.io/minerva-app](https://elijahumana.github.io/minerva-app/resources.html) **[snippet; page blocked, not verified]**
- Minerva's own events (Virtual Open House, admitted students days) include chats with current students. Source: [Minerva Virtual Open House](https://apply.minerva.edu/register/voh-oct-2026); [Virtual Admitted Students Day](https://apply.minerva.edu/register/m30-virtual-day-3) **[snippet]**

### Inferences
- robots.txt: a project page cannot serve `/robots.txt` at the host root (that belongs to the `sattikbhaumik.github.io` user site repo, if any). Absence means "crawl everything", which is fine. If the owner wants one, it has to live in a `SattikBhaumik/SattikBhaumik.github.io` repo. The `<link rel="sitemap">` in `index.html` is not a standard Google signal; the sitemap must be submitted in Search Console (already owner next action 3).
- Search Console verification: the HTML-file method should work at the project path; the meta tag in `index.html` is the documented safe route. Either is an owner task because it ties to the owner's Google account.
- Structured data: `WebApplication`/`SoftwareApplication` rich results need ratings or reviews ATLAS does not and should not have (inventing them would be fabricated). The JSON-LD is harmless as description but will not yield a rich result. Do not add fake ratings. Consider removing `offers` (it frames a free study tool as a product) and changing `creator`.
- Official-looking risk: the JSON-LD `creator` "Minerva University AI Research Team" is the single strongest "official" signal in machine-readable data, stronger than the "(unofficial)" in titles, because search engines and link previews may show the organization name without the title. Combined with Minerva logo icons (D5, permission stated by the owner), a reader could assume Minerva runs ATLAS. Options: rename the creator to the maker's name plus "student project, unofficial", or add `"description"` wording that carries "unofficial". This is an owner decision because the team name is the owner's.
- Per-screen pages (D6): the sitemap correctly lists `?view=` canonicals; Google can index query-string URLs, and the redirect pages carry matching canonicals. Risk: query-parameter URLs sometimes get treated as duplicates of the root; Search Console's Pages report will show whether the 12 views are indexed. Measure before changing.
- Channels, in order of fit with "never overwhelm applicants": current students and student ambassadors (they already talk to applicants at Minerva events), counselors at schools that offer the Minerva Baccalaureate, then Reddit or Discord posts the owner makes personally under each community's rules. The other unofficial Minerva app is a possible ally (cross-link or merge efforts) rather than competition.
- Search terms applicants likely use ("Minerva course catalog", "Minerva majors", "Minerva cost", "Minerva rotation cities") are dominated by minerva.edu; ATLAS should not try to outrank Minerva and should link to the source page on every fact, which it does.

### Gaps
- Could not verify any Minerva subreddit, Discord server, WhatsApp group or ambassador program size.
- No data on Google indexing of the 12 `?view=` URLs yet (needs Search Console).

---

## 5. Distribution to Minerva applicants and students

### Takeaway
With no analytics and no notifications, distribution depends on people who already talk to applicants: current students, ambassadors, counselors, and possibly Minerva admissions if a courtesy note leads to a link. The evidence supports relays plus search over cold outreach, and a share-friendly link preview (already built in D6).

### Cited Findings
- Minerva's published admissions contact is admissions@minerva.edu. Source: [Minerva FAQ](https://minerva.edu/faq) **[snippet]**
- Minerva runs a regional admissions team (head of admissions for East Asia and Oceania hosting webinars through Crimson Education). Source: [Crimson Education](https://www.crimsoneducation.org/jp-en/campaign/210918-minerva-webinar) **[snippet]**
- There is no application fee. Source: [Minerva FAQ](https://www.minerva.edu/faqs) **[snippet]**
- Earlier ATLAS research: contacting Minerva should ask for accuracy review and a link, not endorsement; analytics, even privacy-friendly ones, process visitor requests and sit badly with "never collect applicant data"; many applicants are 16 or 17. Source: [Plausible data policy](https://plausible.io/data-policy); [ICO children and UK GDPR](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/children-and-the-uk-gdpr/what-are-the-rules-about-an-iss-and-consent) (from `reports/ATLAS finishing and launch priorities.md`)

### Inferences
- A one-page "share ATLAS" kit for student relays (the link, the preview image, one sentence in the owner's words, the "unofficial" statement) is cheap and keeps the message consistent. Each per-screen link (for example `/cost/`) lets a relay answer a specific question with the right screen.
- Without analytics, the owner can still learn reach from Search Console impressions (aggregate, collected by Google from search, not from ATLAS) and from error reports. This fits the no-collection rule.
- Avoid campaign query strings (`?utm_...`) in shared links: they are tracking by another name and would also create duplicate URLs.

### Gaps
- Size and reach of Minerva's ambassador network unknown.
- Whether Minerva would link to an unofficial tool is unknown; no third-party tool listing on minerva.edu was found.

---

## 6. Native apps: would iOS, Android, Mac or TV serve this audience better than the installable web app?

### Takeaway
No. ATLAS's value is reading Minerva's catalog, planning, and saving plans locally; the installable web app already works offline, installs on iOS 26+ by default from the Home Screen, and on Chromium desktops and Android. Push notifications, the main native advantage, are ruled out by policy. A native wrapper adds store review cost, a likely Guideline 4.2 rejection risk, and a 4.1(c)/5.2.1 trademark risk from using Minerva's name and logo in the app name and icon. Recommend the platform set "web only", with iOS, Android, macOS and tvOS recorded as 🚫 with reasons in PARITY.md.

### Cited Findings
- Apple 4.2: "Your app should include features, content, and UI that elevate it beyond a repackaged website. If your app is not particularly useful, unique, or 'app-like,' it doesn't belong on the App Store.". Source: [Apple App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) (fetched)
- Apple 4.2.2: "Other than catalogs, apps shouldn't primarily be marketing materials, advertisements, web clippings, content aggregators, or a collection of links.". Source: [Apple App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) (fetched)
- Apple 4.1(c): "You cannot use another developer's icon, brand, or product name in your app's icon or name, without approval from the developer." 5.2.1: "Don't use protected third-party material such as trademarks ... without permission ... Apps should be submitted by the person or legal entity that owns or has licensed the intellectual property and other relevant rights.". Source: [Apple App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) (fetched)
- Apple 4.1(b): apps that impersonate other services violate the Developer Code of Conduct. Source: [Apple App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) (fetched)
- Developers report 4.2 rejections for apps "not sufficiently different from a mobile browsing experience", including some with native extras such as offline storage. Source: [Apple Developer Forums thread 785584](https://developer.apple.com/forums/thread/785584); [thread 829592 (PWA in WebView)](https://developer.apple.com/forums/thread/829592); [thread 859423](https://developer.apple.com/forums/thread/859423) **[snippet]**
- iOS 26 opens Home Screen sites as web apps by default. Source: [WebKit: News from WWDC25](https://webkit.org/?p=16993) **[snippet]**

### Inferences
- Offline: already met by `sw.js`; native adds nothing material.
- Notifications: the main reason to go native on iOS historically; ATLAS policy rejects them (per the caller). Deadline reminders already go through `.ics` export, which uses the person's own calendar and keeps agency with them.
- Store review cost: Apple Developer Program fee (99 USD per year) and Google Play's one-time 25 USD registration (prior knowledge, not re-verified), plus review cycles, privacy labels, age ratings (applicants are often 16 to 17), and a native rebuild of 13 tools. ATLAS's "one feature set, five platforms" template would multiply maintenance for every catalog refresh.
- Trademark: a store listing named for Minerva or using its logo needs documented permission under 4.1(c) and 5.2.1, and Apple asks that the app be submitted by the rights holder or licensee. The owner states the team has permission for the logo (D5); App Review would likely want written proof. The web app avoids this gate entirely.
- A thin WebView wrapper would very likely meet 4.2.2 ("web clippings, content aggregators") objections; a real native rebuild would pass but costs months for an audience that changes every year.
- Mac: Safari "Add to Dock" and Chromium install already give a windowed app. TV: ATLAS is planning and reading, not lean-back; the template itself says tvOS earns its place when content is lean-back, so tvOS is 🚫 by the template's own rule.
- Android TWA (Trusted Web Activity) is the one low-cost store route if Play presence is ever wanted (it ships the same web app); it still needs Digital Asset Links, a Play listing and the trademark question. Recommend deferring until there is evidence applicants search the Play Store for Minerva tools.
- Suggested PARITY.md "0. Platform set" text (owner to approve): lead and only platform: web (installable PWA). iOS/iPadOS 🚫 (Home Screen web app on iOS 26+ covers install and offline; Guideline 4.2/4.1(c) risk; notifications rejected by policy). Android 🚫 (Chrome install covers it; TWA possible later). macOS 🚫 (Safari Add to Dock / Chromium install). tvOS 🚫 (not lean-back content). Record as a DECISIONS.md entry with the owner's words.

### Gaps
- No user research on whether Minerva applicants prefer store apps over web apps; no evidence either way was found.
- Store fee amounts and Play's current new-developer testing requirements were not re-verified in this session.
