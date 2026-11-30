import { describe, it, expect } from 'vitest';
import { allPages } from '#lib/data/index.ts';
import {
	inheritedClassOf,
	inheritedFieldIds,
	inheritedTargetOf,
	withoutInheritedCopy
} from './inheritedCards';

const internal = { title: 'Report a pest', target: 'pest', text: 'Own words.' };
const external = { title: 'Elsewhere', url: 'https://example.org', text: 'Kept.' };

const pageWith = (section: object, id?: string) => ({
	...(id ? { id } : {}),
	sections: [{ heading: 'Services', ...section }]
});

describe('inheritedClassOf', () => {
	it('names the class an internal card in an inheriting section takes its words from', () => {
		expect(inheritedClassOf({ cardClass: 'inherits' }, internal, false)).toBe('inherits');
		expect(inheritedClassOf({ cardClass: 'title-only' }, internal, false)).toBe('title-only');
	});

	it('leaves an external card, an authored section and an undecided one their own words', () => {
		expect(inheritedClassOf({ cardClass: 'inherits' }, external, false)).toBeNull();
		expect(inheritedClassOf({ cardClass: 'title-only' }, external, false)).toBeNull();
		expect(inheritedClassOf({ cardClass: 'authored' }, internal, false)).toBeNull();
		expect(inheritedClassOf({}, internal, false)).toBeNull();
	});

	it('reads a draft’s class from its Karl note, and a corpus section’s never', () => {
		const section = { karl: 'Maps to the Related field.' };
		expect(inheritedClassOf(section, internal, true)).toBe('title-only');
		expect(inheritedClassOf(section, internal, false)).toBeNull();
	});
});

describe('inheritedFieldIds', () => {
	it('lists an inherited card’s title, text and link, and no other card’s', () => {
		const ids = inheritedFieldIds(pageWith({ cardClass: 'inherits', cards: [internal, external] }));
		expect([...ids].sort()).toEqual([
			'sections.services.cards.0.text',
			'sections.services.cards.0.title',
			'sections.services.cards.0.url'
		]);
	});

	it('treats a page whose id is a draft path as a draft', () => {
		const section = { karl: 'Maps to the Related field.', cards: [internal] };
		expect(inheritedFieldIds(pageWith(section, 'draft:abc')).size).toBe(3);
		expect(inheritedFieldIds(pageWith(section, 'some-corpus-page')).size).toBe(0);
	});

	it('finds the Agency page’s Services cards in the corpus', () => {
		const agency = allPages.find(
			(p) => p.slug === 'sf.gov/departments--healthy-housing-and-vector-control'
		);
		const ids = [...inheritedFieldIds(agency as object)];
		expect(ids.some((id) => /^sections\.[^.]+\.cards\.\d+\.title$/.test(id))).toBe(true);
	});
});

describe('withoutInheritedCopy', () => {
	it('drops an inherited card’s words, keeps every card in place and leaves the page alone', () => {
		const page = pageWith({ cardClass: 'inherits', cards: [internal, external] });
		const stripped = withoutInheritedCopy(page) as typeof page & {
			sections: { cards: Record<string, unknown>[] }[];
		};
		expect(stripped.sections[0].cards).toHaveLength(2);
		expect(stripped.sections[0].cards[0]).toEqual({ target: 'pest' });
		expect(stripped.sections[0].cards[1]).toEqual(external);
		expect(page.sections[0]).toMatchObject({ cards: [internal, external] });
	});

	it('returns a page with no inherited card unchanged', () => {
		const page = pageWith({ cardClass: 'authored', cards: [internal] });
		expect(withoutInheritedCopy(page)).toBe(page);
	});
});

describe('inheritedTargetOf', () => {
	const page = pageWith({ cardClass: 'inherits', cards: [internal, external] });

	it('names the linked page of an inherited card’s field', () => {
		expect(inheritedTargetOf(page, 'sections.services.cards.0.title')).toBe('pest');
		expect(inheritedTargetOf(page, 'sections.services.cards.0.text')).toBe('pest');
	});

	it('is null for an external card, another field and an unknown section', () => {
		expect(inheritedTargetOf(page, 'sections.services.cards.1.title')).toBeNull();
		expect(inheritedTargetOf(page, 'sections.services.heading')).toBeNull();
		expect(inheritedTargetOf(page, 'sections.nowhere.cards.0.title')).toBeNull();
	});
});
