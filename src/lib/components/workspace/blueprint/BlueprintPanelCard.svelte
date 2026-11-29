<script lang="ts">
	import KarlChip from '$lib/components/KarlChip.svelte';
	import type { PanelFill } from '$lib/karl/placement';
	import { pageStore } from '$lib/stores/pageData.svelte';
	import BlueprintPanelValue from './BlueprintPanelValue.svelte';

	let {
		slot,
		pageId,
		active,
		copiedKey,
		failedKey,
		onPick,
		onCopy,
		onShow
	}: {
		slot: PanelFill & { n: number };
		pageId: string;
		active: boolean;
		copiedKey: string | null;
		failedKey: string | null;
		onPick: (rawName: string) => void;
		onCopy: (key: string, what: string, value: string) => void;
		onShow: (fieldId: string) => void;
	} = $props();

	const statusWord: Record<string, string> = {
		placed: 'placed',
		'needs-fix': 'needs a fix',
		unconfirmed: 'unconfirmed',
		unplaced: 'will not carry over'
	};

	const entered = $derived(pageStore.isPanelEntered(pageId, slot.rawName));
</script>

<li
	class="bp-slot"
	data-filled={slot.filled}
	data-status={slot.status}
	data-active={active ? '' : undefined}
	data-karl-panel={slot.rawName}
>
	<div class="bp-slot-head">
		<span class="bp-n" aria-hidden="true">{slot.n}</span>
		{#if slot.filled}
			<h3 class="bp-slot-title">
				{#if slot.fieldIds.length}
					<!-- Picks the panel: outlines its copy in the mockup. -->
					<button
						type="button"
						class="bp-pick"
						aria-pressed={active}
						onclick={() => onPick(slot.rawName)}>{slot.label}</button
					>
				{:else}
					{slot.label}
				{/if}
			</h3>
			<KarlChip status={slot.status} />
		{:else}
			<!-- "(empty)" stays in the heading's name for a screen reader;
			     on screen the same word sits where a filled panel's status
			     does, so the right edge reads as one column of states. -->
			<h3 class="bp-slot-title">
				{slot.label} <span class="sr-only">(empty)</span>
			</h3>
			<span class="bp-empty" aria-hidden="true">— Empty</span>
		{/if}
		<p class="bp-kind">{slot.required ? 'Required' : 'Optional'}</p>
	</div>

	{#if slot.filled}
		{#each slot.reasons as reason, i (i)}
			<p class="bp-reason">{reason}</p>
		{/each}
		<ul class="bp-values">
			{#each slot.values as v, i (i)}
				<BlueprintPanelValue
					slotLabel={slot.label}
					slotRawName={slot.rawName}
					index={i}
					label={v.label}
					value={v.value}
					{copiedKey}
					{failedKey}
					{onCopy}
				/>
			{/each}
		</ul>
	{:else if slot.required}
		<p class="bp-required">Required: Karl won’t save the page without this.</p>
	{/if}

	{#each slot.notes as note, i (i)}
		<p class="bp-note">
			<strong>Good to know:</strong>
			{note}
		</p>
	{/each}
	{#each slot.caveats as caveat, i (i)}
		<p class="bp-caveat">
			<strong>Karl’s rule unconfirmed:</strong>
			{caveat}
		</p>
	{/each}

	{#if slot.filled}
		<div class="bp-slot-foot">
			<label class="bp-entered" data-entered={entered ? '' : undefined}>
				<input
					type="checkbox"
					checked={entered}
					onchange={(e) => pageStore.setPanelEntered(pageId, slot.rawName, e.currentTarget.checked)}
				/>
				Entered in Karl
			</label>
			{#if slot.fieldIds.length}
				<button
					type="button"
					class="bp-show"
					aria-label={`Show on page: ${slot.label}, ${statusWord[slot.status]}`}
					onclick={() => onShow(slot.fieldIds[0])}
				>
					Show on page
				</button>
			{/if}
		</div>
	{/if}
</li>

<style>
	.bp-slot {
		padding: 12px 14px;
		border: 1px solid #c6cdd4;
		border-radius: 8px;
		background: #ffffff;
	}

	.bp-slot[data-status='needs-fix'] {
		border-color: #f0c9a4;
		background: #fff9f3;
	}

	.bp-slot[data-active] {
		border: 2px solid #0b5f67;
		padding: 11px 13px;
		background: #eaf5f6;
	}

	/* An empty panel is a plain card with a grey number, named as empty in
	   words ("— Empty") where a filled panel carries its status. */

	/* `relative`, so a panel's pick button can cover the whole head (below). */
	.bp-slot-head {
		position: relative;
		display: flex;
		align-items: center;
		gap: 2px 10px;
		flex-wrap: wrap;
	}

	/* Required or optional, under the name, on a row of its own. */
	.bp-kind {
		flex: 1 0 100%;
		margin: 0 0 0 32px;
		font-size: 0.75rem;
		color: #545b64;
	}

	.bp-n {
		flex: none;
		width: 22px;
		height: 22px;
		border-radius: 999px;
		background: #0b5f67;
		color: #ffffff;
		font-size: 0.6875rem;
		font-weight: 700;
		line-height: 22px;
		text-align: center;
	}

	.bp-slot[data-status='needs-fix'] .bp-n {
		background: #a84b00;
	}

	.bp-slot[data-filled='false'] .bp-n {
		background: #6b7280;
	}

	.bp-slot-title {
		margin: 0;
		flex: 1 1 auto;
		min-width: 0;
		font-size: 0.9375rem;
		font-weight: 700;
		color: #1c2b39;
	}

	.bp-pick {
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		text-align: left;
		cursor: pointer;
		text-decoration: underline;
		text-decoration-color: transparent;
		text-underline-offset: 3px;
	}

	.bp-pick:hover {
		text-decoration-color: currentColor;
	}

	/* The whole head picks the panel, not only the words of its name. */
	.bp-pick::after {
		content: '';
		position: absolute;
		inset: 0;
	}

	.bp-slot-head :global(.karl-chip) {
		margin: 0;
	}

	.bp-empty {
		flex: none;
		font-size: 0.75rem;
		font-weight: 600;
		color: #545b64;
	}

	.bp-reason {
		margin: 6px 0 0 32px;
		font-size: 0.8125rem;
		color: #6f4a00;
	}

	.bp-note,
	.bp-caveat,
	.bp-required {
		margin: 6px 0 0 32px;
		font-size: 0.8125rem;
		color: #3d4551;
	}

	.bp-required {
		color: #8c1d18;
	}

	.bp-values {
		margin: 10px 0 0 32px;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.bp-slot-foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		margin: 10px 0 0 32px;
		padding-top: 6px;
		border-top: 1px solid #e6e9ed;
	}

	.bp-entered {
		display: flex;
		align-items: center;
		gap: 8px;
		min-height: 44px;
		font-size: 0.8125rem;
		color: #3d4551;
		cursor: pointer;
	}

	.bp-entered[data-entered] {
		color: #1f7a4d;
		font-weight: 600;
	}

	.bp-entered input {
		width: 18px;
		height: 18px;
		margin: 0;
		accent-color: #1f7a4d;
	}

	.bp-show {
		flex: none;
		display: inline-flex;
		align-items: center;
		gap: 6px;
		height: 28px;
		padding: 0 12px;
		border: 1px solid var(--sfds-color-grey-l2);
		border-radius: 6px;
		background: #f7f7f7;
		color: #1c2b39;
		font-size: 0.75rem;
		font-weight: 600;
		cursor: pointer;
	}
</style>
