<script lang="ts">
	import type { Snippet } from 'svelte';
	import StatusBar from '#lib/components/review/StatusBar.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import type { StatusFilter } from '#lib/landing/filter.ts';
	import { STATUS_LABELS } from '#lib/review/statusLabels.ts';
	import type { ReviewPage } from '#lib/stores/reviewState.ts';

	let {
		decided,
		total,
		counts,
		nextHref,
		unreviewed = 0,
		onShow,
		footer
	}: {
		decided: number;
		total: number;
		/** Pages per status, for the bar and the legend. */
		counts: Partial<Record<ReviewPage['status'], number>>;
		/**
		 * Where Continue goes. The button itself is in the page header; the card
		 * only needs to know whether there is anywhere left to go, because with
		 * nothing undecided it says so in place of the button.
		 */
		nextHref: `review/${string}` | undefined;
		/**
		 * Corpus pages with no review row. They are in `total` and undecided until
		 * a reviewer adds them to the review, so the count names them.
		 */
		unreviewed?: number;
		/** Show the All pages list filtered to one status. */
		onShow: (status: StatusFilter) => void;
		/** Rendered under the card's body, inside its border: the review guide. */
		footer?: Snippet;
	} = $props();

	const pct = $derived(total === 0 ? 0 : Math.round((decided / total) * 100));

	/** Non-zero status legend filters ordered left-to-right; text starts with label+count for WCAG 2.5.3. */
	const legend = $derived(
		(['approved', 'revise', 'blocked', 'needs-review'] as const)
			.map((status) => ({ status, count: counts[status] ?? 0 }))
			.filter((entry) => entry.count > 0)
	);

	const blocked = $derived(counts.blocked ?? 0);

	/**
	 * Pages with a review row and no decision: the number the list's Undecided
	 * chip shows. `total` also counts pages with no row, so the card names both
	 * parts: "24 undecided · 17 not in the review yet" are the 41 minus the decided.
	 */
	const undecided = $derived(counts['needs-review'] ?? 0);

	/** Hides empty 0% bar and redundant "Undecided" legend before the first decision. */
	const started = $derived(decided > 0);
</script>

<!-- The progress card: the count, the bar and its key, and -- once nothing is
     left to resume -- what is left instead. It sits in the page header's
     right-hand slot; the action that resumes the review is the Start /
     Continue button the page renders in `footer`. -->
<section aria-label="Your progress" class="rounded-[4px] border border-sfds-grey-l2 bg-white">
	<div class="space-y-3 p-4 sm:p-5">
		<div class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
			<p class="font-heading text-2xl leading-8 font-semibold text-slate-900">
				{decided} of {total} decided
			</p>
			{#if started || unreviewed > 0}
				<p class="text-sm text-slate-700">
					{#if started}<span class="tabular-nums">{pct}%</span>{/if}
					{#if started && undecided > 0}·{/if}
					{#if undecided > 0}{undecided} undecided{/if}
					{#if (started || undecided > 0) && unreviewed > 0}·{/if}
					{#if unreviewed > 0}{unreviewed} not in the review yet{/if}
				</p>
			{/if}
		</div>

		{#if started}
			<StatusBar size="lg" {counts} {total} />
		{/if}

		{#if started && legend.length > 0}
			<!-- Two columns wherever the card is narrow (a phone, and the 26rem header
			     slot from lg): four 44px targets in a flex-wrap left one alone on a
			     second row. From sm to lg the card spans the page and all four fit.
			     The column minimum is in rem, so at 200% text it drops to one column
			     instead of overlapping (a fixed `grid-cols-2` overflowed by 30px). -->
			<ul
				class="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-x-4 sm:flex sm:flex-wrap sm:gap-x-5 lg:grid"
				aria-label="Show pages by decision"
			>
				{#each legend as entry (entry.status)}
					{const label = $derived(STATUS_LABELS[entry.status].label)}
					<li>
						<button
							type="button"
							onclick={() => onShow(entry.status)}
							class="-mx-1 inline-flex min-h-11 items-center gap-1.5 rounded-[4px] px-1 text-sm text-slate-800 underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sfds-black"
						>
							<span
								class="size-2.5 shrink-0 rounded-[2px] {entry.status === 'needs-review'
									? 'border border-sfds-slate-l2 bg-sfds-grey-l2'
									: STATUS_LABELS[entry.status].bar}"
								aria-hidden="true"
							></span>
							{label}
							<!-- Adjacent, so no whitespace node puts a space before the colon. -->
							<span class="tabular-nums">{entry.count}</span><span class="sr-only">
								: show these pages
							</span>
						</button>
					</li>
				{/each}
			</ul>
		{/if}

		<!-- `nextHref` is undefined only when every page has a decision: an
		     unreviewed page counts as undecided (`review.resume`), so while one is
		     left the Continue button leads to it. With nothing left there is no
		     button, and the card says why. -->
		{#if !nextHref}
			<div class="flex flex-col gap-3 border-t border-sfds-grey-l2 pt-3">
				<p class="font-medium text-slate-800">Every page has a decision.</p>
				{#if blocked > 0}
					<Button variant="outline" size="lg" class="w-full" onclick={() => onShow('blocked')}>
						Review blocked pages
					</Button>
				{/if}
			</div>
		{/if}
	</div>
	{@render footer?.()}
</section>
