<script lang="ts">
	import { resolve } from '$app/paths';
	import Tip from '#lib/components/Tip.svelte';
	import { Button, buttonVariants } from '#lib/components/ui/button/index.js';
	import { reviewHrefFor } from '#lib/corpus/draftPath.ts';
	import { review } from '#lib/review/review.svelte.ts';
	import { QUEUE_KEY } from '#lib/review/shortcuts.ts';
	import { STATUS_LABELS, type ReviewStatus } from '#lib/review/statusLabels.ts';
	import { pageStore } from '#lib/stores/pageData.svelte.ts';
	import {
		ArrowLeft,
		ChevronLeft,
		ChevronRight,
		Layers,
		List,
		Presentation,
		Sparkles
	} from '@lucide/svelte';
	import { mergeProps } from 'bits-ui';
	import ModeSwitch from './ModeSwitch.svelte';
	import PreviewWidthMenu from './PreviewWidthMenu.svelte';
	import ToolbarMoreMenu from './ToolbarMoreMenu.svelte';

	let {
		currentPath,
		pageTitle,
		pageSlug,
		prevPath,
		nextPath,
		titleOf,
		status,
		statusLabel,
		unsavedCount,
		frameWidth,
		scale,
		panelCollapsed,
		canBuild,
		onOpenSheet,
		onToggleQueueRail,
		onTogglePresent,
		onEditWithAi,
		onOpenPalette,
		onShowSitemap,
		onExport,
		onSignOut
	}: {
		currentPath: string | undefined;
		pageTitle: string | undefined;
		pageSlug: string | undefined;
		prevPath: string | undefined;
		nextPath: string | undefined;
		titleOf: (path: string) => string;
		status: ReviewStatus | undefined;
		statusLabel: string;
		unsavedCount: number;
		frameWidth: number;
		scale: number;
		/** The review panel is folded away, so the decision has to show here. */
		panelCollapsed: boolean;
		/** The page has a Karl outline: Build in Karl and the overlay apply. Off on drafts. */
		canBuild: boolean;
		onOpenSheet: (which: 'queue' | 'panel', event: MouseEvent) => void;
		onToggleQueueRail: () => void;
		onTogglePresent: () => void;
		onEditWithAi: (event: MouseEvent) => void;
		onOpenPalette: () => void;
		onShowSitemap: () => void;
		onExport: () => void;
		onSignOut: () => void;
	} = $props();

	const ICON_OUTLINE_BTN = buttonVariants({ variant: 'outline', size: 'icon' });
	const key = (k: string) => (pageStore.shortcutsOn ? ` (${k})` : '');

	function openQueueSheet(e: MouseEvent) {
		onOpenSheet('queue', e);
	}
	function openPanelSheet(e: MouseEvent) {
		onOpenSheet('panel', e);
	}
	function toggleOverlay() {
		pageStore.setKarlOutline(!pageStore.karlOutline);
	}
</script>

