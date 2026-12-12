# Resource collection gap audit

What the live [Healthy housing and vermin information](https://www.sf.gov/resource--2024--healthy-housing-and-vermin-information) collection links to, and whether the mockup carries it. Fetched 2026-12-12. The transfer checklist says this collection retires and "its links fold into the Topic"; this audit checks that fold.

Matching is by `api.sf.gov/documents/<id>` (or the full URL for files without one), searched across `src/lib/data/`. A document whose content a page has absorbed but does not link is marked **absorbed**.

## Summary

The live page has 52 distinct links: 21 English documents, 18 translations, 8 videos and 5 other links (the Topic, two department pages, the Environmental Health fees report and the EPA asthma page). Each English document is counted once below.

| Status                         | Count  | Notes                                                      |
| ------------------------------ | ------ | ---------------------------------------------------------- |
| Linked in the mockup           | 12     | 9 of them added on 2026-12-12                              |
| Superseded, no link needed     | 2      | A newer version is linked                                  |
| Content absorbed, not linked   | 4      | Pages cite them as sources; no reader-facing link          |
| Owner tools and forms, missing | 2      | 6 were linked on 2026-12-12 (see below)                    |
| Guide, missing                 | 1      | Building Manager's Guide                                   |
| Translations                   | 18     | 16 linked on 2026-12-12; 2 are dead links on the live page |
| Videos                         | 8      | all 8 linked                                               |
| Other, missing                 | 1 of 5 | the Environmental Health fees report page                  |

## Linked in the mockup

| Document                                                        | Mockup page                                                                      |
| --------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| 16 Steps to a Healthy Home (52246, HTML)                        | Topic                                                                            |
| Owner-operator guidelines for vector control 2026 (52936, HTML) | Topic; IPM for property owners (added 2026-12-12)                                |
| Integrated Pest Management: Rats and Mice (52927, HTML)         | Keep rats and mice out (added 2026-12-12)                                        |
| Mosquito Flyer, English (52928, HTML)                           | Mosquito Control Program (added 2026-12-12, content converted into two sections) |
| Tenant guidelines for unit preparation (23140, PDF)             | Topic                                                                            |
| Pest Control Reporting Form (23712, XLS)                        | Topic                                                                            |
| Tenant complaint form, four languages (23130, PDF)              | Article 11 compliance; Guides in other languages (added 2026-12-12)              |
| Bed bug complaint response log (23133, PDF)                     | Article 11 compliance, for bed bugs only (added 2026-12-12)                      |
| Bed bug written plan (23125, PDF)                               | Bed bugs: prevent and prepare (added 2026-12-12)                                 |
| Bed bug disclosure to prospective tenants (23711, DOCX)         | Bed bugs: prevent and prepare (added 2026-12-12)                                 |
| Bed bug disposal label (23692, PDF)                             | Bed bugs: prevent and prepare (added 2026-12-12)                                 |
| Pest Control Reporting Instructions (23713, PDF)                | Topic, beside the form (added 2026-12-12)                                        |

## Superseded

- **Owner/Operator Guidelines for Vector Control (23714, PDF):** replaced by the 2026 HTML version (52936).
- **Mosquito Flyer, English (23121, PDF):** replaced by the HTML version (52928). The PDF's translations are still the only non-English versions (see Translations).

## Content absorbed, not linked

- **Rules and Regulations for Prevention and Control of Bed Bugs (23123):** cited as a source by _Bed bugs: prevent and prepare_ and _Report bed bugs_.
- **Rules and Regulations for Rodents and other Vectors (23116 PDF, 2007; 52937 DOCX):** two files, counted as two. Cited by _Article 11 compliance_, _IPM for property owners_ and _Keep rats and mice out_. Ask HHVC which file is current before linking either.
- **Tenant's Bed Bugs Control Guidelines (23594):** cited by _Bed bugs: prevent and prepare_.

## Guide, missing

- **Building Manager's Guide (26209, PDF; Chinese and Filipino too):** not linked anywhere. Its content was not reviewed in this audit, so whether _IPM for property owners_ already covers it is open.

## Owner tools and forms, missing

These are templates and forms, so they stay documents rather than becoming pages. Today nothing in the mockup links them, and once the collection retires nothing on sf.gov will either.

- Employee training for bed bugs (23139)
- SRO Hotel Managers Bed Bugs Control Guidelines (23589)

**Linked 2026-12-12:** the disposal label (23692), a 2011 "infested material, do not take" sign in English, Spanish and Chinese, from the bullet on _Bed bugs: prevent and prepare_ that already told readers to label what they throw out; and the reporting instructions (23713) on the Topic beside their form. The instructions are a 2012 letter: the census-tract lookup it links (factfinder2.census.gov) no longer answers, and it names two staff contacts. Ask HHVC whether an updated version exists before publishing.

**Fixed 2026-12-12:** _Article 11 compliance_ linked its "complaint forms and log template" through this collection, so the link would have landed on the Topic after the retirement. It now links the tenant complaint form (23130) and, for bed bugs, the response log (23133). The log is laid out for hotels and covers bed bugs only, so no general vermin log template exists. The complaint form still prints the old 1390 Market St address; ask HHVC for an updated file.

## Translations

All 16 that open are now on _Guides in other languages_ (2026-12-12), grouped by language, replacing its five PLACEHOLDER cards. The four-language tenant complaint form is listed under Chinese, Spanish and Tagalog too.

**Dead on the live page:** the Building Manager's Guide in Chinese and in Filipino both return 404.

| Document                       | Languages on the live page |
| ------------------------------ | -------------------------- |
| Building Manager's Guide       | Chinese, Filipino          |
| Mosquito Flyer                 | Chinese, Russian, Tagalog  |
| Bed bug written plan           | Chinese, Gujarati, Hindi   |
| Bed bug complaint response log | Gujarati, Hindi            |
| Unit preparation guidelines    | Chinese                    |
| SRO Hotel Managers' Guide      | Chinese, Gujarati, Hindi   |
| Tenant's Bed Bugs Guide        | Chinese, Gujarati, Hindi   |
| Tenant complaint form          | Hindi                      |

**Live-page defect:** nine entries say "Also available in Spanish", but the word "Spanish" is part of the English document's link. No Spanish file is linked anywhere on the page.

## Videos

All eight are now linked, seven of them added on 2026-12-12. Six are on YouTube from Children's EHP SFDPH, SFDPH's Children's Environmental Health Program; the indoor air and cleaning videos are SF Environment's.

| Video                                  | Mockup page                                                  |
| -------------------------------------- | ------------------------------------------------------------ |
| Roach prevention, English              | Topic; Control cockroaches without sprays (added 2026-12-12) |
| Roach prevention, Chinese              | Guides in other languages (added 2026-12-12)                 |
| Roach prevention, Spanish              | Guides in other languages (added 2026-12-12)                 |
| Dealing with mold, English             | Reduce moisture and mold (added 2026-12-12)                  |
| Dealing with mold, Spanish and Chinese | Guides in other languages (added 2026-12-12)                 |
| Improving indoor air quality           | Topic, Guides and forms (added 2026-12-12)                   |
| Cleaning and disinfecting products     | Topic, Guides and forms (added 2026-12-12)                   |

The live page calls the mold videos "Dealing with mold". On YouTube the English one is "Make a healthy home for your child: It's possible" (2016, 2:23). Its transcript confirms it is about mold: airing out rooms, getting leaks fixed, weekly cleaning.

_Improving indoor air quality_ is "San Francisco Healthy Homes: Simple Actions Make a Difference" (SF Environment, June 2020). _Identifying cleaning and disinfecting products_ (misspelled "clenaing" on the live page) is "Safer Cleaning and Disinfection for a Healthy Home Presentation" (SF Environment, April 2021, 13:58). It was made during COVID-19, so HHVC should confirm it still wants it.

## Other

- EPA: Asthma Triggers: Gain Control. Linked on 2026-12-12 from the asthma sentences on _Reduce moisture and mold_ and _Control cockroaches without sprays_.
- The live page's fee link is the October 2024 Environmental Health fees report page. The mockup links the FY25–26 fee schedule PDF instead, which is newer.
