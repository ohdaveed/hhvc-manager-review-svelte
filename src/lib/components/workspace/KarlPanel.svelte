<script lang="ts">
	import ClipboardList from '@lucide/svelte/icons/clipboard-list';
	import { Button } from '#lib/components/ui/button/index.js';
	import { pageStore } from '#lib/stores/pageData.svelte.ts';
	import { fieldCopy } from '#lib/review/fieldCopy.svelte.ts';
	import { outlineContext, pagePlacements } from '#lib/karl/outlineContext.ts';
	import { READINESS_BADGE_CLASS, buildReadinessSummary } from '#lib/karl/readinessRows.ts';

	let {
		pageId,
		pageData,
		views = true
	}: {
		pageId?: string;
		/** The page as shown, for the readiness list. */
		pageData?: unknown;
		/** False on drafts, which have no Karl outline: readiness says so. */
		views?: boolean;
	} = $props();

	// How much of the page has a home in Karl, row by row.
	const outline = outlineContext();
	const readiness = $derived(
		pageData
			? buildReadinessSummary(pageData as never, pagePlacements(outline, pageData as never), {
					isDraft: views ? false : true
				})
			: null
	);

	// Problems first; rows that are simply fine fold into one line, so the list
	// leads with what needs a decision and the count adds up to what it shows.
	const isProblem = (r: { badge: string; details: unknown[] }) =>
		r.badge === 'needs-fix' ||
		r.badge === 'unconfirmed' ||
		r.badge === 'unmapped' ||
		r.details.length > 0;
	const problems = $derived(readiness?.rows.filter(isProblem) ?? []);
	const fine = $derived(readiness?.rows.filter((r) => !isProblem(r)) ?? []);
	let showFine = $state(false);

	const approved = $derived(fieldCopy.liveRow(pageId)?.status === 'approved');

	// Steps already ticked off in the walkthrough, on this device. A count, not
	// "N of M": the total needs the walkthrough built, and the panel is not the
	// place to walk the page against the whole Karl inventory just to say it.
	const copiedHere = $derived(pageId ? (pageStore.copiedSteps[pageId]?.length ?? 0) : 0);
</script>

