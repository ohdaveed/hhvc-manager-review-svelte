<script lang="ts">
	import type { WalkthroughStep } from '$lib/karl/walkthrough';
	import { badgeFor } from './walkthroughHelpers';

	let {
		step,
		done,
		onSelect
	}: {
		step: WalkthroughStep;
		done: boolean;
		onSelect: () => void;
	} = $props();

	const badge = $derived(badgeFor(step));
	const name = $derived(step.heading ?? step.uiLabel);
</script>

<button type="button" class="step-row" title={name} onclick={onSelect}>
	<!-- The numeral is the step's identity and survives completion; a
	     checkmark replacing it would take away the thing a reviewer
	     uses to say where they are. -->
	<span class="numeral" class:numeral-done={done}>{step.n}</span>
	<span class="step-row-name" class:step-row-name-done={done}>{name}</span>
	<!-- No raw field name here: ten rows of `information_section`
	     in a column was the noisiest thing in the drawer, and the
	     open card names the field. -->
	{#if badge || done}
		<span class="step-row-meta">
			{#if badge}<span class="badge badge-{badge.tone}">{badge.text}</span>{/if}
			{#if done}<span class="step-row-copied">Copied</span>{/if}
		</span>
	{/if}
</button>

<style>
	.numeral {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 22px;
		height: 22px;
		flex: none;
		border-radius: 999px;
		border: 1px solid #c2c2c2;
		font-size: 0.75rem;
		font-weight: 700;
		color: var(--color-sfds-slate-l3);
	}

	.numeral-done {
		background: #eaf5eb;
		border-color: #eaf5eb;
		color: #16651f;
	}

	.step-row {
		display: flex;
		width: 100%;
		align-items: center;
		gap: 10px;
		padding: 10px 12px;
		border: 0;
		border-radius: 6px;
		background: transparent;
		text-align: left;
		cursor: pointer;
		font: inherit;
	}

	.step-row:hover {
		background: #f0f0f0;
	}

	/* A heading can run to sixty characters. Two lines at most keeps the list
	   scannable; one line left about twenty characters beside the raw-name tag,
	   which cut most headings before the word that tells them apart (observed at
	   1600px). The row's title attribute carries the whole of it. */
	.step-row-name {
		flex: 1;
		min-width: 0;
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		overflow: hidden;
		font-size: 0.875rem;
		line-height: 1.25rem;
	}

	.badge {
		flex: none;
		padding: 1px 6px;
		border-radius: 999px;
		font-size: 0.6875rem;
		font-weight: 600;
		line-height: 1rem;
	}

	.badge-empty,
	.badge-choose {
		background: #f0f0f0;
		color: #4f4f4f;
	}

	.badge-advisory {
		background: #fff7e6;
		color: #6f4a00;
	}

	.badge-blocking {
		background: #fff1f0;
		color: #8f1d15;
	}

	.step-row-name-done {
		color: var(--color-sfds-slate-l3);
	}

	.step-row-meta {
		margin-left: auto;
		flex: none;
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.step-row-copied {
		font-size: 0.6875rem;
		font-weight: 700;
		color: #16651f;
	}
</style>
