<script lang="ts">
	import type { PagePlacements } from '#lib/karl/placement.ts';

	let {
		unplaced,
		onShow
	}: {
		unplaced: PagePlacements['unplaced'];
		onShow: (fieldId: string) => void;
	} = $props();
</script>

<section
	class={['bp-tray', { 'bp-tray-clear': unplaced.length === 0 }]}
	aria-labelledby="bp-tray-title"
>
	<h3 id="bp-tray-title" class="bp-tray-title">Won’t carry over to Karl</h3>
	{#if unplaced.length === 0}
		<p class="bp-tray-empty">Everything on this page has a Karl panel.</p>
	{:else}
		<ul class="bp-tray-list">
			{#each unplaced as item, i (i)}
				<li class="bp-tray-item">
					<p class="bp-tray-subject">{item.subject}</p>
					<p class="bp-tray-reason">{item.reason}</p>
					{#if item.fieldIds.length}
						<button
							type="button"
							class="bp-show"
							aria-label={`Show on page: ${item.subject}`}
							onclick={() => onShow(item.fieldIds[0])}
						>
							Show on page
						</button>
					{/if}
				</li>
			{/each}
		</ul>
	{/if}
</section>

<style>
	.bp-tray {
		margin: 24px 0 0;
		padding: 12px 14px;
		border: 2px solid #b3261e;
		border-radius: 6px;
		background: #fdecea;
	}

	.bp-tray-title {
		margin: 0 0 8px;
		font-size: 0.9375rem;
		font-weight: 700;
		color: #8c1d18;
	}

	.bp-tray-clear {
		border: 1px solid var(--sfds-color-grey-l2, #d3d3d3);
		background: #f7f7f7;
	}

	.bp-tray-clear .bp-tray-title {
		color: #1c2b39;
	}

	.bp-tray-empty,
	.bp-tray-reason {
		margin: 0;
		font-size: 0.8125rem;
		color: #1c2b39;
	}

	.bp-tray-list {
		margin: 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.bp-tray-subject {
		margin: 0 0 2px;
		font-weight: 700;
		font-size: 0.875rem;
		color: #1c2b39;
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

	.bp-tray-item .bp-show {
		margin-top: 8px;
	}
</style>
