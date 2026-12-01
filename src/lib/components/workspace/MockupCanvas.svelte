<script lang="ts">
	import type { Snippet } from 'svelte';
	import SiteHeader from '#lib/components/sfgov/SiteHeader.svelte';
	import SiteFooter from '#lib/components/sfgov/SiteFooter.svelte';
	import WalkthroughDrawer from '#lib/components/workspace/WalkthroughDrawer.svelte';
	import { outlineSummary, type PagePlacements } from '#lib/karl/placement.ts';
	import type { Walkthrough } from '#lib/karl/walkthrough.ts';

	let {
		children,
		outlinePlacements,
		walkthrough,
		pageId,
		presenting,
		rethinkTabOpen,
		frameWidth = $bindable(0),
		paneBox = $bindable<DOMRectReadOnly | undefined>(undefined),
		frameWidthPx,
		presetWidth,
		fit
	}: {
		children: Snippet;
		outlinePlacements: PagePlacements | null;
		walkthrough: Walkthrough | null;
		pageId: string | undefined;
		presenting: boolean;
		rethinkTabOpen: boolean;
		frameWidth?: number;
		paneBox?: DOMRectReadOnly | undefined;
		frameWidthPx: number | null | undefined;
		presetWidth: number | null | undefined;
		fit: { width: number; scale: number } | null;
	} = $props();
</script>

<div class="canvas-row relative flex min-h-0 flex-1 overflow-hidden">
	{#if walkthrough && pageId}
		<WalkthroughDrawer {walkthrough} {pageId} />
	{/if}
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div
		class="flex flex-1 overflow-x-auto overflow-y-auto px-3 pt-4 pb-30 sm:px-8 sm:pt-7"
		bind:contentRect={paneBox}
		tabindex="0"
		role="region"
		aria-label="Mockup preview"
	>
		<figure
			bind:clientWidth={frameWidth}
			style:width={frameWidthPx ? `${frameWidthPx}px` : undefined}
			style:max-width={frameWidthPx ? 'none' : undefined}
			style:flex={frameWidthPx ? 'none' : undefined}
			style:zoom={!presetWidth && fit ? fit.scale : undefined}
			style:--fit-scale={!presetWidth && fit ? fit.scale : undefined}
			data-measured={paneBox ? 'true' : 'false'}
			class="mockup-frame mx-auto w-full self-start overflow-hidden rounded-[4px] border border-border bg-site-surface shadow-[0_2px_8px_rgba(12,20,100,.12),0_8px_24px_rgba(12,20,100,.14)]"
		>
			<SiteHeader />

			<div
				id="mockPage"
				class="mock-page"
				class:karl-outline-on={outlinePlacements}
				data-presenting={presenting ? '' : undefined}
				data-rethink={rethinkTabOpen ? '' : undefined}
			>
				{#if outlinePlacements}
					<p class="karl-outline-summary" role="status">
						<strong>Karl outline:</strong>
						{outlineSummary(outlinePlacements)}
						{#each outlinePlacements.pageCaveats as caveat, i (i)}
							<br /><strong>Before you start:</strong> {caveat}
						{/each}
					</p>
				{/if}
				<div class="mx-auto max-w-[1076px]">
					{@render children()}
				</div>
			</div>

			<SiteFooter />
		</figure>
	</div>
</div>

<style>
	/* Unpainted until the pane is measured, so the server-rendered frame never
	   shows the reflowed layout and then jumps to the zoomed one. Measurement
	   lands on the first frame after hydration (~0.4s on a production build),
	   but hydration can be slow or never come, and the gate used to have no
	   limit: the canvas stayed blank for as long as it took. The reveal caps
	   that wait; a jump after 1.5s beats a blank mockup. */
	.mockup-frame[data-measured='false'] {
		visibility: hidden;
		animation: mockup-reveal 0s 1.5s forwards;
	}

	@keyframes mockup-reveal {
		to {
			visibility: visible;
		}
	}
</style>
