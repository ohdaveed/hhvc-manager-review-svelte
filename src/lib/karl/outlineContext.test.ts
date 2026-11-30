import { describe, expect, it } from 'vitest';
import { pagesByKey } from '#lib/data/index.ts';
import { pagePlacements } from './outlineContext';
import { placementsFor } from './placement';

const page = (pagesByKey as Record<string, object>).rodentsReport;

describe('pagePlacements', () => {
	it('hands back the review layout’s placements rather than computing its own', () => {
		const shared = placementsFor(page as never, null, pagesByKey);
		expect(pagePlacements({ placements: null, page: shared }, page)).toBe(shared);
	});

	it('hands back the layout’s `null` too: a route with no page has no placements', () => {
		expect(pagePlacements({ placements: null, page: null }, page)).toBeNull();
	});

	it('computes them where there is no layout above to have done so', () => {
		const expected = placementsFor(page as never, null, pagesByKey);
		expect(pagePlacements(undefined, page)).toEqual(expected);
		// A context from before `page` existed on it is no layout value either.
		expect(pagePlacements({ placements: null }, page)).toEqual(expected);
	});

	it('is null with no page and no layout', () => {
		expect(pagePlacements(undefined, null)).toBeNull();
	});
});
