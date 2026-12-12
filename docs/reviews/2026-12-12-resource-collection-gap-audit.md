# Resource collection gap audit

What the live [Healthy housing and vermin information](https://www.sf.gov/resource--2024--healthy-housing-and-vermin-information) collection links to, and whether the mockup carries it. Fetched 2026-12-12. The transfer checklist says this collection retires and "its links fold into the Topic"; this audit checks that fold.

Matching is by `api.sf.gov/documents/<id>` (or the full URL for files without one), searched across `src/lib/data/`. A document whose content a page has absorbed but does not link is marked **absorbed**.

## Summary

The live page has 52 distinct links: 21 English documents, 18 translations, 8 videos and 5 other links (the Topic, two department pages, the Environmental Health fees report and the EPA asthma page). Each English document is counted once below.

| Status                         | Count  | Notes                                                          |
| ------------------------------ | ------ | -------------------------------------------------------------- |
| Linked in the mockup           | 6      | 3 of them added on 2026-12-12                                  |
| Superseded, no link needed     | 2      | A newer version is linked                                      |
| Content absorbed, not linked   | 4      | Pages cite them as sources; no reader-facing link              |
| Owner tools and forms, missing | 8      | No page and no link anywhere                                   |
| Guide, missing                 | 1      | Building Manager's Guide                                       |
| Translations, missing          | 18     | **Guides in other languages** is still all PLACEHOLDER         |
| Videos, missing                | 7 of 8 | Only the English roach video is linked                         |
| Other, missing                 | 2 of 5 | EPA asthma triggers; the Environmental Health fees report page |

## Linked in the mockup

| Document                                                        | Mockup page                                                                      |
| --------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| 16 Steps to a Healthy Home (52246, HTML)                        | Topic                                                                            |
| Owner-operator guidelines for vector control 2026 (52936, HTML) | Topic; IPM for property owners (added 2026-12-12)                                |
| Integrated Pest Management: Rats and Mice (52927, HTML)         | Keep rats and mice out (added 2026-12-12)                                        |
| Mosquito Flyer, English (52928, HTML)                           | Mosquito Control Program (added 2026-12-12, content converted into two sections) |
| Tenant guidelines for unit preparation (23140, PDF)             | Topic                                                                            |
| Pest Control Reporting Form (23712, XLS)                        | Topic                                                                            |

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

- Bed bug written plan (23125)
- Bed bug complaint response log (23133)
- Tenant complaint form, English/Spanish/Tagalog/Chinese (23130)
- Bed bug disposal label (23692)
- Bed bug unit treatment disclosure to prospective tenants (23711, DOCX)
- Pest Control Reporting Instructions (23713). The form it explains is linked from the Topic.
- Employee training for bed bugs (23139)
- SRO Hotel Managers Bed Bugs Control Guidelines (23589)

**Broken by the retirement:** _Article 11 compliance_ links its "complaint forms and log template" to `sf.gov/resource/2024/healthy-housing-and-pest-information`, which redirects to this collection today. After the collection redirects to the Topic, that link lands on a page with neither. It should point at 23133 and 23130 directly.

## Translations, missing

_Guides in other languages_ has five PLACEHOLDER cards. The live collection already holds 18 translated files:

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

## Videos, missing

- Roach Prevention, Chinese and Spanish (belong on _Guides in other languages_)
- Dealing with mold, English, Spanish and Chinese (English belongs on _Reduce moisture and mold_)
- Improving indoor air quality
- Identifying cleaning and disinfecting products

## Other, missing

- EPA: Asthma Triggers: Gain Control. A fit for _Reduce moisture and mold_ or _Control cockroaches without sprays_, both of which mention asthma.
- The live page's fee link is the October 2024 Environmental Health fees report page. The mockup links the FY25–26 fee schedule PDF instead, which is newer.
