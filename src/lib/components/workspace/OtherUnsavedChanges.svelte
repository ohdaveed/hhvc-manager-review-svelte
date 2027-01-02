<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import { resolveFields } from '#lib/corpus/fieldResolver.ts';
	import { pageStore } from '#lib/stores/pageData.svelte.ts';

	type UnsavedChange = ReturnType<typeof pageStore.unsavedChangesOn>[number];

	let {
		uid,
		changes,
		pageData,
		errorFor,
		isSavingChange,
		onCancel,
		onSave
	}: {
		uid: string;
		changes: UnsavedChange[];
		pageData: unknown;
		errorFor: (fieldId: string) => string | undefined;
		isSavingChange: (fieldId: string) => boolean;
		onCancel: (fieldId: string) => void;
		onSave: (fieldId: string) => void;
	} = $props();
</script>

<!-- Typing is never thrown away by moving the selection. Edits whose field
     is no longer selected wait here, still on the mockup, until they are
     saved or discarded. -->
<section
	class="mx-5 mt-4 rounded-[4px] border-l-2 border-sfds-amber bg-sfds-amber-l1 px-3 py-2"
	aria-labelledby="{uid}-waiting"
>
	<h3 id="{uid}-waiting" class="text-xs font-bold tracking-[0.06em] text-sfds-black uppercase">
		{changes.length} unsaved {changes.length === 1 ? 'change' : 'changes'}
	</h3>
	<ul class="mt-1.5 space-y-2">
		{#each changes as change (change.fieldId)}
			{const name = $derived(
				resolveFields(pageData as never, [change.fieldId])[0]?.field.name ?? change.fieldId
			)}
			<li class="text-xs leading-[1.0625rem] text-sfds-black">
				<span class="font-semibold">{name}:</span>
				<span class="line-clamp-2">{change.value}</span>
				{#if change.savedElsewhere}
					<p class="mt-1 text-sfds-amber" role="status">
						Someone else saved this field after you started. Saving replaces their wording.
					</p>
				{/if}
				{#if errorFor(change.fieldId)}
					<p class="mt-1 text-sfds-red" role="alert">{errorFor(change.fieldId)}</p>
				{/if}
				<span class="mt-1 flex justify-end gap-1">
					<Button
						variant="ghost"
						size="sm"
						class="h-7 px-2 text-xs max-lg:min-h-11 max-lg:px-3"
						aria-label="Edit {name} again"
						onclick={() => pageStore.select(change.fieldId, true)}
					>
						Edit
					</Button>
					<Button
						variant="ghost"
						size="sm"
						class="h-7 px-2 text-xs max-lg:min-h-11 max-lg:px-3"
						aria-label="Discard the change to {name}"
						disabled={isSavingChange(change.fieldId)}
						onclick={() => onCancel(change.fieldId)}
					>
						Discard
					</Button>
					<Button
						size="sm"
						class="h-7 px-2 text-xs max-lg:min-h-11 max-lg:px-3"
						aria-label="Save the change to {name}"
						disabled={isSavingChange(change.fieldId)}
						onclick={() => onSave(change.fieldId)}
					>
						{isSavingChange(change.fieldId) ? 'Saving…' : 'Save'}
					</Button>
				</span>
			</li>
		{/each}
	</ul>
</section>
