<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import { unsavedChange } from '#lib/review/unsavedChange.svelte.ts';
	import { pageStore } from '#lib/stores/pageData.svelte.ts';

	type SuggestionEntry = ReturnType<typeof pageStore.suggestionsFor>[number];

	let {
		pageId,
		cards,
		cardCounts,
		fieldLabelFor,
		suggestionsEl = $bindable<HTMLElement | null>(null)
	}: {
		pageId: string | undefined;
		cards: SuggestionEntry[];
		cardCounts: { pending: number; decided: number };
		fieldLabelFor: (id: string) => string;
		suggestionsEl?: HTMLElement | null;
	} = $props();

	function undoAll() {
		unsavedChange.undoAll(pageId);
	}
	function rejectAll() {
		unsavedChange.rejectAll(pageId);
	}
	function acceptAll() {
		unsavedChange.acceptAll(pageId);
	}
</script>

{#snippet suggestionCard([fieldId, suggestion]: SuggestionEntry)}
	{const badge = $derived(pageStore.badgeNumber(fieldId))}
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
				{fieldLabelFor(fieldId)}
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
					class="h-7 px-2 text-xs max-lg:min-h-11 max-lg:px-3"
					onclick={() => unsavedChange.reject(fieldId)}
				>
					Reject
				</Button>
				<Button
					size="sm"
					class="h-7 px-2 text-xs max-lg:min-h-11 max-lg:px-3"
					disabled={pageStore.hasUnsavedChange(pageId, fieldId)}
					title={pageStore.hasUnsavedChange(pageId, fieldId)
						? 'Save or cancel your unsaved change to this field first'
						: undefined}
					onclick={() => unsavedChange.accept(fieldId)}
				>
					Accept
				</Button>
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
					class="h-7 px-2 text-xs max-lg:min-h-11 max-lg:px-3"
					aria-label="Undo {suggestion.status === 'accepted'
						? 'accepting'
						: 'rejecting'} this rewrite"
					onclick={() => unsavedChange.undo(fieldId)}
				>
					Undo
				</Button>
			</div>
		{/if}
	</li>
{/snippet}

<!-- Suggestions -->
<section
	class="mt-5 focus:outline-none"
	aria-label="Suggestions"
	tabindex="-1"
	bind:this={suggestionsEl}
>
	<div class="flex items-center justify-between px-5">
		<span class="text-xs font-bold tracking-[0.06em] text-sfds-black uppercase"> Suggestions </span>
		<span class="flex gap-1">
			<!-- Shown whenever anything is decided, including when NOTHING is
			     pending: `Accept all` is one click that decides every card, and
			     leaving it one-way is the same trap as a one-way Accept, just
			     easier to trigger by accident. -->
			{#if cardCounts.decided > 0}
				<Button
					variant="ghost"
					size="sm"
					class="h-7 px-2 text-xs max-lg:min-h-11 max-lg:px-3"
					onclick={undoAll}
				>
					Undo all
				</Button>
			{/if}
			{#if cardCounts.pending > 0}
				<Button
					variant="ghost"
					size="sm"
					class="h-7 px-2 text-xs max-lg:min-h-11 max-lg:px-3"
					onclick={rejectAll}
				>
					Reject all
				</Button>
				<Button
					variant="ghost"
					size="sm"
					class="h-7 px-2 text-xs text-sfds-action max-lg:min-h-11 max-lg:px-3"
					onclick={acceptAll}
				>
					Accept all
				</Button>
			{/if}
		</span>
	</div>

	<ul class="mt-2 space-y-2 px-5 pb-4">
		{#each cards as entry (entry[0])}
			{@render suggestionCard(entry)}
		{/each}
	</ul>
</section>
