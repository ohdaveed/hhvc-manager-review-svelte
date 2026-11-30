<script lang="ts">
	import ClipboardList from '@lucide/svelte/icons/clipboard-list';
	import { Button } from '#lib/components/ui/button/index.js';
	import { pageStore } from '#lib/stores/pageData.svelte.ts';
	import { fieldCopy } from '#lib/review/fieldCopy.svelte.ts';
	import { outlineContext, pagePlacements } from '#lib/karl/outlineContext.ts';
	import { buildReadinessSummary, type ReadinessBadge } from '#lib/karl/readinessRows.ts';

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

	const BADGE_CLASSES: Record<ReadinessBadge, string> = {
		populated: 'bg-sfds-green-l1 text-sfds-green',
		'ai-drafted': 'bg-sfds-blue-l1 text-sfds-action',
		mapped: 'bg-sfds-blue-l1 text-sfds-slate-l3',
		'needs-fix': 'bg-sfds-amber-l1 text-sfds-amber',
		unconfirmed: 'bg-muted text-sfds-slate-l3',
		unmapped: 'bg-muted text-sfds-slate-l3'
	};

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
				{readiness.totalCount === 1 ? 'item has' : 'items have'} a Karl field
			</div>
			{#if readiness.rows.length > 0}
				<ul class="divide-y divide-border" aria-label="Karl readiness items">
					{#each readiness.rows as row (row.id)}
						<li class="flex items-center justify-between gap-3 px-3.5 py-2.5">
							<div class="min-w-0">
								<p class="truncate text-[0.8125rem] font-medium text-sfds-black">{row.label}</p>
								<span
									class="mt-1 inline-flex items-center rounded-full px-2 py-0.5 text-[0.6875rem] font-semibold {BADGE_CLASSES[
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
								aria-label="Highlight {row.label} on page"
								onclick={() => pageStore.highlightTarget(row.highlightKind, row.highlightTarget)}
							>
								Highlight
							</Button>
						</li>
					{/each}
				</ul>
			{/if}
		</section>
	{/if}
</div>
