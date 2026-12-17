<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import { Textarea } from '#lib/components/ui/textarea/index.js';
	import { unsavedChange } from '#lib/review/unsavedChange.svelte.ts';
	import { MAX_INSTRUCTION_CHARS } from '#lib/review/unsavedChange.ts';
	import { pageStore } from '#lib/stores/pageData.svelte.ts';

	const PRESETS = [
		{
			label: 'Plain language',
			instruction:
				'Rewrite this text into simple plain language at a 6th-grade reading level. Keep every fact and every link.'
		},
		{
			label: 'Shorten',
			instruction:
				'Tighten this text. Remove filler and repetition without dropping any fact, instruction or link.'
		}
	];

	let {
		selectedCount,
		prosePresets = true,
		onRecommend,
		onRewrite
	}: {
		selectedCount: number;
		/** Off when every selected field is a name, link or label (`isLabelField`). */
		prosePresets?: boolean;
		onRecommend: () => void;
		onRewrite: (instruction: string) => void;
	} = $props();

	function submitCustomRewrite() {
		onRewrite(pageStore.rewriteInstruction.trim());
	}

	function onRewriteKeydown(e: KeyboardEvent) {
		if (e.isComposing) return;
		if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
			e.preventDefault();
			const trimmed = pageStore.rewriteInstruction.trim();
			if (!unsavedChange.rewriting && trimmed !== '') onRewrite(trimmed);
		}
	}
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
			class="h-7 px-2 text-xs max-lg:min-h-11 max-lg:px-3"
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
	{#if prosePresets}
		<div class="mb-2 flex flex-wrap gap-2">
			{#each PRESETS as preset (preset.label)}
				<Button
					variant="outline"
					size="sm"
					class="h-8 text-xs max-lg:min-h-11 max-lg:px-3"
					disabled={unsavedChange.rewriting}
					onclick={() => onRewrite(preset.instruction)}
				>
					{preset.label}
				</Button>
			{/each}
		</div>
	{/if}

	<Textarea
		bind:value={pageStore.rewriteInstruction}
		rows={2}
		maxlength={MAX_INSTRUCTION_CHARS}
		class="text-[0.8125rem]"
		aria-label="Rewrite instruction"
		placeholder={prosePresets
			? 'Or describe the change in your own words…'
			: 'Describe the change in your own words…'}
		onkeydown={onRewriteKeydown}
	/>
	{#if pageStore.rewriteInstruction.length >= MAX_INSTRUCTION_CHARS - 200}
		<p class="mt-1 text-right text-[0.6875rem] text-sfds-slate-l3 tabular-nums">
			{(MAX_INSTRUCTION_CHARS - pageStore.rewriteInstruction.length).toLocaleString()} characters left
		</p>
	{/if}
	{#if unsavedChange.instructionError}
		<p class="mt-1.5 text-xs leading-[1.0625rem] text-sfds-red" role="alert">
			{unsavedChange.instructionError}
		</p>
	{/if}
	{#if unsavedChange.rewriteNotice}
		<p class="mt-1.5 text-xs leading-[1.0625rem] text-sfds-amber" role="status">
			{unsavedChange.rewriteNotice}
		</p>
	{/if}
	<Button
		size="sm"
		class="mt-2 h-8 w-full text-xs max-lg:min-h-11 max-lg:px-3"
		disabled={unsavedChange.rewriting || pageStore.rewriteInstruction.trim() === ''}
		onclick={submitCustomRewrite}
	>
		{unsavedChange.rewriting
			? 'Rewriting…'
			: `Rewrite ${selectedCount} ${selectedCount === 1 ? 'field' : 'fields'}`}
	</Button>
</section>
