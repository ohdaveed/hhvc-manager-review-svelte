<script lang="ts">
	import type { StaleEdit } from '#lib/karl/handoff.ts';
	import type { PagePlacements } from '#lib/karl/placement.ts';
	import { resolveField, sectionDisplayLabel } from '#lib/corpus/fieldResolver.ts';

	let {
		stale = [],
		flags = [],
		page,
		onShow
	}: {
		stale?: StaleEdit[];
		flags?: PagePlacements['flags'];
		page: Record<string, unknown> | undefined;
		onShow: (fieldId: string) => void;
	} = $props();

	/**
	 * Where a page-level gap or stale edit sits, named the way the page shows
	 * it: the field's own name when it still resolves, else its section's
	 * heading. Flag paths count sections by position (`sections.2.cards`) and
	 * edit ids by key (`sections.<key>.…`), so both are tried.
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

	function canJumpTo(path: string): boolean {
		return Boolean(resolveField(page, path));
	}

	function staleMessage(edit: StaleEdit): string {
		if (edit.kind === 'expired') {
			return `expired: the base copy changed after “${edit.accepted}” was saved. Base copy now: “${edit.base}”.`;
		}
		if (edit.linkedPage) {
			return `orphaned: this card’s words come from the linked page “${edit.linkedPage}”. Change them there. Saved wording: “${edit.accepted}”.`;
		}
		return `orphaned: the field is no longer on the page. Saved wording: “${edit.accepted}”.`;
	}
</script>

{#snippet place(path: string)}
	{@const named = placeOf(path)}
	{#if named}“{named}”{:else}<code>{path}</code>{/if}
{/snippet}

{#snippet reasonText(reason: string)}
	{#each reason.split('`') as part, i (i)}{#if i % 2 === 1}<code>
				{part}
			</code>{:else}{part}{/if}{/each}
{/snippet}

{#if stale.length > 0}
	<section class="bp-gap" aria-labelledby="bp-stale-title">
		<h3 id="bp-stale-title" class="bp-gap-title">Saved edits that need a decision</h3>
		<ul class="bp-gap-list">
			{#each stale as edit (edit.fieldId)}
				{@const label = placeOf(edit.fieldId) ?? edit.fieldId}
				<li class="bp-gap-item">
					<p class="bp-gap-body">
						{@render place(edit.fieldId)} — {staleMessage(edit)}
					</p>
					{#if canJumpTo(edit.fieldId)}
						<button
							type="button"
							class="bp-gap-show"
							aria-label={`Show on page: ${label}`}
							onclick={() => onShow(edit.fieldId)}
						>
							Show on page
						</button>
					{/if}
				</li>
			{/each}
		</ul>
	</section>
{/if}

{#if flags.length > 0}
	<section class="bp-gap bp-gap-flags" aria-labelledby="bp-flags-title">
		<h3 id="bp-flags-title" class="bp-gap-title">Resolve before saving</h3>
		<ul class="bp-gap-list">
			{#each flags as flag, i (`${flag.path}:${i}`)}
				{@const label = placeOf(flag.path) ?? flag.path}
				<li class="bp-gap-item">
					<p class="bp-gap-body">
						{@render place(flag.path)} — {@render reasonText(flag.reason)}
					</p>
					{#if canJumpTo(flag.path)}
						<button
							type="button"
							class="bp-gap-show"
							aria-label={`Show on page: ${label}`}
							onclick={() => onShow(flag.path)}
						>
							Show on page
						</button>
					{/if}
				</li>
			{/each}
		</ul>
	</section>
{/if}

<style>
	.bp-gap {
		margin: 0 0 12px;
		padding: 12px 14px;
		border: 1px solid #f0c9a4;
		border-left: 4px solid #b45309;
		border-radius: 6px;
		background: #fff7e6;
	}

	.bp-gap-flags {
		margin: 16px 0 0;
	}

	.bp-gap-title {
		margin: 0 0 8px;
		font-size: 0.9375rem;
		font-weight: 700;
		color: #6f4a00;
	}

	.bp-gap-list {
		margin: 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.bp-gap-body {
		margin: 0;
		font-size: 0.8125rem;
		line-height: 1.25rem;
		color: #5c3d00;
		overflow-wrap: anywhere;
	}

	.bp-gap-body code {
		font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
		font-size: 0.75rem;
		color: #3d4551;
	}

	.bp-gap-show {
		margin-top: 6px;
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-height: 28px;
		padding: 0 12px;
		border: 1px solid var(--sfds-color-grey-l2, #c6cdd4);
		border-radius: 6px;
		background: #ffffff;
		color: #1c2b39;
		font-size: 0.75rem;
		font-weight: 600;
		cursor: pointer;
	}

	.bp-gap-show:hover {
		border-color: var(--color-sfds-action);
		color: var(--color-sfds-action);
	}

	.bp-gap-show:focus-visible {
		outline: 2px solid var(--color-sfds-black);
		outline-offset: 1px;
	}
</style>
