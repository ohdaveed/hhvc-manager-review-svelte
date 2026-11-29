/**
 * Where a review goes next: the resume point and "next undecided", the two
 * questions asked of one queue order and one idea of "undecided".
 *
 * They used to be three computations -- the landing page's `reviewProgress`,
 * the footer's `nextUndecidedPath` and the toolbar's own order -- and two
 * totals, one of which the landing page computed and then discarded. The
 * review here has a decided row, undecided rows, a draft page and a corpus
 * page with no row (an "unreviewed" page), so every one of them has something
 * to disagree about.
 */
import { describe, it, expect, vi } from 'vitest';

vi.mock('$lib/supabase', () => ({ ensureDevSession: async () => {}, supabase: {} }));

const { queueOrder, nextUndecidedPath, reconcileReview, resumePath } =
	await import('../src/lib/stores/reviewState.js');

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

describe('a review part-way through', () => {
	const review = reconcileReview(
		[row(ABOUT), row(DRAFT), row(BED_BUGS), row(RATS, 'approved')],
		CORPUS
	);

	it('counts every page a reviewer can open, the unreviewed page included', () => {
		expect(review.total).toBe(5);
	});

	it('resumes at the first undecided row in queue order, not store order', () => {
		// ABOUT is first in the store; on screen BED_BUGS is the first row
		// without a decision.
		expect(resumePath(review.rows)).toBe(BED_BUGS);
	});

	it('names the next undecided row after the current one, wrapping', () => {
		expect(nextUndecidedPath(review.rows, RATS)).toBe(BED_BUGS);
		expect(nextUndecidedPath(review.rows, BED_BUGS)).toBe(ABOUT);
		expect(nextUndecidedPath(review.rows, ABOUT)).toBe(DRAFT);
		expect(nextUndecidedPath(review.rows, DRAFT)).toBe(BED_BUGS);
	});

	it('orders every page, the unreviewed one last', () => {
		expect(queueOrder(review.rows, review.unreviewed)).toEqual([
			RATS,
			BED_BUGS,
			ABOUT,
			DRAFT,
			MOLD
		]);
	});
});

describe('resumePath', () => {
	it('is the first page when nothing is decided', () => {
		expect(resumePath([row(RATS), row(BED_BUGS)])).toBe(RATS);
	});

	it('skips decided pages, whatever the decision', () => {
		expect(
			resumePath([row(RATS, 'approved'), row(BED_BUGS, 'revise'), row(MOLD, 'blocked'), row(ABOUT)])
		).toBe(ABOUT);
	});

	it('names a draft by its path, for reviewHrefFor to route', () => {
		expect(resumePath([row(RATS, 'approved'), row(DRAFT)])).toBe(DRAFT);
	});

	it('is undefined once every page is decided', () => {
		expect(resumePath([row(RATS, 'approved'), row(ABOUT, 'blocked')])).toBeUndefined();
	});

	it('is undefined for an empty review', () => {
		expect(resumePath([])).toBeUndefined();
	});
});

describe('a review whose every row is decided, with a page still unreviewed', () => {
	const review = reconcileReview(
		[row(ABOUT, 'approved'), row(DRAFT, 'revise'), row(RATS, 'blocked')],
		CORPUS
	);

	it('counts 3 of 5 decided', () => {
		expect(review.rows.filter((p) => p.status !== 'needs-review')).toHaveLength(3);
		expect(review.total).toBe(5);
	});

	it('has nowhere to resume and no next undecided page', () => {
		// DISAGREEMENT with the count above and with the order below: two of the
		// five pages have no decision, and neither computation names one.
		expect(resumePath(review.rows)).toBeUndefined();
		expect(nextUndecidedPath(review.rows, DRAFT)).toBeUndefined();
	});

	it('still orders the unreviewed pages after the rows, for previous and next', () => {
		expect(queueOrder(review.rows, review.unreviewed)).toEqual([
			RATS,
			ABOUT,
			DRAFT,
			MOLD,
			BED_BUGS
		]);
	});
});

describe('no review loaded', () => {
	const review = reconcileReview([], CORPUS);

	it('has nothing to resume, and the order is the corpus order', () => {
		expect(resumePath(review.rows)).toBeUndefined();
		expect(nextUndecidedPath(review.rows, RATS)).toBeUndefined();
		expect(queueOrder(review.rows, review.unreviewed)).toEqual(CORPUS);
	});
});
