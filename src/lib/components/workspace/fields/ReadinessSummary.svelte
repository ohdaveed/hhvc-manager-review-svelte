<script lang="ts">
	import { Button } from '$lib/components/ui/button/index.js';
	import { Switch } from '$lib/components/ui/switch/index.js';
	import { pagesByKey } from '$lib/data';
	import { buildReadinessSummary } from '$lib/karl/readinessRows';
	import { pageStore } from '$lib/stores/pageData.svelte';
	import { BADGE_CLASSES } from './constants';

	let { pageData, karlViews = true }: { pageData: unknown; karlViews?: boolean } = $props();
	const uid = $props.id();

	const readiness = $derived(
		buildReadinessSummary(pageData as never, null, pagesByKey, { isDraft: !karlViews })
	);
</script>

<!-- Karl Readiness card -->
<section class="p-4" aria-labelledby="{uid}-karl-readiness">
	<div class="overflow-hidden rounded-lg border border-border bg-background">
		<div class="px-4 pt-3.5 pb-3">
			<h2 id="{uid}-karl-readiness" class="text-sm font-semibold text-sfds-black">
				Karl Readiness
			</h2>
			{#if karlViews}
				<label
					class="mt-2.5 flex items-center gap-2.5 text-xs font-medium text-sfds-black max-lg:min-h-11"
				>
					<Switch
						checked={pageStore.karlOutline}
						onCheckedChange={(on: boolean) => pageStore.setKarlOutline(on)}
					/>
					Show Karl fields
				</label>
			{:else}
				<p class="mt-1.5 text-xs text-sfds-slate-l3">
					Draft page — Karl mapping applies once saved to the corpus.
				</p>
			{/if}
		</div>

		<div
			class="border-y border-border bg-muted/40 px-4 py-2 text-xs font-medium text-sfds-slate-l3"
		>
			{readiness.inKarlCount} of {readiness.totalCount}
			{readiness.unit} in Karl
		</div>

		{#if readiness.rows.length > 0}
			<ul class="divide-y divide-border" aria-label="Karl readiness items">
				{#each readiness.rows as row (row.id)}
					<li class="flex items-center justify-between gap-3 px-4 py-2.5">
						<div class="min-w-0">
							<p class="truncate text-[0.8125rem] font-medium text-sfds-black">
								{row.label}
							</p>
							<span
								class="mt-1 inline-flex items-center rounded-full px-2 py-0.5 text-[0.6875rem] font-semibold {BADGE_CLASSES[
									row.badge
								]}"
							>
								{row.badgeLabel}
							</span>
						</div>
						<Button
							variant="outline"
							size="sm"
							class="h-7 flex-none px-2.5 text-xs"
							aria-label="Highlight {row.label} on page"
							onclick={() => pageStore.highlightTarget(row.highlightKind, row.highlightTarget)}
						>
							Highlight
						</Button>
					</li>
				{/each}
			</ul>
		{/if}
	</div>

	{#if karlViews}
		<div class="mt-3 grid grid-cols-2 gap-2">
			<Button
				variant="outline"
				size="sm"
				class="h-8 text-xs max-lg:min-h-11"
				onclick={() => pageStore.enterWalkthrough()}
			>
				Start walkthrough
			</Button>
			<Button
				variant="outline"
				size="sm"
				class="h-8 text-xs max-lg:min-h-11"
				aria-pressed={pageStore.mode === 'blueprint'}
				onclick={() =>
					pageStore.mode === 'blueprint' ? pageStore.showReview() : pageStore.showBlueprint()}
			>
				Build in Karl
			</Button>
		</div>
	{/if}
</section>
