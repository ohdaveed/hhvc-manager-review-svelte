/**
 * Card copy that Karl will not publish, found in the corpus.
 *
 * A card in an Agency Services/Resources subsection, a Related panel or a
 * Resource Collection's Resource section is a page picker: Karl renders the
 * DESTINATION page's words, not the card's. So card copy that differs from what
 * Karl will render shows a reviewer words that never reach SF.gov, and
 * approving those words is the whole point of this tool. Ported from the
 * vanilla app's `build_scripts/audit-card-inheritance.js`, which was a report;
 * here the corpus test asserts there are no findings.
 *
 * The rules, per `classifySection` (`$lib/legacy-core/card-inheritance.js`,
 * where the evidence for each class is recorded):
 *
 * - `title-only`: Karl renders the destination's title and a link, nothing
 *   else, for ANY entry, internal or external. Card text is dead.
 * - `inherits`: an internal entry renders the destination's title AND
 *   description, so its own text is dead. An EXTERNAL entry keeps its authored
 *   text, measured on 2026-08-09 across the SF.gov agency pages (333 of 363
 *   external entries render a description of their own), so it is not flagged.
 * - Either class: an internal card's title must equal its destination's,
 *   because that title is what publishes.
 * - `authored` and undecided (`unknown`) sections are not judged.
 *
 * Pages are read directly rather than through `buildSitemap`, which skips
 * external cards.
 */
import { classifySection } from '$lib/legacy-core/card-inheritance.js';

export type CardRule =
	| 'title-only-has-text'
	| 'inherits-internal-has-text'
	| 'title-differs-from-destination'
	| 'target-missing';

export type CardFinding = {
	slug: string;
	/** Section index on the page. */
	section: number;
	/** Card index within the section. */
	card: number;
	rule: CardRule;
	detail: string;
};

type Card = { title?: unknown; text?: unknown; target?: unknown; url?: unknown };
type Page = { slug?: unknown; sections?: unknown };
type Destination = { title?: unknown };

const hasText = (value: unknown) => typeof value === 'string' && value.trim().length > 0;
const trimmed = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

/**
 * Every inherited card in `pages` whose copy differs from what Karl publishes.
 * `byKey` is the corpus key vocabulary a card's `target` names (`pagesByKey`).
 */
export function auditCardInheritance(
	pages: readonly object[],
	byKey: Readonly<Record<string, object>>
): CardFinding[] {
	const findings: CardFinding[] = [];
	for (const page of pages as Page[]) {
		const slug = String(page.slug ?? '');
		const sections = Array.isArray(page.sections) ? page.sections : [];
		sections.forEach((section, sectionIndex) => {
			const publishes = classifySection(section);
			if (publishes !== 'inherits' && publishes !== 'title-only') return;
			const cards: Card[] = Array.isArray(section?.cards) ? section.cards : [];
			cards.forEach((card, cardIndex) => {
				const add = (rule: CardRule, detail: string) =>
					findings.push({ slug, section: sectionIndex, card: cardIndex, rule, detail });
				const target = typeof card.target === 'string' && card.target ? card.target : null;

				if (publishes === 'title-only' && hasText(card.text)) {
					add(
						'title-only-has-text',
						'Karl shows only the linked title here, so this text never publishes.'
					);
				}
				if (!target) return;
				if (publishes === 'inherits' && hasText(card.text)) {
					add(
						'inherits-internal-has-text',
						'Karl shows the linked page’s own description here, so this text never publishes.'
					);
				}
				const destination = byKey[target] as Destination | undefined;
				if (!destination) {
					add('target-missing', `"${target}" names no page in the corpus.`);
					return;
				}
				if (trimmed(card.title) !== trimmed(destination.title)) {
					add(
						'title-differs-from-destination',
						`Karl publishes "${trimmed(destination.title)}", not "${trimmed(card.title)}".`
					);
				}
			});
		});
	}
	return findings;
}
