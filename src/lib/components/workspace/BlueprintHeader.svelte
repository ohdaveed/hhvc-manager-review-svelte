<script lang="ts">
	import ArrowLeft from '@lucide/svelte/icons/arrow-left';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import ChartColumn from '@lucide/svelte/icons/chart-column';
	import Download from '@lucide/svelte/icons/download';
	import Ellipsis from '@lucide/svelte/icons/ellipsis';
	import PencilLine from '@lucide/svelte/icons/pencil-line';
	import { resolve } from '$app/paths';
	import { reviewHrefFor } from '#lib/corpus/draftPath.ts';
	import { queueSteps } from '#lib/review/queueSteps.svelte.ts';
	import type { BlueprintStep } from '#lib/review/queueSteps.ts';
	import { STATUS_LABELS, type ReviewStatus } from '#lib/review/statusLabels.ts';
	import { pageStore } from '#lib/stores/pageData.svelte.ts';
	import ModeSwitch from './ModeSwitch.svelte';

	let {
		pageId,
		title,
		enteredCount,
		filledCount,
		status,
		fixCount,
		approved,
		unsavedCount = 0,
		onGo,
		onExport,
		onExit
	}: {
		pageId: string;
		title: string;
		enteredCount: number;
		filledCount: number;
		status: ReviewStatus | undefined;
		fixCount: number;
		approved: boolean;
		unsavedCount?: number;
		onGo: (path: string) => void;
		onExport: () => void;
		onExit: () => void;
	} = $props();

	const pages = $derived(queueSteps.blueprintPages);
	const step = $derived(queueSteps.aroundInBlueprint(pageId));
	const at = $derived(step.at);
	const prev = $derived(step.prev);
	const next = $derived(step.next);
	const stepLabel = (p: BlueprintStep) => `${p.title} (${p.section} · ${p.n} of ${p.of})`;

	function handlePageChange(e: Event & { currentTarget: HTMLSelectElement }) {
		onGo(e.currentTarget.value);
	}

	// Both tools live in the review panel, so each leaves Build in Karl for it.
	// Below 1025px that panel is a sheet, opened here as the toolbar's
	// "Edit with AI" opens it.
	function openTool(request: () => void) {
		closeMenu();
		if (!window.matchMedia('(min-width: 1025px)').matches) pageStore.openSheet('panel');
		request();
	}

	// At 640px and below the three actions are a popover under the More
	// actions button: the mechanics of ToolbarMoreMenu, without its contents.
	let menuOpen = $state(false);

	function placeMenu(event: ToggleEvent) {
		menuOpen = event.newState === 'open';
		if (!menuOpen) return;
		// Anchored by the <style> below where supported; placed by hand
		// elsewhere (Firefox).
		if (CSS.supports('position-area: block-end')) return;
		const menu = event.currentTarget as HTMLElement;
		const opener = document.getElementById('bpMoreButton')?.getBoundingClientRect();
		if (!opener) return;
		menu.style.inset = 'auto';
		menu.style.margin = '0';
		menu.style.top = `${opener.bottom + 6}px`;
		menu.style.right = `${Math.max(8, window.innerWidth - opener.right)}px`;
	}

	// Close the menu before an action runs. Above 640px the actions are a
	// plain row and the popover is never open, so this does nothing.
	function closeMenu(): boolean {
		const menu = document.getElementById('bpActions');
		if (!menu?.matches(':popover-open')) return false;
		menu.hidePopover();
		return true;
	}

	// Widening past 640px turns the popover back into a row, but an open
	// popover would stay in the top layer, stranded at (0, 0). Close it.
	$effect(() => {
		const phone = window.matchMedia('(max-width: 640px)');
		const onChange = () => {
			if (!phone.matches) closeMenu();
		};
		phone.addEventListener('change', onChange);
		return () => phone.removeEventListener('change', onChange);
	});

	function handleExport() {
		const fromMenu = closeMenu();
		onExport();
		if (fromMenu) document.getElementById('bpMoreButton')?.focus();
	}
</script>

