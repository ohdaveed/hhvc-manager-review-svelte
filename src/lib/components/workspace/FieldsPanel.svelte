<script lang="ts">
	import { tick } from 'svelte';
	/**
	 * The Fields tab: what the reviewer does with a selection.
	 *
	 * This is where `ActionBar` went. The bar could only ever hold one field,
	 * because it was handed a captured `{name, content, update}`; the panel holds
	 * a list of ids and resolves each one against the live corpus when it renders
	 * or writes. A selection that no longer names a live field resolves to
	 * `null` and is reported as stale rather than written to.
	 */
	import { Button } from '#lib/components/ui/button/index.js';
	import { Separator } from '#lib/components/ui/separator/index.js';
	import PencilLine from '@lucide/svelte/icons/pencil-line';
	import { resolveFields } from '#lib/corpus/fieldResolver.ts';
	import { isLabelField } from '#lib/corpus/fieldKind.ts';
	import { pageStore } from '#lib/stores/pageData.svelte.ts';
	import { unsavedChange } from '#lib/review/unsavedChange.svelte.ts';
	import { sessionStore } from '#lib/stores/session.svelte.ts';
	import { resolve } from '$app/paths';
	import FieldAssistantSection from './FieldAssistantSection.svelte';
	import FieldSuggestions from './FieldSuggestions.svelte';
	import OtherUnsavedChanges from './OtherUnsavedChanges.svelte';
	import SelectedFieldsList from './SelectedFieldsList.svelte';
	import YourChanges from './YourChanges.svelte';

	let { pageData, livePageId }: { pageData: unknown; livePageId?: string } = $props();
	const uid = $props.id();

	function partitionSelection(resolved: ReturnType<typeof resolveFields>, selectedIds: string[]) {
		const resolvedIds = new Set(resolved.map((s) => s.fieldId));
		const stale: string[] = [];
		for (const id of selectedIds) {
			if (!resolvedIds.has(id)) stale.push(id);
		}
		const unverified: typeof resolved = [];
		for (const s of resolved) {
			if (s.field.unverified) unverified.push(s);
		}
		return { stale, unverified };
	}

	function countCardStatuses(list: ReturnType<typeof pageStore.suggestionsFor>) {
		let pending = 0;
		let decided = 0;
		for (const [, s] of list) {
			if (s.status === 'pending') pending++;
			else if (s.status === 'accepted' || s.status === 'rejected') decided++;
		}
		return { pending, decided };
	}

	function unsavedOtherThanSelected(unsaved: ReturnType<typeof pageStore.unsavedChangesOn>) {
		const out: typeof unsaved = [];
		for (const d of unsaved) {
			if (!pageStore.isSelected(d.fieldId)) out.push(d);
		}
		return out;
	}

	function fieldLabelFor(id: string) {
		return resolveFields(pageData as never, [id])[0]?.field.name ?? id;
	}

	const selected = $derived(resolveFields(pageData as never, pageStore.selectedFieldIds));
	// The prose presets need some running copy to work on; names, links and
	// labels alone get only the instruction box.
	const prosePresets = $derived(selected.some(({ fieldId }) => !isLabelField(fieldId)));
	const selectionParts = $derived(partitionSelection(selected, pageStore.selectedFieldIds));

	// Ids that no longer resolve: the corpus changed shape, or the reviewer
	// navigated. Reported rather than silently dropped, because a rewrite the
	// reviewer accepted for a field that is not there is work lost without a
	// message.
	const stale = $derived(selectionParts.stale);

	const unverified = $derived(selectionParts.unverified);

	/** This page's routable id -- the identity every suggestion is scoped by. */
	const pageId = $derived((pageData as { id?: string } | undefined)?.id);

	/** Only this page's cards. A card for another page has no badge to point at. */
	const cards = $derived(pageStore.suggestionsFor(pageId));
	const cardCounts = $derived(countCardStatuses(cards));

	/** What `Save N changes` commits: typed or accepted, on this page. */
	const unsavedHere = $derived(pageStore.unsavedChangesOn(pageId).length);

	/** Unsaved changes on this page whose field is not selected: kept, so listed. */
	const otherUnsavedChanges = $derived(
		unsavedOtherThanSelected(pageStore.unsavedChangesOn(pageId))
	);
	const changesElsewhere = $derived(pageStore.unsavedChangesElsewhere(pageId));

	// What the reviewer does to a field -- type, cancel, save, accept, reject,
	// undo, ask the assistant -- is `unsavedChange`'s to decide
	// (`#lib/review/unsavedChange.ts`). The panel says which page and which row.
	const errorFor = (fieldId: string) => unsavedChange.errorOf(pageId, fieldId);
	const isSavingChange = (fieldId: string) => unsavedChange.isSaving(pageId, fieldId);
	const typeChange = (fieldId: string, value: string) => unsavedChange.type(pageId, fieldId, value);
	const cancelChange = (fieldId: string) => unsavedChange.cancel(pageId, fieldId);
	const saveChange = (fieldId: string) => unsavedChange.save(pageId, fieldId, livePageId);
	// The page and its live row are read here, once: the panel is not remounted
	// on navigation, and `saveAll` keeps to the page it was started on.
	const saveAll = () => unsavedChange.saveAll(pageId, livePageId);

	/** The selection as the assistant is asked about it, resolved now. */
	const assistantRequest = () => ({
		pageId,
		fields: selected.map(({ fieldId, field }) => ({
			fieldId,
			name: field.name,
			value: field.value
		})),
		pageOnScreen: () => pageId
	});
	let suggestionsEl = $state<HTMLElement | null>(null);

	/**
	 * After a rewrite, bring its result into view and put focus on it: the
	 * Suggestions block renders below the fold, so a finished rewrite (or its
	 * error) otherwise looked like nothing had happened. Scrolls the panel's
	 * own scroller by offset, not `scrollIntoView`, which can scroll the whole
	 * app shell (see WalkthroughDrawer's note 3).
	 */
	async function revealSuggestions() {
		await tick();
		const el = suggestionsEl;
		if (!el) return;
		let box = el.parentElement;
		while (box && !/(auto|scroll)/.test(getComputedStyle(box).overflowY)) box = box.parentElement;
		if (box) box.scrollTop += el.getBoundingClientRect().top - box.getBoundingClientRect().top - 12;
		el.focus({ preventScroll: true });
	}

	const rewrite = async (instruction: string) => {
		await unsavedChange.rewrite({ ...assistantRequest(), instruction });
		// A rejected instruction is reported beside the button, not below.
		if (!unsavedChange.instructionError) await revealSuggestions();
	};
	const recommend = () => unsavedChange.recommend(assistantRequest());

	function onChangeKeydown(e: KeyboardEvent, fieldId: string) {
		if (e.isComposing) return;
		if (e.key === 'Enter') {
			e.preventDefault();
			if (pageStore.hasUnsavedChange(pageId, fieldId)) saveChange(fieldId);
		} else if (e.key === 'Escape' && pageStore.getChange(pageId, fieldId)) {
			// Stopped here: Esc on a field with an unsaved change means "undo my typing",
			// and nothing around the panel should also act on it.
			e.preventDefault();
			e.stopPropagation();
			cancelChange(fieldId);
		}
	}
