<script lang="ts">
	import { resolve } from '$app/paths';
	import { Button, buttonVariants } from '$lib/components/ui/button/index.js';
	import { reviewHrefFor } from '$lib/corpus/draftPath';
	import { review } from '$lib/review/review.svelte';
	import { QUEUE_KEY } from '$lib/review/shortcuts';
	import { STATUS_LABELS, type ReviewStatus } from '$lib/review/statusLabels';
	import { pageStore } from '$lib/stores/pageData.svelte';
	import { ArrowLeft, ChevronLeft, ChevronRight, List } from '@lucide/svelte';
	import PreviewWidthControls from './PreviewWidthControls.svelte';
	import StatusDot from './StatusDot.svelte';

	let {
		currentPath,
		pageData,
		prevPath,
		nextPath,
		titleOf,
		status,
		statusLabel,
		unsavedCount,
		frameWidth,
		scale,
		onOpenSheet
	}: {
		currentPath: string | undefined;
		pageData: { slug?: string; title?: string } | undefined;
		prevPath: string | undefined;
		nextPath: string | undefined;
		titleOf: (path: string) => string;
		status: ReviewStatus | undefined;
		statusLabel: string;
		unsavedCount: number;
		frameWidth: number;
		scale: number;
		onOpenSheet: (which: 'queue' | 'panel', event: MouseEvent) => void;
	} = $props();
</script>

