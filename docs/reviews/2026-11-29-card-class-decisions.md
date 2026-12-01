# Card class for the 14 undecided card sections (D3), 2026-11-29

**Approved and applied 2026-11-29**, all 12 as suggested. Findings C and D are
fixed in the Karl notes, and A was done on 2026-11-30. **Findings B, D (Row 14), E, and F
resolved 2026-11-30:** both undecided card sections (Row 11 `mosquito-control-program` and
Row 14 `report/healthy-housing-inspections-annual-summary`) were folded into authored body
links in Title and text blocks (0 `undecided` card sections remain), the fee-schedule PDF
link was unified to the newer Sept 2025 upload, and `"16 Steps to a Healthy Home"` was
retitled `"15 Steps to a Healthy Home"` to match the linked document. Changing a `cardClass`
moves no `content_hash`, so no `corpus:lock` was needed.

Applying the classes turned up a transcript bug. For an `inherits` or
`title-only` section, `karl-transcript.js` printed a block title only for
Agency subsections, so Topic Services/Resources blocks and Location Services
lost their titles once they were decided. Both now keep them: Topic as `Title`,
Location as `Subsection — Title`, as on the live pages below. Before this, the
transcript also printed nothing at all for the undecided Fee schedule and
guides-in-other-languages Related pages cards, beyond a flag.

A card class says whose words Karl publishes for a section's cards: **authored**
(the card's own words), **inherits** (the linked page's title and description;
an external entry keeps its own text), **title-only** (the linked page's title,
nothing else), or **undecided**.

## What was checked, and what it showed

The checks below come from three sources: the corpus precedents (classes already
decided for the same Karl block), `src/lib/karl/schema.ts`, and live SF.gov pages
scraped on 2026-11-29.

- **Topic Services and Resources blocks render title AND description.** On the
  live sf.gov/topics--healthy-housing-conditions, every Services and Resources
  entry shows a title and a description, including external entries. The control
  is the "Pay your annual healthy housing fee for apartment buildings" entry. Its
  description, "You need to pay this annual fee if you own an apartment building
  with 3 or more rental units.", is exactly the `description` meta of the
  destination page. So the description is the linked page's own, not authored on
  the Topic page. This is the same behaviour as Agency Services/Resources, which
  is already `inherits` (5 sections).
- **Location Services renders the same shape.** On the live
  sf.gov/location--san-francisco-city-hall, the Services entries show a title and
  a description. This page has no destination whose description I compared, so
  this rests on shape plus the Topic control, not on a control of its own.
- **Resource Collection has no Related panel** (`relatedTargets: null`). A
  "Related pages" group there becomes a second Body → Resources → Resource
  section. That block was verified `title-only` on 2026-08-08, and
  `property-owner-responsibilities-hhvc`'s "Related pages" is already decided
  that way.
