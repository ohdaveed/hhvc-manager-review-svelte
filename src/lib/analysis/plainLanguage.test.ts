import { describe, it, expect } from 'vitest';
import { allPages } from '#lib/data/index.ts';
import { deriveFieldKey } from '#lib/corpus/fieldKey.ts';
import { extractCopy, type CorpusPage } from '#lib/corpus/fields.ts';
import { fieldIdForUnitPath, plainLanguageFindings } from './plainLanguage';

const page = {
	type: 'Transaction',
	title: 'Report rats',
	summary: 'Tell us about rats.',
	whatToKnow: { thingsToKnow: [{ label: 'Free', text: 'It costs nothing.' }] },
	sections: [
		{
			heading: 'What to do',
			steps: [{ title: 'Call', text: ['Call 311.', 'Say where you saw them.'] }]
		},
		{
			heading: 'Fees',
			table: [
				['Fee', 'Amount'],
				['Inspection', 'None'],
				['Reinspection', 'None']
			],
			image: { alt: 'A rat' }
		}
	]
} as unknown as CorpusPage;

describe('fieldIdForUnitPath', () => {
	const key0 = deriveFieldKey({ heading: 'What to do' }, 0);
	const key1 = deriveFieldKey({ heading: 'Fees' }, 1);

	it('maps index paths to the mockup field ids', () => {
		expect(fieldIdForUnitPath(page, 'title')).toBe('title');
		expect(fieldIdForUnitPath(page, 'sections[0].steps[0].text[1]')).toBe(
			`sections.${key0}.steps.0.text.1`
		);
		expect(fieldIdForUnitPath(page, 'sections[1].table[2][1]')).toBe(`sections.${key1}.table.2.1`);
	});

	it('points a whole-section offender at the section heading', () => {
		expect(fieldIdForUnitPath(page, 'sections[1]')).toBe(`sections.${key1}.heading`);
		expect(fieldIdForUnitPath(page, 'sections[0].steps')).toBe(`sections.${key0}.heading`);
	});

	it('maps every offender in the corpus to a field', () => {
		const unmapped = (allPages as unknown as CorpusPage[]).flatMap((p) =>
			plainLanguageFindings(p).failing.flatMap((f) =>
				f.offenders.filter((o) => o.fieldId === null).map((o) => `${f.id}: ${o.text}`)
			)
		);
		expect(unmapped).toEqual([]);
	});

	it('maps an object-shaped item to its text field', () => {
		expect(fieldIdForUnitPath(page, 'whatToKnow.thingsToKnow[0]')).toBe(
			'whatToKnow.thingsToKnow.0.text'
		);
	});

	it('returns null for a path the page does not render', () => {
		expect(fieldIdForUnitPath(page, 'sections[99].heading')).toBeNull();
		expect(fieldIdForUnitPath(page, 'nonsense')).toBeNull();
	});

	it('every mapped offender across the corpus is a real field', () => {
		let mapped = 0;
		for (const p of allPages as unknown as CorpusPage[]) {
			const copy = extractCopy(p);
			for (const finding of plainLanguageFindings(p).failing) {
				for (const offender of finding.offenders) {
					if (offender.fieldId === null) continue;
					mapped++;
					expect(copy, `${offender.fieldId}`).toHaveProperty([offender.fieldId]);
				}
			}
		}
		// A mapping that resolved nothing would pass the loop above vacuously.
		expect(mapped).toBeGreaterThan(50);
	});
});

