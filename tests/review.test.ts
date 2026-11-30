/**
 * `review` -- the review squared with the corpus, through its own interface.
 * The rule itself (`reconcileReview`) has its own tests; these pin what every
 * reader gets from the module, and that it follows both of its sources.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { ReviewPage } from '#lib/stores/reviewState.ts';

vi.mock('#lib/supabase.ts', () => ({
	ensureDevSession: async () => {},
	supabase: {
		auth: {
			getSession: async () => ({ data: { session: null } }),
			onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } })
		},
		from: () => ({}),
		channel: () => ({ on: () => ({ subscribe: () => ({}) }) })
	}
}));

const { pagesStore } = await import('#lib/stores/reviewState.ts');
const { pageStore } = await import('#lib/stores/pageData.svelte.ts');
const { review } = await import('#lib/review/review.svelte.ts');

const row = (path: string, status: ReviewPage['status'] = 'needs-review'): ReviewPage => ({
	id: `id-${path}`,
	review_id: 'r1',
	path,
	status,
	manager_notes: null,
	page_checks: null
});
const corpus = (...ids: string[]) =>
	ids.map((id) => ({ id, title: id, type: 'Information', sections: [] })) as never;

describe('review', () => {
	beforeEach(() => {
		pageStore.pages = corpus('a', 'b', 'c');
		pagesStore.set([]);
	});

	it('counts every page a reviewer can open, and only decided rows as decided', () => {
		pagesStore.set([row('a', 'approved'), row('b', 'revise'), row('draft:x')]);
		// a, b and the draft have rows; c is in the corpus with none.
		expect(review.total).toBe(4);
		expect(review.decided).toBe(2);
		expect(review.unreviewed).toEqual(['c']);
		expect(review.counts).toEqual({ approved: 1, revise: 1, 'needs-review': 1 });
	});

	it('leaves a retired page out of rows and counts, and names it', () => {
		pagesStore.set([row('a'), row('gone-page', 'approved')]);
		expect(review.rows.map((r) => r.path)).toEqual(['a']);
		expect(review.retired.map((r) => r.path)).toEqual(['gone-page']);
		expect(review.decided).toBe(0);
		expect(review.counts.approved).toBeUndefined();
	});

	it('finds the next undecided page without naming a retired one', () => {
		pagesStore.set([row('a'), row('gone-page'), row('b', 'approved'), row('c')]);
		expect(review.nextUndecided('a')).toBe('c');
		expect(review.nextUndecided('c')).toBe('a');
	});

	it('counts every decided status, not just approved', () => {
		pagesStore.set([row('a', 'approved'), row('b', 'revise'), row('c', 'blocked'), row('draft:x')]);
		expect(review.decided).toBe(3);
		expect(review.total).toBe(4);
	});

	it('resumes at the first undecided page, and nowhere once all are decided', () => {
		pagesStore.set([row('a', 'approved'), row('b'), row('c')]);
		expect(review.resume).toBe('b');
		pagesStore.set([row('a', 'approved'), row('b', 'revise'), row('c', 'blocked')]);
		expect(review.resume).toBeUndefined();
	});

	it('counts an unreviewed page as undecided, after every row', () => {
		// c has no row: it is in the total, so it is somewhere left to go.
		pagesStore.set([row('a', 'approved'), row('b')]);
		expect(review.resume).toBe('b');
		expect(review.nextUndecided('b')).toBe('c');
		pagesStore.set([row('a', 'approved'), row('b', 'revise')]);
		expect(review.decided).toBeLessThan(review.total);
		expect(review.resume).toBe('c');
		expect(review.nextUndecided('b')).toBe('c');
		expect(review.nextUndecided('c')).toBeUndefined();
	});

	it('never resumes at a retired page', () => {
		pagesStore.set([row('gone-page'), row('a', 'approved'), row('b', 'approved'), row('c')]);
		expect(review.resume).toBe('c');
	});

	it('orders every page a reviewer can open: rows, then unreviewed pages', () => {
		pagesStore.set([row('b'), row('gone-page'), row('draft:x')]);
		expect(review.order).toEqual(['b', 'draft:x', 'a', 'c']);
		expect(review.order).toHaveLength(review.total);
	});

	it('is corpus order with nothing to resume before a review loads', () => {
		expect(review.order).toEqual(['a', 'b', 'c']);
		expect(review.resume).toBeUndefined();
		expect(review.nextUndecided('a')).toBeUndefined();
		expect(review.decided).toBe(0);
	});

	it('tells loaded apart from a corpus-only total', () => {
		expect(review.loaded).toBe(false);
		expect(review.total).toBe(3);
		pagesStore.set([row('a')]);
		expect(review.loaded).toBe(true);
	});

	it('follows both sources', () => {
		pagesStore.set([row('a', 'approved')]);
		expect(review.total).toBe(3);
		pageStore.pages = corpus('a', 'b');
		expect(review.total).toBe(2);
		pagesStore.set([row('a', 'approved'), row('b', 'approved')]);
		expect(review.decided).toBe(2);
	});
});
