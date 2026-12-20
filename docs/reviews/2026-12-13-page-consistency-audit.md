# Page consistency and Karl-buildability audit — 2026-12-13

All 41 pages at `9121887`, checked by six read-only auditors split by content type, plus a corpus-wide consistency pass. No Karl MCP was available. The sources were `docs/karl-export-field-map.md`, `KARL_PANELS`, `src/lib/karl/contentTypeRules.ts` and `componentSupport.ts`, the Karl Editor Help Center (fetched 2026-12-13), and live sf.gov pages. Items already recorded in `docs/reviews/` are left out, except where this audit found them stale or contradicted.

Every page gives **0 unmapped and 0 flags** from `buildTranscript`. That number is too generous: §1 lists places where the transcript writes copy into fields Karl does not have, or does not flag a missing destination.

Findings marked **✔** were re-measured by the orchestrator after the auditor reported them.

**Status, 2026-12-13:** the findings below were fixed in the commit after this report on the same branch, with these exceptions, which stay open:

- Facts no source confirms: the 415-252-3806 workshop line, 311 texting, the workshop and IPM placeholders, the Report date and the Rat-free blocks contact. Each is now recorded in its page's notes or in `src/lib/facts/registry.ts`.
- The "Contact the inspector or investigator" actions on Information pages. They are open questions in the editorNotes.
- The bed bugs response timeline. It is flagged in `unverifiedReason`.
- Straight versus curly apostrophes. Changing them would give every affected field a new id for a cosmetic difference.
- Primary agency on 22 pages, which the transcript still flags. It is chosen by hand in Karl on every page (U6).
- The one callout left on the Article 11 guide.

Copy changed on 35 of the 41 pages, so the fields whose wording changed have new ids (`corpus.lock` regenerated). Saved review edits on an old id now show as orphaned. Production has the new copy only after `bun run corpus:import`.

**Status, 2026-12-20**, re-measured on `641c4dd`:

