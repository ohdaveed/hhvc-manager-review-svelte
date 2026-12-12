<script lang="ts">
	import Search from '@lucide/svelte/icons/search';
	import * as ToggleGroup from '#lib/components/ui/toggle-group/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import type { StatusFilter } from '#lib/landing/filter.ts';

	let {
		query = $bindable(''),
		status = $bindable<StatusFilter>('all'),
		template = $bindable(''),
		withNotes = $bindable(false),
		sort = $bindable<'section' | 'title'>('section'),
		searchInput = $bindable<HTMLInputElement | undefined>(undefined),
		templates,
		hasReview,
		filters,
		countFor,
		notesCount,
		filtering,
		totalShown,
		allCount,
		hasAnyOpen,
		onToggleAll
	}: {
		query?: string;
		status?: StatusFilter;
		template?: string;
		withNotes?: boolean;
		sort?: 'section' | 'title';
		searchInput?: HTMLInputElement | undefined;
		templates: string[];
		hasReview: boolean;
		filters: { value: StatusFilter; label: string }[];
		countFor: (s: StatusFilter) => number;
		notesCount: number;
		filtering: boolean;
		totalShown: number;
		allCount: number;
		hasAnyOpen: boolean;
		onToggleAll: () => void;
	} = $props();

	function toggleWithNotes() {
		withNotes = !withNotes;
	}

	const chip =
		'min-h-11 rounded-full! border! border-slate-300! px-3 text-sm font-normal text-slate-900 hover:bg-sfds-blue-l1/60';
	const chipOn =
		'data-[state=on]:border-sfds-action! data-[state=on]:bg-sfds-blue-l1 data-[state=on]:font-semibold data-[state=on]:text-sfds-blue-dark data-[state=on]:hover:bg-sfds-blue-l1';
	const control =
		'h-11 rounded-[4px] border border-slate-300 bg-white text-sm text-sfds-black focus:border-sfds-action focus:ring-1 focus:ring-sfds-action focus:outline-none';
</script>

<div class="space-y-3 p-4 sm:p-5">
	<div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
		<div class="flex items-baseline gap-2">
			<!-- `tabindex="-1"`: the progress card's legend moves focus here, so a
			     keyboard or screen-reader user lands where the filtered rows begin. -->
			<h2
				id="all-pages"
				tabindex="-1"
				class="scroll-mt-4 font-heading text-xl leading-7 font-medium text-slate-900 focus:outline-none"
			>
				All pages
			</h2>
		</div>
		<div class="flex flex-wrap items-center gap-2">
			<label for="page-sort" class="text-sm text-slate-700">Sort</label>
			<select id="page-sort" bind:value={sort} class="{control} px-2">
				<option value="section">Section order</option>
				<option value="title">Title A–Z</option>
			</select>
			{#if sort === 'section'}
				<Button variant="ghost" class="min-h-11 text-sfds-action" onclick={onToggleAll}>
					{hasAnyOpen ? 'Collapse all' : 'Expand all'}
				</Button>
			{/if}
		</div>
	</div>

	<div class="flex flex-wrap items-end gap-2">
		<div class="flex min-w-0 flex-[1_1_16rem] flex-col gap-1">
			<label for="page-search" class="text-xs font-medium text-slate-700">Search pages</label>
			<div class="relative">
				<Search
					class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-sfds-slate-l3"
					aria-hidden="true"
				/>
				<input
					id="page-search"
					type="search"
					bind:this={searchInput}
					bind:value={query}
					placeholder="Search by title or path"
					autocomplete="off"
					class="{control} w-full pr-3 pl-9 placeholder:text-sfds-slate-l3"
				/>
			</div>
		</div>
		<div class="flex flex-col gap-1">
			<label for="page-template" class="text-xs font-medium text-slate-700">Template</label>
			<select id="page-template" bind:value={template} class="{control} px-2.5">
				<option value="">All templates</option>
				{#each templates as t (t)}
					<option value={t}>{t}</option>
				{/each}
			</select>
		</div>
	</div>

	<!-- With only "All" to offer (every page shares one status, before the first
	     decision) and no notes, the row filters nothing: it is left out. -->
	{#if hasReview && (filters.length > 1 || notesCount > 0 || withNotes)}
		<!-- `gap-x-4`, not a divider: a hairline between the two groups wrapped
		     onto a line of its own on a phone. The wider gap still sets Has notes
		     apart from the decision chips (each `gap-2`), and wraps cleanly. -->
		<div class="flex flex-wrap items-center gap-x-4 gap-y-2">
			<ToggleGroup.Root
				type="single"
				variant="outline"
				spacing={2}
				class="flex flex-wrap justify-start gap-2"
				aria-label="Filter by decision"
				bind:value={status}
			>
				<!-- The selected chip is tinted, bordered in the action blue and set
				     in bold dark blue: three cues at once, because a faint ring alone
				     was too hard to find in a row of five -- seen on screen, not in a
				     test. sfds-blue-dark on blue-l1 is well past 4.5:1. -->
				{#each filters as f (f.value)}
					<ToggleGroup.Item value={f.value} class="{chip} {chipOn}">
						{f.label}
						<span class="ml-1 tabular-nums">{countFor(f.value)}</span>
					</ToggleGroup.Item>
				{/each}
			</ToggleGroup.Root>
			{#if notesCount > 0 || withNotes}
				<button
					type="button"
					aria-pressed={withNotes}
					onclick={toggleWithNotes}
					class="inline-flex min-h-11 items-center gap-1 rounded-full border px-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sfds-black {withNotes
						? 'border-sfds-action bg-sfds-blue-l1 font-semibold text-sfds-blue-dark'
						: 'border-slate-300 text-slate-900 hover:bg-sfds-blue-l1/60'}"
				>
					Has notes
					<span class="tabular-nums">{notesCount}</span>
				</button>
			{/if}
		</div>
	{/if}

	<!-- A filter changes what is on screen without moving focus, so a sighted
	     user sees it and a screen-reader user is told. Only while filtering:
	     an unconditional live region would announce on first paint. -->
	<p role="status" class="text-sm text-slate-700 empty:hidden">
		{#if filtering}
			{totalShown} of {allCount} pages
		{/if}
	</p>
</div>
