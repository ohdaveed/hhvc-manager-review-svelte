<script lang="ts">
	import { resolve } from '$app/paths';
	import { Button } from '$lib/components/ui/button/index.js';
	import { ScrollArea } from '$lib/components/ui/scroll-area/index.js';
	import { Separator } from '$lib/components/ui/separator/index.js';
	import ReviewQueue from '$lib/components/workspace/ReviewQueue.svelte';
	import { sessionStore } from '$lib/stores/session.svelte';
	import { ArrowLeft, ChevronsLeft, Download } from '@lucide/svelte';

	let {
		queueCollapsed,
		isSheetOpen,
		isInert,
		queueLoad,
		signOutError,
		onRetry,
		onCollapseOrClose,
		onSignOut,
		onShowSitemap,
		onExport
	}: {
		queueCollapsed: boolean;
		isSheetOpen: boolean;
		isInert: boolean;
		queueLoad: 'loading' | 'ready' | 'failed';
		signOutError: string;
		onRetry: () => void;
		onCollapseOrClose: () => void;
		onSignOut: () => void;
		onShowSitemap: () => void;
		onExport: () => void;
	} = $props();
</script>

<!-- Left Sidebar: Global Navigation & Review Queue -->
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
		<div class="flex h-12 flex-none items-center gap-2 border-b border-border pr-3 pl-5">
			<a
				href={resolve('/')}
				class="flex min-w-0 flex-1 items-center gap-1.5 text-[0.8125rem] font-semibold text-sfds-action hover:underline max-lg:min-h-11"
				data-testid="all-pages-link"
			>
				<ArrowLeft class="size-3.5 flex-none" aria-hidden="true" />
				All pages
			</a>
			<Button
				variant="outline"
				size="icon"
				class="size-7 flex-none max-lg:size-11"
				title={isSheetOpen ? 'Close queue' : 'Collapse queue'}
				aria-label={isSheetOpen ? 'Close queue' : 'Collapse queue'}
				onclick={onCollapseOrClose}
			>
				<ChevronsLeft class="size-3.5" />
			</Button>
		</div>
		<ScrollArea class="min-h-0 flex-1">
			<ReviewQueue loadState={queueLoad} {onRetry} />
		</ScrollArea>
		<Separator />
		{#if sessionStore.signedIn && sessionStore.email}
			<div class="flex min-w-0 items-center gap-2 px-5 pt-3 text-xs">
				<span
					class="min-w-0 truncate text-sfds-slate-l3"
					title={sessionStore.email}
					data-testid="signed-in-email">{sessionStore.email}</span
				>
				<button
					type="button"
					class="min-h-6 flex-none font-semibold text-sfds-action underline-offset-2 hover:underline max-lg:min-h-11 max-lg:px-2"
					onclick={onSignOut}>Sign out</button
				>
			</div>
			{#if signOutError}
				<p class="px-5 pt-1 text-xs text-sfds-red" role="alert">{signOutError}</p>
			{/if}
		{/if}
		<div class="flex items-center justify-between gap-2 px-5 py-3">
			<button
				type="button"
				class="shrink-0 text-[0.8125rem] font-semibold whitespace-nowrap text-sfds-action underline-offset-2 hover:underline max-lg:min-h-11 max-lg:px-1"
				onclick={onShowSitemap}>Site map</button
			>
			<Button
				variant="outline"
				size="sm"
				class="h-7 gap-1.5 px-2.5 text-xs max-lg:h-11"
				data-testid="export-review-data"
				onclick={onExport}
			>
				<Download class="size-3.5" aria-hidden="true" />
				Export review data
			</Button>
		</div>
	{/if}
</aside>