describe('plainLanguageFindings', () => {
	it('reports a page with no body sentences as not measured, not as passing', () => {
		const result = plainLanguageFindings({ type: 'Information', title: 'Empty' } as CorpusPage);
		expect(result.measured).toBe(false);
	});

	it('leaves out the per-type reading target check (the Reading level card owns targets)', () => {
		for (const p of allPages as unknown as CorpusPage[]) {
			const ids = plainLanguageFindings(p).failing.map((f) => f.id);
			expect(ids).not.toContain('reading-target-match');
		}
	});

	it('lists errors before warnings and counts what passed', () => {
		const result = plainLanguageFindings({
			type: 'Information',
			title: 'Pests',
			sections: [
				{
					heading: 'What You Shall Do',
					paragraphs: ['The owner shall act. Mold was found by the inspector.']
				}
			]
		} as unknown as CorpusPage);
		expect(result.measured).toBe(true);
		const severities = result.failing.map((f) => f.severity);
		expect(severities).toContain('error');
		expect(severities.indexOf('warning')).not.toBeLessThan(severities.lastIndexOf('error'));
		expect(result.passedCount).toBeGreaterThan(0);
		for (const f of result.failing) expect(f.citation).toMatch(/§|—/);
	});

	it('maps an alt-text offender to the image alt field', () => {
		const result = plainLanguageFindings({
			type: 'Information',
			title: 'Pests',
			summary: 'Rats live here.',
			sections: [
				{
					heading: 'Signs',
					paragraphs: ['You can see droppings near walls.'],
					image: { alt: 'Image of a rat. '.repeat(12) }
				}
			]
		} as unknown as CorpusPage);
		const alt = result.failing.find((f) => f.id === 'alt-text');
		expect(alt?.offenders.length).toBeGreaterThan(0);
		expect(alt?.offenders[0].fieldId).toBe(
			`sections.${deriveFieldKey({ heading: 'Signs' }, 0)}.image.alt`
		);
	});
});

describe('inherited cards are judged on the page they link to (D2)', () => {
	const words = 'Utilize this facility to commence the remediation of the infestation.';
	const page = (cardClass: string) =>
		({
			title: 'Services',
			sections: [
				{
					heading: 'Services',
					paragraphs: ['Report a problem to us.'],
					cardClass,
					cards: [{ title: words, text: words, target: 'pest' }]
				}
			]
		}) as unknown as CorpusPage;

	it('leaves an inherited card out of this page’s findings', () => {
		const offenders = (cardClass: string) =>
			plainLanguageFindings(page(cardClass))
				.failing.flatMap((f) => f.offenders)
				.filter((o) => o.text.includes('Utilize'));
		expect(offenders('authored').length).toBeGreaterThan(0);
		expect(offenders('inherits')).toEqual([]);
	});

	it('leaves an inherited card out of the copy reading level is scored on', async () => {
		const { analyzableCopy } = await import('./pageCopy');
		const keys = (cardClass: string) => analyzableCopy(page(cardClass)).map((e) => e.key);
		expect(keys('authored')).toContain('sections.services.cards.0.text');
		expect(keys('inherits')).not.toContain('sections.services.cards.0.text');
		expect(keys('inherits')).toContain('sections.services.paragraphs.0');
	});
});

describe('descriptive link text on buttons', () => {
	const withButtons = (button: string, stepButton: string) =>
		({
			type: 'Transaction',
			title: 'Report rats',
			summary: 'Tell us about rats in your building.',
			sections: [
				{
					heading: 'Report online',
					paragraphs: ['Use the form to tell us where you saw them.'],
					button,
					steps: [{ title: 'Call', text: ['Call 311 to report.'], button: stepButton }]
				}
			]
		}) as unknown as CorpusPage;

	const linkFinding = (p: CorpusPage) =>
		plainLanguageFindings(p).failing.find((f) => f.id === 'descriptive-links');

	it('flags a generic section or step button label and points at its field', () => {
		const key = deriveFieldKey({ heading: 'Report online' }, 0);
		const finding = linkFinding(withButtons('Learn more', 'https://sf311.org'));
		expect(finding?.severity).toBe('error');
		expect(finding?.offenders.map((o) => [o.text, o.fieldId])).toEqual([
			['Learn more', `sections.${key}.button`],
			['https://sf311.org', `sections.${key}.steps.0.button`]
		]);
	});

	it('passes a button label that names its destination', () => {
		expect(linkFinding(withButtons('Report through 311', 'Call 311'))).toBeUndefined();
	});
});
