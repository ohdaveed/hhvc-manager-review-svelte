<script lang="ts">
	import { resolve } from '$app/paths';
	import { Button, buttonVariants } from '$lib/components/ui/button/index.js';
	import * as ToggleGroup from '$lib/components/ui/toggle-group/index.js';
	import { reviewHrefFor } from '$lib/corpus/draftPath';
	import { review } from '$lib/review/review.svelte';
	import { QUEUE_KEY } from '$lib/review/shortcuts';
	import { STATUS_LABELS, type ReviewStatus } from '$lib/review/statusLabels';
	import { pageStore, previewBand, type PreviewWidth } from '$lib/stores/pageData.svelte';
	import {
		ArrowLeft,
		ChevronLeft,
		ChevronRight,
		List,
		Maximize2,
		Monitor,
		Presentation,
		Smartphone,
		Tablet
	} from '@lucide/svelte';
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
		onOpenSheet,
		onToggleQueueRail,
		onTogglePresent,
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
		onOpenSheet: (which: 'queue' | 'panel', event: MouseEvent) => void;
		onToggleQueueRail: () => void;
		onTogglePresent: () => void;
		onShowSitemap: () => void;
		onExport: () => void;
		onSignOut: () => void;
	} = $props();

	const ICON_OUTLINE_BTN = buttonVariants({ variant: 'outline', size: 'icon' });

	const previewOptions: { value: PreviewWidth; label: string; icon: typeof Monitor }[] = [
		{ value: 'fit', label: 'Fit to pane', icon: Maximize2 },
		{ value: 'desktop', label: 'Desktop width, 1024px', icon: Monitor },
		{ value: 'tablet', label: 'Tablet width, 768px', icon: Tablet },
		{ value: 'phone', label: 'Phone width, 390px', icon: Smartphone }
	];

	function setPreview(value: string) {
		if (value) pageStore.setPreviewWidth(value as PreviewWidth);
	}

	function openQueueSheet(e: MouseEvent) {
		onOpenSheet('queue', e);
	}
	function openPanelSheet(e: MouseEvent) {
		onOpenSheet('panel', e);
	}
</script>

{#snippet queueCount()}
	{#if review.loaded}
		<span class="font-normal text-sfds-slate-l3 tabular-nums" aria-hidden="true"
			>{review.decided}/{review.total}</span
		><span class="sr-only"> {review.decided} of {review.total} decided</span>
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

<nav
	aria-label="Page toolbar"
	class="review-toolbar @container/toolbar flex h-12 flex-none items-center justify-between border-b border-border bg-background px-3 sm:px-5"
>
	<div class="flex min-w-0 grow flex-wrap items-center gap-2">
		<Button
			variant="outline"
			size="sm"
			class="narrow-only h-7 flex-none gap-1.5 px-2.5 text-xs font-semibold"
			onclick={openQueueSheet}
		>
			Queue{@render queueCount()}
		</Button>
		{#if pageStore.railCollapsed.queue}
			<a
				href={resolve('/')}
				class="{ICON_OUTLINE_BTN} wide-only size-7 flex-none text-sfds-action @max-[50rem]/toolbar:hidden!"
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
				onclick={onToggleQueueRail}
			>
				<List class="size-3.5" aria-hidden="true" />
				<span class="@max-[50rem]/toolbar:sr-only">Queue</span>
				<span class="contents @max-[50rem]/toolbar:hidden">{@render queueCount()}</span>
			</Button>
		{/if}
		<Button
			variant="outline"
			size="sm"
			class="narrow-only h-11 flex-none gap-1.5 px-3.5 text-xs font-semibold"
			onclick={openPanelSheet}
		>
			Review{#if status}<span class="sr-only">({statusLabel})</span>
				{@render statusDot(status)}{/if}
		</Button>
		<div class="flex flex-none items-center gap-1">
			{#if prevPath}
				<a
					href={resolve(reviewHrefFor(prevPath))}
					class="{ICON_OUTLINE_BTN} size-7 max-lg:size-11"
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
					class="{ICON_OUTLINE_BTN} size-7 max-lg:size-11"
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
		<span
			class="w-0 min-w-40 grow truncate text-sm font-semibold text-sfds-black max-sm:hidden"
			title={pageSlug ?? ''}
			data-testid="toolbar-title">{pageTitle ?? titleOf(currentPath ?? '')}</span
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
		<div class="flex min-w-0 flex-wrap items-center gap-2">
			<span
				class="text-[0.6875rem] font-semibold text-sfds-slate-l3 tabular-nums"
				data-testid="preview-width"
				title="Rendered at {frameWidth}px: the SF.gov {previewBand(
					frameWidth
				).toLowerCase()} layout"
			>
				{#if frameWidth > 0}
					{previewBand(frameWidth)}{scale < 1 ? ` · ${Math.round(scale * 100)}%` : ''}
				{/if}
			</span>
			<ToggleGroup.Root
				type="single"
				variant="outline"
				size="sm"
				spacing={0}
				aria-label="Mockup preview width"
				value={pageStore.previewWidth}
				onValueChange={setPreview}
			>
				{#each previewOptions as option (option.value)}
					<ToggleGroup.Item
						value={option.value}
						aria-label={option.label}
						title={option.label}
						class="size-7 max-lg:size-11"
					>
						<option.icon class="size-3.5" />
					</ToggleGroup.Item>
				{/each}
			</ToggleGroup.Root>
			<Button
				variant={pageStore.presenting ? 'default' : 'outline'}
				size="icon-sm"
				class="size-7"
				aria-pressed={pageStore.presenting}
				aria-label="Present"
				title={pageStore.presenting
					? 'Stop presenting: make the copy editable again'
					: 'Present: show the page as SF.gov would, with working links and accordions'}
				data-testid="present-toggle"
				onclick={onTogglePresent}
			>
				<Presentation class="size-3.5" aria-hidden="true" />
			</Button>
			{#if pageStore.railCollapsed.queue}
				<ToolbarMoreMenu {onShowSitemap} {onExport} {onSignOut} />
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