</script>

<div class="flex h-full min-h-0 flex-col">
	<!-- Bottom padding the height of the save bar, so the last control (the
	     Rewrite button) can always scroll fully clear of the panel's edge. -->
	<div class="min-h-0 flex-1 scroll-pb-16 overflow-y-auto pb-16">
		<!-- Typing is never thrown away by moving the selection. Edits whose field
		     is no longer selected wait here, still on the mockup, until they are
		     saved or discarded. -->
		{#if otherUnsavedChanges.length > 0}
			<OtherUnsavedChanges
				{uid}
				changes={otherUnsavedChanges}
				{pageData}
				{errorFor}
				{isSavingChange}
				onCancel={cancelChange}
				onSave={saveChange}
			/>
		{/if}
		{#if changesElsewhere > 0}
			<p class="mx-5 mt-3 text-xs leading-[1.0625rem] text-sfds-slate-l3" role="status">
				{changesElsewhere} unsaved {changesElsewhere === 1 ? 'change is' : 'changes are'} waiting on other
				pages. They are still there when you go back.
			</p>
		{/if}
		{#if selected.length === 0}
			<!-- Below 1024px this panel is a sheet over the page, so it has to be
			     closed first; beside the page it does not. -->
			<!-- The way into the AI rewrite, so it says how: nothing on screen
			     otherwise tells a reviewer that clicking the page's copy is it.
			     Focusable, as "Edit with AI" lands here with nothing selected. -->
			<section
				id="fields-empty"
				tabindex="-1"
				aria-labelledby="fields-empty-title"
				class="m-4 rounded-lg border border-dashed border-sfds-action/50 bg-sfds-blue-l1/40 p-4 focus:outline-2 focus:outline-sfds-action"
			>
				<h3 id="fields-empty-title" class="flex items-center gap-2 text-sm font-semibold">
					<PencilLine class="size-4 flex-none text-sfds-action" aria-hidden="true" />
					Choose the copy to edit
				</h3>
				<p class="mt-1.5 text-xs leading-5 text-sfds-black">
					<span class="lg:hidden">
						Close this panel, then tap a heading, paragraph or bullet on the page.
					</span><span class="hidden lg:inline">
						Click a heading, paragraph or bullet on the page. Shift-click to add more.
					</span>
					Then type your own wording, or ask the assistant to rewrite it in plain language or shorter.
				</p>
			</section>
			<YourChanges pageData={{ id: pageId }} />
		{:else}
			<Separator />
			<SelectedFieldsList
				{uid}
				{pageId}
				{selected}
				{errorFor}
				{isSavingChange}
				onType={typeChange}
				onCancel={cancelChange}
				onSave={saveChange}
				onKeydown={onChangeKeydown}
			/>

			{#if stale.length > 0}
				<p
					class="mx-5 rounded-[4px] border-l-2 border-sfds-red bg-sfds-red-l1 px-3 py-2 text-xs text-sfds-red"
				>
					{stale.length}
					{stale.length === 1 ? 'selection is' : 'selections are'} no longer on this page and will be
					ignored.
				</p>
			{/if}

			{#if unverified.length > 0}
				<div
					class="mx-5 mt-3 rounded-[4px] border-l-2 border-sfds-amber bg-sfds-amber-l1 px-3 py-2"
				>
					<p class="text-xs font-bold tracking-[0.06em] text-sfds-amber uppercase">
						Unverified copy
					</p>
					<p class="mt-1 text-xs leading-[1.0625rem] text-sfds-black">
						{unverified.length}
						{unverified.length === 1 ? 'field has' : 'fields have'} no confirmed source. HHVC has to confirm
						the facts before this ships, whatever the wording.
					</p>
					<ul class="mt-1.5 list-disc space-y-0.5 pl-4 text-xs text-sfds-black">
						{#each unverified as { fieldId, field } (fieldId)}
							<li>{field.name}{field.unverifiedReason ? `: ${field.unverifiedReason}` : ''}</li>
						{/each}
					</ul>
				</div>
			{/if}

			<FieldAssistantSection
				selectedCount={selected.length}
				{prosePresets}
				onRecommend={recommend}
				onRewrite={rewrite}
			/>

			{#if cards.length > 0}
				<FieldSuggestions {pageId} {cards} {cardCounts} {fieldLabelFor} bind:suggestionsEl />
			{/if}
		{/if}
	</div>

	<!-- Footer. `Save N changes` counts this page's UNSAVED CHANGES -- typed or
	     accepted -- not selected fields: they look alike and are routinely
	     different numbers. Changes on other pages are named at the top of the
	     panel, not counted here: this button cannot save them. -->
	<!-- Only when there is something to save: an unsaved change on this page, a
	     save running or its error. A selection alone is not enough: the bar
	     then read a disabled "No changes to save" and took 57px from a panel
	     that ran out of height at 1280x800 (audit, 2026-12-01). Changes on
	     OTHER pages are named at the top of the panel; this button cannot save
	     them. -->
	{#if unsavedHere > 0 || unsavedChange.savingAll || unsavedChange.saveAllError}
		<div class="flex-none border-t px-5 py-3">
			{#if unsavedChange.saveAllError}
				<p class="mb-2 text-xs leading-[1.0625rem] text-sfds-amber" role="status">
					{unsavedChange.saveAllError}
				</p>
			{/if}
			{#if sessionStore.knownSignedOut}
				<p class="mb-2 text-xs leading-[1.0625rem] text-sfds-slate-l3">
					<a
						href={resolve('/login')}
						class="font-semibold text-sfds-action underline underline-offset-2"
					>
						Sign in
					</a> to save changes
				</p>
			{/if}
			{#if unsavedHere > 0 || unsavedChange.savingAll}
				<!-- Disabled keeps its label legible: the default 50% opacity left
			     white-on-blue text well under 4.5:1. -->
				<Button
					class="w-full disabled:bg-muted disabled:text-sfds-slate-l3 disabled:opacity-100"
					disabled={unsavedChange.savingAll || sessionStore.knownSignedOut}
					onclick={saveAll}
				>
					{unsavedChange.savingAll
						? 'Saving…'
						: `Save ${unsavedHere} ${unsavedHere === 1 ? 'change' : 'changes'}`}
				</Button>
			{/if}
		</div>
	{/if}
</div>