- The Article 11 callout is fixed. Report content offers only Body and Table, so the disclaimer is now the last paragraph of its section's Body, with its bold lead-in. No page in the corpus carries a callout Karl cannot place (`tests/karlOrphanNotice.test.ts` expects none).
- B1 has a destination since #401: the 9 report pages' `Report through 311` button links the 311 residential building form (`cs_residential_building`).
- These four exceptions still stand:
  - The unconfirmed facts are all still present: `phone: ['415-252-3806']` on the mosquito workshop, "Call or text 311." on the Article 11 compliance page and the IPM property managers page, and `PLACEHOLDER` text on the citation payment page, the insects and pigeon reports, Rat-free blocks and the annual inspections report. HHVC has to answer each one; none can be fixed from a source this repo has.
  - The "Contact the inspector or investigator" actions are still on 4 pages: the citation payment page, the Article 11 compliance page, tenant steps after a notice and the correct-a-violation step.
  - The bed bugs timelines still conflict: "within 2 working days" (`unverifiedReason`, Director's Rules Owner 2.4–2.6) and "within 72 hours" on `bed-bugs-prevent-and-prepare.ts`, and "within 2 working days" on `report-bed-bugs.ts`.
  - The apostrophe and Primary agency items are unchanged: straight apostrophes are left as they are, and Primary agency is still chosen by hand in Karl.
- Production still needs `bun run corpus:import` for the copy changed since 2026-12-13.

## 1. Blocks the build

| #   | Page                                                                                              | Finding                                                                                                                                                                                                                                                                                    | Source                                                                                                   |
| --- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| B1  | All 9 report pages                                                                                | ✔ The main `Report through 311` button has no `buttonUrl` or `buttonTarget`. The transcript emits `Button link → destination \| None` without a flag. Other 311 actions point elsewhere: `sf311.org` (IPM education), `topics--311-online-services` (Agency), and `rodentsReport` (Topic). | Field map, Button link (`SF.gov page` / `External URL`); live 311 report pages link the 311 form         |
| B2  | `pay-healthy-housing-fee.ts:12`                                                                   | ✔ The Cost description is 152 characters. Use the **Range** radio ($103–$808) with a short description.                                                                                                                                                                                    | Live form cap of 120 (`KARL_FLAGS.costDescriptionMaxChars`)                                              |
| B3  | `keep-rats-and-mice-out.ts:5`, `pest-treatment-in-your-building.ts:5`                             | ✔ Descriptions of 111 and 112 characters.                                                                                                                                                                                                                                                  | Help Center, Description: up to 110                                                                      |
| B4  | `hhvc-inspection-scope.ts:97`                                                                     | ✔ The DBI link is `(#)`. Mold, sewage and Agency link `sf.gov/report-residential-building-concern`.                                                                                                                                                                                        | A rich-text link needs a destination                                                                     |
| B5  | `agency-service-grouping.ts`                                                                      | ✔ **Public records** is left empty on purpose (editorNote), but the panel is required. The transcript flags it; `placementsFor` does not.                                                                                                                                                  | Field map:620 (required); Help Center: Agencies "must include public record request contact information" |
| B6  | `mosquito-education-workshop.ts:147,198,225`; `integrated-pest-management-education.ts:25,80,107` | ✔ The transcript tells the editor to type a Spotlight callout, an Accordion callout and a Top facts intro paragraph. Karl has none of these fields. Fold them into the Spotlight description, the Accordion sidebar, or drop them.                                                         | Field map, Campaign; transcript `emitCallout` / `emitSectionProse`                                       |
| B7  | `integrated-pest-management-property-managers.ts:97-117`                                          | ✔ A card to `ownerHub` inside a Title and text block. Its note offers Related, but Related cannot take a Resource Collection. The transcript invents `Entry 1 — Title/Text` fields.                                                                                                        | Field map, Information (Title and text = Title + Text)                                                   |
| B8  | `keep-rats-and-mice-out.ts:31-52`                                                                 | ✔ The CC BY 2.0 photo needs attribution, but the Information Image block has no caption field. The transcript lists `attribution` as a field. Type it into the adjoining Text, or choose a photo that needs no attribution.                                                                | Help Center, image guidance (attribution required)                                                       |

## 2. Consistency across pages of one type

**Transaction: the 9 report pages**

- Four different step sequences. Gather → Start on 6 pages; owner step first on bed bugs; moisture → owner first on mold; report → details → next on sewage. The tell-the-owner advice is a step on 2 pages, a Things to know item on 1, and missing on 6.
- Response time is hidden in the collapsed "While you wait" accordion on 8 pages and in Things to know only on sewage. The Help Center lists response time under Things to know and says not to accordion content every reader needs.
- `report-rats-or-mice.ts:24-29` still has the landlord-notice and "report for someone else" lines that the other 8 dropped on 2026-11-26. Bed bugs and sewage say the opposite.
- `report-bed-bugs.ts:24` puts confidentiality in Things to know instead of the shared Callout used in the gather step on the other 8.
- Mold and mosquito have 2 buttons each; the Help Center recommends one. On mold the DBI button comes before 311.
- Pigeon's "If someone is feeding pigeons" step comes after the 311 button but tells you what to put in the report.
- The Health Code citation sits in a different step on each page. The gather checklists on garbage and mold have no bold lead-ins. Related lists differ in order and membership.
- The 311 phone lines appear twice on each page: in `contact` and in the step's `after` text. "Other ways to report" is a Text block. Live 311 pages put it in Special cases and link the iOS and Android apps.

**Transaction: the other 7**

- The scope explainers on 4 lookup pages ("What you can look up" and similar) have notes that say _Things to know, before What to do_. The transcript sends them to `custom_section`, which renders _after_ What to do. The mockup order is not what Karl would publish.
- `lookup-residential-hotel-records.ts`: "What this tool covers" appears twice, in Things to know and in custom_section.
- Free services are stated three ways: Cost left out (rats), a "Free" description (4 lookups), or a sentence (appeal).
- `lookup-complaints-inspections.ts:66` has a second Related group with a heading. Karl's Related has no headings, so the heading is lost.
- `find-inspector-by-neighborhood.ts:13`: a Things to know item with an empty Title.
- The eligibility label differs on every page: "Who this information is for", "Who must pay", "What you can report".

**Information: the four pest guides**

- The landlord and report handoff is in a different place on each guide, under a different heading or none: inside "Seal holes and gaps" (rats), a closing section (cockroach and mold, two headings), and "If you think you have bed bugs".
- Cockroach has no signs section and no image; rats, bed bugs and mold each have one.
- Sections doing the same job have different headings ("Why … is a health risk" / "What bed bugs are" / "Mold is a moisture problem"; "Learn more" vs "Learn more about …").
- 6-bullet lists on rats, bed bugs and pest-treatment; cockroach trimmed its list to 5. The Spanish UC IPM link is on 3 of the 4 guides.
- Bed bugs gives two timelines in one list: the landlord has "2 working days", then "report within 72 hours".
- `ownerGuidance` breaks the group pattern: no "Learn more" block, mixed bullet styles, and no `editorStatus`.

**Information: other pages**

- Related is headed "Prevent mosquitoes on your property" on mosquito-control (rendered as cards) and "Resources" on article-11-compliance. Karl publishes "Related".
- `api.sf.gov/documents` links are a Document upload in one note and an External link in the transcript. SF.gov pages are entered as External links instead of Internal (tenant-rights, scope).
- New actions with the City on Information pages ("Contact the inspector…", "Contact the investigator named on your notice"). The rule against actions on Information pages is from the repo's rules; the Help Center's broader reading is unconfirmed.
- `tenant-rights-reporting.ts:80`: the mockup draws two tiles that the `karl` note folds into one Title and text block. Karl publishes them as links, not tiles.

**Campaign (3)**

- No shared skeleton. Rat-free puts Top facts after Spotlight 1; both workshops put it after Spotlight 2, an order Karl's panel order (S1 → Top facts → Additional content → S2) cannot reproduce.
- Contact is handled three ways: none on rat-free, a Top facts "Contact" fact with an unverified number on the mosquito workshop, and Contact us plus a repeated fact on IPM.
- The 2026-11-24 review's claim that "Campaigns have no Contact us field" is contradicted by field-map E1 (`contact`) and by live shop-dine-sf.

**Topic, Resource Collection, Report**

- The Topic lists Information, Resource Collection and Report pages under Services. The Help Center says Services is for Transaction and Step by step pages. "Guides and forms" has 10 cards against the page's own 3–5 rule.
- `guides-in-other-languages.ts:281`: the closing prose lands in Introductory text, so it renders **above** the documents. It needs Custom section. The videos sit inside per-language Document sections; Karl groups all Documents under one H2, so the per-language grouping won't survive.
- The two Reports share no structure: one has Date, Spotlight and authored cards, the other has none of these, a partner agency, and markdown bullets.
- About us `cardClass: 'inherits'` has no recorded evidence. The field map gives `inherits` to Agency only.

## 3. Facts that contradict each other across pages

- **HHVC contact set:**
  - Appeal and Location: 311 (call or text), 415-252-3800, email.
  - IPM: 311 and email.
  - Pay fee: email and 415-252-3800.
  - The 9 report pages: 311, 415-701-2311 and TTY 711, with no texting.
  - Mosquito workshop: "Call or email" with no email given.
- ✔ **Fee schedule PDF** (`api.sf.gov/documents/17453`): "Covers fiscal year 2025–26" on the Topic. The same card on ownerHub is sourced to FY26–27, with a note saying not to publish until the FY26–27 URL exists. Its title also differs between the two pages.
- ✔ `health-code-article-11.ts:185`: the card to the insects report says "standing-water concerns", which belong to the mosquito report.
- **Program name:** "HHVC" comes before the full name on 4 pages and is never spelled out on 2 (tenant-notice, rodents-prevention).
- **Links to corpus pages:**
  - Agency and article11Guide link the corpus Topic by absolute URL, not by key.
  - Tenant-rights uses the slash URL form, which 308-redirects.
  - after-report's link text "Tenant rights and reporting" is out of date.
- **Cockroach page name:** it is called three things (title, SEO title, file).

## 4. Stale `karl` and editor notes (nits)

- Block ordinals are wrong in about 25 notes across Information pages. They were not updated after "Who this information is for" was added; e.g. "seventh" for block 10.
- Report pages: "The 311 action comes first" on 6 pages where the gather step is first. Card counts are wrong on mold (says 5, has 4) and sewage (says 4, has 3).
- `pay-healthy-housing-citation.ts:59-60`: ✔ a duplicated bullet. Its notes and the fee page's notes describe Transaction features that don't exist.
- `variant: 'warning'` callouts (3 pages): Karl has one callout style.
- `docs/karl-export-field-map.md:386` says `contact` is unused on Transactions; all 9 report pages fill it.
- `editorStatus` is on 21 of 41 pages. Pigeon and insects contain PLACEHOLDER copy with no status.
- Apostrophes: straight on 12 pages, curly on 8, mixed on 4.

## 5. Tool defects found along the way

1. The transcript emits Campaign callouts, Top facts prose and Information "Entry N" card fields as typeable fields (B6, B7). That is why the 0-unmapped count is too generous.
2. Nothing flags a Button link with no destination (B1), or the Agency's empty required Public records panel in `placementsFor` (B5).
3. The Step by step transcript borrows Transaction wording: it gives Intro a Title, and the Steps note says "What to Do panel… Section block". On Location pages the Body note says "A Transaction page has no general body" (`karl-transcript.js:734`).
4. Campaign Related entries need a typed Link text, but the transcript says "type no description" and emits 0 fields.

## Clean

- All 234 sections have a `karl` note, and all 65 card sections have a `cardClass`.
- Every card target and in-page link key resolves.
- Every button label is 25 characters or fewer, and every title is 65 or fewer.
- Images pass `findImageIssues` and match their declared sizes.
- Partner-agency names and URLs are identical everywhere.
- `healthyhousing@sf.gov` is the only email in the corpus. Since #401 that address is `healthyhousing@sfdph.org`, on 6 pages.
