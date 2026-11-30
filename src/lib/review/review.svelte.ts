import { fromStore } from 'svelte/store';
import { pageStore } from '#lib/stores/pageData.svelte.ts';
import {
	nextUndecidedPath,
	pagesStore,
	queueOrder,
	reconcileReview,
	resumePath,
	type ReviewPage
} from '#lib/stores/reviewState.ts';
import type { ReviewStatus } from '#lib/review/statusLabels.ts';

/**
 * The review as a reviewer sees it: the `pages` table squared with the corpus.
 *
 * One module so every reader -- the queue, the decision panel, the toolbar's
 * prev/next and the landing page -- counts the same pages the same way. Each
 * used to call `reconcileReview` itself with inputs it rebuilt itself, and two
 * of them disagreeing ("0 of 38" on the landing page beside "0 of 41" in the
 * queue) is the bug this exists to make impossible.
 *
 * Reactive to both sources: `pagesStore` (rows, through `fromStore`) and
 * `pageStore.pages` (the corpus, which gains a draft's page when it becomes
 * ready). Read it like a store value -- `review.total`, `review.rows` -- from
 * any component or `$derived`. The rules themselves stay pure and are tested
 * on their own: `reconcileReview` for what is in the review, `queueOrder` for
 * its order, `resumePath` and `nextUndecidedPath` for where to go next.
 */
class Review {
	readonly #rows = fromStore(pagesStore);
	readonly #reconciled = $derived(
		reconcileReview(
			this.#rows.current,
			pageStore.pages.map((p) => p.id)
		)
	);

	/** Rows a reviewer can open (a corpus page or a draft), in store order. */
	get rows(): ReviewPage[] {
		return this.#reconciled.rows;
	}

	/** Corpus pages with no row: viewable, but undecidable until a reviewer adds the row. */
	get unreviewed(): string[] {
		return this.#reconciled.unreviewed;
	}

	/** Rows for pages no longer in the corpus; left out of every count. */
	get retired(): ReviewPage[] {
		return this.#reconciled.retired;
	}

	/** Every page a reviewer can open: the progress denominator. */
	get total(): number {
		return this.#reconciled.total;
	}

	readonly #decided = $derived(
		this.#reconciled.rows.filter((p) => p.status !== 'needs-review').length
	);
	/** Rows with a decision. `needs-review` is the seeded status, not a decision. */
	get decided(): number {
		return this.#decided;
	}

	readonly #counts = $derived.by(() => {
		const tally: Partial<Record<ReviewStatus, number>> = {};
		for (const p of this.#reconciled.rows) tally[p.status] = (tally[p.status] ?? 0) + 1;
		return tally;
	});
	/** Rows per status. A status with no rows is absent, not 0. */
	get counts(): Partial<Record<ReviewStatus, number>> {
		return this.#counts;
	}

	/**
	 * Whether the table returned anything. Not `total > 0`: the total counts
	 * corpus pages with no row, so it is non-zero before (or without) a load,
	 * and the loading, empty and failed states are about the load.
	 */
	get loaded(): boolean {
		return this.#rows.current.length > 0;
	}

	readonly #order = $derived(
		queueOrder(this.#reconciled.rows, this.#reconciled.unreviewed, pageStore.queueSectionOrder)
	);
	/**
	 * Every page a reviewer can open, in the order the queue lists them: the
	 * rows under their themed headings, in the reviewer's dragged order where
	 * there is one, then the unreviewed pages. With no rows
	 * every corpus page is unreviewed, so this is corpus order -- what the queue
	 * lists while browsing signed out. Previous and next step through it.
	 * A fresh array on every store emission, equal contents or not: compare by
	 * value before deriving anything expensive from it.
	 */
	get order(): string[] {
		return this.#order;
	}

	readonly #resume = $derived(
		resumePath(this.#reconciled.rows, this.#reconciled.unreviewed, pageStore.queueSectionOrder)
	);
	/**
	 * Where to pick the review back up: the first undecided page in `order`.
	 * An unreviewed page is undecided, so this is `undefined` exactly when
	 * `decided === total` -- and before a review loads, when there is none to
	 * resume.
	 * A `pages.path`, so a link to it goes through `reviewHrefFor`.
	 */
	get resume(): string | undefined {
		return this.#resume;
	}

	/**
	 * The next undecided page after `current`: undecided rows first, wrapping,
	 * then the unreviewed pages, so it agrees with `resume` about what is left.
	 * Never `current`, never a retired page's row.
	 */
	nextUndecided(current: string): string | undefined {
		return nextUndecidedPath(
			this.#reconciled.rows,
			current,
			this.#reconciled.unreviewed,
			pageStore.queueSectionOrder
		);
	}
}

export const review = new Review();
