/**
 * Inherited cards: cards whose words belong to the page they link to.
 *
 * A card in an `inherits` or `title-only` section that links to a corpus page
 * (`target`) publishes that page's title (and, for `inherits`, its
 * description), not its own (`CONTEXT.md`, decision D2). So it is not a field
 * of the page it sits on: it is drawn read-only, edits saved against it become
 * orphaned, and its words are judged for reading level and plain language on
 * the linked page only. An external card keeps its own words.
 *
 * This is the one definition of which cards those are. It deliberately does NOT
 * change `extractCopy`: the corpus lock hashes that map, and changing a
 * `cardClass` must not move a `content_hash`. The review's field map
 * (`pageStore.baseCopy`), the renderer and the analysis read this instead.
 */
import { deriveFieldKey } from '#lib/corpus/fieldKey.js';
import { isDraftPath } from '#lib/corpus/draftPath.ts';
import { classifySection } from '#lib/legacy-core/card-inheritance.js';
import { classifyDraftSection, type CardPublishing } from './cardClass';

export type InheritedClass = 'inherits' | 'title-only';

type CardSection = { cardClass?: unknown; karl?: unknown };
type Section = CardSection & { heading?: unknown; fieldKey?: unknown; cards?: unknown };
type Card = { target?: unknown; title?: unknown; text?: unknown; url?: unknown };

const corpusClass = classifySection as unknown as (section: CardSection) => CardPublishing;

/** The card fields an inherited card does not own. */
const CARD_FIELDS = ['title', 'text', 'url'] as const;

/** True for a page that is an AI draft, whose card class is read from its note. */
export function isDraftPage(page: { id?: unknown }): boolean {
	return typeof page.id === 'string' && isDraftPath(page.id);
}

/**
 * The class a card's words come from, or null when the words are its own.
 * `draft` picks the classifier: a draft has no authored `cardClass`
 * (`classifyDraftSection`), and a corpus section's note is never read.
 */
export function inheritedClassOf(
	section: CardSection,
	card: Card,
	draft: boolean
): InheritedClass | null {
	if (typeof card?.target !== 'string' || !card.target) return null;
	const publishing = draft ? classifyDraftSection(section) : corpusClass(section);
	return publishing === 'inherits' || publishing === 'title-only' ? publishing : null;
}

const sectionsOf = (page: { sections?: unknown }): Section[] =>
	Array.isArray(page.sections) ? (page.sections as Section[]) : [];
const cardsOf = (section: Section): Card[] =>
	Array.isArray(section?.cards) ? (section.cards as Card[]) : [];

/** Every field id on `page` that belongs to an inherited card. */
export function inheritedFieldIds(page: { id?: unknown; sections?: unknown }): Set<string> {
	const draft = isDraftPage(page);
	const ids = new Set<string>();
	sectionsOf(page).forEach((section, index) => {
		const key = deriveFieldKey(section ?? {}, index);
		cardsOf(section).forEach((card, i) => {
			if (!inheritedClassOf(section, card, draft)) return;
			for (const field of CARD_FIELDS) ids.add(`sections.${key}.cards.${i}.${field}`);
		});
	});
	return ids;
}

/**
 * `page` with every inherited card's words removed, for the analysis that
 * judges this page's own copy. Cards stay in place (only their title, text and
 * link go), so a finding on a later card still points at the right field. The
 * page itself is not changed, and a page with no inherited card is returned
 * as is.
 */
export function withoutInheritedCopy<P extends { id?: unknown; sections?: unknown }>(page: P): P {
	const draft = isDraftPage(page);
	const sections = sectionsOf(page);
	if (!sections.some((s) => cardsOf(s).some((c) => inheritedClassOf(s, c, draft)))) return page;
	return {
		...page,
		sections: sections.map((section) =>
			Array.isArray(section?.cards)
				? {
						...section,
						cards: cardsOf(section).map((card) => {
							if (!inheritedClassOf(section, card, draft)) return card;
							const rest: Record<string, unknown> = { ...card };
							for (const field of CARD_FIELDS) delete rest[field];
							return rest;
						})
					}
				: section
		)
	};
}

const CARD_FIELD_ID = /^sections\.([^.]+)\.cards\.(\d+)\.(?:title|text|url)$/;

/**
 * The linked page key of the inherited card a field id belongs to, or null.
 * How the transcript names where an orphaned edit's words now come from.
 */
export function inheritedTargetOf(
	page: { id?: unknown; sections?: unknown },
	fieldId: string
): string | null {
	const match = CARD_FIELD_ID.exec(fieldId);
	if (!match) return null;
	const sections = sectionsOf(page);
	const index = sections.findIndex((s, i) => deriveFieldKey(s ?? {}, i) === match[1]);
	if (index < 0) return null;
	const card = cardsOf(sections[index])[Number(match[2])];
	return card && inheritedClassOf(sections[index], card, isDraftPage(page))
		? (card.target as string)
		: null;
}
