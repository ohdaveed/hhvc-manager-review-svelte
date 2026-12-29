import { describe, it, expect } from 'vitest';
import { allPages, pagesByKey } from '#lib/data/index.ts';
import { auditCardInheritance } from './cardInheritanceAudit';

const byKey = { pest: { slug: 'sf.gov/pest', title: 'Report a pest', summary: 'Tell us.' } };

const pageWith = (cardClass: string, cards: object[]) => [
	{ slug: 'sf.gov/agency', sections: [{ heading: 'Services', cardClass, cards }] }
];

const rules = (pages: object[]) => auditCardInheritance(pages, byKey).map((f) => f.rule);

describe('auditCardInheritance', () => {
	it('flags text on a title-only card, internal or external', () => {
		expect(
			rules(
				pageWith('title-only', [
					{ title: 'Report a pest', target: 'pest', text: 'Words Karl drops.' },
					{ title: 'Elsewhere', url: 'https://example.org', text: 'Also dropped.' }
				])
			)
		).toEqual(['title-only-has-text', 'title-only-has-text']);
	});

	it('flags text on an internal card in an inheriting subsection', () => {
		expect(
			rules(pageWith('inherits', [{ title: 'Report a pest', target: 'pest', text: 'Own words.' }]))
		).toEqual(['inherits-internal-has-text']);
	});

	it('keeps an external entry’s own text in an inheriting subsection (2026-08-09 census)', () => {
		expect(
			rules(
				pageWith('inherits', [{ title: 'Elsewhere', url: 'https://example.org', text: 'Kept.' }])
			)
		).toEqual([]);
	});

	it('flags an internal card whose title differs from its destination', () => {
		expect(rules(pageWith('inherits', [{ title: 'Pests', target: 'pest' }]))).toEqual([
			'title-differs-from-destination'
		]);
		expect(rules(pageWith('title-only', [{ title: ' Report a pest ', target: 'pest' }]))).toEqual(
			[]
		);
	});

	it('flags a target that names no page', () => {
		expect(rules(pageWith('inherits', [{ title: 'Gone', target: 'nowhere' }]))).toEqual([
			'target-missing'
		]);
	});

	it('leaves authored and undecided sections alone', () => {
		const card = { title: 'Different', target: 'pest', text: 'Authored.' };
		expect(rules(pageWith('authored', [card]))).toEqual([]);
		expect(rules([{ slug: 'sf.gov/x', sections: [{ heading: 'Links', cards: [card] }] }])).toEqual(
			[]
		);
	});

	it('locates a finding by page, section and card', () => {
		const [finding] = auditCardInheritance(
			pageWith('inherits', [
				{ title: 'Report a pest', target: 'pest' },
				{ title: 'Gone', target: 'nowhere' }
			]),
			byKey
		);
		expect(finding).toMatchObject({ slug: 'sf.gov/agency', section: 0, card: 1 });
	});

	// Rat-free blocks is on hold, and its Karl draft still has Link text from
	// before two pages were retitled. Copied as it stands on 2026-12-29.
	const known = (f: { slug: string }) => f.slug === 'sf.gov/rat-free-blocks';

	it('the corpus publishes every inherited card as written', () => {
		const findings = auditCardInheritance(allPages as unknown as object[], pagesByKey);
		expect(findings.filter((f) => !known(f))).toEqual([]);
		expect(findings.filter(known)).toHaveLength(2);
	});

	// Guards the line above from passing vacuously: retitle one real inherited
	// card in a copy of the corpus and the audit must see it.
	it('sees a real inherited card that drifts from its destination', () => {
		type C = { title?: string; target?: string };
		type S = { cardClass?: string; cards?: C[] };
		const pages = structuredClone(allPages) as unknown as { slug: string; sections?: S[] }[];
		const card = pages
			.flatMap((p) => p.sections ?? [])
			.filter((s) => s.cardClass === 'inherits')
			.flatMap((s) => s.cards ?? [])
			.find((c) => c.target);
		expect(card).toBeDefined();
		card!.title = 'A title Karl will not publish';
		expect(
			auditCardInheritance(pages, pagesByKey)
				.filter((f) => !known(f))
				.map((f) => f.rule)
		).toEqual(['title-differs-from-destination']);
	});
});
