<script lang="ts">
	import type { StepValue } from '$lib/karl/walkthrough';
	import { labelParts } from './walkthroughHelpers';

	let {
		stepId,
		uiLabel,
		values,
		justCopied,
		onCopy
	}: {
		stepId: string;
		uiLabel: string;
		values: StepValue[];
		justCopied: string | null;
		onCopy: (label: string, value: string) => void;
	} = $props();
</script>

{#each values as value, v (v)}
	{@const part = labelParts(value.label)}
	{#if part.group && part.group !== labelParts(values[v - 1]?.label ?? '').group}
		<p class="value-group">{part.group}</p>
	{/if}
	<div class="value" class:value-in-group={part.group}>
		<div class="value-strip">
			<!-- A lone value named like its panel ("Page title" under
			     "Page title") is the header said again. -->
			{#if value.label !== uiLabel || values.length > 1}
				<span class="value-label">{part.name}</span>
			{/if}
			<!-- Kept beside Copy & next: re-copying a value without
			     advancing is a normal thing to need mid-paste. -->
			<button
				type="button"
				class="value-copy"
				aria-label={values.length > 1 ? `Copy ${value.label}` : undefined}
				onclick={() => onCopy(value.label, value.value)}
			>
				{justCopied === `${stepId}:${value.label}`
					? 'Copied'
					: values.length === 1
						? 'Copy only'
						: 'Copy'}
			</button>
		</div>
		<p class="value-text">{value.value}</p>
	</div>
{/each}

<style>
	/* Values are the content, so they carry the least chrome: a small
	   sentence-case label with Copy beside it, then the text on a light panel.
	   The bordered box, grey strip and uppercase tracking each value used to
	   get made five values read as five forms. */
	.value {
		margin-bottom: 12px;
	}

	.value-group {
		margin: 4px 0 6px;
		font-size: 0.8125rem;
		font-weight: 700;
	}

	.value-in-group {
		padding-left: 10px;
		border-left: 2px solid var(--sfds-color-grey-l2);
	}

	.value-strip {
		display: flex;
		align-items: center;
		gap: 8px;
		margin-bottom: 4px;
	}

	.value-label {
		font-size: 0.75rem;
		font-weight: 600;
		color: var(--color-sfds-slate-l3);
	}

	.value-copy {
		margin-left: auto;
		flex: none;
		height: 24px;
		padding: 0 10px;
		border: 1px solid var(--color-sfds-action, #495ed4);
		border-radius: 6px;
		background: #ffffff;
		color: var(--color-sfds-action, #495ed4);
		font-size: 0.75rem;
		font-weight: 600;
		cursor: pointer;
	}

	/* `pre-line`: the text arrives with its paragraph breaks and one bullet per
	   line, and collapsing them ran a whole list into a single paragraph.
	   `anywhere`: an image credit carries a bare URL, which did not wrap and
	   gave the whole step list a sideways scrollbar (bed-bugs page, step 9).
	   Both display only -- Copy still writes the value exactly as it is. */
	.value-text {
		white-space: pre-line;
		overflow-wrap: anywhere;
		margin: 0;
		padding: 8px 10px;
		border-radius: 4px;
		background: #f7f7f7;
		font-size: 0.8125rem;
		line-height: 1.25rem;
	}
</style>
