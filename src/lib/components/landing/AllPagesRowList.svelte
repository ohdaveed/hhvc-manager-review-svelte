<script lang="ts">
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import MessageSquare from '@lucide/svelte/icons/message-square';
	import { resolve } from '$app/paths';
	import { Button } from '#lib/components/ui/button/index.js';
	import { reviewHrefFor } from '#lib/corpus/draftPath.ts';
	import { WALKTHROUGH_QUERY } from '#lib/karl/walkthroughLink.ts';
	import { STATUS_LABELS, type ReviewStatus } from '#lib/review/statusLabels.ts';

	let {
		paths,
		hasReview,
		columns,
		karlColumn,
		titleFor,
		statusOf,
		metaFor,
		typeOf,
		hasNotes
	}: {
		paths: string[];
		hasReview: boolean;
		columns: string;
		/** Whether the list has a Karl column: only once some page is approved. */
		karlColumn: boolean;
		titleFor: (path: string) => string;
		statusOf: (path: string) => ReviewStatus | undefined;
		metaFor: (path: string) => { meta: string; tone: 'default' | 'progress' | 'danger' };
		typeOf: (path: string) => string;
		hasNotes: (path: string) => boolean;
	} = $props();

	/** The columns in words, for the row link's name: ", Approved, Transaction, has a note". */
	const srDetails = (s: ReturnType<typeof statusOf>, type: string, noted: boolean) =>
		[s && STATUS_LABELS[s].label, type, noted && 'has a note']
			.filter(Boolean)
			.map((part) => `, ${part}`)
			.join('');

	const pill = 'inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs';
</script>

<!-- Rows follow Figma's Listed Content: the title is the blue link, a meta
     line under it, and a tinted pill for a decision. -->
<ul>
	{#each paths as path (path)}
		{@const s = statusOf(path)}
		{@const m = metaFor(path)}
		{@const type = typeOf(path)}
		{@const noted = hasNotes(path)}
		{@const title = titleFor(path)}
		<!-- The stretched link: ONE anchor whose `::after` covers the row, so
		     the hit area is the row and not the words, and a list of 39 pages
		     is 39 tab stops. Only the Karl walkthrough link sits above it
		     (`relative z-10`) -- a second, different destination. -->
		<li
			class="relative flex flex-col gap-1.5 border-t border-sfds-grey-l2 px-4 py-3.5 transition-colors hover:bg-sfds-blue-l1/60 sm:px-5 @3xl:grid @3xl:items-center @3xl:gap-4 {columns} {m.tone ===
			'progress'
				? 'bg-sfds-blue-l1/60 shadow-[inset_3px_0_0_var(--color-sfds-action)]'
				: ''}"
		>
			<div class="min-w-0">
				<a
					href={resolve(reviewHrefFor(path))}
					class="block text-[1.0625rem] leading-6 font-medium text-sfds-action after:absolute after:inset-0 after:content-[''] hover:text-sfds-blue-dark hover:underline focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-sfds-black"
				>
					<!-- What the other columns show, in the name a screen reader reads on
					     tab: the visible template, decision and note are `aria-hidden`,
					     so each is said once. Inside the title's span, so no whitespace
					     node splits ", Approved" from the title. -->
					<span class="block"
						>{title}<span class="sr-only">{srDetails(s, type, noted)}{m.meta ? ',' : ''}</span
						></span
					>
					{#if m.meta || noted}
						<span
							data-slot="page-row-meta"
							class="mt-0.5 block text-[0.8125rem] leading-[1.125rem] font-normal {m.tone ===
							'danger'
								? 'text-sfds-red'
								: 'text-sfds-slate-l3'}"
						>
							{#if m.tone === 'progress'}
								<span
									class="mr-1.5 inline-block size-2 rounded-full bg-sfds-action align-[1px] motion-safe:animate-pulse"
									aria-hidden="true"
								></span>
							{/if}
							{m.meta}
							{#if noted}
								<span
									aria-hidden="true"
									class="ml-1 inline-flex items-center gap-1 whitespace-nowrap"
									><MessageSquare class="size-3.5" />Note</span
								>
							{/if}
						</span>
					{/if}
				</a>
			</div>
			<!-- Below `@3xl` these sit on one line under the title; at `@3xl` and up
			     `contents` puts each in its grid column, so an empty cell is an
			     empty span rather than a dash. -->
			<div class="flex flex-wrap items-center gap-x-3 gap-y-2 empty:hidden @3xl:contents">
				{#if type}
					<!-- On one line under the title, a dot keeps "Transaction" and
					     "Undecided" from reading as one phrase; in columns it goes. -->
					<span
						aria-hidden="true"
						class="text-[0.8125rem] leading-[1.125rem] text-sfds-slate-l3 {hasReview
							? "after:ml-3 after:content-['·'] @3xl:after:content-none"
							: ''}">{type}</span
					>
				{:else}
					<span aria-hidden="true" class="hidden @3xl:block"></span>
				{/if}
				{#if hasReview}
					{#if s && s !== 'needs-review'}
						<span
							aria-hidden="true"
							data-slot="page-row-badge"
							class="{pill} justify-self-start font-medium {STATUS_LABELS[s].badge}"
							>{STATUS_LABELS[s].label}</span
						>
					{:else}
						<!-- Undecided is the resting state, so it is a word, not a pill:
						     the pills are then only the decisions, which are what a
						     manager scans for. Still a label, never a blank. -->
						{#if s}
							<span
								aria-hidden="true"
								class="text-[0.8125rem] leading-[1.125rem] text-sfds-slate-l3"
								>{STATUS_LABELS[s].label}</span
							>
						{:else}
							<span aria-hidden="true" class="hidden @3xl:block"></span>
						{/if}
					{/if}
					{#if karlColumn}
						{#if s === 'approved'}
							<!-- Straight into the walkthrough: `?view=walkthrough` is the
							     deep link the review layout reads. The name starts with the
							     visible words (WCAG 2.5.3) and says which page. -->
							<Button
								href="{resolve(reviewHrefFor(path))}{WALKTHROUGH_QUERY}"
								size="sm"
								aria-label="Karl walkthrough: {title}"
								class="relative z-10 justify-self-start"
							>
								Karl walkthrough
								<ArrowRight aria-hidden="true" data-icon="inline-end" />
							</Button>
						{:else}
							<span aria-hidden="true" class="hidden @3xl:block"></span>
						{/if}
					{/if}
				{/if}
			</div>
		</li>
	{/each}
</ul>
