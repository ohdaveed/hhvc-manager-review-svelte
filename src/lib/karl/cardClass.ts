/**
 * The card class: how a section's cards reach the published page.
 *
 * It is authored data. A section with `cards` in `src/lib/data/*.ts` carries
 * `cardClass`, and `classifySection` in `$lib/legacy-core/card-inheritance.js`
 * reads that field and nothing else. The three values, and the live-page
 * evidence for each, are documented there.
 *
 * A card section with no `cardClass` is `'unknown'`: what its cards publish is
 * undecided, and the transcript flags it rather than guessing.
 */
import { classifySection } from '$lib/legacy-core/card-inheritance.js';

export const CARD_CLASSES = ['authored', 'title-only', 'inherits'] as const;

/** What a section may author as its `cardClass`. */
export type CardClass = (typeof CARD_CLASSES)[number];

/** What a card section is classified as: its authored class, or undecided. */
export type CardPublishing = CardClass | 'unknown';

type CardSection = { cardClass?: unknown; karl?: unknown };

const authoredClass = classifySection as unknown as (section: CardSection) => CardPublishing;

/*
 * The prose reading below is for AI-DRAFTED PAGES ONLY.
 *
 * A draft (`draft_pages.content`) is written by the model against a schema that
 * has no `cardClass`, so every card section of a draft would otherwise be
 * `'unknown'` and its Karl outline would tell the reviewer to resolve a
 * question the draft's own Karl mapping already answers. Until the drafting
 * schema emits the field, a draft's card class is read from its Karl mapping
 * the way every section's used to be.
 *
 * It is not a fallback for the corpus. A corpus section's Karl mapping is
 * commentary a person rewords freely, and reading a placement out of it is the
 * defect the authored field removed.
 */

/** Names a block whose entries render the destination's Title and Description. */
const INHERITS = /services subsection|resources subsection|page.{0,3} chooser/i;

/**
 * Names a block that renders the destination's Title and nothing else. Read
 * before `INHERITS`: a Related note also says 'a generic unrestricted "Page"
 * chooser', which `INHERITS` would otherwise claim.
 */
const TITLE_ONLY = /related field|related panel|related_links|resource section/i;

/** Names a block that holds authored card content. Read first. */
const AUTHORED = /table block|title and text/i;

/**
 * A negation that ends within three words of the text after it. A Karl mapping
 * describes a block by denying it as often as by naming it ("Transaction has no
 * per-step page chooser"), and a bare regex read both as naming the block.
 * Bounded to three words with no punctuation between, so a clause that denies
 * one block and then names another ("has no Contact us panel, so this maps to a
 * Title and text block") still matches the second.
 */
const NEGATED =
	/\b(?:no|not|never|without|rather than|instead of)\s+(?:[\w’'"-]+\s+){0,3}$|n[’']t\s+(?:[\w’'"-]+\s+){0,3}$/i;

/** True when `re` names a block somewhere in `note` without denying it. */
function names(re: RegExp, note: string): boolean {
	for (const match of note.matchAll(new RegExp(re.source, 'gi'))) {
		if (!NEGATED.test(note.slice(0, match.index))) return true;
	}
	return false;
}

/**
 * The card class of a section of an AI-drafted page.
 *
 * An authored `cardClass` wins, so a draft that does carry one is read exactly
 * as a corpus section is. Only a section without one is read from its Karl
 * mapping.
 */
export function classifyDraftSection(section: CardSection): CardPublishing {
	const authored = authoredClass(section);
	if (authored !== 'unknown') return authored;

	const note = typeof section.karl === 'string' ? section.karl : '';
	if (names(AUTHORED, note)) return 'authored';
	if (names(TITLE_ONLY, note)) return 'title-only';
	if (names(INHERITS, note)) return 'inherits';
	return 'unknown';
}
