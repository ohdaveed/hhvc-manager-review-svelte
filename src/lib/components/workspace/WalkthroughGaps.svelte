<script lang="ts">
	import type { Walkthrough } from '#lib/karl/walkthrough.ts';
	import { resolveField, sectionDisplayLabel } from '#lib/corpus/fieldResolver.ts';

	let {
		gaps,
		stale,
		page
	}: {
		gaps: Walkthrough['gaps'];
		stale: Walkthrough['stale'];
		page: Record<string, unknown> | undefined;
	} = $props();

	function splitGaps(list: Walkthrough['gaps']) {
		const flag: Walkthrough['gaps'] = [];
		const unmapped: Walkthrough['gaps'] = [];
		for (const g of list) {
			if (g.kind === 'flag') flag.push(g);
			else if (g.kind === 'unmapped') unmapped.push(g);
		}
		return { flag, unmapped };
	}

	const gapsByKind = $derived(splitGaps(gaps));
	const flagGaps = $derived(gapsByKind.flag);
	const unmappedGaps = $derived(gapsByKind.unmapped);

	/**
	 * Where a page-level gap or a stale edit sits, named the way the page shows
	 * it: the field's own name when it still resolves, else its section's
	 * heading. Gap paths count sections by position (`sections.2.cards`) and
	 * edit ids by key (`sections.<key>.…`), so both are tried. Only a path that
	 * names neither is shown raw.
	 */
	function placeOf(path: string): string | null {
		const named = resolveField(page, path)?.name;
		if (named) return named;
		const [head, key] = path.split('.');
		const sections = (page?.sections ?? []) as { heading?: unknown; fieldKey?: unknown }[];
		if (head !== 'sections' || key === undefined) return null;
		const i = /^\d+$/.test(key) ? Number(key) : sections.findIndex((s) => s.fieldKey === key);
		return i >= 0 && i < sections.length ? sectionDisplayLabel(sections[i].heading, i) : null;
	}

	function staleMessage(edit: Walkthrough['stale'][number]): string {
		if (edit.kind === 'expired') {
			return `expired: the base copy changed after “${edit.accepted}” was saved. Base copy now: “${edit.base}”.`;
		}
		return `orphaned: the field is no longer on the page. Saved wording: “${edit.accepted}”.`;
	}
</script>

<!-- A gap's reason is written for the Markdown export, so a field name in it is
     wrapped in backticks. Shown as text, those backticks reached the reviewer
     literally; split on them instead, every odd part being code. -->
{#snippet place(path: string)}
	{@const named = placeOf(path)}
	{#if named}“{named}”{:else}<code>{path}</code>{/if}
{/snippet}

{#snippet reasonText(reason: string)}
	{#each reason.split('`') as part, i (i)}{#if i % 2 === 1}<code>
				{part}
			</code>{:else}{part}{/if}{/each}
{/snippet}

<!-- Two registers, kept apart because they ask for different things. A
     flag is work to do before saving; an unmapped finding has nowhere to
     be typed at all, and is listed so that content leaving the migration
     is visible rather than silently absent. -->
{#if flagGaps.length > 0}
	<div class="gap gap-advisory page-gap">
		<p class="gap-title">Resolve before saving</p>
		{#each flagGaps as gap (gap.path)}
			<p class="gap-body">{@render place(gap.path)} — {@render reasonText(gap.reason)}</p>
		{/each}
	</div>
{/if}

{#if unmappedGaps.length > 0}
	<div class="gap page-gap gap-unmapped">
		<p class="gap-title">Won’t carry over to Karl</p>
		<p class="gap-body gap-lede">Nothing here has a field to be typed into.</p>
		{#each unmappedGaps as gap (gap.path)}
			<p class="gap-body">{@render place(gap.path)} — {@render reasonText(gap.reason)}</p>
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
				{@render place(edit.fieldId)} — {staleMessage(edit)}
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
		color: #6f4a00;
	}

	.gap-body {
		margin: 0 0 4px;
		font-size: 0.8125rem;
		line-height: 1.1875rem;
		color: #6f4a00;
	}

	.gap-body code {
		font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
		font-size: 0.6875rem;
		color: var(--color-sfds-slate-l3);
	}

	/* Grey, not amber: there is nothing here for the reviewer to fix, so
	   colouring it like a flag would send them looking for an action. */
	.gap-unmapped {
		background: var(--sfds-color-grey-l3, #f4f4f4);
		border-left: 4px solid var(--sfds-color-grey-l3);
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
