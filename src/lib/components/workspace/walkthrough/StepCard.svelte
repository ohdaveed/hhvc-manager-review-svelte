<script lang="ts">
	import type { WalkthroughStep } from '$lib/karl/walkthrough';
	import StepValues from './StepValues.svelte';

	let {
		step,
		stepIndex,
		justCopied,
		copyFailed,
		onCopyValue,
		onCopyAndNext,
		onAdvance,
		onSkip,
		cardEl = $bindable<HTMLDivElement | null>(null)
	}: {
		step: WalkthroughStep;
		stepIndex: number;
		justCopied: string | null;
		copyFailed: boolean;
		onCopyValue: (label: string, value: string) => void;
		onCopyAndNext: () => void;
		onAdvance: () => void;
		onSkip: () => void;
		cardEl?: HTMLDivElement | null;
	} = $props();
</script>

<div
	bind:this={cardEl}
	class="step-card"
	class:step-card-blocking={step.severity === 'blocking'}
	class:step-card-advisory={step.severity === 'advisory'}
	role="group"
	aria-labelledby={`step-name-${stepIndex}`}
	tabindex="-1"
>
	<!-- One header: the name, then one muted line naming where it goes
	     in Karl -- the panel to add from the block menu (when the
	     heading replaced it as the name) and the raw field name. -->
	<div class="step-card-head">
		<span class="numeral numeral-active" class:numeral-blocking={step.severity === 'blocking'}
			>{step.n}</span
		>
		<span class="step-card-titles">
			<span class="step-card-name" id={`step-name-${stepIndex}`}
				>{step.heading ?? step.uiLabel}</span
			>
			<span class="step-card-panel"
				>{#if step.heading}{step.uiLabel} ·
				{/if}<code>{step.rawName}</code></span
			>
		</span>
	</div>

	<!-- No FLAG hint: the coloured box below says the same thing. -->
	{#if step.outcome === 'CHOOSE'}
		<p class="step-hint">A chooser: search Karl for the entry rather than typing it.</p>
	{/if}

	{#if step.outcome === 'FLAG'}
		<div
			class="gap"
			class:gap-blocking={step.severity === 'blocking'}
			class:gap-advisory={step.severity === 'advisory'}
		>
			<p class="gap-title">
				{step.severity === 'blocking'
					? 'Karl requires this and the mockup cannot supply it'
					: 'Needs a decision, but does not block saving'}
			</p>
			{#each step.notes as note, n (n)}
				<p class="gap-body">{note}</p>
			{/each}
		</div>
	{/if}

	{#if step.choices.length > 0}
		<div class="choices">
			<p class="choices-label">Karl asks you to choose</p>
			<ul class="choices-list">
				{#each step.choices as choice, c (c)}
					<!-- The label is what a reviewer types into Karl's page chooser,
					     so it leads. The corpus key follows only where it differs
					     from the label, which is the case worth seeing: it means the
					     target resolved to a page whose title is not its key. -->
					<li class="choice">
						{choice.label}
						{#if choice.pageKey && choice.pageKey !== choice.label}
							<code class="choice-key">{choice.pageKey}</code>
						{/if}
					</li>
				{/each}
			</ul>
		</div>
	{/if}

	<StepValues
		stepId={step.id}
		uiLabel={step.uiLabel}
		values={step.values}
		{justCopied}
		onCopy={onCopyValue}
	/>

	{#if step.links.length > 0}
		<!-- Not decoration, and not a Copy target. Pasting the markdown
		     into a Wagtail rich-text field stores the brackets as literal
		     text, so each link has to be rebuilt with Karl's own Link
		     tool. The transcript has always said so; the drawer did not. -->
		<div class="links">
			<p class="links-label">Rebuild these with Karl's Link tool</p>
			<ul class="links-list">
				{#each step.links as link, l (l)}
					<li class="link">
						<span class="link-text">“{link.label}”</span>
						<span class="link-target">{link.representation}</span>
					</li>
				{/each}
			</ul>
			<p class="links-note">Do not paste the link markup into the field.</p>
		</div>
	{/if}

	{#if step.notes.length > 0 && step.outcome !== 'FLAG'}
		<!-- The prose lives here, collapsed. The header carries the structure. -->
		<details class="why">
			<summary>Why this mapping</summary>
			{#each step.notes as note, n (n)}
				<p class="why-body">{note}</p>
			{/each}
		</details>
	{/if}

	<!-- One click only where one clipboard write can serve the step.
	     Title + Text, image file/alt/credit and the like go into
	     separate Wagtail fields, so those keep a Copy per value. -->
	<div class="step-actions">
		{#if step.values.length === 1}
			<button type="button" class="btn-primary" onclick={onCopyAndNext}> Copy &amp; next → </button>
		{:else}
			<button type="button" class="btn-primary" onclick={onAdvance}>
				{step.values.length > 1 ? 'Done · next →' : 'Mark done · next →'}
			</button>
		{/if}
		<button type="button" class="btn-ghost" onclick={onSkip}>Skip</button>
	</div>
	{#if copyFailed}
		<p class="copy-failed" role="alert">
			Couldn’t reach the clipboard. Select the text above and copy it by hand.
		</p>
	{/if}
</div>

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

	.numeral-active {
		background: var(--color-sfds-action, #495ed4);
		border-color: var(--color-sfds-action, #495ed4);
		color: #ffffff;
	}

	.numeral-blocking {
		background: #c0392b;
		border-color: #c0392b;
		color: #ffffff;
	}

	.step-card {
		display: flex;
		flex-direction: column;
		border: 2px solid var(--color-sfds-action, #495ed4);
		border-radius: 6px;
		padding: 14px;
		background: #ffffff;
		box-shadow:
			0 2px 4px rgba(12, 20, 100, 0.06),
			0 4px 12px rgba(12, 20, 100, 0.1);
	}

	.step-card-blocking {
		border-color: #c0392b;
		background: #fff1f0;
	}

	.step-card-advisory {
		border-color: #f2c94c;
		background: #fff7e6;
	}

	/* Top-aligned: a heading that wraps would otherwise float the numeral
	   between its lines. */
	.step-card-head {
		display: flex;
		align-items: flex-start;
		gap: 10px;
		margin-bottom: 10px;
	}

	.step-card:focus-visible {
		outline: 2px solid var(--color-sfds-action, #495ed4);
		outline-offset: 3px;
	}

	.step-card-titles {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}

	.step-card-name {
		font-size: 0.9375rem;
		line-height: 1.25rem;
		font-weight: 700;
	}

	.step-card-panel {
		font-size: 0.75rem;
		color: var(--color-sfds-slate-l3);
	}

	.step-card-panel code {
		font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
		font-size: 0.6875rem;
	}

	.copy-failed {
		margin: 8px 0 0;
		font-size: 0.75rem;
		color: #8f1d15;
	}

	.step-hint {
		margin: 0 0 10px;
		font-size: 0.75rem;
		line-height: 1.0625rem;
		color: var(--color-sfds-slate-l3);
	}

	.gap {
		border-radius: 4px;
		padding: 10px 12px;
		margin-bottom: 8px;
	}

	.gap-blocking {
		background: #fff1f0;
		border-left: 4px solid #c0392b;
	}

	.gap-advisory {
		background: #fff7e6;
		border-left: 4px solid #f2c94c;
	}

	.gap-title {
		margin: 0 0 4px;
		font-size: 0.8125rem;
		font-weight: 700;
		color: #8f1d15;
	}

	.gap-advisory .gap-title {
		color: #6f4a00;
	}

	.gap-body {
		margin: 0 0 4px;
		font-size: 0.8125rem;
		line-height: 1.1875rem;
		color: #8f1d15;
	}

	.gap-advisory .gap-body {
		color: #6f4a00;
	}

	.choices {
		border: 1px solid #c2c2c2;
		border-radius: 4px;
		padding: 10px;
		margin-bottom: 8px;
	}

	.choices-label {
		margin: 0 0 8px;
		font-size: 0.6875rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--color-sfds-slate-l3);
	}

	.choices-list {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* `min-height`, not `height`. These used to be short because every label
	   was the string "[object Object]"; a real page title is up to 50
	   characters and wrapped straight out through the bottom of a fixed 26px
	   pill. Observed in Chromium at 1600x1000 on the Agency page. */
	.choice {
		display: inline-flex;
		align-items: baseline;
		gap: 6px;
		min-height: 26px;
		padding: 4px 12px;
		border-radius: 13px;
		border: 1px solid #c2c2c2;
		font-size: 0.75rem;
		line-height: 1.0625rem;
	}

	.choice-key {
		flex: none;
		font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
		font-size: 0.6875rem;
		color: var(--color-sfds-slate-l3);
	}

	/* Bordered like .choices rather than coloured like .gap: a link to rebuild
	   is part of the step's work, not a problem with the page. */
	.links {
		border: 1px solid #c2c2c2;
		border-radius: 4px;
		padding: 10px;
		margin-bottom: 8px;
	}

	.links-label {
		margin: 0 0 8px;
		font-size: 0.6875rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--color-sfds-slate-l3);
	}

	.links-list {
		display: flex;
		flex-direction: column;
		gap: 6px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.link {
		display: flex;
		flex-direction: column;
		gap: 2px;
		font-size: 0.75rem;
		line-height: 1.0625rem;
	}

	.link-text {
		font-weight: 600;
	}

	.link-target {
		font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
		font-size: 0.6875rem;
		color: var(--color-sfds-slate-l3);
	}

	.links-note {
		margin: 8px 0 0;
		font-size: 0.6875rem;
		color: var(--color-sfds-slate-l3);
	}

	.why {
		margin-bottom: 8px;
	}

	.why summary {
		font-size: 0.8125rem;
		font-weight: 600;
		color: var(--color-sfds-action, #495ed4);
		cursor: pointer;
	}

	.why-body {
		margin: 6px 0 0;
		font-size: 0.75rem;
		line-height: 1.125rem;
		color: var(--color-sfds-slate-l3);
	}

	.step-actions {
		display: flex;
		gap: 8px;
	}

	.btn-primary {
		flex: 1;
		height: 34px;
		border: 0;
		border-radius: 6px;
		background: var(--color-sfds-action, #495ed4);
		color: #ffffff;
		font-size: 0.8125rem;
		font-weight: 600;
		cursor: pointer;
	}

	.btn-ghost {
		flex: none;
		height: 34px;
		padding: 0 12px;
		border: 1px solid #c2c2c2;
		border-radius: 6px;
		background: #ffffff;
		font-size: 0.8125rem;
		cursor: pointer;
	}
</style>
