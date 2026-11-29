/**
 * Characterisation: what the three "next" computations and the two totals
 * return for one review, before they are given one definition.
 *
 * The review has a decided row, undecided rows, a draft page and a corpus page
 * with no row (an "unreviewed" page). Nothing here says what SHOULD happen --
 * each expectation is what the code does today, and where two of them answer
 * the same question differently the test says so.
 */
import { describe, it, expect, vi } from 'vitest';

vi.mock('$lib/supabase', () => ({ ensureDevSession: async () => {}, supabase: {} }));

const { queueOrder, nextUndecidedPath, reconcileReview } =
	await import('../src/lib/stores/reviewState.js');
const { reviewProgress } = await import('../src/lib/landing/progress.js');

type Status = import('../src/lib/stores/reviewState.js').ReviewPage['status'];
const row = (path: string, status: Status = 'needs-review') => ({
	id: `id-${path}`,
	review_id: 'r1',
	path,
	status,
	manager_notes: null,
	page_checks: null
});

// Real routable ids, so the queue's themed order applies: `report` pages come
// first, the About page last, a draft after every theme.
const RATS = 'report-rats-or-mice';
const BED_BUGS = 'report-bed-bugs';
const MOLD = 'report-mold';
const ABOUT = 'departments--healthy-housing-and-vector-control--about';
const DRAFT = 'draft:00000000-0000-4000-8000-000000000001';

/** MOLD is in the corpus with no row: a reviewer can open it, not decide it. */
const CORPUS = [ABOUT, RATS, MOLD, BED_BUGS];

/** The toolbar's stepping order, as `routes/review/+layout.svelte` builds it. */
const toolbarOrder = (pages: ReturnType<typeof row>[]) => {
	const review = reconcileReview(pages, CORPUS);
	return review.rows.length > 0 ? queueOrder(review.rows, review.unreviewed) : [...CORPUS];
};
const toolbarNext = (pages: ReturnType<typeof row>[], current: string) => {
	const order = toolbarOrder(pages);
	const at = order.indexOf(current);
	return at >= 0 && at < order.length - 1 ? order[at + 1] : undefined;
};

describe('a review part-way through', () => {
	const pages = [row(ABOUT), row(DRAFT), row(BED_BUGS), row(RATS, 'approved')];
	const review = reconcileReview(pages, CORPUS);

	it('has two totals: rows only, and rows plus the unreviewed page', () => {
		// DISAGREEMENT. The landing page discards the first and shows the second.
		expect(reviewProgress(review.rows).total).toBe(4);
		expect(review.total).toBe(5);
	});

	it('agrees on how many are decided', () => {
		expect(reviewProgress(review.rows).decided).toBe(1);
		expect(review.rows.filter((p) => p.status !== 'needs-review')).toHaveLength(1);
	});

	it('resumes at the first undecided row in queue order', () => {
		expect(reviewProgress(review.rows).nextPath).toBe(BED_BUGS);
	});

	it('names the next undecided row after the current one, wrapping', () => {
		expect(nextUndecidedPath(review.rows, RATS)).toBe(BED_BUGS);
		expect(nextUndecidedPath(review.rows, BED_BUGS)).toBe(ABOUT);
		expect(nextUndecidedPath(review.rows, ABOUT)).toBe(DRAFT);
		expect(nextUndecidedPath(review.rows, DRAFT)).toBe(BED_BUGS);
	});

	it('steps the toolbar through every page, the unreviewed one last', () => {
		expect(toolbarOrder(pages)).toEqual([RATS, BED_BUGS, ABOUT, DRAFT, MOLD]);
		expect(toolbarNext(pages, DRAFT)).toBe(MOLD);
	});
});

describe('a review whose every row is decided, with a page still unreviewed', () => {
	const pages = [row(ABOUT, 'approved'), row(DRAFT, 'revise'), row(RATS, 'blocked')];
	const review = reconcileReview(pages, CORPUS);

	it('counts 3 of 5 decided', () => {
		expect(reviewProgress(review.rows).decided).toBe(3);
		expect(review.total).toBe(5);
	});

	it('has nowhere to resume and no next undecided page', () => {
		// DISAGREEMENT with the count above and with the toolbar below: two of
		// the five pages have no decision, and neither computation names one.
		expect(reviewProgress(review.rows).nextPath).toBeUndefined();
		expect(nextUndecidedPath(review.rows, DRAFT)).toBeUndefined();
	});

	it('still steps the toolbar on to the unreviewed pages', () => {
		expect(toolbarNext(pages, DRAFT)).toBe(MOLD);
		expect(toolbarNext(pages, MOLD)).toBe(BED_BUGS);
	});
});

describe('no review loaded', () => {
	it('has nothing to resume, and the toolbar steps in corpus order', () => {
		expect(reviewProgress([]).nextPath).toBeUndefined();
		expect(nextUndecidedPath([], RATS)).toBeUndefined();
		expect(toolbarOrder([])).toEqual(CORPUS);
	});
});
