import { describe, expect, it } from 'vitest';
import { CARD_CLASSES } from '#lib/karl/cardClass.ts';
import { AUTHORED, INHERITS, TITLE_ONLY, classifySection } from './card-inheritance.js';

describe('classifySection', () => {
	it.each(CARD_CLASSES)('returns an authored %s', (cardClass) => {
		expect(classifySection({ cardClass })).toBe(cardClass);
	});

	it('names the same three classes the typed vocabulary does', () => {
		expect([AUTHORED, TITLE_ONLY, INHERITS].sort()).toEqual([...CARD_CLASSES].sort());
	});

	it('is unknown for a section with no card class', () => {
		expect(classifySection({})).toBe('unknown');
	});

	it.each([['unknown'], ['Title-only'], ['related'], [''], [null], [3], [['authored']]])(
		'is unknown for a card class outside the three: %j',
		(cardClass) => {
			expect(classifySection({ cardClass })).toBe('unknown');
		}
	);

	// The defect this field replaced: the class was read out of the Karl mapping,
	// so rewording a note could move a card section to another Karl panel.
	it.each([
		'Maps to a Title and text block.',
		'Maps to the Related field: a generic unrestricted "Page" chooser.',
		'Maps to the Agency Services subsection.'
	])('does not read the Karl mapping: %s', (karl) => {
		const noted: { karl: string; cardClass?: string } = { karl };
		expect(classifySection(noted)).toBe('unknown');
		expect(classifySection({ ...noted, cardClass: 'inherits' })).toBe('inherits');
	});
});
