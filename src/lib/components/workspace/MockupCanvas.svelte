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
		panelCollapsed,
		walkthrough,
		pageId,
		presenting,
		rethinkTabOpen,
		frameWidth = $bindable(0),
		paneBox = $bindable<DOMRectReadOnly | undefined>(undefined),
		frameWidthPx,
		presetWidth,
		fit,
		onHideOutline
	}: {
		children: Snippet;
		outlinePlacements: PagePlacements | null;
		panelCollapsed: boolean;
		walkthrough: Walkthrough | null;
		pageId: string | undefined;
		presenting: boolean;
		rethinkTabOpen: boolean;
		frameWidth?: number;
		paneBox?: DOMRectReadOnly | undefined;
		frameWidthPx: number | null | undefined;
		presetWidth: number | null | undefined;
		fit: { width: number; scale: number } | null;
		onHideOutline: () => void;
	} = $props();
</script>

<div class="canvas-row relative flex min-h-0 flex-1 overflow-hidden">
	{#if outlinePlacements}
		<div class="karl-outline-pill" data-panel-collapsed={panelCollapsed}>
			<span>Karl fields shown</span>
			<button type="button" onclick={onHideOutline}>Hide</button>
		</div>
	{/if}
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
	.mockup-frame[data-measured='false'] {
		visibility: hidden;
	}

	.karl-outline-pill {
		position: absolute;
		right: 1rem;
		bottom: 1rem;
		z-index: 20;
		display: none;
		align-items: center;
		gap: 0.5rem;
		padding: 0.25rem 0.25rem 0.25rem 0.75rem;
		border: 1px solid var(--color-sfds-grey-l2, #d3d3d3);
		border-radius: 9999px;
		background: var(--background, #fff);
		box-shadow: 0 2px 8px rgb(0 0 0 / 0.12);
		font-size: 0.8125rem;
		font-weight: 600;
	}

	.karl-outline-pill[data-panel-collapsed='true'] {
		display: flex;
	}

	.karl-outline-pill button {
		min-height: 24px;
		padding: 0.125rem 0.625rem;
		border: 1px solid currentColor;
		border-radius: 9999px;
		background: transparent;
		color: var(--color-sfds-action, #005ea2);
		cursor: pointer;
	}

	@media (max-width: 1024px) {
		.karl-outline-pill {
			display: flex;
		}

		.canvas-row:has(> .karl-outline-pill):not(:has(> :global(.drawer))) {
			flex-direction: column;
		}

		.canvas-row:has(> .karl-outline-pill):not(:has(> :global(.drawer))) > .karl-outline-pill {
			position: static;
			flex: none;
			justify-content: space-between;
			border-width: 0 0 1px;
			border-radius: 0;
			box-shadow: none;
			padding: 0.375rem 0.75rem;
		}
	}
</style>
