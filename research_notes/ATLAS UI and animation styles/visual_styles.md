# Visual UI design styles (2025-2026) and their fit for ATLAS

Research date: 2026-11-30. Scope: visual styles only (motion is covered elsewhere).

**Method note for the report writer.** Web search worked, but direct page fetches were blocked
for `nngroup.com` and `design.google` in this session. So the NN/g and Google research claims
below come from search-result excerpts and secondary coverage, not from reading the
original pages. The URLs point at the primary pages where one exists, so a human can check
the exact wording. Most "trend report" material for 2026 is agency and vendor blogging. I
found no standalone 2026 trend report PDF from Figma, Webflow, Framer or Adobe, only their
blog and resource pages. Exemplar sites listed under "Inferences" are my own picks of
well-known products that show the pattern. They are illustrations, not cited findings, and
are not suggestions to copy any product's look.

ATLAS baseline (from `design-tokens.json` in this repo): system fonts, one muted slate-blue
primary (`#3F5E78` light / `#A7BFD6` dark), neutral surfaces, cards and a sidebar, light and
dark themes. The tokens file itself calls these values the template's "PLACEHOLDER look".

---

## Which styles are current and well-documented in 2025-2026, and what defines each?

### Takeaway
2025-2026 has two flagship platform languages: Apple's Liquid Glass (June 2025) and Google's
Material 3 Expressive (May 2025). Around them sits a web-trend layer: bento grids,
neo-brutalism, the dark "Linear" SaaS look, an editorial serif revival, saturated "dopamine"
color, and selective tactile or skeuomorphic touches. Neumorphism and claymorphism are
documented but niche. The loudest 2026 meta-trend is a reaction against generic,
AI-template sameness ("polished is the new generic").

### Cited Findings

