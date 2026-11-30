<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import ReviewWorkspace from '#lib/components/workspace/ReviewWorkspace.svelte';
	import type { pageStore } from '#lib/stores/pageData.svelte.ts';
	import { STATUS_LABELS, type ReviewStatus } from '#lib/review/statusLabels.ts';
	import { ChevronsLeft } from '@lucide/svelte';

	type PageEntry = (typeof pageStore.pages)[number];

	let {
		panelCollapsed,
		isSheetOpen,
		isInert,
		pageData,
		livePageId,
		karlReadiness,
		karlViews,
		status,
		statusLabel,
		unsavedCount,
		onExpand,
		onCollapseOrClose
	}: {
		panelCollapsed: boolean;
		isSheetOpen: boolean;
		isInert: boolean;
		pageData: PageEntry | undefined;
		livePageId: string | undefined;
		karlReadiness: string | null;
		karlViews: boolean;
		status: ReviewStatus | undefined;
		statusLabel: string;
		unsavedCount: number;
		onExpand: () => void;
		onCollapseOrClose: () => void;
	} = $props();
</script>

<!-- Right Sidebar: Contextual Manager Review & Checks -->
<!-- `tabindex="-1"` so the skip link's fragment can move focus here. It adds
     no tab stop of its own; only a non-negative value would. -->
<section
	id="reviewPanel"
	tabindex="-1"
	aria-label="Review panel"
	role={isSheetOpen ? 'dialog' : undefined}
	aria-modal={isSheetOpen ? 'true' : undefined}
	inert={isInert}
	class="panel-rail flex h-full min-w-0 flex-col overflow-hidden border-l bg-background"
>
	{#if panelCollapsed}
		<div class="flex flex-col items-center gap-4">
			<div class="flex h-12 w-full items-center justify-center border-b border-border">
				<Button
					variant="outline"
					size="icon"
					class="size-7"
					title="Expand review panel"
					aria-label="Expand review panel"
					onclick={onExpand}
				>
					<ChevronsLeft class="size-3.5" />
				</Button>
			</div>
			{#if status}
				<span
					role="img"
					aria-label="Decision: {statusLabel}"
					title="Decision: {statusLabel}"
					class="flex size-7 items-center justify-center"
				>
					<span
						class="inline-block size-2.5 flex-none rounded-full {status === 'needs-review'
							? 'border border-sfds-slate-l2 bg-white'
							: STATUS_LABELS[status].bar}"
						aria-hidden="true"
					></span>
				</span>
			{/if}
			{#if unsavedCount > 0}
				<span
					class="inline-flex size-6 items-center justify-center rounded-full bg-sfds-action text-[0.6875rem] font-bold text-white"
					role="status"
					aria-label="{unsavedCount} unsaved {unsavedCount === 1 ? 'change' : 'changes'}"
				>
					{unsavedCount}
				</span>
			{/if}
		</div>
	{:else}
		<ReviewWorkspace
			{pageData}
			{livePageId}
			{karlReadiness}
			{karlViews}
			collapseLabel={isSheetOpen ? 'Close review panel' : 'Collapse review panel'}
			onCollapse={onCollapseOrClose}
		/>
	{/if}
</section>
