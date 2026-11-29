<script lang="ts">
	import { Button } from '$lib/components/ui/button/index.js';
	import { Textarea } from '$lib/components/ui/textarea/index.js';
	import { pageStore } from '$lib/stores/pageData.svelte';
	import { MAX_INSTRUCTION_CHARS, PRESETS } from './constants';

	let {
		selectedCount,
		rewriting,
		instructionError,
		rewriteNotice,
		onRecommend,
		onRewrite
	}: {
		selectedCount: number;
		rewriting: boolean;
		instructionError: string;
		rewriteNotice: string;
		onRecommend: () => void;
		onRewrite: (instruction: string) => void;
	} = $props();
</script>

<!-- Agent recommendation -->
<section class="mx-5 mt-4 rounded-[4px] border p-3" aria-label="Assistant recommendation">
	<div class="flex items-center justify-between gap-2">
		<span class="text-xs font-bold tracking-[0.06em] text-sfds-black uppercase">
			What to change
		</span>
		<Button
			variant="outline"
			size="sm"
			class="h-7 px-2 text-xs"
			disabled={pageStore.agentRec.state === 'loading'}
			onclick={onRecommend}
		>
			{pageStore.agentRec.state === 'loading' ? 'Reading…' : 'Ask'}
		</Button>
	</div>

	{#if pageStore.agentRec.state === 'idle'}
		<p class="mt-2 text-xs leading-[1.0625rem] text-sfds-slate-l3">
			Ask the assistant what it would change about the selected copy before rewriting it.
		</p>
	{:else if pageStore.agentRec.state === 'loading'}
		<p class="mt-2 text-xs text-sfds-slate-l3" role="status">Reading the selection…</p>
	{:else if pageStore.agentRec.state === 'error'}
		<p class="mt-2 text-xs leading-[1.0625rem] text-sfds-red" role="alert">
			{pageStore.agentRec.text}
		</p>
	{:else}
		<p class="mt-2 text-[0.8125rem] leading-[1.1875rem] text-sfds-black">
			{pageStore.agentRec.text}
		</p>
	{/if}
</section>

<!-- Batch rewrite -->
<section class="mx-5 mt-4" aria-label="Rewrite">
	<div class="flex flex-wrap gap-2">
		{#each PRESETS as preset (preset.label)}
			<Button
				variant="outline"
				size="sm"
				class="h-8 text-xs"
				disabled={rewriting}
				onclick={() => onRewrite(preset.instruction)}
			>
				{preset.label}
			</Button>
		{/each}
	</div>

	<Textarea
		bind:value={pageStore.rewriteInstruction}
		rows={2}
		class="mt-2 text-[0.8125rem]"
		maxlength={MAX_INSTRUCTION_CHARS}
		aria-label="Rewrite instruction"
		placeholder="Or describe the change in your own words…"
	/>
	{#if instructionError}
		<p class="mt-1.5 text-xs leading-[1.0625rem] text-sfds-red" role="alert">
			{instructionError}
		</p>
	{/if}
	{#if rewriteNotice}
		<p class="mt-1.5 text-xs leading-[1.0625rem] text-sfds-amber" role="status">
			{rewriteNotice}
		</p>
	{/if}
	<Button
		size="sm"
		class="mt-2 h-8 w-full text-xs"
		disabled={rewriting || pageStore.rewriteInstruction.trim() === ''}
		onclick={() => onRewrite(pageStore.rewriteInstruction.trim())}
	>
		{rewriting
			? 'Rewriting…'
			: `Rewrite ${selectedCount} ${selectedCount === 1 ? 'field' : 'fields'}`}
	</Button>
</section>
