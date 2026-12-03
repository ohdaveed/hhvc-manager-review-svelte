<script lang="ts">
	import KarlChip from '#lib/components/KarlChip.svelte';
	import { PLACEMENT_LABELS, type PagePlacements } from '#lib/karl/placement.ts';
	import BlueprintValueList from './BlueprintValueList.svelte';
	import './blueprint-slot.css';

	type BlueprintSlot = PagePlacements['panels'][number] & { n: number };

	let {
		slot,
		active,
		entered,
		copied,
		failed,
		onPick,
		onCopy,
		onToggleEntered,
		onShow
	}: {
		slot: BlueprintSlot;
		active: boolean;
		entered: boolean;
		copied: string | null;
		failed: string | null;
		onPick: (rawName: string) => void;
		onCopy: (key: string, what: string, value: string) => void;
		onToggleEntered: (rawName: string, checked: boolean) => void;
		onShow: (fieldId: string) => void;
	} = $props();

	function handlePick() {
		onPick(slot.rawName);
	}

	function handleShow() {
		onShow(slot.fieldIds[0]);
	}

	function handleEnteredChange(e: Event & { currentTarget: HTMLInputElement }) {
		onToggleEntered(slot.rawName, e.currentTarget.checked);
	}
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
					<button type="button" class="bp-pick" aria-pressed={active} onclick={handlePick}>
						{slot.label}
					</button>
				{:else}
					{slot.label}
				{/if}
			</h3>
			<KarlChip status={slot.status} />
		{:else}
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
		<BlueprintValueList {slot} {copied} {failed} {onCopy} />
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
				<input type="checkbox" checked={entered} onchange={handleEnteredChange} />
				Entered in Karl
			</label>
			{#if slot.fieldIds.length}
				<button
					type="button"
					class="bp-show"
					aria-label={`Show on page: ${slot.label}, ${PLACEMENT_LABELS[slot.status].spoken}`}
					onclick={handleShow}
				>
					Show on page
				</button>
			{/if}
		</div>
	{/if}
</li>
