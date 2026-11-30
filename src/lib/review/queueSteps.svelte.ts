import { pageTitleFor } from '#lib/corpus/pageTitle.ts';
import { pageStore } from '#lib/stores/pageData.svelte.ts';
import { review } from './review.svelte';
import {
	blueprintSteps,
	heldOrder,
	queueMembership,
	stepAround,
	type BlueprintStep,
	type Step
} from './queueSteps';

/**
 * Stepping through the review's queue, for components: the toolbar's previous
 * / next and the Build in Karl stepper read the same order from here, so the
 * two cannot land on different pages.
 *
 * The rules are in `./queueSteps`, tested there. This wires them to `review`
 * and keeps the order HELD: `review.order` is a fresh array on every store
 * emission, and this answers with the same one until a page joins or leaves
 * the queue. So a decision, a note or a check neither moves Previous / Next
 * nor rebuilds the Build in Karl page list.
 *
 * Callers pass a page id (a `pages.path`) and never an order of their own.
 */
class QueueSteps {
	readonly #hold = heldOrder();
	readonly #order = $derived(
		this.#hold(
			queueMembership(
				review.rows.map((p) => p.path),
				review.unreviewed,
				pageStore.queueSectionOrder
			),
			review.order
		)
	);

	/**
	 * Every page a reviewer can open, in the queue's order: `review.order`, held
	 * while the queue's membership is unchanged. Signed out, with no rows, that
	 * is corpus order.
	 */
	get order(): readonly string[] {
		return this.#order;
	}

	/** The pages either side of `current` in the queue, as paths. */
	around(current: string | undefined): Step<string> {
		return stepAround(this.#order, current, (path) => path);
	}

	/**
	 * A draft is never in this list, so the drafts table has no title to add:
	 * every path here is a corpus page, named by the copy as shown.
	 */
	readonly #blueprintPages = $derived(
		blueprintSteps(
			this.#order,
			(path) => pageTitleFor(path, pageStore.pages, [], 'empty'),
			pageStore.queueSectionOrder
		)
	);

	/** The Build in Karl stepper's pages: the queue's order without the drafts. */
	get blueprintPages(): BlueprintStep[] {
		return this.#blueprintPages;
	}

	/**
	 * The pages either side of `current` in the Build in Karl stepper. A draft
	 * is not in that list, so it has no neighbours there.
	 */
	aroundInBlueprint(current: string | undefined): Step<BlueprintStep> {
		return stepAround(this.#blueprintPages, current, (step) => step.path);
	}
}

export const queueSteps = new QueueSteps();
