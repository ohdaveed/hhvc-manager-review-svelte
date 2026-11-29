import { describe, expect, it } from 'vitest';
import { classifyDraftSection } from './cardClass';
import { transcriptFor } from './transcript';

const of = (karl: string) => classifyDraftSection({ karl });

describe('classifyDraftSection', () => {
	it('lets an authored card class win over the Karl mapping', () => {
		expect(
			classifyDraftSection({ cardClass: 'inherits', karl: 'Maps to a Title and text block.' })
		).toBe('inherits');
	});

	it('reads a Karl mapping that names a block positively', () => {
		expect(of('Maps to a Title and text block.')).toBe('authored');
		expect(of('Maps to the Related field: a generic unrestricted "Page" chooser.')).toBe(
			'title-only'
		);
		expect(of('Maps to the Agency Services subsection.')).toBe('inherits');
		expect(of('An external-URL card.')).toBe('unknown');
	});

	it('is unknown for a section with neither', () => {
		expect(classifyDraftSection({})).toBe('unknown');
	});

	// A note that describes a field by denying it used to be read as naming it.
	describe('ignores a block named only to deny it', () => {
		it.each([
			['Transaction has no per-step page chooser.', 'unknown'],
			["there's no accompanying Title and text block here.", 'unknown'],
			['This is not a Title and text block.', 'unknown'],
			['Shown without a Related panel.', 'unknown'],
			['Maps to the Related field, rather than a Title and text block.', 'title-only'],
			[
				'Resource Collection has no dedicated Related field — maps to a Resource section.',
				'title-only'
			]
		])('%s → %s', (karl, expected) => {
			expect(of(karl)).toBe(expected);
		});
	});

	it('still matches a block named again positively after a denial', () => {
		expect(of('There is no Related panel. Maps to a Title and text block.')).toBe('authored');
	});

	it('does not read a negation that is more than three words away', () => {
		expect(of('Information has no Contact us panel, so this maps to a Title and text block.')).toBe(
			'authored'
		);
	});
});

describe('which pages are read from the Karl mapping', () => {
	// The same page object, with no authored card class, as a corpus page and as
	// an AI-drafted one. Only the routable id differs.
	const page = {
		type: 'Transaction',
		title: 'Report a thing',
		sections: [
			{
				heading: 'Related pages',
				karl: 'Maps to the related panel: repeatable "Page" chooser entries.',
				cards: [{ title: 'Property owner responsibilities', target: 'ownerHub' }]
			}
		]
	};
	const DRAFT_ID = 'draft:0b0e6f0e-5c0b-4a51-9d1c-2f6f7c1f3a55';
	const cardsPanel = (candidate: object) =>
		transcriptFor(candidate, null).claims['sections.0.cards'];

	it('a corpus page with no authored card class is not placed by what its note says', () => {
		const transcript = transcriptFor({ ...page, id: 'report-a-thing' }, null);
		expect(transcript.claims['sections.0.cards']).toBeUndefined();
		expect(transcript.unmapped.map((gap) => gap.path)).toContain('sections.0.cards');
	});

	it('an AI-drafted page is read from its Karl mapping', () => {
		expect(cardsPanel({ ...page, id: DRAFT_ID })).toBe('related');
	});

	it('an AI-drafted page that authors a card class is read from the field', () => {
		const authored = {
			...page,
			id: DRAFT_ID,
			sections: [{ ...page.sections[0], cardClass: 'authored' }]
		};
		expect(cardsPanel(authored)).not.toBe('related');
	});

	it('a bare `draft:` is not a draft, as `isDraftPath` has it', () => {
		expect(cardsPanel({ ...page, id: 'draft:' })).toBeUndefined();
	});
});
