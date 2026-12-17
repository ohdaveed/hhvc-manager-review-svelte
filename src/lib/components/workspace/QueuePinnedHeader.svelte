<script lang="ts">
	import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
	import Search from '@lucide/svelte/icons/search';
	import StatusBar from '#lib/components/review/StatusBar.svelte';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Toggle } from '#lib/components/ui/toggle/index.js';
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
		filterInput = $bindable<HTMLInputElement | null>(null),
		filtering = false,
		shownCount = 0,
		totalCount = total,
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
		filterInput?: HTMLInputElement | null;
		filtering?: boolean;
		shownCount?: number;
		totalCount?: number;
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
	class="sticky top-0 z-10 -mx-5 space-y-3 border-b border-border bg-background px-5 pt-3 pb-3"
	data-queue-pinned
>
	<!-- Three short rows: progress, the filter box, the chips. Stacked, the
	     progress, box and two checkboxes took 226px of a 900px rail before the
	     first page (measured 2026-11-30). -->
	{#if loaded}
		<section aria-label="Review progress" class="flex items-center gap-3">
			<span class="flex-none text-sfds-small font-semibold text-sfds-black">
				{decided} of {total} decided
			</span>
			<div class="min-w-0 flex-1">
				<StatusBar size="sm" {counts} {total} />
			</div>
			<span class="flex-none text-sfds-small font-semibold text-sfds-slate-l3 tabular-nums">
				{pct}%
			</span>
		</section>
	{/if}
	<div>
		<div class="mb-1 flex items-center justify-between gap-2">
			<label for="queue-filter" class="block text-xs font-medium text-sfds-slate-l3">
				Filter pages
			</label>
			{#if filtering}
				<span class="text-[0.6875rem] font-semibold text-sfds-slate-l3 tabular-nums">
					{shownCount} of {totalCount}
				</span>
			{/if}
		</div>
		<div class="relative">
			<Search
				class="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-sfds-slate-l3"
				aria-hidden="true"
			/>
			<Input
				id="queue-filter"
				bind:ref={filterInput}
				type="search"
				bind:value={query}
				placeholder="Filter by title or path"
				autocomplete="off"
				class="pl-8 text-sfds-small max-lg:min-h-11"
			/>
		</div>
	</div>
	<!-- Chips, not checkboxes: two independent on/off filters on one row,
	     each a toggle button announced with its pressed state. The group's name
	     gives the short chip labels their context ("Show only", "Proposed"). -->
	<div class="flex flex-wrap items-center justify-between gap-2">
		<div role="group" aria-label="Show only" class="flex flex-wrap items-center gap-2">
			<Toggle
				variant="outline"
				size="sm"
				bind:pressed={proposedOnly}
				class="px-2 text-xs aria-pressed:border-sfds-action aria-pressed:bg-sfds-blue-l1 aria-pressed:font-semibold aria-pressed:text-sfds-action data-[state=on]:bg-sfds-blue-l1 max-lg:min-h-11"
			>
				Proposed
			</Toggle>
			{#if loaded}
				<Toggle
					variant="outline"
					size="sm"
					bind:pressed={karlTodoOnly}
					class="px-2 text-xs aria-pressed:border-sfds-action aria-pressed:bg-sfds-blue-l1 aria-pressed:font-semibold aria-pressed:text-sfds-action data-[state=on]:bg-sfds-blue-l1 max-lg:min-h-11"
					title="Approved, and not yet marked built in Build in Karl on this device"
				>
					Ready for Karl
				</Toggle>
			{/if}
		</div>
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
	<p id="queue-reorder-help" class="sr-only">
		Press Space to pick the page up, use the arrow keys to choose where it goes, then press Space
		again. Escape cancels.
	</p>
</div>
