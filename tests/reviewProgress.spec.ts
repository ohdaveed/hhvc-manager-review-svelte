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

vi.mock('#lib/supabase.ts', () => ({ ensureDevSession: async () => {}, supabase: {} }));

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

describe('a review whose every row is decided, with pages still unreviewed', () => {
	const review = reconcileReview(
		[row(ABOUT, 'approved'), row(DRAFT, 'revise'), row(RATS, 'blocked')],
		CORPUS
	);

	it('counts 3 of 5 decided', () => {
		expect(review.rows.filter((p) => p.status !== 'needs-review')).toHaveLength(3);
		expect(review.total).toBe(5);
	});

	it('resumes at the first unreviewed page, because the count says two are left', () => {
		expect(resumePath(review.rows, review.unreviewed)).toBe(MOLD);
	});

	it('names an unreviewed page as the next undecided one, and wraps among them', () => {
		expect(nextUndecidedPath(review.rows, DRAFT, review.unreviewed)).toBe(MOLD);
		expect(nextUndecidedPath(review.rows, MOLD, review.unreviewed)).toBe(BED_BUGS);
		expect(nextUndecidedPath(review.rows, BED_BUGS, review.unreviewed)).toBe(MOLD);
	});
});

describe('next undecided reaches the unreviewed pages only after every undecided row', () => {
	// Queue order: RATS, ABOUT, then the unreviewed MOLD and BED_BUGS.
	const UNREVIEWED = [MOLD, BED_BUGS];

	it('wraps to an undecided row above the current one before any unreviewed page', () => {
		// The reviewer skipped RATS, worked down and decided the last row.
		const rows = [row(RATS), row(ABOUT, 'approved')];
		expect(nextUndecidedPath(rows, ABOUT, UNREVIEWED)).toBe(RATS);
		expect(resumePath(rows, UNREVIEWED)).toBe(RATS);
	});

	it('does the same from an undecided last row', () => {
		expect(nextUndecidedPath([row(RATS), row(ABOUT)], ABOUT, UNREVIEWED)).toBe(RATS);
	});

	it('names the first unreviewed page from the one undecided row left', () => {
		const rows = [row(RATS, 'approved'), row(ABOUT)];
		expect(nextUndecidedPath(rows, ABOUT, UNREVIEWED)).toBe(MOLD);
	});

	it('names the first unreviewed page once every row is decided', () => {
		const rows = [row(RATS, 'approved'), row(ABOUT, 'blocked')];
		expect(nextUndecidedPath(rows, ABOUT, UNREVIEWED)).toBe(MOLD);
		expect(nextUndecidedPath(rows, RATS, UNREVIEWED)).toBe(MOLD);
	});

	it('goes back to an undecided row from an unreviewed page', () => {
		const rows = [row(RATS, 'approved'), row(ABOUT)];
		expect(nextUndecidedPath(rows, MOLD, UNREVIEWED)).toBe(ABOUT);
		expect(nextUndecidedPath(rows, BED_BUGS, UNREVIEWED)).toBe(ABOUT);
	});

	it('steps among the unreviewed pages, wrapping, once every row is decided', () => {
		const rows = [row(RATS, 'approved'), row(ABOUT, 'revise')];
		expect(nextUndecidedPath(rows, MOLD, UNREVIEWED)).toBe(BED_BUGS);
		expect(nextUndecidedPath(rows, BED_BUGS, UNREVIEWED)).toBe(MOLD);
	});

	it('is undefined on the last unreviewed page left with every row decided', () => {
		expect(nextUndecidedPath([row(RATS, 'approved')], MOLD, [MOLD])).toBeUndefined();
	});

	it('starts from the top when the current page is not in the order', () => {
		expect(nextUndecidedPath([row(RATS, 'approved'), row(ABOUT)], 'elsewhere', UNREVIEWED)).toBe(
			ABOUT
		);
		expect(nextUndecidedPath([row(RATS, 'approved')], 'elsewhere', UNREVIEWED)).toBe(MOLD);
	});
});

describe('resume point and count cannot contradict each other', () => {
	const decide = (paths: string[], decided: number) =>
		paths.map((path, i) => row(path, i < decided ? 'approved' : 'needs-review'));

	it('has somewhere to resume exactly when fewer pages are decided than counted', () => {
		for (const rowed of [[RATS], [RATS, ABOUT, DRAFT], [...CORPUS, DRAFT]]) {
			for (let decided = 0; decided <= rowed.length; decided++) {
				const review = reconcileReview(decide(rowed, decided), CORPUS);
				expect(resumePath(review.rows, review.unreviewed) !== undefined).toBe(
					decided < review.total
				);
			}
		}
	});
});

describe('no review loaded', () => {
	const review = reconcileReview([], CORPUS);

	it('has nothing to resume, and the order is the corpus order', () => {
		// Every corpus page is unreviewed here, but there is no review to add one
		// to: signed out, the footer and the landing page offer no next page.
		expect(resumePath(review.rows, review.unreviewed)).toBeUndefined();
		expect(nextUndecidedPath(review.rows, RATS, review.unreviewed)).toBeUndefined();
		expect(queueOrder(review.rows, review.unreviewed)).toEqual(CORPUS);
	});
});
