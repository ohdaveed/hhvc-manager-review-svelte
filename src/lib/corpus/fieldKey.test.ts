import { describe, it, expect } from 'vitest';
import { deriveFieldKey, sectionKeyOf } from './fieldKey.js';

describe('deriveFieldKey', () => {
	it('slugifies the heading', () => {
		expect(deriveFieldKey({ heading: 'How to report' }, 0)).toBe('how-to-report');
	});

	it('strips punctuation and collapses runs', () => {
		expect(deriveFieldKey({ heading: 'What happens next?' }, 0)).toBe('what-happens-next');
		expect(deriveFieldKey({ heading: '  Article 11 -- compliance  ' }, 0)).toBe(
			'article-11-compliance'
		);
	});

	it('falls back to the index when there is no usable heading', () => {
		expect(deriveFieldKey({}, 3)).toBe('section-3');
		expect(deriveFieldKey({ heading: '???' }, 2)).toBe('section-2');
	});

	it('ignores a non-string heading', () => {
		expect(deriveFieldKey({ heading: 42 }, 1)).toBe('section-1');
	});
});

describe('sectionKeyOf', () => {
	it('reads the key out of a field id', () => {
		expect(sectionKeyOf('sections.what-to-do.heading')).toBe('what-to-do');
		expect(sectionKeyOf('sections.what-to-do.steps.0.text.1')).toBe('what-to-do');
	});

	it('reads the key out of a container id and out of the bare section id', () => {
		expect(sectionKeyOf('sections.related-pages.cards')).toBe('related-pages');
		expect(sectionKeyOf('sections.related-pages')).toBe('related-pages');
	});

	it('is undefined for a page-level field', () => {
		expect(sectionKeyOf('title')).toBeUndefined();
		expect(sectionKeyOf('whatToKnow.thingsToKnow.0.text')).toBeUndefined();
		expect(sectionKeyOf('sections')).toBeUndefined();
		expect(sectionKeyOf('sections.')).toBeUndefined();
	});

	it('does not mistake a field that merely starts with the word', () => {
		expect(sectionKeyOf('sectionsExtra.key.heading')).toBeUndefined();
	});

	it('round-trips the key `deriveFieldKey` writes', () => {
		const key = deriveFieldKey({ heading: 'What happens next?' }, 0);
		expect(sectionKeyOf(`sections.${key}.paragraphs.0`)).toBe(key);
	});
});
