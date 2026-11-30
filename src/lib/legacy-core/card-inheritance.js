// eslint-disable-next-line @typescript-eslint/ban-ts-comment -- untyped legacy port; waived so the staged-file hook can commit edits here (ratchet 3 -> 2)
// @ts-nocheck
/* Shared card-inheritance classifier: the single place that decides how a
   section's cards reach the published page — whether Karl renders the
   DESTINATION page's title and description, its title alone, or the card's own
   authored words.

   An ES module with no imports and no DOM dependency. Four callers, by import:

   - `karl-transcript.js`, which tells the editor rebuilding the page which
     card words to type and which Karl fills in from the destination page.
   - `$lib/karl/sitemap.ts`, whose Sitemap view says which card text will not
     appear on SF.gov.
   - `$lib/karl/cardInheritanceAudit.ts`, whose corpus test fails when a card
     carries copy Karl will not publish.
   - `$lib/karl/inheritedCards.ts`, which says which cards are inherited, so
     the mockup draws them with the linked page's words, read-only.

   One classifier for all four is the point: two readings of the card class
   would let them disagree about what inherits, invisibly until a reviewer
   approved copy that cannot ship.

   The class is AUTHORED DATA: a section with cards carries `cardClass` in its
   data module, and this reads that field and nothing else. It used to be
   inferred by regex from the section's Karl mapping (`section.karl`), which is
   commentary written by a person -- so rewording a note could move a card
   section to a different Karl panel with no test noticing.
   `$lib/karl/cardClassMigration.test.ts` holds every class the regexes had
   decided on the day they were removed, so one does not change unnoticed.

   The mockup renderer consults it through `$lib/karl/inheritedCards.ts`
   (decision D2, 2026-11-29): an internal card in an inherits or title-only
   section shows the linked page's title (and, for inherits, its summary) as
   recorded, read-only, under a "From the linked page" link. */

/**
 * Karl blocks that render the destination's Title AND its Description. An
 * Agency Services/Resources subsection entry is only "add an SF.gov page or
 * External link", so both fields come from the page it points at.
 */
const INHERITS = 'inherits';

/**
 * Karl blocks that render the destination's Title and a link — and NOTHING
 * else. Two components live here, verified separately on 2026-08-08. Full
 * write-up in
 * `docs/source/hhvc-policy/2026-08-08-karl-card-inheritance-verification.md`.
 *
 * The **Related panel**: checked at DOM level against the live Transaction page
 * sf.gov/pay-your-annual-healthy-housing-fee-apartment-buildings, whose Related
 * entries each hold link text and no other text node.
 *
 * A **Resource Collection's Resource section**: checked across three live
 * sf.ResourceCollection pages. The decisive one is
 * sf.gov/vacancy-notice-local-agency-formation-commission, whose entry for
 * `bos-boards-commissions-and-task-forces-application-instruction` rendered
 * that page's Title and nothing else — while the destination demonstrably has
 * a Description. So the blank is Karl declining to render one, not a
 * destination with none to give. That control matters: two sibling pages
 * looked like evidence and were not, one holding only PDFs (whose in-entry
 * "Published <date>" is Document metadata) and one whose single internal link
 * could not be told apart from an inline body link.
 *
 * Resource section sat in INHERITS first, on the reasoning that it resembles a
 * Resources subsection and that keeping card text was the conservative
 * default. Conservative is not the same as correct: it left 19 cards of
 * unrenderable copy in the mockup and dressed them up as decisions a reviewer
 * would spend judgement on.
 *
 * This is a SEPARATE bucket from INHERITS rather than a member of it, because
 * the correct assertion is the opposite one: a Related card's text must be
 * EMPTY. Lumping the two together asked whether the card text equalled the
 * destination summary, which reported 49 correctly-blank cards as findings —
 * and would have had someone "fix" them by pasting in copy that cannot render.
 *
 * Note the editor help center contradicts itself here: the Transaction
 * content-type page claims the right-side bar shows "title and description".
 * The live page disproves it. Do not re-widen this from the docs alone.
 */
const TITLE_ONLY = 'title-only';

/**
 * Karl blocks that hold authored card content. A table row or a rich-text
 * block writes its own words, so a difference from the destination page is
 * expected and correct.
 */
const AUTHORED = 'authored';

const CARD_CLASSES = new Set([AUTHORED, TITLE_ONLY, INHERITS]);

/**
 * Decide how a section's cards reach the page, from the section's authored
 * `cardClass`.
 *
 * A section with no `cardClass`, or one outside the three values above, is
 * `'unknown'`: what its cards publish is undecided, and the transcript flags
 * it rather than guessing.
 *
 * @param {{cardClass?: unknown}} section
 * @returns {'authored'|'title-only'|'inherits'|'unknown'}
 */
function classifySection(section) {
	const authored = section && section.cardClass;
	return CARD_CLASSES.has(authored) ? authored : 'unknown';
}

export { classifySection, AUTHORED, INHERITS, TITLE_ONLY };
