<script lang="ts">
	import type { WalkthroughStep } from '#lib/karl/walkthrough.ts';
	import MarkdownText from '#lib/components/MarkdownText.svelte';
	import './walkthrough-card.css';

	let {
		step,
		stepIndex,
		justCopied,
		copyFailed,
		cardEl = $bindable<HTMLDivElement | null>(null),
		onCopyValue,
		onCopyAndNext,
		onAdvance,
		onSkip
	}: {
		step: WalkthroughStep;
		stepIndex: number;
		justCopied: string | null;
		copyFailed: boolean;
		cardEl?: HTMLDivElement | null;
		onCopyValue: (step: WalkthroughStep, label: string, value: string) => void;
		onCopyAndNext: (step: WalkthroughStep) => void;
		onAdvance: (step: WalkthroughStep) => void;
		onSkip: (nextIndex: number) => void;
	} = $props();

	/**
	 * A value split into what the preview draws: paragraphs, and runs of `- ` or
	 * `1. ` lines as lists. Display only -- Copy still writes `value.value`
	 * unchanged, raw Markdown and all, because that is what Karl's field takes.
	 */
	function previewBlocks(
		text: string
	): ({ kind: 'p'; text: string } | { kind: 'ul' | 'ol'; items: string[] })[] {
		return text
			.split(/\n{2,}/)
			.filter((block) => block.trim() !== '')
			.map((block) => {
				const lines = block.split('\n');
				if (lines.every((l) => /^- /.test(l)))
					return { kind: 'ul', items: lines.map((l) => l.slice(2)) };
				if (lines.every((l) => /^\d+\. /.test(l)))
					return { kind: 'ol', items: lines.map((l) => l.replace(/^\d+\. /, '')) };
				return { kind: 'p', text: block };
			});
	}

	/**
	 * Split a value label like `Then add an Image block — alt text` into the
	 * group it belongs to and its own name, so three image values read as one
	 * "Then add an Image block" heading over File / Alt text / Attribution
	 * rather than the same prefix three times. Display only: the copy state
	 * and the accessible name keep the full label.
	 */
	function labelParts(label: string): { group: string; name: string } {
		const at = label.indexOf(' — ');
		if (at < 0) return { group: '', name: label };
		const name = label.slice(at + 3);
		return { group: label.slice(0, at), name: name.charAt(0).toUpperCase() + name.slice(1) };
	}

	function handleCopyAndNext() {
		onCopyAndNext(step);
	}
	function handleAdvance() {
		onAdvance(step);
	}
	function handleSkip() {
		onSkip(stepIndex + 1);
	}
</script>

{#snippet valuePreview(text: string)}
	<div class="value-text">
		{#each previewBlocks(text) as block, b (b)}
			{#if block.kind === 'p'}
				<p><MarkdownText value={block.text} interactive={false} /></p>
			{:else}
				<svelte:element this={block.kind}>
					{#each block.items as item, it (it)}
						<li><MarkdownText value={item} interactive={false} /></li>
					{/each}
				</svelte:element>
			{/if}
		{/each}
	</div>
{/snippet}

{#snippet stepValueItem(value: WalkthroughStep['values'][number], v: number)}
	{@const part = labelParts(value.label)}
	{#if part.group && part.group !== labelParts(step.values[v - 1]?.label ?? '').group}
		<p class="value-group">{part.group}</p>
	{/if}
	<div class="value" class:value-in-group={part.group}>
		<div class="value-strip">
			<!-- A lone value named like its panel ("Page title" under
			     "Page title") is the header said again. -->
			{#if value.label !== step.uiLabel || step.values.length > 1}
				<span class="value-label">{part.name}</span>
			{/if}
			<!-- Kept beside Copy & next: re-copying a value without
			     advancing is a normal thing to need mid-paste. -->
			<button
				type="button"
				class="value-copy"
				aria-label={step.values.length > 1 ? `Copy ${value.label}` : undefined}
				onclick={() => onCopyValue(step, value.label, value.value)}
			>
				{justCopied === `${step.id}:${value.label}`
					? 'Copied'
					: step.values.length === 1
						? 'Copy only'
						: 'Copy'}
			</button>
		</div>
		{@render valuePreview(value.value)}
	</div>
{/snippet}

<div
	bind:this={cardEl}
	class="step-card walkthrough-card"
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
		<span class="numeral numeral-active" class:numeral-blocking={step.severity === 'blocking'}>
			{step.n}
		</span>
		<span class="step-card-titles">
			<span class="step-card-name" id={`step-name-${stepIndex}`}>
				{step.heading ?? step.uiLabel}
			</span>
			<span class="step-card-panel">
				{#if step.heading}{step.uiLabel} ·
				{/if}<code>{step.rawName}</code>
			</span>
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

	{#each step.values as value, v (v)}
		{@render stepValueItem(value, v)}
	{/each}

	{#if step.links.length > 0}
		<!-- Not decoration, and not a Copy target. Pasting the markdown
		     into a Wagtail rich-text field stores the brackets as literal
		     text, so each link has to be rebuilt with Karl's own Link
		     tool. The transcript has always said so; the drawer did not. -->
		<div class="links">
			<p class="links-label">Rebuild these with Karl’s Link tool</p>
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
			<button type="button" class="btn-primary" onclick={handleCopyAndNext}>
				Copy &amp; next →
			</button>
		{:else}
			<button type="button" class="btn-primary" onclick={handleAdvance}>
				{step.values.length > 1 ? 'Done · next →' : 'Mark done · next →'}
			</button>
		{/if}
		<button type="button" class="btn-ghost" onclick={handleSkip}>Skip</button>
	</div>
	{#if copyFailed}
		<p class="copy-failed" role="alert">
			Couldn’t reach the clipboard. Select the text above and copy it by hand.
		</p>
	{/if}
</div>
