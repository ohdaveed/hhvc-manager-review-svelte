<script lang="ts">
	import { Button } from '$lib/components/ui/button/index.js';
	import { resolveFields } from '$lib/corpus/fieldResolver';
	import { pageStore, type Suggestion } from '$lib/stores/pageData.svelte';

	let {
		pageData,
		pageId,
		fieldId,
		suggestion,
		onDecide
	}: {
		pageData: unknown;
		pageId: string | undefined;
		fieldId: string;
		suggestion: Suggestion;
		onDecide: (fieldId: string, status: 'accepted' | 'rejected' | 'pending') => void;
	} = $props();

	const badge = $derived(pageStore.badgeNumber(fieldId));
	const fieldName = $derived(resolveFields(pageData as never, [fieldId])[0]?.field.name ?? fieldId);
</script>

<li class="rounded-[4px] border p-3">
	<div class="flex items-center gap-2">
		{#if badge > 0}
			<span
				class="inline-flex size-[18px] flex-none items-center justify-center rounded-[3px] bg-sfds-action text-[0.6875rem] font-bold text-white"
			>
				{badge}
			</span>
		{/if}
		<span class="min-w-0 flex-1 truncate text-xs text-sfds-slate-l3">
			{fieldName}
		</span>
		{#if suggestion.status === 'accepted'}
			<span class="text-[0.6875rem] font-bold text-sfds-green uppercase">Accepted</span>
		{:else if suggestion.status === 'rejected'}
			<span class="text-[0.6875rem] font-bold text-sfds-slate-l3 uppercase">Rejected</span>
		{/if}
	</div>

	{#if suggestion.status === 'error'}
		<p class="mt-2 text-xs leading-[1.0625rem] text-sfds-red" role="alert">
			{suggestion.message}
		</p>
	{:else}
		<!-- Deleted and inserted copy as separate paragraphs, never
		     interleaved: these are two different sentences, and an
		     inline word-diff of prose reads as neither of them. -->
		<p
			class="mt-2 rounded-[3px] bg-sfds-red-l1 px-2 py-1.5 text-[0.8125rem] leading-[1.1875rem] text-sfds-black line-through decoration-1"
		>
			{suggestion.original}
		</p>
		<p
			class="mt-1.5 rounded-[3px] bg-sfds-green-l1 px-2 py-1.5 text-[0.8125rem] leading-[1.1875rem] text-sfds-black"
		>
			{suggestion.suggested}
		</p>
	{/if}

	{#if suggestion.status === 'pending'}
		<div class="mt-2 flex justify-end gap-1">
			<Button
				variant="ghost"
				size="sm"
				class="h-7 px-2 text-xs"
				onclick={() => onDecide(fieldId, 'rejected')}>Reject</Button
			>
			<Button
				size="sm"
				class="h-7 px-2 text-xs"
				disabled={pageStore.hasUnsavedChange(pageId, fieldId)}
				title={pageStore.hasUnsavedChange(pageId, fieldId)
					? 'Save or cancel your unsaved change to this field first'
					: undefined}
				onclick={() => onDecide(fieldId, 'accepted')}>Accept</Button
			>
		</div>
	{:else if suggestion.status !== 'error'}
		<!-- Accepting is undoable until Save records it, and `original`
		     was captured with the rewrite, so there is always something
		     to go back to. Without this an accidental Accept could only
		     be undone by `Clear`, which throws the whole batch away. -->
		<div class="mt-2 flex justify-end">
			<Button
				variant="ghost"
				size="sm"
				class="h-7 px-2 text-xs"
				aria-label="Undo {suggestion.status === 'accepted'
					? 'accepting'
					: 'rejecting'} this rewrite"
				onclick={() => onDecide(fieldId, 'pending')}>Undo</Button
			>
		</div>
	{/if}
</li>
