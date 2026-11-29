<script lang="ts">
	import { Button } from '$lib/components/ui/button/index.js';
	import { resolveFields } from '$lib/corpus/fieldResolver';
	import { pageStore, type UnsavedChange } from '$lib/stores/pageData.svelte';

	let {
		pageData,
		otherUnsavedChanges,
		changesElsewhere,
		errorFor,
		isSavingChange,
		onCancel,
		onSave
	}: {
		pageData: unknown;
		otherUnsavedChanges: UnsavedChange[];
		changesElsewhere: number;
		errorFor: (fieldId: string) => string;
		isSavingChange: (fieldId: string) => boolean;
		onCancel: (fieldId: string) => void;
		onSave: (fieldId: string) => void;
	} = $props();
	const uid = $props.id();
</script>

<!-- Typing is never thrown away by moving the selection. Edits whose field
     is no longer selected wait here, still on the mockup, until they are
     saved or discarded. -->
{#if otherUnsavedChanges.length > 0}
	<section
		class="mx-5 mt-4 rounded-[4px] border-l-2 border-sfds-amber bg-sfds-amber-l1 px-3 py-2"
		aria-labelledby="{uid}-waiting"
	>
		<h3 id="{uid}-waiting" class="text-xs font-bold tracking-[0.06em] text-sfds-black uppercase">
			{otherUnsavedChanges.length} unsaved {otherUnsavedChanges.length === 1 ? 'change' : 'changes'}
		</h3>
		<ul class="mt-1.5 space-y-2">
			{#each otherUnsavedChanges as change (change.fieldId)}
				{@const name =
					resolveFields(pageData as never, [change.fieldId])[0]?.field.name ?? change.fieldId}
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
							class="h-7 px-2 text-xs"
							aria-label="Edit {name} again"
							onclick={() => pageStore.select(change.fieldId, true)}>Edit</Button
						>
						<Button
							variant="ghost"
							size="sm"
							class="h-7 px-2 text-xs"
							aria-label="Discard the change to {name}"
							disabled={isSavingChange(change.fieldId)}
							onclick={() => onCancel(change.fieldId)}>Discard</Button
						>
						<Button
							size="sm"
							class="h-7 px-2 text-xs"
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
{/if}
{#if changesElsewhere > 0}
	<p class="mx-5 mt-3 text-xs leading-[1.0625rem] text-sfds-slate-l3" role="status">
		{changesElsewhere} unsaved {changesElsewhere === 1 ? 'change is' : 'changes are'} waiting on other
		pages. They are still there when you go back.
	</p>
{/if}