**1. Liquid Glass (Apple, 2025) and glassmorphism in general**
- Glassmorphism is a style that "uses different levels of translucency to create depth and contrast between foreground and background elements," mimicking frosted glass. Opacity and background blur are its two main properties — [NN/g, Glassmorphism: Definition and Best Practices](https://www.nngroup.com/articles/glassmorphism/) (search excerpt; the page metadata suggests it dates from about 2024, so it predates Liquid Glass).
- Apple reserves Liquid Glass for a functional layer of controls and navigation, such as tab bars and sidebars, that floats above the content. Its guidance says "don't use Liquid Glass in the content layer" because doing so "can result in unnecessary complexity and a confusing visual hierarchy." Content surfaces use the standard materials (ultra-thin, thin, regular, thick) — [Apple HIG, Materials](https://developer.apple.com/design/human-interface-guidelines/materials); [Apple, Adopting Liquid Glass](https://developer.apple.com/documentation/technologyoverviews/adopting-liquid-glass).
- Apple advises limiting the effect to "the most important functional elements" because overuse in custom controls distracts from content. It suggests a 35%-opacity dark dimming layer over bright content for legibility — [Apple HIG, Materials](https://developer.apple.com/design/human-interface-guidelines/materials).
- A WWDC25 session says the content layer, not the glass layer, "is the best place to reflect your brand's identity" — [WWDC25 session 356](https://developer.apple.com/videos/play/wwdc2025/356/).
- Web recreations of Liquid Glass tend to come as React component libraries — [21st.dev, Liquid Glass React components](https://21st.dev/blog/liquid-glass-react-components). Note for ATLAS: this pulls in a framework dependency.

**2. Material 3 Expressive (Google, May 2025)**
- Google calls it its most-researched design update: 46 studies with more than 18,000 participants, starting from a 2022 intern study asking why Material apps all looked alike and "boring" — [Dezeen](https://www.dezeen.com/2025/05/28/google-ushers-in-age-of-expressive-interfaces-with-material-design-update/); [Fast Company](https://www.fastcompany.com/91333562/google-maximalist-new-material-design-kit).
- Its building blocks are color, shape, size, motion and containment — [Dezeen](https://www.dezeen.com/2025/05/28/google-ushers-in-age-of-expressive-interfaces-with-material-design-update/).
- Google's write-up was published early by accident, then pulled — [9to5Google](https://9to5google.com/2025/05/05/material-3-expressive-leak/); [Android Central](https://www.androidcentral.com/apps-software/android-os/google-leaked-its-own-design-process-for-material-3-expressive). The primary page is [design.google, "Better, Easier, Emotional UX"](https://design.google/library/expressive-material-design-google-research).

**3. Bento grids**
- These are modular, compartment-style card layouts. Sources credit Apple's keynotes and product pages (iPhone 14 Pro, Apple Card) with popularizing them, though their roots go back to Windows Phone tiles in the early 2010s — [SaaSFrame](https://www.saasframe.io/blog/the-bento-layout-trend); [UX Collective Bootcamp](https://bootcamp.uxdesign.cc/web-design-trend-bento-box-95814d99ac62).
- Some 2026 commentary says bento has peaked and names "anti-grid brutalism" as the counter-movement — [StudioMeyer, 2026 reality check](https://studiomeyer.io/en/blog/webdesign-trends-2026-reality-check.md); [Arounda](https://arounda.agency/blog/what-is-the-bento-ui-trend-and-how-can-you-get-started).

**4. Neo-brutalism (neubrutalism)**
- NN/g describes it as high contrast, blocky layouts, bold colors, thick borders and "unpolished" elements. It frames the style as a reaction against sleek minimalism and stresses that bright colors must still meet readability and accessibility standards — [NN/g, Neobrutalism](https://www.nngroup.com/articles/neobrutalism/) (search excerpt).
- DesignRush lists neo-brutalism among its 2026 trends under the theme that "polished is the new generic" — [DesignRush](https://www.designrush.com/agency/website-design-development/trends/web-design-trends).

**5. Neumorphism (soft UI)**
- Criticisms include low contrast, poor accessibility, difficult implementation and brand incompatibility. Designer take-up "had quickly declined by 2021" — [Wikipedia, Neumorphism](https://en.wikipedia.org/wiki/Neumorphism) (older material).
- In 2026, DesignRush calls it "not a trend. It's a tactic," to use sparingly — [DesignRush, Neumorphism 2026](https://www.designrush.com/best-designs/websites/trends/neumorphism-website).

**6. Claymorphism**
- Michal Malewicz, who also named neumorphism, coined the term in 2022. The look is puffy, inflated 3D shapes with double inner shadows — [Smashing Magazine, "Claymorphism: Will It Stick Around?" (2022, older)](https://shop.smashingmagazine.com/2022/03/claymorphism-css-ui-design-trend); [LogRocket](https://blog.logrocket.com/ux-design/what-is-claymorphism-web-design/).
- A 2026 trends catalog still lists it, for "onboarding, education, and friendly consumer products" — [daisyUI, 18 UI design trends for 2026](https://trends.daisyui.com/ui-design-trends-2026/).

**7. Skeuomorphism revival ("tactile minimalism")**
- In 2026 this is a blend rather than a full return: "a few tactile touches" layered on a flat base — [Clay, Skeuomorphism best practices 2026](https://clay.global/blog/skeuomorphism-ui); [Uiverse, skeuomorphic minimalism](https://uiverse.io/blog/the-rise-of-skeumorphic-minimalism-ui-designs-unexpected-comeback-in-2025).
- Brands including Apple and Airbnb have moved toward richer, retro-dimensional icons — [Creative Bloq](https://www.creativebloq.com/web-design/ux-ui/from-apple-to-airbnb-retro-icon-design-is-making-a-comeback).

**8. "Linear-style" dark minimal / gradient-glow SaaS**
- The style is named for the Linear planning tool: dark mode, gradient color, blurs and motion graphics — [LogRocket, Linear design](https://blog.logrocket.com/ux-design/linear-design); [UX Collective Bootcamp](https://bootcamp.uxdesign.cc/the-rise-of-linear-style-design-origins-trends-and-techniques-4fd96aab7646).
- Commentators note that "almost every SaaS website looks the same." LogRocket's analysis found "no real evidence" that the dark focus is better; it is aesthetic — [LogRocket](https://blog.logrocket.com/ux-design/linear-design); [Anthony Hobday, critique of the Linear website (2023)](https://anthonyhobday.com/blog/20230119.html).

**9. Editorial / magazine, typography-led design**
- Serif headlines are back in 2026, especially in editorial and content-led brands, often high-contrast serifs that reference mid-century editorial design — [Creative Bloq, typography trends 2026](https://www.creativebloq.com/design/fonts-typography/breaking-rules-and-bringing-joy-top-typography-trends-for-2026); [Font Alternatives, text serifs comeback 2026](https://fontalternatives.com/blog/text-serifs-comeback-2026/); [Adobe Express, modern retro serif](https://www.adobe.com/express/learn/blog/microtrend-modern-retro-serif).
- One practitioner reports editorial serifs replacing Inter on B2B SaaS sites. Their claimed 6% and 14% conversion lifts are self-reported and anecdotal — [Pravin Kumar](https://www.pravinkumar.co/blog/editorial-serif-type-webflow-b2b-saas-design-2026).

**10. Saturated / "dopamine" color, Y2K nostalgia**
- Figma's resource page says bright, saturated palettes are returning, fueled by Y2K nostalgia and "dopamine design" — [Figma, web design trends](https://www.figma.com/resource-library/web-design-trends/).

**11. Calm technology**
- Amber Case's book *Calm Technology* (O'Reilly) sets out eight principles, meant as guidelines rather than rules — [O'Reilly](https://oreilly.com/content/principles-calm-technology-we-are-not-bad-at-technology-technology-is-bad-at-us); [Wikipedia, Calm technology](https://en.wikipedia.org/wiki/Calm_technology).
- The Calm Tech Institute, founded in May 2024, has an 81-point certification across six categories: attention, periphery, durability, light, sound and materials. Early certified products include the reMarkable Paper Pro — [IEEE Spectrum](https://spectrum.ieee.org/calm-tech). Status as of early 2025: the standard was not yet fully public. I found nothing newer.

**12. Macro 2026 framing from trend reports**
- Webflow's 2026 list frames trends around AI changing what designers can do, and includes "proprietary effects and styles" — [Webflow, 8 web design trends 2026](https://webflow.com/blog/web-design-trends-2026).
- DesignRush's 2026 theme is "Polished Is No Longer Enough": a move toward distinctive, human-feeling design — [DesignRush](https://www.designrush.com/agency/website-design-development/trends/web-design-trends).
- Netguru sorts 2026 trends into adopt, test and skip — [Netguru](https://www.netguru.com/blog/top-web-design-trends).

### Inferences
Practitioner judgment for the catalog fields that the sources do not quantify. "Perf" means
cost on a mid-range Android phone. "CSS" means effort in plain CSS with no build step.

| Style | Signature traits (color / type / depth / shape / density / texture) | Exemplars (illustrative) | Signals | A11y pitfalls | Perf | CSS | ATLAS fit |
|---|---|---|---|---|---|---|---|
| **Liquid Glass / glassmorphism** | Translucent panels, backdrop blur, specular edges / any type / layered depth / rounded capsules / low-medium / frosted | iOS 26 system UI ([apple.com/os/ios](https://www.apple.com/os/ios/)); macOS Tahoe; visionOS | Premium, "new Apple", modern | Text on variable backgrounds fails contrast; needs a reduce-transparency fallback | **High**: `backdrop-filter` on fixed bars causes scroll jank on older GPUs (see Q2) | Easy to fake roughly; hard to do well (refraction needs SVG filters or JS) | **Poor** as a whole look. At most one opaque-backed sticky header, and solid by default. |
| **Material 3 Expressive** | Bold tonal color, varied and morphing shapes, big emphasized buttons, spring motion / emphasized type / tonal elevation | Android 16 system apps; Gmail and Google Photos on Android ([m3.material.io](https://m3.material.io/)) | Friendly, energetic, youthful (Google reports 18-24s prefer it) | Generated palettes reportedly fail AA in places (unverified); motion-heavy | Medium (shape morph and spring motion) | Medium. Material Web components exist but are a library; principles port to tokens | **Mixed**. Borrow "make the key action bigger and clearer". Avoid shape-morphing decoration and Google-identity cues. |
| **Bento grid** | Mixed-size rounded cards in a grid; one idea per tile; high density | Apple product pages; [Linear](https://linear.app); many portfolio sites | Organized, modern, "product launch" | Reading order vs visual order breaks for screen readers and keyboard users if DOM order is not deliberate | Low (CSS Grid) | **Easy** (`grid-template-areas`) | **Mixed-good** for a dashboard or overview page (deadlines, cost, next step), if limited to about 3-4 tiles and DOM order matches priority. Poor as the default for every page. |
| **Neo-brutalism** | Flat saturated fills, thick black borders, hard offset shadows, raw type, blocky layout | [Gumroad](https://gumroad.com); [Figma's own marketing pages](https://www.figma.com) at times | Playful, indie, bold, anti-corporate | Usually high contrast (good) but loud; strong color can overwhelm | **Low** (no blur) | **Easy** | **Poor-mixed**. Contrast is excellent, but the tone reads as irreverent and works against "calm" and "trustworthy" for families. A tamed version (visible borders, hard focus rings) is useful. |
| **Neumorphism** | Same-color extruded or inset surfaces with paired light and dark shadows | Dribbble concept shots, mostly | Soft, techy, "concept" | Fails the WCAG 1.4.11 3:1 non-text contrast; buttons disappear for low-vision users | Medium (multiple shadows) | Easy | **Poor**. |
| **Claymorphism** | Puffy pastel 3D blobs, double inner shadows, big radii, often 3D illustrations | Kids and education app onboarding screens; 3D-icon landing pages | Toy-like, friendly, young | Pastels lower contrast; depends on images | Medium-high (3D raster art is heavy) | Medium (shadows easy; art is the cost) | **Poor**. Reads younger than 16-19 and leans on heavy illustration assets. |
| **Skeuomorphism-lite / tactile** | Mostly flat, plus subtle material cues (soft shadow, slight gradient on a pressable control, texture on icons) | Apple app icons (iOS 26); [Things 3](https://culturedcode.com/things/) | Crafted, trustworthy, "real object" | Mostly fine if contrast holds | Low-medium | Easy for subtle cues | **Mixed-good** in small doses: clear pressable affordances on primary buttons help novice users. |
| **Linear-style dark gradient-glow** | Near-black, violet or indigo glow gradients, grain, blur, thin grey text, Inter | [linear.app](https://linear.app); [vercel.com](https://vercel.com); countless SaaS clones | Tech-forward, "developer tool", startup | Low-contrast grey-on-black body text; glow behind text | Medium-high (large blurred gradients, blur) | Medium | **Poor**. Wrong audience (pro tools), and now the most-copied "AI SaaS template" look (see Q4). |
| **Editorial / typography-led** | Strong type hierarchy, serif or contrasty display headings, generous whitespace, few images, rules and columns | [gov.uk](https://www.gov.uk) (a utilitarian variant); [The Pudding](https://pudding.cool); long-form news sites | Credible, thoughtful, "made by people who read" | Fine if body size and contrast are respected; thin display serifs at small sizes on low-DPI Android are the risk | **Low** with system fonts; a web font costs a request plus FOUT | **Easy** | **Good**, but with system serif or sans stacks (no third-party fonts). This best fits "deepen learning". |
| **Swiss / International minimal** | Strict grid, sans-serif, flush-left text, lots of whitespace, color used as signal only | [gov.uk](https://www.gov.uk); [Stripe docs](https://docs.stripe.com) | Neutral, clear, institutional, honest | Very accessible by default; risk of feeling cold | **Lowest** | **Easiest** | **Good**. It is already ATLAS's current base. |
| **Soft illustrated / playful** (Duolingo- or Headspace-like) | Rounded geometric type, bright friendly palette, mascots and custom illustration, big buttons | [duolingo.com](https://www.duolingo.com); [headspace.com](https://www.headspace.com) | Warm, encouraging, low-stakes, sometimes "for kids" | Generally fine; illustration can carry meaning that has no text alternative | Medium-high (illustration and animation assets) | Easy CSS; the cost is commissioning art | **Mixed**. Warmth in empty states and copy tone is good. A mascot or brand character would add assets and risk reading as a game rather than a serious university-planning tool. |
| **Aurora / mesh gradients** | Large soft multi-hue gradients, often animated, behind hero areas; grain | Stripe's older homepage gradient; many AI-product sites | Optimistic, "AI", premium-ish | Text over moving gradients loses contrast | Medium-high if animated or blurred; low if a static CSS gradient | Easy (static `radial-gradient` layers) | **Poor-mixed**. One static, low-contrast tint as a page accent is fine. Animated aurora is the "AI-generated" tell. |
| **Calm tech** (a philosophy, not a skin) | Minimal interruptions, information at the periphery, quiet color, no badges or streak pressure | reMarkable; [Things 3](https://culturedcode.com/things/) | Respectful, trustworthy, durable | Supports accessibility (less noise) | Lowest | N/A (a behavior principle) | **Good**. It maps directly to ATLAS's "never overwhelm" value. |
| **Dopamine / saturated Y2K** | High-saturation multi-color palettes, chrome, playful type | Youth fashion and music sites | Energetic, Gen-Z, fun | Saturated pairs often fail contrast; visual noise | Low | Easy | **Poor** for core UI; works against "calm". |

- **Best-fit combination for ATLAS:** a "calm editorial-Swiss" base (what exists now, refined), plus a restrained bento summary on one dashboard view, plus tactile-lite primary buttons, plus calm-tech behavior rules. Borrow one idea from M3 Expressive: make the single primary action per screen visibly bigger. This fits the "max ~3 options per choice" value.
- Liquid Glass's own rule (glass only for floating navigation, never content) argues against using it for ATLAS's content cards. ATLAS's sidebar and header are the only candidates, and the perf evidence in Q2 argues against even those.

### Gaps
- I could not open the NN/g glassmorphism, neobrutalism or Liquid Glass pages, or Google's Expressive research page, because those hosts were blocked in this session. The quotes come from search excerpts and secondary coverage.
- I found no first-party 2026 trend *report* (as opposed to blog posts) from Figma, Framer or Adobe. Awwwards, Godly, Land-book and Mobbin were not searched directly. Exemplars in the table are my picks and are not citation-backed.
- "Aurora/mesh gradient", "Swiss minimal" and "soft illustrated" had no strong 2025-2026 primary source in my searches. Their rows rest on general design knowledge.

---

## What do credible reports and critiques say about each style's usability and accessibility, especially Liquid Glass and glassmorphism legibility?

### Takeaway
The critical consensus is strong against translucency in content areas. NN/g called Liquid
Glass "cracked", and Apple itself added a "Tinted" opacity toggle in iOS 26.1 after the
backlash. Neumorphism fails non-text contrast rules. Neo-brutalism is accessible but loud.
Google's evidence for M3 Expressive's usability gains is large but self-reported and
unpublished. On phones, `backdrop-filter` on fixed bars is a documented cause of scroll jank
on older Android GPUs.

### Cited Findings
**Liquid Glass and glassmorphism**
- Raluca Budiu's NN/g article "Liquid Glass Is Cracked, and Usability Suffers in iOS 26" (October 2025) argues that translucency obscures content, navigation is inconsistent, and tap targets shrink and crowd together — [NN/g](https://www.nngroup.com/articles/liquid-glass/) (primary URL, not fetched); secondary coverage at [anderegg.ca](https://anderegg.ca/2025/10/12/nielsen-norman-group-on-ios-26-usability) and [Pixel Envy](https://pxlnv.com/linklog/engst-nng-liquid-glass/).
- NN/g's framing, per excerpt: the result is "light and airy, and often invisible," because anything placed on top of something else becomes harder to see — [NN/g](https://www.nngroup.com/articles/liquid-glass/) (search excerpt).
- Jakob Nielsen (June 2025): when something looks cool in a demo, it often has bad usability in real use — [UX Tigers roundup](https://www.uxtigers.com/post/ux-roundup-20250616).
- After complaints, iOS 26.1 added Settings > Display & Brightness > Liquid Glass: Clear or **Tinted**, which raises opacity and contrast — [9to5Mac](https://9to5mac.com/2025/10/21/ios-26-1s-new-liquid-glass-setting-is-a-win-for-apple-and-users-alike/); [Engadget](https://www.engadget.com/mobile/smartphones/how-to-adjust-the-liquid-glass-effect-in-ios-261-203634681.html). TidBITS noted that the need for a toggle "raises questions about the redesign process" — [TidBITS](https://tidbits.com/2025/10/21/ios-26-1-to-add-optional-opacity-to-liquid-glass/). Critics said the toggle did not go far enough — [SlashGear](https://www.slashgear.com/2019119/ios-26-update-liquid-glass-control-users-say-not-enough/). Media reports also cited eye strain, animation lag and comparisons to Windows Vista Aero — [Notebookcheck](https://www.notebookcheck.net/iOS-26-1-beta-lets-you-adjust-the-Liquid-Glass-transparency-with-a-new-toggle.1143296.0.html).
- NN/g's glassmorphism best practices: meet contrast requirements; more blur is better, especially over busy backgrounds; let users reduce transparency. Apple's Reduce Transparency and Increase Contrast settings minimize or remove the blur — [NN/g, Glassmorphism](https://www.nngroup.com/articles/glassmorphism/) (search excerpt).
- On the web, `prefers-reduced-transparency` works only in Chromium (Chrome and Edge 118/119+). Firefox and Safari did not support it as of late 2026, and MDN marks it experimental — [caniuse](https://caniuse.com/mdn-css_at-rules_media_prefers-reduced-transparency); [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-transparency); [Chrome blog](https://developer.chrome.com/blog/css-prefers-reduced-transparency).

**Performance of blur on phones**
- In Firefox for Android, `backdrop-filter` blur on fixed top and bottom bars over scrolling content caused heavy scroll lag. Turning off the filter fixed it — [Mozilla bug 1732817](https://bugzilla.mozilla.org/show_bug.cgi?id=1732817).
- On Adreno 330 GPUs (Nexus 5 era), performance was "especially bad". On a Pixel 7 (Mali G710), blur used several intermediate render targets and caused noticeable stutter until patched — [Mozilla Bugzilla](https://bugzilla.mozilla.org/show_bug.cgi?id=1828248) and related bugs (search excerpts; no controlled benchmark found).
- `backdrop-filter` support and history — [caniuse](https://caniuse.com/backdrop-filter).

**Material 3 Expressive**
- Google reports that eye-tracking showed participants spotted key elements, such as an enlarged Send button, up to 4x faster. It reports older users found key elements as fast as younger users across 10 apps, and that 18-24-year-olds especially preferred the expressive designs — [Fast Company](https://www.fastcompany.com/91333562/google-maximalist-new-material-design-kit); [Dezeen](https://www.dezeen.com/2025/05/28/google-ushers-in-age-of-expressive-interfaces-with-material-design-update/); [9to5Google](https://9to5google.com/2025/05/05/material-3-expressive-leak/). Caveat: this is Google's own unpublished research, from a post published by accident.
- Google's Wear OS docs say expressive design produced "more accessible products" while still telling developers to follow contrast and screen-reader guidelines — [Android Developers, Benefits of expressive design](https://developer.android.com/design/ui/wear/guides/get-started/benefits).
- One unofficial critique claims generated M3E palettes often fail WCAG AA. It gives no method, so treat it as unverified — [magiskmodule blog](https://magiskmodule.gitlab.io/blog/everything-wrong-with-material-3-expressive).

**Neumorphism**
- Non-text UI elements need 3:1 contrast against adjacent colors (WCAG 1.4.11). Neumorphism "normally fails this requirement" — [LogRocket](https://blog.logrocket.com/ux-design/neumorphism-ui-design).
- In a low-vision simulator, neumorphic buttons "are not possible to see at all anymore" — [Axess Lab](https://axesslab.com/neumorphism/).
- Its own popularizer said light-bordered fields "can be difficult to see even for people without vision problems" — [Built In](https://builtin.com/design-ux/neumorphism-accessibility). See also [BOIA](https://boia.org/blog/how-soft-user-interface-designs-impact-accessibility).

**Neo-brutalism**
- NN/g: balance the bold look with usability so the interface does not overwhelm; bright colors must meet readability standards — [NN/g](https://www.nngroup.com/articles/neobrutalism/) (search excerpt).

**Bento grids**
- Their compartmentalized nature "might present accessibility challenges" for screen-reader and keyboard users — [freeCodeCamp](https://www.freecodecamp.org/news/bento-grids-in-web-design/). No formal audit found.

### Inferences
- For ATLAS's audience (mid-range Android, outdoor and bright-light use), translucency is a double cost: contrast becomes unpredictable, and fixed blurred bars are the exact jank case in the Firefox bugs. Safari and Firefox users cannot signal reduced transparency to the web, so a glass UI would have no reliable opt-out. The safe default is opaque surfaces. If any translucency is used, wrap it in `@supports (backdrop-filter: blur(1px))` and pair it with an opaque fallback color that passes contrast on its own.
- The one M3E finding that transfers well is about emphasis, not decoration: a bigger, distinct primary action is found faster. That is a size and hierarchy rule ATLAS can apply with tokens.
- The accessibility ranking for ATLAS, safest first: Swiss/editorial; neo-brutalism (contrast-safe but tonally wrong); bento (needs DOM-order care); skeuomorphism-lite; M3E-style emphasis; glass, neumorphism and claymorphism.

### Gaps
- I found no controlled benchmark of `backdrop-filter` cost on 2024-2026 mid-range Android in Chrome, which is ATLAS's main browser. The evidence is Firefox bug reports and older GPUs. A device test would settle it.
- I could not read the full NN/g Liquid Glass article to quote its specific measurements, if it has any.
- I found no independent replication of Google's M3E results.

---

## What typography and color practices make educational interfaces readable and calm?

### Takeaway
Use body text at about 16px or larger, lines of about 50-75 characters, and a small type
scale. Keep system font stacks: they cost no network request, have no third-party privacy
exposure, and render native glyphs for a worldwide audience. Keep WCAG 2.x contrast as the
compliance floor. APCA is a useful second check for dark mode and thin text, but it is not
normative and its place in WCAG 3 is unsettled.

### Cited Findings
- Optimal line length for body text is 50-75 characters; users tire on lines of 100+ — [Baymard](https://baymard.com/blog/line-length-readability). Emil Ruder's narrower figure is 50-60 characters — [Baymard research article](https://baymard.com/research-articles/line-length-readability). A counterpoint argues that line length alone is not a proven independent readability variable — [Hacker News discussion](https://news.ycombinator.com/item?id=5193835) (forum opinion).
- 16px is the body size most often recommended across design systems, and it matches browser defaults — [UXPin](https://www.uxpin.com/studio/blog/optimal-line-length-for-readability/); see also [Oregon State, line width and comprehension](https://blogs.oregonstate.edu/calverta/line-width-in-digital-typography-for-accessibility-and-comprehension/).
- **Third-party fonts and privacy:** on 20 January 2022, the Munich Regional Court (3 O 17493/20) awarded €100 against a site that loaded Google Fonts from Google's servers. Passing the visitor's IP address without consent breached the GDPR, and the court noted that a local alternative (self-hosting) existed — [The Register](https://www.theregister.com/2022/01/31/website_fine_google_fonts_gdpr/); [activeMind.legal](https://www.activemind.legal/guides/ruling-google-fonts/). This is one regional ruling, not uniform EU law — [jsDelivr](https://jsdelivr.com/blog/how-the-german-courts-ruling-on-google-fonts-affects-jsdelivr-and-why-it-is-safe-to-use). The same IP exposure applies to any third-party CDN — [Go Make Things](https://gomakethings.com/google-fonts-and-gdpr/).
- **Contrast standard:** WCAG 3 is still a Working Draft (latest March 2026), and its final requirements will differ — [W3C WCAG 3.0 WD 2026-03-03](https://www.w3.org/TR/2026/WD-wcag-3.0-20260303/). Adrian Roselli's April 2026 status note says APCA is not in the current WCAG 3 draft as a normative method — [Adrian Roselli, "WCAG3 Contrast as of April 2026"](https://adrianroselli.com/2026/04/wcag3-contrast-as-of-april-2026.html). APCA's author argues WCAG 2's contrast math is flawed, especially for dark mode — [Myndex, Why APCA](https://www.github.com/Myndex/SAPC-APCA/blob/master/documentation/WhyAPCA.md) (advocacy). Some pairs pass one model and fail the other, so there is "no urgency to abandon WCAG 2.x" — [LogRocket, WCAG 3 vs 2](https://blog.logrocket.com/ux-design/wcag-3-vs-2-ux/). Sources conflict on APCA's exact draft status; Roselli's April 2026 post is the most recent and specific.
- Free serif options often recommended for budget editorial work: Source Serif, EB Garamond, Lora — [Font Alternatives](https://fontalternatives.com/blog/text-serifs-comeback-2026/). Note for ATLAS: each would have to be self-hosted to avoid a third-party request.
- Glassmorphism makes contrast unpredictable unless it is checked at the worst point behind the text — [NN/g, Glassmorphism](https://www.nngroup.com/articles/glassmorphism/) (search excerpt).

### Inferences
- **Type:** keep `system-ui, -apple-system, "Segoe UI", Roboto, …` for UI and body text. A system serif stack (`ui-serif, Georgia, "Noto Serif", serif`) can serve editorial-style headings at zero network cost. Android ships Noto Serif, iOS and macOS ship New York via `ui-serif`, and Windows has Georgia. System fonts also cover the many scripts a worldwide audience uses, which a single subset web font would not. Variable web fonts only make sense self-hosted; given ATLAS's no-third-party-request rule and GitHub Pages hosting, the system stack is the better default.
- **Scale:** ATLAS's own rule (three weights by two sizes, six levels) is already stricter than most trend examples and suits "never overwhelm". Cap reading columns at about `65ch` with `max-width` on prose containers, and use `line-height` around 1.5 for body text.
- **Color:** one muted primary for chrome and semantic colors only for meaning (Decision 012) matches calm-tech guidance. Keep WCAG 2.x AA as the gate, as `tools/test_design_tokens.mjs` already does. Optionally add an APCA check as a non-blocking report for dark mode, where WCAG 2 is weakest.
- Avoid pure black (`#000`) backgrounds and thin grey body text in dark mode, the "Linear" failure. ATLAS's dark tokens (`#141619` background, `#ECEEF1` text) already avoid this.

### Gaps
- I found no study specific to educational interfaces comparing serif and sans body text, or system and web fonts, for comprehension among 16-19-year-olds.
- I could not verify from W3C text itself whether APCA appears anywhere in the March 2026 WCAG 3 draft. Roselli's post is the best available secondary account.
- No search covered dyslexia-friendly typography or variable-font performance in this pass.

---

## Which styles signal credibility to students and families, and which read as gimmicky or "AI-generated SaaS template"?

### Takeaway
In 2026, the "AI-generated" tells are well catalogued: Inter, a purple-to-blue or indigo
gradient, a centered hero, three icon cards and a dark glow. The Linear-style dark gradient
look is the most-cloned instance. Critics describe a broad backlash toward distinctive,
human-feeling design. Typography-led, plain and consistent interfaces (editorial and Swiss)
are what read as trustworthy. This is supported by critics' commentary, not by measured
studies of students or families.

### Cited Findings
- Common "AI slop" tells: Inter or Roboto, purple or indigo accents, gradients like `from-purple-600 to-blue-600`, a centered hero with a CTA, and three feature boxes with icons. One guide calls the blue-to-purple gradient "the single most recognizable AI tell" — [925 Studios](https://www.925studios.co/blog/ai-slop-design-tells); [DEV, "blame Tailwind's indigo-500"](https://dev.to/alanwest/why-every-ai-built-website-looks-the-same-blame-tailwinds-indigo-500-3h2p); [Kosta Canatselis](https://world.hey.com/kostac/spot-the-slop-a-ui-designer-s-guide-to-fixing-ai-defaults-4c448c9c).
- "Everything looks the same. Now what?" — [Creative Bloq](https://www.creativebloq.com/ai/everything-looks-the-same-now-what). AI design "isn't ugly, it's fluent, and that's the problem" — [UX Collective](https://uxdesign.cc/ai-design-isnt-ugly-it-s-fluent-and-that-s-the-problem-131b2f4eb78c). "AI makes bad design look good enough" — [Built In](https://builtin.com/articles/ai-design-slop-era).
- One founder reports filtering out purple-gradient landing pages "on sight" as AI-made — [Indie Hackers](https://www.indiehackers.com/post/6cb0aa2a02).
- Dark mode "has unfortunately started a trend which many websites adopt even if it doesn't suit their brand" — [LogRocket, Linear design](https://blog.logrocket.com/ux-design/linear-design).
- 2026 trend framing: "Polished Is No Longer Enough" / "Polished Is the New Generic" — [DesignRush](https://www.designrush.com/agency/website-design-development/trends/web-design-trends); most 2026 trends are reactions to AI-generated sameness — [Bubble](https://bubble.io/blog/web-design-trends/).
- The editorial serif revival is led by content-driven brands that want to look considered and human — [Creative Bloq](https://www.creativebloq.com/design/fonts-typography/breaking-rules-and-bringing-joy-top-typography-trends-for-2026); [Font Alternatives](https://fontalternatives.com/blog/text-serifs-comeback-2026/).
- Google reports expressive design raised how "cool" users rated a product, and that 18-24s especially preferred it — [Dezeen](https://www.dezeen.com/2025/05/28/google-ushers-in-age-of-expressive-interfaces-with-material-design-update/) (self-reported; "cool" is not the same as "credible").
- Calm Tech certification treats respect for attention as a mark of trustworthiness — [IEEE Spectrum](https://spectrum.ieee.org/calm-tech).

### Inferences
- **Reads credible to students and families:** plain editorial or Swiss layouts with clear headings, dated facts and sources visible, consistent spacing and opaque surfaces. These are the visual language of institutions and reference works (gov.uk-style). ATLAS's current system-font, single-muted-blue look is already in this family. That is an asset, not something to "upgrade" away from.
- **Reads gimmicky or "AI template":** violet or indigo gradients, glow behind headings, dark-by-default hero, Inter everywhere, three identical icon cards, animated aurora backgrounds, glass panels and emoji as icons. Several of these are cheap defaults in Tailwind and AI site generators. ATLAS should treat this list as a do-not-use checklist, possibly as a lint (for example, flagging `linear-gradient` with violet hues or `backdrop-filter` in CSS).
- **Branding caution:** ATLAS must not imitate Minerva University's branding. A distinctive but quiet ATLAS identity (its own accent hue, one typographic signature such as a system-serif heading style, and a recognizable layout rhythm) separates it from both the university and the generic-AI look without adding flash. The `make-it-look-like-itself` skill is the in-repo route for this.
- **Three-option rule and style:** bento and M3E emphasis both make it easy to show "one primary and up to two secondary" choices visually. Neo-brutalism, dopamine color and glass compete for attention and make every element feel equally loud, which works against the "max ~3 options" value.
- **Age nuance:** 16-19-year-olds are near Google's 18-24 "prefers expressive" band, but the decision-makers around them (families, counselors) and the stakes (cost, deadlines) favor sober clarity. A middle path: calm base, with warmth in small places (empty states, progress moments, friendly microcopy) rather than in the chrome.

### Gaps
- I found no empirical study measuring perceived credibility of specific visual styles among university applicants or their families. The classic Stanford web-credibility research was not re-checked in this pass and would predate these styles anyway.
- The "AI slop" catalogs are practitioner blogs and GitHub wikis, not systematic research. The pattern is widely observed but not measured.
- I did not survey peer education products (for example, Khan Academy, Coursera, university admissions portals, Common App) to see which styles they adopted in 2025-2026. That would be a useful follow-up for exemplars specific to ATLAS's domain.
