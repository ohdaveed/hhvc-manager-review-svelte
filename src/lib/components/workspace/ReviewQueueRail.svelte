<script lang="ts">
	import { resolve } from '$app/paths';
	import { Button } from '#lib/components/ui/button/index.js';
	import { ScrollArea } from '#lib/components/ui/scroll-area/index.js';
	import ReviewQueue from '#lib/components/workspace/ReviewQueue.svelte';
	import { sessionStore } from '#lib/stores/session.svelte.ts';
	import { ArrowLeft, PanelLeftClose, Plus } from '@lucide/svelte';

	let {
		queueCollapsed,
		isSheetOpen,
		isInert,
		queueLoad,
		onRetry,
		onCollapseOrClose
	}: {
		queueCollapsed: boolean;
		isSheetOpen: boolean;
		isInert: boolean;
		queueLoad: 'loading' | 'ready' | 'failed';
		onRetry: () => void;
		onCollapseOrClose: () => void;
	} = $props();
</script>

<!-- Left Sidebar: the review queue. Site map, export and the account are in
     the toolbar's More menu, always, rather than here only while it is open. -->
<!-- Below 1024px either rail can open as a sheet over the canvas. Open, it is
     a modal dialog: `inert` on everything else keeps focus and the reading
     cursor inside it, and its close control says Close, not Collapse. -->
<aside
	id="reviewQueueRail"
	tabindex="-1"
	aria-label="Review queue"
	role={isSheetOpen ? 'dialog' : undefined}
	aria-modal={isSheetOpen ? 'true' : undefined}
	inert={isInert}
	data-collapsed={queueCollapsed ? '' : undefined}
	class="queue-rail flex h-full min-w-0 flex-col border-r bg-background"
>
	{#if !queueCollapsed}
		<!-- One job: say what the rail is, and close it. "All pages" is in the
		     toolbar whether or not the queue is open -- except as a sheet, which
		     covers the toolbar, so the way back has to be in here. -->
		<div class="flex h-12 flex-none items-center gap-2 border-b border-border pr-3 pl-5">
			{#if isSheetOpen}
				<a
					href={resolve('/')}
					class="flex min-w-0 flex-1 items-center gap-1.5 text-sfds-small font-semibold text-sfds-action hover:underline max-lg:min-h-11"
					data-testid="all-pages-link"
				>
					<ArrowLeft class="size-3.5 flex-none" aria-hidden="true" />
					All pages
				</a>
			{:else}
				<h2 class="min-w-0 flex-1 text-sfds-small font-semibold text-sfds-black">Pages</h2>
			{/if}
			<Button
				variant="outline"
				size="icon"
				class="size-10 flex-none max-lg:size-11"
				title={isSheetOpen ? 'Close queue' : 'Collapse queue'}
				aria-label={isSheetOpen ? 'Close queue' : 'Collapse queue'}
				onclick={onCollapseOrClose}
			>
				<PanelLeftClose class="size-4" />
			</Button>
		</div>
		<ScrollArea class="min-h-0 flex-1">
			<ReviewQueue loadState={queueLoad} {onRetry} />
		</ScrollArea>
		<!-- The AI drafting form lives on the landing page; this opens it there.
		     Signed out there is nothing to save a draft to, so it is not offered. -->
		{#if !sessionStore.knownSignedOut}
			<div class="flex-none border-t border-border px-5 py-3">
				<a
					href="{resolve('/')}?propose"
					class="inline-flex items-center gap-1.5 text-sfds-small font-semibold text-sfds-action hover:underline max-lg:min-h-11"
					title="Describe a page that does not exist yet, and have the assistant draft it"
					data-testid="propose-page-link"
				>
					<Plus class="size-3.5 flex-none" aria-hidden="true" />
					Propose a page
				</a>
			</div>
		{/if}
	{/if}
</aside>
