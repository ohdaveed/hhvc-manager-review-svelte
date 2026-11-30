<script lang="ts">
	import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
	import StatusBar from '#lib/components/review/StatusBar.svelte';
	import type { ReviewStatus } from '#lib/review/statusLabels.ts';

	let {
		loaded,
		decided,
		total,
		pct,
		counts,
		query = $bindable(''),
		proposedOnly = $bindable(false),
		karlTodoOnly = $bindable(false),
		hasCustomOrder,
		onResetOrder
	}: {
		loaded: boolean;
		decided: number;
		total: number;
		pct: number;
		counts: Partial<Record<ReviewStatus, number>>;
		query?: string;
		proposedOnly?: boolean;
		karlTodoOnly?: boolean;
		hasCustomOrder: boolean;
		onResetOrder: () => void;
	} = $props();
</script>

<!-- Pinned to the top of the rail's scroll area. The effect above scrolls
     the current row into view, and for a page low in the queue that put
     "N of M decided" and the filter 726px above the top of the rail
     (measured at 1440x900), so the review's progress was off screen on
     the page a reviewer had just opened. -->
<div
	class="sticky top-0 z-10 -mx-5 space-y-4 border-b border-border bg-background px-5 pt-4 pb-3"
	data-queue-pinned
>
	{#if loaded}
		<section aria-label="Review progress">
			<div class="flex items-baseline justify-between">
				<span class="text-[0.8125rem] font-semibold text-sfds-black">
					{decided} of {total} decided
				</span>
				<span class="text-[0.8125rem] font-semibold text-sfds-slate-l3 tabular-nums">{pct}%</span>
			</div>

			<div class="mt-2">
				<StatusBar size="sm" {counts} {total} />
			</div>
		</section>
	{/if}
	<div>
		<label for="queue-filter" class="sr-only">Filter pages</label>
		<input
			id="queue-filter"
			type="search"
			bind:value={query}
			placeholder="Filter by title or path"
			autocomplete="off"
			class="w-full rounded-[3px] border border-input bg-white px-2.5 py-1.5 text-[0.8125rem] text-sfds-black placeholder:text-sfds-slate-l3 focus:border-sfds-action focus:ring-1 focus:ring-sfds-action focus:outline-none max-lg:min-h-11"
		/>
		<div class="mt-2 flex flex-col items-start gap-1.5 max-lg:mt-1 max-lg:gap-0">
			<label class="flex items-center gap-2 text-[0.8125rem] text-sfds-black max-lg:min-h-11">
				<input
					type="checkbox"
					bind:checked={proposedOnly}
					class="accent-sfds-action max-lg:size-5"
				/>
				Proposed pages only
			</label>
			{#if loaded}
				<label
					class="flex items-center gap-2 text-[0.8125rem] text-sfds-black max-lg:min-h-11"
					title="Approved, and not yet marked built in Build in Karl on this device"
				>
					<input
						type="checkbox"
						bind:checked={karlTodoOnly}
						class="accent-sfds-action max-lg:size-5"
					/>
					Ready for Karl
				</label>
			{/if}
			{#if hasCustomOrder}
				<button
					type="button"
					class="inline-flex items-center gap-1 text-xs font-medium text-sfds-action underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sfds-black max-lg:min-h-11"
					onclick={onResetOrder}
				>
					<RotateCcw class="size-3" aria-hidden="true" />
					Reset order
				</button>
			{/if}
		</div>
	</div>
	<p id="queue-reorder-help" class="sr-only">
		Press Space to pick the page up, use the arrow keys to choose where it goes, then press Space
		again. Escape cancels.
	</p>
</div>
