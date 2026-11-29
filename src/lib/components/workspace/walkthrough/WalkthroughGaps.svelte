<script lang="ts">
	import type { StaleEdit, Walkthrough } from '$lib/karl/walkthrough';

	let {
		flagGaps,
		unmappedGaps,
		stale
	}: {
		flagGaps: Walkthrough['gaps'];
		unmappedGaps: Walkthrough['gaps'];
		stale: StaleEdit[];
	} = $props();
</script>

<!-- A gap's reason is written for the Markdown export, so a field name in it is
     wrapped in backticks. Shown as text, those backticks reached the reviewer
     literally; split on them instead, every odd part being code. -->
{#snippet reasonText(reason: string)}
	{#each reason.split('`') as part, i (i)}{#if i % 2 === 1}<code>{part}</code
			>{:else}{part}{/if}{/each}
{/snippet}

<!-- Two registers, kept apart because they ask for different things. A
     flag is work to do before saving; an unmapped finding has nowhere to
     be typed at all, and is listed so that content leaving the migration
     is visible rather than silently absent. -->
{#if flagGaps.length > 0}
	<div class="gap gap-advisory page-gap">
		<p class="gap-title">Resolve before saving</p>
		{#each flagGaps as gap (gap.path)}
			<p class="gap-body"><code>{gap.path}</code> — {@render reasonText(gap.reason)}</p>
		{/each}
	</div>
{/if}

{#if unmappedGaps.length > 0}
	<div class="gap page-gap gap-unmapped">
		<p class="gap-title">No Karl field for this content</p>
		<p class="gap-body gap-lede">
			Nothing here has a field to be typed into. It is listed rather than dropped, because an
			absence reads as “there was nothing there”.
		</p>
		{#each unmappedGaps as gap (gap.path)}
			<p class="gap-body"><code>{gap.path}</code> — {@render reasonText(gap.reason)}</p>
		{/each}
	</div>
{/if}

<!-- Saved edits that no longer answer their base copy (ADR 0001): settle
     these before typing anything into Karl. -->
{#if stale.length > 0}
	<div class="gap gap-advisory page-gap">
		<p class="gap-title">Saved edits that need a decision</p>
		{#each stale as edit (edit.fieldId)}
			<p class="gap-body">
				<code>{edit.fieldId}</code> —
				{#if edit.kind === 'expired'}
					expired: the base copy changed after “{edit.accepted}” was saved. Base copy now: “{edit.base}”.
				{:else}
					orphaned: the field is no longer on the page. Saved wording: “{edit.accepted}”.
				{/if}
			</p>
		{/each}
	</div>
{/if}

<style>
	.gap {
		border-radius: 4px;
		padding: 10px 12px;
		margin-bottom: 8px;
	}

	.gap-advisory {
		background: #fff7e6;
		border-left: 4px solid #f2c94c;
	}

	.page-gap {
		margin-top: 12px;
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

	.gap-body code {
		font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
		font-size: 0.6875rem;
		color: var(--color-sfds-slate-l3);
	}

	.gap-advisory .gap-body {
		color: #6f4a00;
	}

	/* Grey, not amber: there is nothing here for the reviewer to fix, so
	   colouring it like a flag would send them looking for an action. */
	.gap-unmapped {
		background: var(--sfds-color-grey-l3, #f4f4f4);
		border-left: 4px solid #c2c2c2;
	}

	.gap-unmapped .gap-title,
	.gap-unmapped .gap-body {
		color: var(--sfds-color-black, #1c1c1c);
	}

	.gap-lede {
		color: var(--color-sfds-slate-l3);
	}

	.gap-unmapped .gap-lede {
		color: var(--color-sfds-slate-l3);
	}
</style>
