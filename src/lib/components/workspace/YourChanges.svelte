<script lang="ts">
	import Check from '@lucide/svelte/icons/check';
	import Minus from '@lucide/svelte/icons/minus';
	import { fieldCopy } from '#lib/review/fieldCopy.svelte.ts';
	import { pageStore } from '#lib/stores/pageData.svelte.ts';

	let { pageData }: { pageData?: { id?: string } | null } = $props();

	let liveRecord = $derived(fieldCopy.liveRow(pageData?.id));

	// ---- Your changes ------------------------------------------------------
	//
	// What the reviewer did to the copy on this page: the newest saved edit per
	// field, and anything typed and not saved yet. Named by the new wording,
	// which is what the reviewer will recognise; a field id would mean nothing.
	const excerpt = (text: string) => {
		const flat = text.replace(/\s+/g, ' ').trim();
		return flat.length > 70 ? `${flat.slice(0, 69).trimEnd()}…` : flat;
	};

	const log = $derived.by(() => {
		const id = liveRecord?.id;
		if (!id || !pageData?.id) return [];
		const unsaved = pageStore.unsavedChangesOn(pageData.id);
		const pending = new Set(unsaved.map((c) => c.fieldId));
		const saved = [...fieldCopy.savedEditsOn(pageData.id).values()]
			.filter((e) => !pending.has(e.field_id))
			.map((e) => ({
				key: `s:${e.field_id}`,
				fieldId: e.field_id,
				saved: true,
				text: excerpt(e.new_content)
			}));
		return [
			...saved,
			...unsaved.map((c) => ({
				key: `u:${c.fieldId}`,
				fieldId: c.fieldId,
				saved: false,
				text: excerpt(c.value)
			}))
		];
	});
</script>

<section
	class="m-4 mt-0 overflow-hidden rounded-xl bg-white shadow-[0_0_0_1px_var(--color-sfds-grey-l2)]"
	aria-labelledby="your-changes"
>
	<h3 id="your-changes" class="flex min-h-11 items-center px-3.5 font-semibold">
		Your changes{log.length > 0 ? ` (${log.length})` : ''}
	</h3>
	{#if log.length > 0}
		<ul>
			{#each log as entry (entry.key)}
				<li
					class="flex min-h-11 items-center gap-2.5 border-t border-sfds-grey-l2 px-3.5 py-2 text-sm"
				>
					<span
						class="flex size-[1.375rem] flex-none items-center justify-center rounded-full {entry.saved
							? 'bg-sfds-green-l1 text-sfds-green'
							: 'bg-sfds-grey-l2 text-sfds-slate-l3'}"
						aria-hidden="true"
					>
						{#if entry.saved}<Check class="size-3.5" />{:else}<Minus class="size-3.5" />{/if}
					</span>
					<!-- The entry is the way to its field: the list named a change by
						     its new wording and left the reviewer to find it on the page. -->
					<button
						type="button"
						class="min-w-0 flex-1 text-left underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sfds-black"
						title="Show on page"
						onclick={() => pageStore.highlightTarget('field', entry.fieldId)}
					>
						<span class="sr-only">{entry.saved ? 'Saved edit:' : 'Not saved yet:'}</span>
						{entry.text}
						<span class="sr-only">. Show on page.</span>
						{#if !entry.saved}
							<span class="block text-xs text-sfds-slate-l3" aria-hidden="true">Not saved yet</span>
						{/if}
					</button>
				</li>
			{/each}
		</ul>
	{:else}
		<p class="px-3.5 pb-3.5 text-sm text-sfds-slate-l3">Nothing changed on this page yet.</p>
	{/if}
</section>
