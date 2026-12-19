# Karl build order

_Generated from the corpus by `src/lib/karl/afterPaste.ts`; `src/lib/karl/afterPaste.test.ts` fails when it is out of date. Do not edit by hand._

## Why it takes two passes

Karl links to an SF.gov page by picking it, so a page has to exist in Karl before anything can link to it. 41 of the 41 pages reach each other through those picks in one loop: the Agency page lists the services, and every page picks the Agency as its required Primary agency. No order builds them one at a time with every link ready.

So: create every page as a shell first, then paste.

Two things this depends on are not yet confirmed in Karl, and the first real paste test should settle them:

- **Saving a shell with required fields empty.** Wagtail 7.0 and later lets a draft save with required fields left empty and checks them on publish ([Wagtail guide, "New in Wagtail 7.0"](https://guide.wagtail.org/en/releases/new-in-wagtail-7-0/)). Which Wagtail version Karl runs is not known here.
- **Picking a page that is still a draft.** Karl’s help centre does not say whether its page search lists unpublished pages.

## Pass 1: create the shells

Each shell needs only its title, its slug (Promote tab) and its Primary agency. The Agency page comes first because every other page picks it; Digital Services creates Agency pages.

| Page | Type | Slug | Picked by | Picks |
| --- | --- | --- | --- | --- |
| Healthy Housing and Vector Control | Agency | `sf.gov/departments--healthy-housing-and-vector-control` | 40 | 22 |
| Healthy housing conditions | Topic | `sf.gov/topics--healthy-housing-conditions` | 9 | 38 |
| Report a pest problem, start to finish | Step by step | `sf.gov/report-a-pest-problem` | 3 | 17 |
| Learn what Healthy Housing and Vector Control can inspect | Information | `sf.gov/learn-what-hhvc-can-inspect` | 21 | 13 |
| Health Code Article 11 in plain language | Report | `sf.gov/health-code-article-11-plain-language` | 10 | 11 |
| Report cockroaches or other insects | Transaction | `sf.gov/report-cockroaches-or-other-insects` | 9 | 11 |
| Correct a violation and close your case | Step by step | `sf.gov/correct-a-violation-and-close-your-case` | 9 | 11 |
| Article 11 compliance for property owners | Information | `sf.gov/article-11-compliance-for-property-owners` | 5 | 8 |
| Environmental Health office | Location | `sf.gov/environmental-health-office` | 1 | 8 |
| What to expect when your building is treated for pests | Information | `sf.gov/what-to-expect-when-your-building-is-treated-for-pests` | 4 | 8 |
| Report rats or mice | Transaction | `sf.gov/report-rats-or-mice` | 14 | 8 |
| Property owner responsibilities | Resource Collection | `sf.gov/property-owner-responsibilities-hhvc` | 6 | 7 |
| Rat-free blocks | Campaign | `sf.gov/rat-free-blocks` | 2 | 7 |
| Report animal waste on a property | Transaction | `sf.gov/report-animal-waste-on-property` | 10 | 6 |
| Report bed bugs | Transaction | `sf.gov/report-bed-bugs` | 6 | 6 |
| Report mosquitoes or standing water | Transaction | `sf.gov/report-mosquitoes-or-standing-water` | 6 | 6 |
| Integrated pest management for property owners and managers | Information | `sf.gov/integrated-pest-management-for-property-owners-and-managers` | 10 | 6 |
| Pay a Healthy Housing citation | Transaction | `sf.gov/pay-healthy-housing-citation` | 3 | 6 |
| About Healthy Housing and Vector Control | About us | `sf.gov/departments--healthy-housing-and-vector-control--about` | 2 | 5 |
| Question a Notice of Violation | Transaction | `sf.gov/question-notice-of-violation` | 3 | 5 |
| Find residential hotel and shelter records | Transaction | `sf.gov/find-residential-hotel-and-shelter-records` | 2 | 5 |
| Find complaints and inspection records | Transaction | `sf.gov/find-complaints-and-inspection-records` | 8 | 5 |
| Report garbage, clutter, or overgrown plants | Transaction | `sf.gov/report-garbage-clutter-or-overgrown-plants` | 9 | 5 |
| Healthy Housing inspections: annual summary | Report | `sf.gov/healthy-housing-inspections-annual-summary` | 1 | 5 |
| Guides in other languages | Resource Collection | `sf.gov/guides-in-other-languages` | 2 | 5 |
| Report mold | Transaction | `sf.gov/report-mold` | 6 | 5 |
| Report pigeon droppings, nesting, or feeding | Transaction | `sf.gov/report-pigeon-droppings-nesting-or-feeding` | 6 | 5 |
| Keep rats and mice out of your home | Information | `sf.gov/keep-rats-and-mice-out-of-your-home` | 3 | 5 |
| What happens after you report a housing or pest problem | Information | `sf.gov/what-happens-after-you-report-housing-pest-problem` | 21 | 4 |
| Bed bugs: prevent them, find them, and get ready for treatment | Information | `sf.gov/bed-bugs-prevent-find-and-prepare-for-treatment` | 3 | 4 |
| Get rid of cockroaches without heavy pesticides | Information | `sf.gov/get-rid-of-cockroaches-without-heavy-pesticides` | 3 | 4 |
| Free integrated pest management workshop for residents | Campaign | `sf.gov/integrated-pest-management-education` | 4 | 4 |
| Reduce moisture and mold in your home | Information | `sf.gov/reduce-moisture-and-mold-in-your-home` | 2 | 4 |
| Report a sewage leak or backup | Transaction | `sf.gov/report-sewage-leak-or-backup` | 4 | 4 |
| What tenants need to do after a Notice of Violation | Information | `sf.gov/tenant-steps-after-notice-of-violation` | 3 | 4 |
| Find your Healthy Housing inspector by neighborhood | Transaction | `sf.gov/find-healthy-housing-inspector-by-neighborhood` | 3 | 3 |
| Mosquito Control Program | Information | `sf.gov/mosquito-control-program` | 4 | 3 |
| Pay your annual Healthy Housing fee for apartment buildings | Transaction | `sf.gov/pay-your-annual-healthy-housing-fee-apartment-buildings` | 7 | 3 |
| Make a public records request | Transaction | `sf.gov/make-public-records-request-environmental-health` | 4 | 3 |
| Tenant rights when reporting housing conditions | Information | `sf.gov/tenant-rights-and-reporting-housing-conditions` | 22 | 3 |
| Free mosquito education workshop for youth | Campaign | `sf.gov/mosquito-education-workshop` | 4 | 2 |

Pages are listed by how many pages they pick, most first, so the pages with the most linking to do in pass 2 are at the top.

## Pass 2: paste and pick

For each page, paste its copy from Build in Karl, then work down the "After you paste" list at the end of its Markdown export. Every page on that list exists by now.
