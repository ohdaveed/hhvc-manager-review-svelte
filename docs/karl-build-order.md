# Karl build order

_Generated from the corpus by `src/lib/karl/afterPaste.ts`; `src/lib/karl/afterPaste.test.ts` fails when it is out of date. Do not edit by hand._

## Why it takes two passes

Karl links to an SF.gov page by picking it, so a page has to exist in Karl before anything can link to it. 41 of the 41 pages reach each other through those picks in one loop: the Agency page lists the services, and every page picks the Agency as its required Primary agency. No order builds them one at a time with every link ready.

So: create every page as a shell first, then paste.

A shell has to save, and Karl checks required fields when you save a draft, not only when you publish: its help centre says an empty required field gives "an error message on saving" ([What’s new in 2026](https://sfdigitalservices.gitbook.io/karl-sf.gov-editor-help-center/welcome/whats-new-in-2026)). So each shell fills every field Karl requires to save, listed per page below, and nothing else.

Picking a page that is still a draft works: Karl’s page search lists drafts and lets you choose them (checked in Karl on 2026-12-19), so pass 2 does not have to wait for anything to be published.

## Pass 1: create the shells

The Agency page comes first because every other page picks it as Primary agency, and Primary agency is required to save. Digital Services creates Agency pages.

| Page | Type | Slug | Fill to save | Picked by | Picks |
| --- | --- | --- | --- | --- | --- |
| Healthy Housing and Vector Control | Agency | `sf.gov/departments--healthy-housing-and-vector-control` | Title, Section title 1, Section title 2, Public records, Slug | 40 | 22 |
| Healthy housing conditions | Topic | `sf.gov/topics--healthy-housing-conditions` | Title, Primary agency, Slug | 9 | 38 |
| Learn what Healthy Housing and Vector Control can inspect | Information | `sf.gov/learn-what-hhvc-can-inspect` | Page title, Primary agency, Slug | 21 | 13 |
| San Francisco Health Code housing rules in plain language | Report | `sf.gov/health-code-article-11-plain-language` | Title, Primary agency, Slug | 10 | 11 |
| Report cockroaches or other insects | Transaction | `sf.gov/report-cockroaches-or-other-insects` | Page title, Primary agency, Slug | 8 | 11 |
| Correct a violation and close your case | Step by step | `sf.gov/correct-a-violation-and-close-your-case` | Title, Primary agency, Slug | 9 | 11 |
| Housing health rules for property owners | Information | `sf.gov/article-11-compliance-for-property-owners` | Page title, Primary agency, Slug | 5 | 8 |
| Environmental Health office | Location | `sf.gov/environmental-health-office` | Slug | 1 | 8 |
| What to expect when your building is treated for pests | Information | `sf.gov/what-to-expect-when-your-building-is-treated-for-pests` | Page title, Primary agency, Slug | 4 | 8 |
| Report rats or mice | Transaction | `sf.gov/report-rats-or-mice` | Page title, Primary agency, Slug | 13 | 8 |
| Report a pest problem, start to finish | Step by step | `sf.gov/report-a-pest-problem` | Title, Primary agency, Slug | 3 | 8 |
| Property owner responsibilities | Resource Collection | `sf.gov/property-owner-responsibilities-hhvc` | Page title, Primary agency, Slug | 6 | 7 |
| Rat-free blocks | Campaign | `sf.gov/rat-free-blocks` | Title, Primary agency, Slug | 2 | 7 |
| Report animal waste on a property | Transaction | `sf.gov/report-animal-waste-on-property` | Page title, Primary agency, Slug | 9 | 6 |
| Report bed bugs | Transaction | `sf.gov/report-bed-bugs` | Page title, Primary agency, Slug | 5 | 6 |
| Report mosquitoes or standing water | Transaction | `sf.gov/report-mosquitoes-or-standing-water` | Page title, Primary agency, Slug | 5 | 6 |
| Integrated pest management for property owners and managers | Information | `sf.gov/integrated-pest-management-for-property-owners-and-managers` | Page title, Primary agency, Slug | 10 | 6 |
| Pay a Healthy Housing citation | Transaction | `sf.gov/pay-healthy-housing-citation` | Page title, Primary agency, Slug | 3 | 6 |
| About Healthy Housing and Vector Control | About us | `sf.gov/departments--healthy-housing-and-vector-control--about` | Title, Primary agency, Slug | 2 | 5 |
| Question a Notice of Violation | Transaction | `sf.gov/question-notice-of-violation` | Page title, Primary agency, Slug | 3 | 5 |
| Find residential hotel and shelter records | Transaction | `sf.gov/find-residential-hotel-and-shelter-records` | Page title, Primary agency, Slug | 2 | 5 |
| Find complaints and inspection records | Transaction | `sf.gov/find-complaints-and-inspection-records` | Page title, Primary agency, Slug | 8 | 5 |
| Report garbage, clutter, or overgrown plants | Transaction | `sf.gov/report-garbage-clutter-or-overgrown-plants` | Page title, Primary agency, Slug | 8 | 5 |
| Healthy Housing inspections: annual summary | Report | `sf.gov/healthy-housing-inspections-annual-summary` | Title, Primary agency, Slug | 1 | 5 |
| Guides in other languages | Resource Collection | `sf.gov/guides-in-other-languages` | Page title, Primary agency, Slug | 2 | 5 |
| Report mold | Transaction | `sf.gov/report-mold` | Page title, Primary agency, Slug | 5 | 5 |
| Report pigeon droppings, nesting, or feeding | Transaction | `sf.gov/report-pigeon-droppings-nesting-or-feeding` | Page title, Primary agency, Slug | 5 | 5 |
| Keep rats and mice out of your home | Information | `sf.gov/keep-rats-and-mice-out-of-your-home` | Page title, Primary agency, Slug | 3 | 5 |
| What happens after you report a housing or pest problem | Information | `sf.gov/what-happens-after-you-report-housing-pest-problem` | Page title, Primary agency, Slug | 21 | 4 |
| Bed bugs: prevent them, find them, and get ready for treatment | Information | `sf.gov/bed-bugs-prevent-find-and-prepare-for-treatment` | Page title, Primary agency, Slug | 3 | 4 |
| Get rid of cockroaches without heavy pesticides | Information | `sf.gov/get-rid-of-cockroaches-without-heavy-pesticides` | Page title, Primary agency, Slug | 3 | 4 |
| Free integrated pest management workshop for residents | Campaign | `sf.gov/integrated-pest-management-education` | Title, Primary agency, Slug | 4 | 4 |
| Reduce moisture and mold in your home | Information | `sf.gov/reduce-moisture-and-mold-in-your-home` | Page title, Primary agency, Slug | 2 | 4 |
| Report a sewage leak or backup | Transaction | `sf.gov/report-sewage-leak-or-backup` | Page title, Primary agency, Slug | 3 | 4 |
| What tenants need to do after a Notice of Violation | Information | `sf.gov/tenant-steps-after-notice-of-violation` | Page title, Primary agency, Slug | 3 | 4 |
| Find your Healthy Housing inspector by neighborhood | Transaction | `sf.gov/find-healthy-housing-inspector-by-neighborhood` | Page title, Primary agency, Slug | 3 | 3 |
| Mosquito Control Program | Information | `sf.gov/mosquito-control-program` | Page title, Primary agency, Slug | 4 | 3 |
| Pay your annual Healthy Housing fee for apartment buildings | Transaction | `sf.gov/pay-your-annual-healthy-housing-fee-apartment-buildings` | Page title, Primary agency, Slug | 7 | 3 |
| Make a public records request | Transaction | `sf.gov/make-public-records-request-environmental-health` | Page title, Primary agency, Slug | 4 | 3 |
| Tenant rights when reporting housing conditions | Information | `sf.gov/tenant-rights-and-reporting-housing-conditions` | Page title, Primary agency, Slug | 22 | 3 |
| Free mosquito education workshop for youth | Campaign | `sf.gov/mosquito-education-workshop` | Title, Primary agency, Slug | 4 | 2 |

Pages are listed by how many pages they pick, most first, so the pages with the most linking to do in pass 2 are at the top.

## Pass 2: paste and pick

For each page, paste its copy from Build in Karl, then work down the "After you paste" list at the end of its Markdown export. Every page on that list exists by now.

Three things the paste tests on 2026-12-19 showed (a Transaction, an Information and a Step by step page):

- **Links to other SF.gov pages paste as plain text.** Select the words and add the link with the Link tool, choosing the page. The "After you paste" list names each one.
- **A field that is only one bullet pastes as a plain paragraph.** Turn on the bulleted list in the empty field first, then paste. A field with a paragraph and a list, or a list of two or more, pastes as it should.
- **Karl numbers the steps on a Step by step page itself.** Paste each step's title and description into its own Step block; do not type the number.
