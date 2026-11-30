import { isDraftPath } from '#lib/corpus/draftPath.ts';
import { groupPaths, type QueueSectionOrder } from '#lib/landing/groups.ts';

/**
 * Stepping through the queue: where a page sits in an order, and what is
 * before and after it. The rules, pure; `queueSteps.svelte.ts` wires them to
 * the review.
 *
 * Two lists are stepped, with one rule (`stepAround`):
 *
 * - the queue's own order, for the toolbar's previous / next;
 * - `blueprintSteps`, the same order with the draft pages left out, for the
 *   Build in Karl stepper.
 */

/** A position in a list: `at` is -1 when the page is not in it. */
export interface Step<T> {
	at: number;
	prev: T | undefined;
	next: T | undefined;
}

/**
 * Where `current` sits in `list` and what is either side of it. A page that
 * is not in the list (or no page at all) has no neighbours: there is no row
 * above or below it to land on.
 */
export function stepAround<T>(
	list: readonly T[],
	current: string | undefined,
	idOf: (item: T) => string
): Step<T> {
	const at = current === undefined ? -1 : list.findIndex((item) => idOf(item) === current);
	return {
		at,
		prev: at > 0 ? list[at - 1] : undefined,
		next: at >= 0 && at < list.length - 1 ? list[at + 1] : undefined
	};
}

/**
 * Which pages are in the queue, as one string: the rows in store order, then
 * the pages with no row, then the reviewer's dragged order. A decision, a note
 * or a check changes none of it; a drag does, so `heldOrder` lets Previous /
 * Next follow a row to where it was dropped.
 */
export function queueMembership(
	rowPaths: readonly string[],
	unreviewed: readonly string[],
	saved: QueueSectionOrder | null = null
): string {
	return (
		rowPaths.join('\n') + '\n\n' + unreviewed.join('\n') + '\n\n' + JSON.stringify(saved ?? null)
	);
}

/**
 * Holds an order for as long as the queue's membership is unchanged.
 *
 * Returns a function that takes the membership and the order as computed now,
 * and answers with the array it answered with last time unless the membership
 * moved. Two things follow, and both are relied on:
 *
 * - **the same array, not an equal one.** `review.order` is a fresh array on
 *   every store emission; anything derived from the held one (the Build in
 *   Karl page list) is not rebuilt because a reviewer typed a note.
 * - **a decision does not move Previous / Next.** When the queue grouped by
 *   status, approving a page moved its row and sent Next somewhere else
 *   (measured 2026-11-26: Next greyed out with 37 pages to go). Themed groups
 *   do not move a decided row, so today the order is the same either way; the
 *   hold is what keeps that true if grouping ever depends on status again.
 */
export function heldOrder(): (membership: string, order: readonly string[]) => readonly string[] {
	let key: string | undefined;
	let held: readonly string[] = [];
	return (membership, order) => {
		if (membership !== key) {
			key = membership;
			held = order;
		}
		return held;
	};
}

/** One page in the Build in Karl stepper: its section and its place in it. */
export interface BlueprintStep {
	path: string;
	title: string;
	section: string;
	n: number;
	of: number;
}

/**
 * Build in Karl hides both rails, so the queue becomes a stepper in its top
 * bar: every page in the queue's own order, named by its section and its
 * place in it ("Report a problem · 3 of 12"). Drafts are left out: a draft
 * has no Karl view (decision 12), so stepping onto one would drop out of the
 * mode with no rail to get back by.
 */
export function blueprintSteps(
	order: readonly string[],
	titleOf: (path: string) => string,
	saved: QueueSectionOrder | null = null
): BlueprintStep[] {
	// `saved` again, not just `order`: regrouping `order` with the default would
	// put a dragged row back in its default section and place.
	return groupPaths(
		order.filter((path) => !isDraftPath(path)),
		saved
	).flatMap((section) =>
		section.paths.map((path, i) => ({
			path,
			title: titleOf(path),
			section: section.heading,
			n: i + 1,
			of: section.paths.length
		}))
	);
}
