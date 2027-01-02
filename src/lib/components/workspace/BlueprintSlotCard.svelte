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
			<span class="bp-empty" aria-hidden="true">Empty</span>
		{/if}
		<p class="bp-kind">
			{slot.required ? 'Required' : 'Optional'} ·
			<code class="bp-raw-name">{slot.rawName}</code>
		</p>
	</div>

	{#if slot.filled}
		{#each slot.reasons as reason, i (i)}
			<p class="bp-reason">{reason}</p>
		{/each}
		{#if slot.choices.length > 0}
			<div class="bp-choices">
				<p class="bp-choices-label">Choose in Karl (search the chooser rather than typing)</p>
				<ul class="bp-choices-list">
					{#each slot.choices as choice, i (i)}
						<li class="bp-choice">
							<span class="bp-choice-label">{choice.label}</span>
							{#if choice.pageKey && choice.pageKey !== choice.label}
								<code class="bp-choice-key">{choice.pageKey}</code>
							{/if}
						</li>
					{/each}
				</ul>
			</div>
		{/if}
		{#if slot.values.length > 0}
			<BlueprintValueList {slot} {copied} {failed} {onCopy} />
		{/if}
	{:else if slot.required}
		<p class="bp-required">Required: Karl won’t save the page without this.</p>
	{/if}

	{#if slot.flag && (slot.flag.severity === 'advisory' || slot.filled || !slot.required || slot.flag.notes.length > 0)}
		<div
			class={[
				'bp-flag',
				{
					'bp-flag-blocking': slot.flag.severity === 'blocking',
					'bp-flag-advisory': slot.flag.severity === 'advisory'
				}
			]}
		>
			{#if slot.flag.severity === 'blocking'}
				{#if slot.filled || !slot.required}
					<p class="bp-flag-title">Karl requires this and the mockup cannot supply it</p>
				{/if}
			{:else}
				<p class="bp-flag-title">Needs a decision, but does not block saving</p>
			{/if}
			{#each slot.flag.notes as note, i (i)}
				<p class="bp-flag-body">{note}</p>
			{/each}
		</div>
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

	{#if slot.mappingNotes.length > 0}
		<details class="bp-why">
			<summary>Why this mapping</summary>
			{#each slot.mappingNotes as note, i (i)}
				<p class="bp-why-body">{note}</p>
			{/each}
		</details>
	{/if}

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
