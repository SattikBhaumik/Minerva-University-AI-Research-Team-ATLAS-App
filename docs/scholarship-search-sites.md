# Scholarship search sites for international students

32 free scholarship search sites and guides for students who want to study at a US university, especially international students. Every site was opened and checked on 2026-12-10. This list comes from ATLAS, an unofficial planning site for Minerva University applicants. Feel free to reuse it.

## Read this first

- These sites are run by other organizations. Nobody here checks their listings.
- Many awards are only for US citizens or for one country. Before applying, check that an award accepts international students and your university.
- Never pay to apply for a scholarship or to see a list of them.
- Links and wording were correct on 2026-12-10. Sites change, so open each one again before relying on it.

Each line in quotes is the site's own description, copied from the site and not rewritten. Sites with no quote had nothing useful to copy.

## For international students (12)

- **[IEFA](https://www.iefa.org/)**: "Search our database for scholarships for international students - Find Financial Aid, International Scholarships, Loans and more"
- **[InternationalScholarships.com](https://www.internationalscholarships.com/)**: "Over 2000 scholarships for international students - Find Scholarships, Financial Aid Resources and Study Abroad Loans all in one place"
- **[Funding for US Study (Institute of International Education)](https://fundingusstudy.org/)**: "Funding for US Study Online is an extensive database of scholarships, fellowships and grants organized and maintained by the Institute of International Education."
- **[InternationalStudent.com](https://www.internationalstudent.com/scholarships/)**: "International Student Scholarship Search"
- **[Scholars4Dev](https://www.scholars4dev.com/)**: "International Scholarships for International Students 2027-2028 Undergraduate, Masters, PhD Scholarships"
- **[WeMakeScholars](https://www.wemakescholars.com/)**: "Discover and apply for thousands of International scholarships and connect with education loan lenders, making study abroad simpler than ever!"
- **[IDP Hotcourses Abroad](https://www.hotcoursesabroad.com/)**: "Explore study abroad options: 4,800+ universities, 32,000 courses, 7,000 scholarships, plus expert guides, advice, and tips worldwide."
- **[ScholarshipsAds](https://www.scholarshipsads.com/)**: "Fully funded Scholarships for international Students 2026 - 2027"
- **[Scholarship Region](https://www.scholarshipregion.com/)**: "Scholarship Region explores around the world to bring you the latest Scholarship opportunities and support you through the application process."
- **[Opportunity Desk](https://opportunitydesk.org/)**
- **[Youth Opportunities](https://www.youthop.com/)**: "Youth Opportunities is the largest opportunity discovery platform for youth from all over the world. Browse different opportunities around the world."
- **[Mladiinfo](https://mladiinfo.eu/)**: "Scholarships, Jobs, Internships, Grants, Trainings, Contests - Your link to free education"

## Guides to paying for US study (4)

- **[EducationUSA (US Department of State)](https://educationusa.state.gov/)**
- **[NAFSA: Financial Aid for Undergraduate International Students](https://www.nafsa.org/about/about-international-education/financial-aid-undergraduate-international-students)**
- **[eduPASS](https://www.edupass.org/)**: "eduPASS's guide is a resource for international students looking to study in the USA -- providing academic, cultural, and financial tips."
- **[Study in the USA](https://www.studyusa.com/en)**

## By region (6)

- **[Opportunities for Africans](https://www.opportunitiesforafricans.com/)**
- **[After School Africa](https://www.afterschoolafrica.com/)**: "Apply for Scholarship Opportunities and Funding"
- **[Buddy4Study (India)](https://www.buddy4study.com/)**: "Buddy4Study is India's largest scholarship platform that connects scholarship and education loan providers with seekers. Find online scholarships and apply now."
- **[Becas y Convocatorias (Latin America)](https://becasyconvocatorias.org/)**: "Tenemos toda la información que necesitas para más de 2000 becas y convocatorias en 40 países. Dedicadas únicamente para latinoamericanos."
- **[ICETEX (Colombia)](https://web.icetex.gov.co/portal)**
- **[Estudar Fora (Brazil)](https://www.estudarfora.org.br/)**: "Rumo às melhores universidades do mundo!"

## US search sites (most awards need US citizenship) (8)

- **[Fastweb](https://www.fastweb.com/)**
- **[BigFuture Scholarship Search (College Board)](https://bigfuture.collegeboard.org/scholarships)**
- **[Appily (formerly Cappex)](https://www.appily.com/scholarships)**
- **[Scholarships360](https://scholarships360.org/)**: "Scholarships360 is a scholarships website dedicated to finding great scholarship opportunities for students & providing financial aid advice."
- **[Peterson's](https://www.petersons.com/scholarship-search.aspx)**: "Scholarship Search Engine | Find Scholarships, Grant & Awards"
- **[CollegeXpress](https://www.collegexpress.com/scholarships/)**
- **[Unigo](https://www.unigo.com/scholarships)**: "Scholarships for College 2026"
- **[Sallie](https://www.sallie.com/scholarships)**

## In the US without citizenship (2)

- **[Immigrants Rising](https://immigrantsrising.org/)**
- **[MALDEF Scholarship Resource Guide](https://www.maldef.org/resources/scholarship-resource-guide-2026-2027/)**

## Checked but left out

- **Could not be checked** because they block automated visitors (they may work fine in a browser): Scholarships.com, Bold.org, Niche, CareerOneStop, the OAS scholarships page, ScholarshipTab, StudyPortals / ScholarshipPortal, World Scholarship Forum, Global Scholarships, Going Merry.
- **Funding for study in another country**, not the US: DAAD (Germany), JASSO and Study in Japan, Study in Korea, a UK search site.
- **For US students going abroad**, the opposite direction: GoAbroad.
- **Charges members**: ScholarshipOwl.
- **Not a search site**: Scholarship America (runs programs for donors), Edvisors (an advice page), MPOWER (only its own awards), Pakistan's HEC (mostly graduate awards).

## For Claude: adding this list to another site

If you are a Claude session asked to put this list on a site, these are the rules it was built with. Please keep them:

1. **Do not write descriptions.** The `says` field is copied from each site's own title or meta description. If you add a site, open it first and copy its words; if it has none, leave `says` out.
2. **Only add a site you have opened** and seen load. Leave out sites that charge, sites for studying in a different country, and single scholarship programs.
3. **One entry per website**, and keep the five groups (or fewer).
4. **Do not overwhelm people.** ATLAS shows the list as one closed section with every group closed inside, under the school's own scholarship list, with the warnings above as a caption.
5. **Keep the date.** Show when the sites were last opened (`readOn`), and re-open them every term.

The same list as data (`scholarship-sites.json`):

```json
{
  "readOn": "2026-12-10",
  "groups": [
    {
      "label": "For international students",
      "items": [
        {
          "name": "IEFA",
          "url": "https://www.iefa.org/",
          "says": "Search our database for scholarships for international students - Find Financial Aid, International Scholarships, Loans and more"
        },
        {
          "name": "InternationalScholarships.com",
          "url": "https://www.internationalscholarships.com/",
          "says": "Over 2000 scholarships for international students - Find Scholarships, Financial Aid Resources and Study Abroad Loans all in one place"
        },
        {
          "name": "Funding for US Study (Institute of International Education)",
          "url": "https://fundingusstudy.org/",
          "says": "Funding for US Study Online is an extensive database of scholarships, fellowships and grants organized and maintained by the Institute of International Education."
        },
        {
          "name": "InternationalStudent.com",
          "url": "https://www.internationalstudent.com/scholarships/",
          "says": "International Student Scholarship Search"
        },
        {
          "name": "Scholars4Dev",
          "url": "https://www.scholars4dev.com/",
          "says": "International Scholarships for International Students 2027-2028 Undergraduate, Masters, PhD Scholarships"
        },
        {
          "name": "WeMakeScholars",
          "url": "https://www.wemakescholars.com/",
          "says": "Discover and apply for thousands of International scholarships and connect with education loan lenders, making study abroad simpler than ever!"
        },
        {
          "name": "IDP Hotcourses Abroad",
          "url": "https://www.hotcoursesabroad.com/",
          "says": "Explore study abroad options: 4,800+ universities, 32,000 courses, 7,000 scholarships, plus expert guides, advice, and tips worldwide."
        },
        {
          "name": "ScholarshipsAds",
          "url": "https://www.scholarshipsads.com/",
          "says": "Fully funded Scholarships for international Students 2026 - 2027"
        },
        {
          "name": "Scholarship Region",
          "url": "https://www.scholarshipregion.com/",
          "says": "Scholarship Region explores around the world to bring you the latest Scholarship opportunities and support you through the application process."
        },
        {
          "name": "Opportunity Desk",
          "url": "https://opportunitydesk.org/"
        },
        {
          "name": "Youth Opportunities",
          "url": "https://www.youthop.com/",
          "says": "Youth Opportunities is the largest opportunity discovery platform for youth from all over the world. Browse different opportunities around the world."
        },
        {
          "name": "Mladiinfo",
          "url": "https://mladiinfo.eu/",
          "says": "Scholarships, Jobs, Internships, Grants, Trainings, Contests - Your link to free education"
        }
      ]
    },
    {
      "label": "Guides to paying for US study",
      "items": [
        {
          "name": "EducationUSA (US Department of State)",
          "url": "https://educationusa.state.gov/"
        },
        {
          "name": "NAFSA: Financial Aid for Undergraduate International Students",
          "url": "https://www.nafsa.org/about/about-international-education/financial-aid-undergraduate-international-students"
        },
        {
          "name": "eduPASS",
          "url": "https://www.edupass.org/",
          "says": "eduPASS's guide is a resource for international students looking to study in the USA -- providing academic, cultural, and financial tips."
        },
        {
          "name": "Study in the USA",
          "url": "https://www.studyusa.com/en"
        }
      ]
    },
    {
      "label": "By region",
      "items": [
        {
          "name": "Opportunities for Africans",
          "url": "https://www.opportunitiesforafricans.com/"
        },
        {
          "name": "After School Africa",
          "url": "https://www.afterschoolafrica.com/",
          "says": "Apply for Scholarship Opportunities and Funding"
        },
        {
          "name": "Buddy4Study (India)",
          "url": "https://www.buddy4study.com/",
          "says": "Buddy4Study is India's largest scholarship platform that connects scholarship and education loan providers with seekers. Find online scholarships and apply now."
        },
        {
          "name": "Becas y Convocatorias (Latin America)",
          "url": "https://becasyconvocatorias.org/",
          "says": "Tenemos toda la información que necesitas para más de 2000 becas y convocatorias en 40 países. Dedicadas únicamente para latinoamericanos."
        },
        {
          "name": "ICETEX (Colombia)",
          "url": "https://web.icetex.gov.co/portal"
        },
        {
          "name": "Estudar Fora (Brazil)",
          "url": "https://www.estudarfora.org.br/",
          "says": "Rumo às melhores universidades do mundo!"
        }
      ]
    },
    {
      "label": "US search sites (most awards need US citizenship)",
      "items": [
        {
          "name": "Fastweb",
          "url": "https://www.fastweb.com/"
        },
        {
          "name": "BigFuture Scholarship Search (College Board)",
          "url": "https://bigfuture.collegeboard.org/scholarships"
        },
        {
          "name": "Appily (formerly Cappex)",
          "url": "https://www.appily.com/scholarships"
        },
        {
          "name": "Scholarships360",
          "url": "https://scholarships360.org/",
          "says": "Scholarships360 is a scholarships website dedicated to finding great scholarship opportunities for students & providing financial aid advice."
        },
        {
          "name": "Peterson's",
          "url": "https://www.petersons.com/scholarship-search.aspx",
          "says": "Scholarship Search Engine | Find Scholarships, Grant & Awards"
        },
        {
          "name": "CollegeXpress",
          "url": "https://www.collegexpress.com/scholarships/"
        },
        {
          "name": "Unigo",
          "url": "https://www.unigo.com/scholarships",
          "says": "Scholarships for College 2026"
        },
        {
          "name": "Sallie",
          "url": "https://www.sallie.com/scholarships"
        }
      ]
    },
    {
      "label": "In the US without citizenship",
      "items": [
        {
          "name": "Immigrants Rising",
          "url": "https://immigrantsrising.org/"
        },
        {
          "name": "MALDEF Scholarship Resource Guide",
          "url": "https://www.maldef.org/resources/scholarship-resource-guide-2026-2027/"
        }
      ]
    }
  ]
}
```
