<script lang="ts">
	import ArrowLeft from '@lucide/svelte/icons/arrow-left';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import ChartColumn from '@lucide/svelte/icons/chart-column';
	import Download from '@lucide/svelte/icons/download';
	import Sparkles from '@lucide/svelte/icons/sparkles';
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
		if (!window.matchMedia('(min-width: 1025px)').matches) pageStore.openSheet('panel');
		request();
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
		<label class="sr-only" for="bp-page">Page</label>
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
	<div class="bp-tools">
		<button
			type="button"
			class="bp-tool"
			title="Edit with AI: back to review, to rewrite the copy you select on the page"
			aria-label="Edit with AI, in review"
			data-testid="bp-edit-with-ai"
			onclick={() => openTool(() => pageStore.requestAiEdit())}
		>
			<Sparkles class="size-4" aria-hidden="true" />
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
	</div>
	<button type="button" class="bp-tool" onclick={onExport}>
		<Download class="size-4" aria-hidden="true" />
		Export review data
	</button>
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
		flex: 1 1 380px;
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

	a.bp-step:hover {
		border-color: var(--color-sfds-action);
		color: var(--color-sfds-action);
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

	.bp-progress {
		display: flex;
		align-items: center;
		gap: 10px;
		flex: none;
	}

	.bp-progress-text {
		font-size: 0.8125rem;
		color: var(--color-sfds-slate-l3);
		white-space: nowrap;
	}

	.bp-meter {
		display: block;
		width: 120px;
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

	.bp-tools {
		flex: none;
		display: flex;
		gap: 8px;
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
