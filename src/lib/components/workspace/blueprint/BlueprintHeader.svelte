<script lang="ts">
	import ArrowLeft from '@lucide/svelte/icons/arrow-left';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import { resolve } from '$app/paths';
	import { reviewHrefFor } from '$lib/corpus/draftPath';

	let {
		pages,
		pageId,
		title,
		enteredCount,
		filledCount,
		onGo,
		onExport,
		onExit
	}: {
		pages: { path: string; title: string; section: string; n: number; of: number }[];
		pageId: string;
		title: string;
		enteredCount: number;
		filledCount: number;
		onGo: (path: string) => void;
		onExport: () => void;
		onExit: () => void;
	} = $props();

	const at = $derived(pages.findIndex((p) => p.path === pageId));
	const prev = $derived(at > 0 ? pages[at - 1] : undefined);
	const next = $derived(at >= 0 && at < pages.length - 1 ? pages[at + 1] : undefined);
	const stepLabel = (p: (typeof pages)[number]) => `${p.section} · ${p.n} of ${p.of} — ${p.title}`;
</script>

<header class="bp-header">
	<h2 class="sr-only">Build in Karl</h2>
	<!-- The two modes of one page. "Review" is a button, not a link: it
	     changes the view, not the address. -->
	<nav class="bp-modes" aria-label="Mode">
		<button type="button" class="bp-mode" onclick={onExit}>Review</button>
		<span class="bp-mode" aria-current="page">Build in Karl</span>
	</nav>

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
		<select
			id="bp-page"
			class="bp-page"
			value={pageId}
			onchange={(e) => onGo(e.currentTarget.value)}
		>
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
		<span class="bp-progress-text">{enteredCount} of {filledCount} entered in Karl</span>
		<span
			class="bp-meter"
			role="img"
			aria-label={`${enteredCount} of ${filledCount} panels entered in Karl`}
		>
			<span
				class="bp-meter-fill"
				style:width={`${filledCount ? (enteredCount / filledCount) * 100 : 0}%`}
			></span>
		</span>
	</div>
	<button type="button" class="bp-link bp-export" onclick={onExport}>Export</button>
</header>

<style>
	/* The bar is the design's: 44px controls, so every one is a comfortable
	   target, and it wraps -- mode, stepper, progress, Export -- as the window
	   narrows rather than squeezing any of them. */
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

	.bp-modes {
		flex: none;
		display: flex;
		gap: 4px;
		padding: 4px;
		border-radius: 8px;
		background: #eef1f4;
	}

	.bp-mode {
		display: flex;
		align-items: center;
		min-height: 40px;
		padding: 0 14px;
		border: 0;
		border-radius: 6px;
		background: none;
		color: #3d4550;
		font-size: 0.875rem;
		font-weight: 500;
		cursor: pointer;
	}

	button.bp-mode:hover {
		background: #e1e6eb;
	}

	.bp-mode[aria-current] {
		background: #ffffff;
		color: #13294b;
		font-weight: 600;
		box-shadow: 0 1px 2px rgba(16, 24, 40, 0.12);
		cursor: default;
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
		border: 1px solid #c5cbd3;
		border-radius: 6px;
		background: #ffffff;
		color: #1c2b39;
	}

	a.bp-step:hover {
		border-color: #1b519e;
		color: #1b519e;
	}

	/* First or last page: the arrow holds its place, dimmed and inert. */
	.bp-step[data-off] {
		border-color: #e3e7ec;
		color: #aab2bd;
	}

	.bp-page {
		flex: 1 1 auto;
		min-width: 0;
		min-height: 44px;
		padding: 0 12px;
		border: 1px solid #c5cbd3;
		border-radius: 6px;
		background: #ffffff;
		color: #1c2b39;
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
		color: #3d4551;
		white-space: nowrap;
	}

	.bp-meter {
		display: block;
		width: 120px;
		height: 8px;
		border-radius: 4px;
		background: #e3e7ec;
		overflow: hidden;
	}

	.bp-meter-fill {
		display: block;
		height: 100%;
		background: #1f7a4d;
		transition: width 0.2s;
	}

	.bp-link {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		min-height: 32px;
		padding: 0;
		border: 0;
		background: none;
		color: #1b519e;
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 2px;
		cursor: pointer;
	}

	/* After `.bp-link`, which it refines: same link, the bar's height and weight. */
	.bp-export {
		min-height: 44px;
		font-size: 0.875rem;
		font-weight: 500;
	}
</style>