<div class="flex flex-col gap-4 p-3">
	<!-- Mockup, Build in Karl and the overlay were three cards here, a second
	     copy of controls the toolbar now carries on every tab (with K and O),
	     so they are not repeated. What stays is what only this tab has. -->
	<!-- The way into the walkthrough, and its only entry besides the landing
	     list's Karl walkthrough link. It says what it is for, because a button name alone
	     did not tell anyone the transfer step existed. -->
	<section
		class="space-y-3 rounded-xl bg-white p-3.5 shadow-[0_0_0_1px_var(--color-sfds-grey-l2)]"
		aria-labelledby="karl-handoff"
	>
		<div class="flex items-baseline justify-between gap-2">
			<h3 id="karl-handoff" class="text-sm font-bold">Karl walkthrough</h3>
			{#if approved}
				<span class="text-xs font-semibold text-sfds-green">Ready to move</span>
			{/if}
		</div>
		<p class="text-sm text-sfds-black">
			The Karl walkthrough takes you through this page one Karl field at a time, with the copy ready
			to paste and anything that won’t carry over flagged.
		</p>
		<Button
			variant={approved ? 'default' : 'outline'}
			class="h-10 w-full gap-1.5"
			onclick={() => pageStore.enterWalkthrough()}
		>
			<ClipboardList class="size-4" aria-hidden="true" />
			{copiedHere > 0 ? 'Resume' : 'Start'} the Karl walkthrough
		</Button>
		{#if copiedHere > 0}
			<p class="text-xs text-sfds-slate-l3">
				{copiedHere}
				{copiedHere === 1 ? 'step' : 'steps'} copied so far on this device.
			</p>
		{/if}
	</section>

	<!-- Last: reference for the two actions above, and as long as the page. -->
	{#if readiness}
		<section
			class="overflow-hidden rounded-xl bg-white shadow-[0_0_0_1px_var(--color-sfds-grey-l2)]"
			aria-labelledby="karl-readiness"
		>
			<div class="px-3.5 pt-3.5 pb-3">
				<h3 id="karl-readiness" class="text-sm font-bold">Karl readiness</h3>
				{#if !views}
					<p class="mt-1.5 text-xs text-sfds-slate-l3">
						This is an AI draft, so it has no Karl mapping yet.
					</p>
				{/if}
			</div>
			<div
				class="border-y border-border bg-muted/40 px-3.5 py-2 text-xs font-medium text-sfds-slate-l3"
			>
				{readiness.inKarlCount} of {readiness.totalCount}
				{readiness.totalCount === 1 ? 'item has' : 'items have'} a Karl field{problems.length > 0
					? ` · ${problems.length} to look at`
					: ''}
			</div>
			{#snippet rowItem(row: (typeof readiness.rows)[number])}
				<li class="px-3.5 py-2.5">
					<div class="flex items-center justify-between gap-3">
						<div class="min-w-0">
							<!-- Two lines before a cut: an ellipsis lost the end of "While you
							     wait: tips to help with the problem" in a 380px panel. -->
							<p class="line-clamp-2 text-[0.8125rem] font-medium text-sfds-black">{row.label}</p>
							<span
								class="mt-1 inline-flex items-center rounded-full px-2 py-0.5 text-[0.6875rem] font-semibold {READINESS_BADGE_CLASS[
									row.badge
								]}"
							>
								{row.badgeLabel}
							</span>
						</div>
						<Button
							variant="outline"
							size="sm"
							class="h-7 flex-none px-2.5 text-xs"
							aria-label="Show on page: {row.label}"
							onclick={() => pageStore.highlightTarget(row.highlightKind, row.highlightTarget)}
						>
							Show on page
						</Button>
					</div>
					{#if row.details.length > 0}
						<ul class="mt-2 space-y-1.5 border-l-2 border-sfds-grey-l2 pl-2.5">
							{#each row.details as d (d.fieldId)}
								<li class="text-xs text-sfds-black">
									<button
										type="button"
										class="text-left font-semibold underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sfds-black"
										onclick={() => pageStore.highlightTarget('field', d.fieldId)}
									>
										{d.label}<span class="sr-only">. Show on page.</span>
									</button>
									<span
										class="ml-1 rounded-full px-1.5 py-px text-[0.6875rem] font-semibold {READINESS_BADGE_CLASS[
											d.badge
										]}">{d.badgeLabel}</span
									>
									{#each d.reasons as reason (reason)}
										<span class="block text-sfds-slate-l3">{reason}</span>
									{/each}
								</li>
							{/each}
						</ul>
					{/if}
				</li>
			{/snippet}
			{#if problems.length > 0}
				<ul
					id="karl-problems"
					class="divide-y divide-border"
					aria-label="Karl readiness items to look at"
				>
					{#each problems as row (row.id)}
						{@render rowItem(row)}
					{/each}
				</ul>
			{/if}
			{#if fine.length > 0}
				<div class="border-t border-border">
					<button
						type="button"
						class="flex min-h-11 w-full items-center justify-between px-3.5 text-left text-[0.8125rem] font-medium text-sfds-black focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-sfds-black"
						aria-expanded={showFine}
						onclick={() => (showFine = !showFine)}
					>
						{fine.length}
						{fine.length === 1 ? 'item goes' : 'items go'} into Karl
						<span class="text-xs text-sfds-action underline underline-offset-2"
							>{showFine ? 'Hide' : 'Show'}</span
						>
					</button>
					{#if showFine}
						<ul
							class="divide-y divide-border border-t border-border"
							aria-label="Karl readiness items that go in"
						>
							{#each fine as row (row.id)}
								{@render rowItem(row)}
							{/each}
						</ul>
					{/if}
				</div>
			{/if}
		</section>
	{/if}
</div>