<header class="bp-header">
	<h2 class="sr-only">Build in Karl</h2>
	<!-- The two modes of one page, the same control the review toolbar draws. -->
	<ModeSwitch
		current="blueprint"
		onReview={onExit}
		onBuild={() => {}}
		showKey={pageStore.shortcutsOn}
	/>

	<!-- The queue, as a stepper. Previous and Next are real links, so they
	     open in a new tab and announce where they go; at either end the
	     arrow stays in place, dimmed, so the bar does not shift. -->
	<div class="bp-stepper">
		{#if prev}
			<a
				class="bp-step"
				href={resolve(reviewHrefFor(prev.path))}
				aria-label={`Previous page: ${prev.title}`}
				title={`Previous page: ${prev.title}`}
			>
				<ArrowLeft class="size-4" aria-hidden="true" />
			</a>
		{:else}
			<span class="bp-step" data-off aria-hidden="true"><ArrowLeft class="size-4" /></span>
		{/if}
		<label class="text-xs font-semibold text-sfds-slate-l3" for="bp-page">Page</label>
		<select id="bp-page" class="bp-page" value={pageId} onchange={handlePageChange}>
			{#if at < 0}
				<option value={pageId}>{title}</option>
			{/if}
			{#each pages as p (p.path)}
				<option value={p.path}>{stepLabel(p)}</option>
			{/each}
		</select>
		{#if next}
			<a
				class="bp-step"
				href={resolve(reviewHrefFor(next.path))}
				aria-label={`Next page: ${next.title}`}
				title={`Next page: ${next.title}`}
			>
				<ArrowRight class="size-4" aria-hidden="true" />
			</a>
		{:else}
			<span class="bp-step" data-off aria-hidden="true"><ArrowRight class="size-4" /></span>
		{/if}
		<button
			id="bpMoreButton"
			type="button"
			class="bp-step bp-more"
			aria-label="More actions"
			aria-haspopup="menu"
			aria-expanded={menuOpen}
			title="Edit with AI, Analysis and export"
			popovertarget="bpActions"
		>
			<Ellipsis class="size-4" aria-hidden="true" />
		</button>
	</div>

	<div class="bp-progress">
		<span class="bp-progress-text">
			{enteredCount} of {filledCount} panels with copy entered in Karl
		</span>
		<span class="bp-meter" aria-hidden="true">
			<span
				class="bp-meter-fill"
				style:width={`${filledCount ? (enteredCount / filledCount) * 100 : 0}%`}
			></span>
		</span>
	</div>
	<!-- Rendered once: a row above 640px, the More actions popover below. -->
	<div id="bpActions" class="bp-actions" popover ontoggle={placeMenu}>
		<button
			type="button"
			class="bp-tool"
			title="Edit with AI: back to review, to rewrite the copy you select on the page"
			aria-label="Edit with AI, in review"
			data-testid="bp-edit-with-ai"
			onclick={() => openTool(() => pageStore.requestAiEdit())}
		>
			<PencilLine class="size-4" aria-hidden="true" />
			Edit with AI
			<ArrowRight class="size-4" aria-hidden="true" />
		</button>
		<button
			type="button"
			class="bp-tool"
			title="Analysis: back to review, to this page's reading level, plain language and links"
			aria-label="Analysis, in review"
			data-testid="bp-analysis"
			onclick={() => openTool(() => pageStore.requestAnalysis())}
		>
			<ChartColumn class="size-4" aria-hidden="true" />
			Analysis
			<ArrowRight class="size-4" aria-hidden="true" />
		</button>
		<button type="button" class="bp-tool" onclick={handleExport}>
			<Download class="size-4" aria-hidden="true" />
			Export review data
		</button>
	</div>
</header>

{#if !approved}
	<div class="bp-approval" role="note">
		<strong class="bp-approval-title">Not approved yet</strong>
		<span class="bp-approval-text">
			{status
				? `This page is marked “${STATUS_LABELS[status].label}” in the review`
				: 'This page has no review decision yet'}{fixCount
				? ` and ${fixCount} Karl ${fixCount === 1 ? 'panel needs' : 'panels need'} a fix`
				: ''}. Don’t publish it in Karl until it’s approved.
		</span>
		<button type="button" class="bp-link" onclick={onExit}>
			Go to review <ArrowRight class="inline size-3.5" aria-hidden="true" />
		</button>
	</div>
{/if}

{#if unsavedCount > 0}
	<div class="bp-approval bp-unsaved" role="note">
		<strong class="bp-approval-title">Unsaved changes in Review</strong>
		<span class="bp-approval-text">
			{unsavedCount} unsaved {unsavedCount === 1 ? 'change' : 'changes'} in Review {unsavedCount ===
			1
				? 'isn’t'
				: 'aren’t'} included here. Save or discard {unsavedCount === 1 ? 'it' : 'them'} before building
			in Karl.
		</span>
		<button type="button" class="bp-link" onclick={onExit}>
			Go to review <ArrowRight class="inline size-3.5" aria-hidden="true" />
		</button>
	</div>
{/if}

<style>
	.bp-header {
		flex: none;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px 20px;
		padding: 12px 24px;
		background: #ffffff;
		border-bottom: 1px solid var(--sfds-color-grey-l2);
	}

	.bp-stepper {
		flex: 1 1 200px;
		min-width: 0;
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.bp-step {
		flex: none;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 44px;
		height: 44px;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--background);
		color: var(--color-sfds-black);
	}

	a.bp-step:hover,
	.bp-more:hover {
		border-color: var(--color-sfds-action);
		color: var(--color-sfds-action);
	}

	.bp-more {
		display: none;
		cursor: pointer;
	}

	.bp-more:focus-visible {
		outline: 2px solid var(--color-sfds-black);
		outline-offset: 1px;
	}

	.bp-step[data-off] {
		border-color: var(--sfds-color-grey-l2);
		color: #aab2bd;
	}

	.bp-page {
		flex: 1 1 auto;
		min-width: 0;
		min-height: 44px;
		padding: 0 12px;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--background);
		color: var(--color-sfds-black);
		font-size: 0.875rem;
		font-weight: 600;
		text-overflow: ellipsis;
	}

	/* Text over its meter, so the header's flex bases (mode switch, stepper
	   380px, this, the actions) fit one row at 1440 and two at 768. */
	.bp-progress {
		display: flex;
		flex-direction: column;
		gap: 6px;
		flex: 0 1 224px;
		min-width: 0;
	}

	.bp-progress-text {
		font-size: 0.8125rem;
		color: var(--color-sfds-slate-l3);
	}

	.bp-meter {
		display: block;
		width: 100%;
		height: 8px;
		border-radius: 4px;
		background: var(--sfds-color-grey-l2);
		overflow: hidden;
	}

	.bp-meter-fill {
		display: block;
		height: 100%;
		background: #1f7a4d;
		transition: width 0.2s;
	}

	/* Above 640px the popover is a plain row: undo the UA popover box. */
	.bp-actions {
		flex: none;
		display: flex;
		gap: 8px;
		position: static;
		inset: auto;
		width: auto;
		height: auto;
		margin: 0;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		overflow: visible;
	}

	.bp-tool {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-height: 44px;
		padding: 0 14px;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--background);
		color: var(--color-sfds-black);
		font-size: 0.875rem;
		font-weight: 600;
		cursor: pointer;
	}

	.bp-tool:hover {
		border-color: var(--color-sfds-action);
		color: var(--color-sfds-action);
	}

	.bp-tool:focus-visible {
		outline: 2px solid var(--color-sfds-black);
		outline-offset: 1px;
	}

	#bpMoreButton {
		anchor-name: --bp-more;
	}

	@media (max-width: 640px) {
		.bp-more {
			display: inline-flex;
		}

		/* A phone row has the width to itself: text beside its meter again. */
		.bp-progress {
			flex: 1 1 auto;
			flex-direction: row;
			align-items: center;
			gap: 10px;
		}

		.bp-progress-text {
			white-space: nowrap;
		}

		.bp-meter {
			flex: none;
			width: 120px;
		}

		.bp-actions {
			position: fixed;
			flex-direction: column;
			min-width: 14rem;
			padding: 6px;
			border: 1px solid var(--border);
			border-radius: 6px;
			background: var(--background);
			box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1);
		}

		.bp-actions:not(:popover-open) {
			display: none;
		}

		.bp-actions .bp-tool {
			justify-content: flex-start;
			border-color: transparent;
		}

		/* Anchored where supported, gated because without support
		   `inset: auto` strands a popover at (0, 0). */
		@supports (position-area: block-end) {
			.bp-actions {
				position-anchor: --bp-more;
				position-area: block-end span-inline-start;
				position-try-fallbacks: flip-inline;
				inset: auto;
				margin: 0;
				margin-block-start: 6px;
			}
		}
	}

	.bp-approval {
		flex: none;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px 16px;
		margin: 16px 24px 0;
		padding: 10px 16px;
		border: 1px solid #f0c9a4;
		border-radius: 8px;
		background: #fff7ef;
		font-size: 0.875rem;
	}

	.bp-approval-title {
		color: #8a3a06;
	}

	.bp-approval-text {
		flex: 1 1 320px;
		color: #1c2b39;
	}

	.bp-link {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		min-height: 44px;
		padding: 0;
		border: 0;
		background: none;
		color: var(--color-sfds-action);
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 2px;
		cursor: pointer;
	}
</style>
