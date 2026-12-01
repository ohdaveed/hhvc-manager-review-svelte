<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import ReviewWorkspace from '#lib/components/workspace/ReviewWorkspace.svelte';
	import type { pageStore } from '#lib/stores/pageData.svelte.ts';
	import { PanelRightOpen } from '@lucide/svelte';

	type PageEntry = (typeof pageStore.pages)[number];

	let {
		panelCollapsed,
		isSheetOpen,
		isInert,
		pageData,
		livePageId,
		karlReadiness,
		karlViews,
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
					class="size-10"
					title="Expand review panel"
					aria-label="Expand review panel"
					onclick={onExpand}
				>
					<PanelRightOpen class="size-4" />
				</Button>
			</div>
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
