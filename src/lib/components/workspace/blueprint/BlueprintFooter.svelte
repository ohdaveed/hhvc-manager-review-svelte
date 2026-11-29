<script lang="ts">
	import { pageStore } from '$lib/stores/pageData.svelte';

	let {
		pageId,
		filledCount,
		enteredCount
	}: {
		pageId: string;
		filledCount: number;
		enteredCount: number;
	} = $props();

	const built = $derived(pageStore.isPageBuilt(pageId));
	const allEntered = $derived(enteredCount === filledCount);
</script>

<div class="bp-footer">
	<p class="bp-footer-hint">
		{#if built}
			Built in Karl. Marked on this device.
		{:else if allEntered}
			Every panel with copy is entered. Mark the page built.
		{:else}
			{filledCount - enteredCount}
			{filledCount - enteredCount === 1 ? 'panel' : 'panels'} left to enter in Karl. Check each one off
			as you paste it.
		{/if}
	</p>
	{#if built}
		<button
			type="button"
			class="bp-mark bp-mark-undo"
			onclick={() => pageStore.setPageBuilt(pageId, false)}
		>
			Unmark as built
		</button>
	{:else}
		<button
			type="button"
			class="bp-mark"
			disabled={!allEntered}
			onclick={() => pageStore.setPageBuilt(pageId, true)}
		>
			Mark page as built in Karl
		</button>
	{/if}
</div>

<style>
	.bp-footer {
		flex: none;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px 16px;
		padding: 14px 24px;
		border-top: 1px solid #c6cdd4;
		background: #ffffff;
		box-shadow: 0 -4px 12px rgba(16, 24, 40, 0.06);
	}

	.bp-footer-hint {
		flex: 1 1 280px;
		margin: 0;
		font-size: 0.875rem;
		color: #3d4551;
	}

	.bp-mark {
		min-height: 44px;
		padding: 0 20px;
		border: 0;
		border-radius: 6px;
		background: #1f7a4d;
		color: #ffffff;
		font-size: 0.875rem;
		font-weight: 600;
		cursor: pointer;
	}

	.bp-mark:disabled {
		background: #6b7280;
		cursor: not-allowed;
	}

	.bp-mark-undo {
		border: 1px solid #c6cdd4;
		background: #ffffff;
		color: #1c2b39;
	}
</style>