{#snippet queueCount()}
	{#if review.loaded}
		<span class="font-normal text-sfds-slate-l3 tabular-nums" aria-hidden="true">
			{review.decided}/{review.total}
		</span><span class="sr-only"> {review.decided} of {review.total} decided</span>
	{/if}
{/snippet}

{#snippet statusDot(s: ReviewStatus)}
	<span
		class="inline-block size-2.5 flex-none rounded-full {s === 'needs-review'
			? 'border border-sfds-slate-l2 bg-white'
			: STATUS_LABELS[s].bar}"
		aria-hidden="true"
	></span>
{/snippet}

<!-- Three groups, in the order of the work: where you are (queue, mode, page),
     what you do to it (edit with AI), and how you look at it (width, overlay,
     present, more). Labels give way to icons under a 62rem bar -- measured,
     that is the width at which the labelled bar stops fitting on one row with
     the review panel open at 1440px. -->
<nav
	aria-label="Page toolbar"
	class="review-toolbar @container/toolbar flex flex-none items-center justify-between border-b border-border bg-background px-3 sm:px-5"
>
	<div class="flex min-w-0 grow flex-wrap items-center gap-2">
		<!-- Present shows the page and as little tool as possible: Previous,
		     Next, the title and the way out (critique, 2026-12-01). Everything
		     that reviews, edits or reconfigures the view waits until it ends. -->
		{#if !pageStore.presenting}
			<Button
				variant="outline"
				size="sm"
				class="narrow-only h-11 flex-none gap-1.5 px-3.5 text-xs font-semibold"
				onclick={openQueueSheet}
			>
				Queue{@render queueCount()}
			</Button>
			<!-- The one way back to `/` on a wide screen, open queue or not: the rail's
			     header no longer carries it, so it does not move when the queue opens.
			     A narrow toolbar hides it to stay on one row -- but only while the queue
			     is closed. Open, the Queue button is gone and frees the room, and hiding
			     this too would leave no visible way back at all. -->
			<Tip text="All pages">
				{#snippet children(props)}
					<a
						href={resolve('/')}
						class="{ICON_OUTLINE_BTN} wide-only size-7 flex-none text-sfds-action {pageStore
							.railCollapsed.queue
							? '@max-[50rem]/toolbar:hidden!'
							: ''}"
						aria-label="All pages"
						data-testid="all-pages-link-toolbar"
						{...props}
					>
						<ArrowLeft class="size-3.5" aria-hidden="true" />
					</a>
				{/snippet}
			</Tip>
		{/if}
		{#if pageStore.railCollapsed.queue && !pageStore.presenting}
			<Tip text="Open the page queue{key(QUEUE_KEY)}">
				{#snippet children(props)}
					<Button
						variant="outline"
						size="sm"
						class="wide-only h-7 flex-none gap-1.5 px-2.5 text-xs font-semibold @max-[62rem]/toolbar:px-1.5"
						data-testid="open-queue"
						{...mergeProps(props, { onclick: onToggleQueueRail })}
					>
						<List class="size-3.5" aria-hidden="true" />
						<span class="@max-[62rem]/toolbar:sr-only">Queue</span>
						<span class="contents @max-[62rem]/toolbar:hidden">{@render queueCount()}</span>
					</Button>
				{/snippet}
			</Tip>
		{/if}
		{#if !pageStore.presenting}
			<Button
				variant="outline"
				size="sm"
				class="narrow-only h-11 flex-none gap-1.5 px-3.5 text-xs font-semibold"
				onclick={openPanelSheet}
			>
				Review{#if status}<span class="sr-only">({statusLabel})</span>
					{@render statusDot(status)}{/if}
			</Button>
			<ModeSwitch
				current="review"
				size="sm"
				{canBuild}
				showKey={pageStore.shortcutsOn}
				onReview={() => {}}
				onBuild={() => pageStore.showBlueprint()}
				onWalkthrough={() => pageStore.enterWalkthrough()}
			/>
		{/if}
		<div class="flex flex-none items-center gap-1">
			{#if prevPath}
				<Tip text="Previous page: {titleOf(prevPath)}">
					{#snippet children(props)}
						<a
							href={resolve(reviewHrefFor(prevPath))}
							class="{ICON_OUTLINE_BTN} size-7 max-lg:size-11"
							aria-label="Previous page: {titleOf(prevPath)}"
							data-testid="prev-page"
							{...props}
						>
							<ChevronLeft class="size-3.5" aria-hidden="true" />
						</a>
					{/snippet}
				</Tip>
			{:else}
				<span
					class="flex size-7 items-center justify-center text-slate-400 max-lg:size-11"
					aria-hidden="true"
				>
					<ChevronLeft class="size-3.5" />
				</span>
			{/if}
			{#if nextPath}
				<Tip text="Next page: {titleOf(nextPath)}">
					{#snippet children(props)}
						<a
							href={resolve(reviewHrefFor(nextPath))}
							class="{ICON_OUTLINE_BTN} size-7 max-lg:size-11"
							aria-label="Next page: {titleOf(nextPath)}"
							data-testid="next-page"
							{...props}
						>
							<ChevronRight class="size-3.5" aria-hidden="true" />
						</a>
					{/snippet}
				</Tip>
			{:else}
				<span
					class="flex size-7 items-center justify-center text-slate-400 max-lg:size-11"
					aria-hidden="true"
				>
					<ChevronRight class="size-3.5" />
				</span>
			{/if}
		</div>
		<span
			class="w-0 min-w-24 grow truncate text-sm font-semibold text-sfds-black max-sm:hidden"
			title={pageSlug ?? ''}
			data-testid="toolbar-title"
		>
			{pageTitle ?? titleOf(currentPath ?? '')}
		</span>
		<!-- The decision is pinned under the review panel; it shows here only
		     while that panel is folded away, so it is on screen once, not twice. -->
		{#if status && panelCollapsed && !pageStore.presenting}
			<span
				class="wide-only inline-flex flex-none items-center rounded-full border px-2 py-0.5 text-xs font-medium {STATUS_LABELS[
					status
				].badge}"
				data-testid="toolbar-status"
			>
				{statusLabel}
			</span>
		{/if}
	</div>

	<div class="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-sm">
		<!-- The unsaved count used to be a pill of its own here, and the first
		     keystroke of an edit wrapped the toolbar to a second row and dropped
		     the mockup ~33px (critique, 2026-12-01). It is now a count on Edit with
		     AI, where the editing is, and the words go to a status region that is
		     always in the DOM so screen readers still hear the change. -->
		<span class="sr-only" role="status">
			{#if unsavedCount > 0}{unsavedCount} unsaved {unsavedCount === 1 ? 'change' : 'changes'}{/if}
		</span>
		{#if !pageStore.presenting}
			<Tip
				text="Edit with AI: rewrite the copy you select on the page{key('E')}{unsavedCount > 0
					? ` · ${unsavedCount} unsaved`
					: ''}"
			>
				{#snippet children(props)}
					<Button
						variant="outline"
						size="sm"
						class="h-7 flex-none gap-1.5 border-sfds-action/50 px-2.5 text-xs font-semibold text-sfds-action max-lg:h-11 max-lg:min-w-11 max-lg:px-3 @max-[62rem]/toolbar:px-1.5"
						data-testid="edit-with-ai"
						{...mergeProps(props, { onclick: onEditWithAi })}
					>
						<Sparkles class="size-3.5" aria-hidden="true" />
						<span class="@max-[62rem]/toolbar:sr-only">Edit with AI</span>
						{#if unsavedCount > 0}
							<span
								class="min-w-4 rounded-full bg-sfds-action px-1 text-center text-xs leading-4 font-semibold text-white tabular-nums"
								aria-hidden="true"
								data-testid="unsaved-count"
							>
								{unsavedCount}
							</span>
						{/if}
					</Button>
				{/snippet}
			</Tip>
		{/if}
		<div class="flex min-w-0 flex-wrap items-center gap-1">
			{#if !pageStore.presenting}
				<PreviewWidthMenu {frameWidth} {scale} />
			{/if}
			{#if canBuild && !pageStore.presenting}
				<Tip
					text="{pageStore.karlOutline
						? 'Hide the Karl overlay'
						: 'Karl overlay: mark each Karl field on the mockup'}{key('O')}"
				>
					{#snippet children(props)}
						<Button
							variant={pageStore.karlOutline ? 'default' : 'outline'}
							size="icon-sm"
							class="size-7 max-lg:size-11"
							aria-pressed={pageStore.karlOutline}
							aria-label="Karl overlay"
							data-testid="overlay-toggle"
							{...mergeProps(props, { onclick: toggleOverlay })}
						>
							<Layers class="size-3.5" aria-hidden="true" />
						</Button>
					{/snippet}
				</Tip>
			{/if}
			<Tip
				text={pageStore.presenting
					? 'Stop presenting: make the copy editable again'
					: 'Present: show the page as SF.gov would, with working links and accordions'}
			>
				{#snippet children(props)}
					<Button
						variant={pageStore.presenting ? 'default' : 'outline'}
						size="sm"
						class="h-7 flex-none gap-1.5 px-2.5 text-xs font-semibold max-lg:h-11 max-lg:min-w-11 max-lg:px-3 @max-[62rem]/toolbar:px-1.5"
						aria-pressed={pageStore.presenting}
						data-testid="present-toggle"
						{...mergeProps(props, { onclick: onTogglePresent })}
					>
						<Presentation class="size-3.5" aria-hidden="true" />
						{#if pageStore.presenting}
							<!-- The way out, and the one control left: always labelled. -->
							<span>Stop presenting</span>
						{:else}
							<span class="@max-[62rem]/toolbar:sr-only">Present</span>
						{/if}
					</Button>
				{/snippet}
			</Tip>
			{#if !pageStore.presenting}
				<ToolbarMoreMenu {onShowSitemap} {onExport} {onSignOut} {onOpenPalette} />
			{/if}
		</div>
	</div>
</nav>

<style>
	.review-toolbar {
		column-gap: 0.75rem;
		row-gap: 0.5rem;
		flex-wrap: wrap;
		height: auto;
		min-height: 3rem;
		padding-block: 0.375rem;
	}
</style>
