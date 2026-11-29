<script lang="ts">
	import { Button } from '$lib/components/ui/button/index.js';
	import { Textarea } from '$lib/components/ui/textarea/index.js';
	import type { ResolvedField } from '$lib/corpus/fieldResolver';
	import { pageStore } from '$lib/stores/pageData.svelte';

	let {
		selected,
		stale,
		unverified,
		pageId,
		errorFor,
		isSavingChange,
		onTypeChange,
		onChangeKeydown,
		onCancel,
		onSave
	}: {
		selected: { fieldId: string; field: ResolvedField }[];
		stale: string[];
		unverified: { fieldId: string; field: ResolvedField }[];
		pageId: string | undefined;
		errorFor: (fieldId: string) => string;
		isSavingChange: (fieldId: string) => boolean;
		onTypeChange: (fieldId: string, value: string) => void;
		onChangeKeydown: (e: KeyboardEvent, fieldId: string) => void;
		onCancel: (fieldId: string) => void;
		onSave: (fieldId: string) => void;
	} = $props();
	const uid = $props.id();
</script>

<!-- Selection header -->
<div class="flex items-center justify-between gap-2 border-b px-5 py-3">
	<span class="text-[0.8125rem] font-semibold text-sfds-black">
		{selected.length}
		{selected.length === 1 ? 'field' : 'fields'} selected
	</span>
	<Button variant="ghost" size="sm" class="h-7 px-2" onclick={() => pageStore.clearSelection()}>
		Clear
	</Button>
</div>

<ol class="space-y-3 px-5 py-3" aria-label="Selected fields">
	{#each selected as { fieldId, field }, i (fieldId)}
		{@const inputId = `${uid}-edit-${i}`}
		{@const dirty = pageStore.hasUnsavedChange(pageId, fieldId)}
		{@const error = errorFor(fieldId)}
		<li class="text-[0.8125rem]">
			<label for={inputId} class="flex items-start gap-2">
				<span
					class="mt-px inline-flex size-[18px] flex-none items-center justify-center rounded-[3px] bg-sfds-action text-[0.6875rem] font-bold text-white"
				>
					{i + 1}
				</span>
				<span class="min-w-0 truncate text-sfds-slate-l3">{field.name}</span>
			</label>
			<!-- One-way value: the field IS the unsaved change, because every keystroke
			     is written to the mockup through its setter. Esc cancels. -->
			<Textarea
				id={inputId}
				value={field.value}
				rows={2}
				class="mt-1.5 text-[0.8125rem]"
				aria-describedby="{inputId}-hint{error ? ` ${inputId}-error` : ''}"
				aria-invalid={error ? true : undefined}
				oninput={(e) => onTypeChange(fieldId, e.currentTarget.value)}
				onkeydown={(e) => onChangeKeydown(e, fieldId)}
			/>
			<p id="{inputId}-hint" class="sr-only">Enter saves. Escape cancels.</p>
			{#if error}
				<p
					id="{inputId}-error"
					class="mt-1.5 text-xs leading-[1.0625rem] text-sfds-red"
					role="alert"
				>
					{error}
				</p>
			{/if}
			{#if pageStore.getChange(pageId, fieldId)?.savedElsewhere}
				<p class="mt-1.5 text-xs leading-[1.0625rem] text-sfds-amber" role="status">
					Someone else saved this field after you started. Saving replaces their wording.
				</p>
			{/if}
			<!-- An expired edit (ADR 0001): its wording stays on the mockup, marked,
			     and the base copy now is one step away. Each action starts an unsaved
			     change; Save records it as a new edit anchored to the base now. -->
			{#if !dirty && pageId && pageStore.editStatusOf(pageId, fieldId) === 'expired'}
				<div
					class="mt-1.5 rounded-[4px] border border-sfds-amber bg-sfds-amber-l1 px-2 py-1.5 text-xs leading-[1.0625rem] text-sfds-black"
					role="group"
					aria-label="Expired wording for {field.name}"
				>
					<p>
						<span class="font-semibold">Expired.</span> The base copy changed after this wording was saved.
					</p>
					<p class="mt-1">
						<span class="font-semibold">Base copy now:</span>
						{pageStore.baseCopyOf(pageId, fieldId)}
					</p>
					<div class="mt-1.5 flex flex-wrap items-center justify-end gap-1">
						<span class="mr-auto text-sfds-slate-l3">Or edit it above.</span>
						<Button
							variant="ghost"
							size="sm"
							class="h-7 px-2 text-xs"
							onclick={() => pageId && pageStore.keepBaseCopy(pageId, fieldId)}
							>Use the base copy</Button
						>
						<Button
							size="sm"
							class="h-7 px-2 text-xs"
							onclick={() => pageId && pageStore.reconfirmChange(pageId, fieldId)}
							>Re-confirm wording</Button
						>
					</div>
				</div>
			{/if}
			{#if dirty}
				<div class="mt-1.5 flex items-center justify-end gap-1">
					<span class="mr-auto text-[0.6875rem] text-sfds-slate-l3" aria-hidden="true">
						Enter to save · Esc to cancel
					</span>
					<Button
						variant="ghost"
						size="sm"
						class="h-7 px-2 text-xs"
						aria-label="Cancel the change to {field.name}"
						disabled={isSavingChange(fieldId)}
						onclick={() => onCancel(fieldId)}>Cancel</Button
					>
					<Button
						size="sm"
						class="h-7 px-2 text-xs"
						aria-label="Save the change to {field.name}"
						disabled={isSavingChange(fieldId)}
						onclick={() => onSave(fieldId)}
					>
						{isSavingChange(fieldId) ? 'Saving…' : 'Save'}
					</Button>
				</div>
			{/if}
		</li>
	{/each}
</ol>

{#if stale.length > 0}
	<p
		class="mx-5 rounded-[4px] border-l-2 border-sfds-red bg-sfds-red-l1 px-3 py-2 text-xs text-sfds-red"
	>
		{stale.length}
		{stale.length === 1 ? 'selection is' : 'selections are'} no longer on this page and will be ignored.
	</p>
{/if}

{#if unverified.length > 0}
	<div class="mx-5 mt-3 rounded-[4px] border-l-2 border-sfds-amber bg-sfds-amber-l1 px-3 py-2">
		<p class="text-xs font-bold tracking-[0.06em] text-sfds-amber uppercase">Unverified copy</p>
		<p class="mt-1 text-xs leading-[1.0625rem] text-sfds-black">
			{unverified.length}
			{unverified.length === 1 ? 'field has' : 'fields have'} no confirmed source. HHVC has to confirm
			the facts before this ships, whatever the wording.
		</p>
		<ul class="mt-1.5 list-disc space-y-0.5 pl-4 text-xs text-sfds-black">
			{#each unverified as { fieldId, field } (fieldId)}
				<li>{field.name}{field.unverifiedReason ? ` — ${field.unverifiedReason}` : ''}</li>
			{/each}
		</ul>
	</div>
{/if}