- **Report has no Related panel** (`relatedTargets: null`, "the live form has
  none"), so a Report "Related pages" section has no Karl home.
- **Body → Documents** carries each document's own title and text. Both
  Documents sections on `resource/guides-in-other-languages` are already
  `authored`.

## The table

| #   | Page · section                                                      | Cards                    | Suggested class | Evidence                                                                                                                         |
| --- | ------------------------------------------------------------------- | ------------------------ | --------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `property-owner-responsibilities-hhvc` · Fee schedule               | 1 external PDF, has text | **authored**    | Body → Documents, the same block as the two `authored` Documents sections on guides-in-other-languages.                          |
| 2   | `topics--healthy-housing-conditions` · Report pests                 | 5 internal, no text      | **inherits**    | Topic Services block; the live control above.                                                                                    |
| 3   | `topics--healthy-housing-conditions` · Report sanitation problems   | 4 internal, no text      | **inherits**    | Topic Services block.                                                                                                            |
| 4   | `topics--healthy-housing-conditions` · If you got a notice          | 4 internal, no text      | **inherits**    | Topic Services block.                                                                                                            |
| 5   | `topics--healthy-housing-conditions` · For property owners          | 4 internal, no text      | **inherits**    | Topic Services block.                                                                                                            |
| 6   | `topics--healthy-housing-conditions` · Look up records              | 5 internal, no text      | **inherits**    | Topic Services block.                                                                                                            |
| 7   | `topics--healthy-housing-conditions` · Learn more                   | 5 internal, no text      | **inherits**    | Topic Resources block; the live Resources entries show title and description.                                                    |
| 8   | `topics--healthy-housing-conditions` · Programs and workshops       | 4 internal, no text      | **inherits**    | Topic Resources block.                                                                                                           |
| 9   | `topics--healthy-housing-conditions` · Prevent pests and mold       | 5 internal, no text      | **inherits**    | Topic Resources block.                                                                                                           |
| 10  | `topics--healthy-housing-conditions` · Guides and forms             | 1 internal, 7 external   | **inherits**    | Topic Resources block of external links. See finding A.                                                                          |
| 11  | `mosquito-control-program` · More mosquito resources                | 4 external, have text    | **undecided**   | Its own Karl note says there is no clean mapping and asks to raise it with Digital Services. See finding B.                      |
| 12  | `location/environmental-health-office` · What you can do here       | 3 internal, no text      | **inherits**    | Location Services; the live shape matches Topic and Agency. No control of its own.                                               |
| 13  | `resource/guides-in-other-languages` · Related pages                | 3 internal, no text      | **title-only**  | Resource Collection has no Related panel; second Resource section, as for `property-owner-responsibilities-hhvc`. See finding C. |
| 14  | `report/healthy-housing-inspections-annual-summary` · Related pages | 3 internal, no text      | **undecided**   | Report has no Related panel, so the section has no Karl home and its class cannot be judged yet. See finding D.                  |

Result if approved: 12 decided (1 authored, 10 inherits, 1 title-only), with 2
kept undecided on purpose. Deciding a section also puts it under the
card-inheritance audit. With all 12 classes applied to a copy of the corpus, the
audit reports **0 findings**: every internal card's title already matches its
destination, and no title-only card carries text.

## Findings the table turned up

- **A. External links in an inheriting section need their own text.** In row 10,
  seven external cards have no text. Karl keeps an external entry's own
  description, and every external entry on the live Topic page has one. So as
  written, those seven publish with an empty description. Someone needs to write
  that copy. It does not block the class.
  **Done 2026-11-30:** each of the seven now has a description, written from the
  linked document itself (read that day) rather than from its title. They are
  split into short sentences, because the first draft pushed the Topic page's
  average to 15.6 words per sentence, over the plain-language limit of 15.
- **B. Row 11 still needs a Karl home.** It is four external links with their own
  text on an Information page. Related takes internal pages only, and there is no
  Title and text block to fold the links into. That is a placement question for
  Digital Services. Once it is answered, the class follows: folding the links
  into body copy would make them `authored`.
- **C. Row 13's Karl note is stale.** It says "the Custom section or Related",
  but Resource Collection has no Related panel. If the row is approved, the note
  should say "a second Body → Resources → Resource section", matching
  `property-owner-responsibilities-hhvc`.
- **D. Row 14's Karl note is wrong.** It says "Maps to Related", but Report has
  no Related panel. The section needs a placement (for example, body links in a
  Title and text block, which would be `authored`) before it has a class.
- **E. Two different fee-schedule files.** Row 1 links
  `Website_Fees_FY25-26_1M8m5aT.pdf` on `media.api.sf.gov`. Row 10's last card
  links `Website_Fees_FY25-26_fgM2WjX.pdf` on `api.sf.gov`. One of them is
  probably stale, and which one is current is not checked here. The row 10 file
  holds the fiscal year 2025–26 and 2024–25 fees (read 2026-11-30), so its new
  description says 2025–26.
- **F. "16 Steps to a Healthy Home" is titled "15 steps" inside.** The linked
  document (`52246/16_Steps_to_a_Healthy_Home.html`) calls itself "15 steps to a
  healthy home". The card title was left as it is; which name is right is a
  content call.