<!-- How far the review is, on the Queue button: "4/41" to the eye, and
     "4 of 41 decided" to a screen reader, after the visible word "Queue". No
     comma: markup whitespace lands before it, and the name read "Queue , 4 of
     41 decided". Only once a review has loaded: signed out there is nothing to
     count. -->
{#snippet queueCount()}
	{#if review.loaded}
		<span class="font-normal text-sfds-slate-l3 tabular-nums" aria-hidden="true"
			>{review.decided}/{review.total}</span
		><span class="sr-only"> {review.decided} of {review.total} decided</span>
	{/if}
{/snippet}

<nav
	aria-label="Page toolbar"
	class="review-toolbar @container/toolbar flex h-12 flex-none items-center justify-between border-b border-border bg-background px-3 sm:px-5"
>
	<!-- `grow` with no `min-w-0`: the group never shrinks below its
	     fixed controls, so a narrow bar wraps the right-hand group
	     onto a second row instead of overlapping it. -->
	<div class="flex min-w-0 grow flex-wrap items-center gap-2">
		<!-- The only way to the queue and the panel below 1024px, where
		     both rails leave the grid. Hidden above it, where the rails
		     are on screen and these would be a second way to do nothing
		     new. `h-7` like the bar's other controls: 28px still clears
		     WCAG 2.5.8's 24px target. -->
		<Button
			variant="outline"
			size="sm"
			class="narrow-only h-7 flex-none gap-1.5 px-2.5 text-xs font-semibold"
			onclick={(e: MouseEvent) => onOpenSheet('queue', e)}
		>
			Queue{@render queueCount()}
		</Button>
		<!-- Above 1024px, the same button opens the queue's rail whenever it
		     is collapsed, which is how the workspace opens. With it, the
		     way back to the landing page the collapsed rail used to carry.
		     `wide-only`: hidden up to 1024px, where the button above opens
		     the sheet.

		     The bar has no slack at laptop widths. MEASURED at 1100px (a
		     720px bar): the labelled button and the link wrapped it onto a
		     second row. So below a 50rem bar the link goes and the button
		     is its icon alone, named by `aria-label` and its tooltip; from
		     50rem (a 1280px window gives 900px) both show in full. -->
		{#if pageStore.railCollapsed.queue}
			<a
				href={resolve('/')}
				class="{buttonVariants({
					variant: 'outline',
					size: 'icon'
				})} wide-only size-7 flex-none text-sfds-action @max-[50rem]/toolbar:hidden!"
				title="All pages"
				aria-label="All pages"
				data-testid="all-pages-link-toolbar"
			>
				<ArrowLeft class="size-3.5" aria-hidden="true" />
			</a>
			<Button
				variant="outline"
				size="sm"
				class="wide-only h-7 flex-none gap-1.5 px-2.5 text-xs font-semibold @max-[50rem]/toolbar:px-1.5"
				title="Open the page queue ({QUEUE_KEY})"
				data-testid="open-queue"
				onclick={() => pageStore.toggleRail('queue')}
			>
				<List class="size-3.5" aria-hidden="true" />
				<span class="@max-[50rem]/toolbar:sr-only">Queue</span>
				<span class="contents @max-[50rem]/toolbar:hidden">{@render queueCount()}</span>
			</Button>
		{/if}
		<!-- Below 1024px the panel is off screen, so this button carries the
		     decision: a dot, and the status in the accessible name after
		     the visible "Review", as "Review (Undecided)" (WCAG 2.5.3). -->
		<Button
			variant="outline"
			size="sm"
			class="narrow-only h-11 flex-none gap-1.5 px-3.5 text-xs font-semibold"
			onclick={(e: MouseEvent) => onOpenSheet('panel', e)}
		>
			Review{#if status}<span class="sr-only">({statusLabel})</span>
				<StatusDot {status} />{/if}
		</Button>
		<!-- Previous / next in queue order. An end of the queue renders an
		     inert placeholder of the same size rather than nothing, so the
		     title beside them does not shift as the reviewer steps through. -->
		<div class="flex flex-none items-center gap-1">
			{#if prevPath}
				<a
					href={resolve(reviewHrefFor(prevPath))}
					class="{buttonVariants({
						variant: 'outline',
						size: 'icon'
					})} size-7 max-lg:size-11"
					aria-label="Previous page: {titleOf(prevPath)}"
					title="Previous page: {titleOf(prevPath)}"
					data-testid="prev-page"
				>
					<ChevronLeft class="size-3.5" aria-hidden="true" />
				</a>
			{:else}
				<span
					class="flex size-7 items-center justify-center text-slate-400 max-lg:size-11"
					aria-hidden="true"><ChevronLeft class="size-3.5" /></span
				>
			{/if}
			{#if nextPath}
				<a
					href={resolve(reviewHrefFor(nextPath))}
					class="{buttonVariants({
						variant: 'outline',
						size: 'icon'
					})} size-7 max-lg:size-11"
					aria-label="Next page: {titleOf(nextPath)}"
					title="Next page: {titleOf(nextPath)}"
					data-testid="next-page"
				>
					<ChevronRight class="size-3.5" aria-hidden="true" />
				</a>
			{:else}
				<span
					class="flex size-7 items-center justify-center text-slate-400 max-lg:size-11"
					aria-hidden="true"><ChevronRight class="size-3.5" /></span
				>
			{/if}
		</div>
		<!-- The page itself, not its URL: the title always (it used to show
		     only with the queue collapsed, the slug otherwise), the slug in
		     its tooltip. `w-0 grow` truncates instead of letting a long
		     title decide where the bar wraps. Hidden on a phone, where the
		     mockup's own heading is the first thing under the bar.
		     `min-w-40` is the floor: below it the bar wraps its right-hand
		     group onto a second row rather than squeezing the title, which
		     measured 12px wide at 768px and 24px at 1280px -- "A." -- with
		     270px of title to show. -->
		<span
			class="w-0 min-w-40 grow truncate text-sm font-semibold text-sfds-black max-sm:hidden"
			title={pageData?.slug ?? ''}
			data-testid="toolbar-title">{pageData?.title ?? titleOf(currentPath ?? '')}</span
		>
		{#if status}
			<span
				class="wide-only inline-flex flex-none items-center rounded-full border px-2 py-0.5 text-xs font-medium {STATUS_LABELS[
					status
				].badge}"
				data-testid="toolbar-status">{statusLabel}</span
			>
		{/if}
	</div>

	<div class="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
		{#if unsavedCount > 0}
			<span
				class="inline-flex items-center rounded-full border border-sfds-action/40 bg-sfds-blue-l1 px-2.5 py-[3px] text-xs font-semibold text-sfds-blue-dark"
				role="status"
			>
				{unsavedCount} unsaved {unsavedCount === 1 ? 'change' : 'changes'}
			</span>
		{/if}
		<PreviewWidthControls {frameWidth} {scale} />
		<!-- Canvas controls only. The Karl walkthrough, the Karl field
		     outline and Build in Karl live in the review panel's Decision tab
		     (2026-11-26 layout review): the bar had two jobs, and the black
		     walkthrough button was the heaviest thing on screen while the same
		     entry sat in the panel. -->
	</div>
</nav>

<style>
	/* The sheet triggers are narrow-viewport only. Declared here as the
	   default so they are absent at desktop widths, where both rails are
	   already on screen.

	   This rule has to come BEFORE the media query that turns them on: both
	   are `:global(.narrow-only)` with identical specificity, so whichever
	   is later in source order wins, and with the override first the buttons
	   never appeared at any width. */
	:global(.narrow-only) {
		display: none;
	}

	/* The toolbar wraps rather than overflowing.
	   It was measured at ZERO slack between 1080px and 1400px even before
	   anything was added to it -- the page slug was being squeezed to 0px
	   and the two groups met exactly -- and the preview-width control and
	   the two sheet triggers both land here. Fixed height and
	   `justify-between` with no wrap do not degrade, they overlap: at 768px
	   the right-hand group sat on top of the Queue button and swallowed its
	   clicks, which is how this was caught. */
	.review-toolbar {
		column-gap: 0.75rem;
		row-gap: 0.5rem;
		flex-wrap: wrap;
		height: auto;
		min-height: 3rem;
		padding-block: 0.375rem;
	}

	@media (max-width: 1024px) {
		/* `:global`, because the class is handed to the shadcn `Button`
		   component and Svelte's scoping would neither match it nor keep the
		   rule. */
		:global(.narrow-only) {
			display: inline-flex;
		}

		/* The toolbar's status badge. Down here the Review sheet trigger
		   carries the status as a dot and in its name, so the badge only
		   repeated it, in width the page title needed. */
		:global(.wide-only) {
			display: none;
		}
	}
</style>
