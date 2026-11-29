<script lang="ts">
	import { Button } from '$lib/components/ui/button/index.js';
	import type { ReviewStatus } from '$lib/review/statusLabels';
	import { pageStore } from '$lib/stores/pageData.svelte';
	import { ChevronsLeft } from '@lucide/svelte';
	import StatusDot from './StatusDot.svelte';

	let {
		status,
		statusLabel,
		unsavedCount
	}: {
		status: ReviewStatus | undefined;
		statusLabel: string;
		unsavedCount: number;
	} = $props();
</script>

<div class="flex flex-col items-center gap-4">
	<div class="flex h-12 w-full items-center justify-center border-b border-border">
		<Button
			variant="outline"
			size="icon"
			class="size-7"
			title="Expand review panel"
			aria-label="Expand review panel"
			onclick={() => pageStore.toggleRail('panel')}
		>
			<ChevronsLeft class="size-3.5" />
		</Button>
	</div>
	<!-- Collapsed, the panel hid the one thing it exists for. The dot keeps
	     the decision on screen; its label carries it for a screen reader. -->
	{#if status}
		<span
			role="img"
			aria-label="Decision: {statusLabel}"
			title="Decision: {statusLabel}"
			class="flex size-7 items-center justify-center"
		>
			<StatusDot {status} />
		</span>
	{/if}
	<!-- Collapsed, the panel is the only place the unsaved count lives, so
	     it is repeated here rather than hidden with the tabs. -->
	{#if unsavedCount > 0}
		<span
			class="inline-flex size-6 items-center justify-center rounded-full bg-sfds-action text-[0.6875rem] font-bold text-white"
			role="status"
			aria-label="{unsavedCount} unsaved {unsavedCount === 1 ? 'change' : 'changes'}"
		>
			{unsavedCount}
		</span>
	{/if}
</div>
