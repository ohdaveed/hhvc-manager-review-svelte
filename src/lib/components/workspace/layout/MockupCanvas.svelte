<script lang="ts">
	import SiteFooter from '$lib/components/sfgov/SiteFooter.svelte';
	import SiteHeader from '$lib/components/sfgov/SiteHeader.svelte';
	import WalkthroughDrawer from '$lib/components/workspace/WalkthroughDrawer.svelte';
	import { outlineSummary, type PagePlacements } from '$lib/karl/placement';
	import type { Walkthrough } from '$lib/karl/walkthrough';
	import { pageStore } from '$lib/stores/pageData.svelte';
	import type { Snippet } from 'svelte';

	let {
		outlinePlacements,
		panelCollapsed,
		walkthrough,
		pageData,
		frameStyle,
		frameWidth = $bindable(0),
		paneBox = $bindable<DOMRectReadOnly | undefined>(undefined),
		children
	}: {
		outlinePlacements: PagePlacements | null;
		panelCollapsed: boolean;
		walkthrough: Walkthrough | null;
		pageData: { id: string } | undefined;
		frameStyle: string;
		frameWidth?: number;
		paneBox?: DOMRectReadOnly | undefined;
		children: Snippet;
	} = $props();
</script>

<div class="relative flex min-h-0 flex-1 overflow-hidden">
	{#if outlinePlacements}
		<!-- The outline paints the canvas, but its switch lives in the review
		     panel. With that panel collapsed (or off screen below 1024px) a
		     reviewer would have to reopen it just to turn the outline off, so
		     the canvas carries its own way out. CSS decides visibility: the
		     narrow-viewport case is a media query, not state. -->
		<div class="karl-outline-pill" data-panel-collapsed={panelCollapsed}>
			<span>Karl fields shown</span>
			<button type="button" onclick={() => pageStore.setKarlOutline(false)}>Hide</button>
		</div>
	{/if}
	{#if pageStore.mode === 'walkthrough' && walkthrough && pageData}
		<WalkthroughDrawer {walkthrough} pageId={pageData.id} />
	{/if}
	<!-- Scrollable Mockup Container.
     tabindex="0" is what axe's scrollable-region-focusable asks for: a
     region that scrolls but cannot be focused is unreachable by keyboard,
     so a keyboard-only reviewer could not scroll the mockup at all. The
     role and label give the focus stop a meaning once it exists.

     MEASURED, 2026-11-22: removing this attribute fails 5 of the 7
     specs in tests/accessibility.e2e.ts with
     "scrollable-region-focusable (serious) x1: Scrollable region must
     have keyboard access". Svelte's a11y_no_noninteractive_tabindex and
     axe's rule contradict each other here, and axe is the one that
     gates CI -- so the warning is suppressed rather than obeyed. Do not
     "fix" the warning by deleting the attribute. -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<!-- `overflow-x-auto` so a preset wider than the pane can be panned.
	     Centering moved OFF the flex container and onto the figure's
	     `mx-auto`: with `justify-content: center`, an overflowing flex
	     item has its start edge pushed out of the scrollable area and
	     cannot be scrolled back to. `margin-inline: auto` centres the
	     same way and keeps both edges reachable. -->
	<div
		class="flex flex-1 overflow-x-auto overflow-y-auto px-3 pt-4 pb-30 sm:px-8 sm:pt-7"
		bind:contentRect={paneBox}
		tabindex="0"
		role="region"
		aria-label="Mockup preview"
	>
		<!-- `self-start` is load-bearing: without it this flex parent stretches
	     the figure to the container height and the page footer becomes
	     unreachable by scrolling. -->
		<!-- `overflow-hidden` so the footer's two illustrations clip at the
	     rounded corners instead of squaring them off; they are laid out
	     flush to the left and right edges. -->
		<!-- The frame is a named CONTAINER, and that is what makes the
	     mockup honest. SF.gov's own components reflow on
	     `@media (max-width: 900px)` -- the VIEWPORT -- but the mockup
	     lives in a pane far narrower than the window: at a 1280px
	     viewport this frame is ~620px while both media queries still
	     report desktop, so the mockup rendered a desktop layout at
	     phone width and never showed the tablet or mobile view at any
	     window size. Querying the frame instead ties the reflow to the
	     space the page actually has.
	     `max-width` scales with the pane rather than sitting at 880px,
	     so a wide monitor shows a wide page instead of a narrow card in
	     a field of grey. 1440px is the ceiling because beyond it SF.gov
	     only adds gutter, not layout. -->
		<!-- A chosen preset sets an explicit width and stops the frame
		     shrinking to the pane; `fit` leaves both unset and the old
		     `w-full` / 1440px ceiling applies. `flex-none` so a preset
		     wider than the pane is not squeezed back down -- the canvas
		     scrolls horizontally instead, which is honest about the fact
		     that a 1024px rendering does not fit in a 440px pane.
		     Under `fit`, a pane narrower than 1024px gets a 1024px frame
		     zoomed down to fit (`frameStyle`), so the container query
		     still sees desktop width and the reviewer sees the desktop
		     layout, not the tablet one. -->
		<figure
			bind:clientWidth={frameWidth}
			style={frameStyle}
			data-measured={paneBox ? 'true' : 'false'}
			class="mockup-frame mx-auto w-full self-start overflow-hidden rounded-[4px] border border-border bg-site-surface shadow-[0_2px_8px_rgba(12,20,100,.12),0_8px_24px_rgba(12,20,100,.14)]"
		>
			<SiteHeader />

			<!-- Page specific content. 1076px is live sf.gov's content grid
		     (`max-w-xl`, measured 2026-11-22). Title and summary span it;
		     body copy sits in 7 of its 12 columns (app.css). The chrome
		     above and below is full-bleed, which is why it sits outside. -->
			<div
				id="mockPage"
				class="mock-page"
				class:karl-outline-on={outlinePlacements}
				data-presenting={pageStore.presenting ? '' : undefined}
				data-rethink={pageStore.rethinkTabOpen ? '' : undefined}
			>
				{#if outlinePlacements}
					<!-- Review-tool chrome, like the Karl notices inside sections: the
					     one-line count a reviewer reads before the chips. -->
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
	/* Unpainted until the pane is measured. Before then `fit` has no width to
	   work from, so the frame took the pane's width unzoomed -- sf.gov's tablet
	   layout -- and then jumped to the zoomed desktop one. Measured on a
	   production build at 1440px: 716px wide with a 32px title, then a 1024px
	   frame at 70% with a 46px title. Measurement lands on the first frame
	   after hydration; `noscript` in <svelte:head> shows it without JS. */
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
	}
</style>
