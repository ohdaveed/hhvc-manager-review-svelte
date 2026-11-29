<script lang="ts">
	/**
	 * The Fields tab: what the reviewer does with a selection.
	 *
	 * This is where `ActionBar` went. The bar could only ever hold one field,
	 * because it was handed a captured `{name, content, update}`; the panel holds
	 * a list of ids and resolves each one against the live corpus when it renders
	 * or writes. A selection that no longer names a live field resolves to
	 * `null` and is reported as stale rather than written to.
	 */
	import { Button } from '$lib/components/ui/button/index.js';
	import { Separator } from '$lib/components/ui/separator/index.js';
	import { Switch } from '$lib/components/ui/switch/index.js';
	import { Textarea } from '$lib/components/ui/textarea/index.js';
	import { outlineContext, pagePlacements } from '$lib/karl/outlineContext';
	import { buildReadinessSummary, type ReadinessBadge } from '$lib/karl/readinessRows';
	import { resolveFields } from '$lib/corpus/fieldResolver';
	import { pageStore } from '$lib/stores/pageData.svelte';
	import { fieldCopy } from '$lib/review/fieldCopy.svelte';
	import { unsavedChange } from '$lib/review/unsavedChange.svelte';
	import { MAX_INSTRUCTION_CHARS } from '$lib/review/unsavedChange';
	import { sessionStore } from '$lib/stores/session.svelte';
	import { resolve } from '$app/paths';

	let {
		pageData,
		livePageId,
		karlViews = true
	}: { pageData: unknown; livePageId?: string; karlViews?: boolean } = $props();
	const uid = $props.id();

	const outline = outlineContext();
	const readiness = $derived(
		buildReadinessSummary(pageData as never, pagePlacements(outline, pageData as never), {
			isDraft: !karlViews
		})
	);

	const BADGE_CLASSES: Record<ReadinessBadge, string> = {
		populated: 'bg-sfds-green-l1 text-sfds-green',
		'ai-drafted': 'bg-sfds-blue-l1 text-sfds-action',
		mapped: 'bg-sfds-blue-l1 text-sfds-slate-l3',
		'needs-fix': 'bg-sfds-amber-l1 text-sfds-amber',
		unconfirmed: 'bg-muted text-sfds-slate-l3',
		unmapped: 'bg-muted text-sfds-slate-l3'
	};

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

	const selected = $derived(resolveFields(pageData as never, pageStore.selectedFieldIds));

	// Ids that no longer resolve: the corpus changed shape, or the reviewer
	// navigated. Reported rather than silently dropped, because a rewrite the
	// reviewer accepted for a field that is not there is work lost without a
	// message.
	const stale = $derived(
		pageStore.selectedFieldIds.filter((id) => !selected.some((s) => s.fieldId === id))
	);

	const unverified = $derived(selected.filter((s) => s.field.unverified));

	/** This page's routable id -- the identity every suggestion is scoped by. */
	const pageId = $derived((pageData as { id?: string } | undefined)?.id);

	/** Only this page's cards. A card for another page has no badge to point at. */
	const cards = $derived(pageStore.suggestionsFor(pageId));

	/** What `Save N changes` commits: typed or accepted, on this page. */
	const unsavedHere = $derived(pageStore.unsavedChangesOn(pageId).length);
	const pendingCount = $derived(cards.filter(([, s]) => s.status === 'pending').length);
	/** Decided but not yet committed -- exactly the set `Undo all` can reverse. */
	const decidedCount = $derived(
		cards.filter(([, s]) => s.status === 'accepted' || s.status === 'rejected').length
	);

	/** Unsaved changes on this page whose field is not selected: kept, so listed. */
	const otherUnsavedChanges = $derived(
		pageStore.unsavedChangesOn(pageId).filter((d) => !pageStore.isSelected(d.fieldId))
	);
	const changesElsewhere = $derived(pageStore.unsavedChangesElsewhere(pageId));

	// What the reviewer does to a field -- type, cancel, save, accept, reject,
	// undo, ask the assistant -- is `unsavedChange`'s to decide
	// (`$lib/review/unsavedChange`). The panel says which page and which row.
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
	const rewrite = (instruction: string) =>
		unsavedChange.rewrite({ ...assistantRequest(), instruction });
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
	<div class="min-h-0 flex-1 overflow-y-auto">
		<!-- Karl Readiness card -->
		<section class="p-4" aria-labelledby="{uid}-karl-readiness">
			<div class="overflow-hidden rounded-lg border border-border bg-background">
				<div class="px-4 pt-3.5 pb-3">
					<h2 id="{uid}-karl-readiness" class="text-sm font-semibold text-sfds-black">
						Karl Readiness
					</h2>
					{#if karlViews}
						<label
							class="mt-2.5 flex items-center gap-2.5 text-xs font-medium text-sfds-black max-lg:min-h-11"
						>
							<Switch
								checked={pageStore.karlOutline}
								onCheckedChange={(on: boolean) => pageStore.setKarlOutline(on)}
							/>
							Show Karl fields
						</label>
					{:else}
						<p class="mt-1.5 text-xs text-sfds-slate-l3">
							Draft page — Karl mapping applies once saved to the corpus.
						</p>
					{/if}
				</div>

				<div
					class="border-y border-border bg-muted/40 px-4 py-2 text-xs font-medium text-sfds-slate-l3"
				>
					{readiness.inKarlCount} of {readiness.totalCount}
					{readiness.unit} in Karl
				</div>

				{#if readiness.rows.length > 0}
					<ul class="divide-y divide-border" aria-label="Karl readiness items">
						{#each readiness.rows as row (row.id)}
							<li class="flex items-center justify-between gap-3 px-4 py-2.5">
								<div class="min-w-0">
									<p class="truncate text-[0.8125rem] font-medium text-sfds-black">
										{row.label}
									</p>
									<span
										class="mt-1 inline-flex items-center rounded-full px-2 py-0.5 text-[0.6875rem] font-semibold {BADGE_CLASSES[
											row.badge
										]}"
									>
										{row.badgeLabel}
									</span>
								</div>
								<Button
									variant="outline"
									size="sm"
									class="h-7 flex-none px-2.5 text-xs"
									aria-label="Highlight {row.label} on page"
									onclick={() => pageStore.highlightTarget(row.highlightKind, row.highlightTarget)}
								>
									Highlight
								</Button>
							</li>
						{/each}
					</ul>
				{/if}
			</div>

			{#if karlViews}
				<div class="mt-3 grid grid-cols-2 gap-2">
					<Button
						variant="outline"
						size="sm"
						class="h-8 text-xs max-lg:min-h-11"
						onclick={() => pageStore.enterWalkthrough()}
					>
						Start walkthrough
					</Button>
					<Button
						variant="outline"
						size="sm"
						class="h-8 text-xs max-lg:min-h-11"
						aria-pressed={pageStore.mode === 'blueprint'}
						onclick={() =>
							pageStore.mode === 'blueprint' ? pageStore.showReview() : pageStore.showBlueprint()}
					>
						Build in Karl
					</Button>
				</div>
			{/if}
		</section>

		<!-- Typing is never thrown away by moving the selection. Edits whose field
		     is no longer selected wait here, still on the mockup, until they are
		     saved or discarded. -->
		{#if otherUnsavedChanges.length > 0}
			<section
				class="mx-5 mt-4 rounded-[4px] border-l-2 border-sfds-amber bg-sfds-amber-l1 px-3 py-2"
				aria-labelledby="{uid}-waiting"
			>
				<h3
					id="{uid}-waiting"
					class="text-xs font-bold tracking-[0.06em] text-sfds-black uppercase"
				>
					{otherUnsavedChanges.length} unsaved {otherUnsavedChanges.length === 1
						? 'change'
						: 'changes'}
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
									onclick={() => cancelChange(change.fieldId)}>Discard</Button
								>
								<Button
									size="sm"
									class="h-7 px-2 text-xs"
									aria-label="Save the change to {name}"
									disabled={isSavingChange(change.fieldId)}
									onclick={() => saveChange(change.fieldId)}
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
		{#if selected.length === 0}
			<p class="px-4 pb-4 text-xs leading-5 text-sfds-slate-l3">
				Click any piece of copy on the mockup to edit or rewrite it.
			</p>
		{:else}
			<Separator />
			<!-- Selection header -->
			<div class="flex items-center justify-between gap-2 border-b px-5 py-3">
				<span class="text-[0.8125rem] font-semibold text-sfds-black">
					{selected.length}
					{selected.length === 1 ? 'field' : 'fields'} selected
				</span>
				<Button
					variant="ghost"
					size="sm"
					class="h-7 px-2"
					onclick={() => pageStore.clearSelection()}
				>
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
							oninput={(e) => typeChange(fieldId, e.currentTarget.value)}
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
						{#if !dirty && pageId && fieldCopy.statusOf(pageId, fieldId).status === 'expired'}
							<div
								class="mt-1.5 rounded-[4px] border border-sfds-amber bg-sfds-amber-l1 px-2 py-1.5 text-xs leading-[1.0625rem] text-sfds-black"
								role="group"
								aria-label="Expired wording for {field.name}"
							>
								<p>
									<span class="font-semibold">Expired.</span> The base copy changed after this wording
									was saved.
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
									onclick={() => cancelChange(fieldId)}>Cancel</Button
								>
								<Button
									size="sm"
									class="h-7 px-2 text-xs"
									aria-label="Save the change to {field.name}"
									disabled={isSavingChange(fieldId)}
									onclick={() => saveChange(fieldId)}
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
							<li>{field.name}{field.unverifiedReason ? ` — ${field.unverifiedReason}` : ''}</li>
						{/each}
					</ul>
				</div>
			{/if}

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
						onclick={recommend}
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
							disabled={unsavedChange.rewriting}
							onclick={() => rewrite(preset.instruction)}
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
					class="mt-2 h-8 w-full text-xs"
					disabled={unsavedChange.rewriting || pageStore.rewriteInstruction.trim() === ''}
					onclick={() => rewrite(pageStore.rewriteInstruction.trim())}
				>
					{unsavedChange.rewriting
						? 'Rewriting…'
						: `Rewrite ${selected.length} ${selected.length === 1 ? 'field' : 'fields'}`}
				</Button>
			</section>

			<!-- Suggestions -->
			{#if cards.length > 0}
				<section class="mt-5" aria-label="Suggestions">
					<div class="flex items-center justify-between px-5">
						<span class="text-xs font-bold tracking-[0.06em] text-sfds-black uppercase">
							Suggestions
						</span>
						<span class="flex gap-1">
							<!-- Shown whenever anything is decided, including when NOTHING is
							     pending: `Accept all` is one click that decides every card, and
							     leaving it one-way is the same trap as a one-way Accept, just
							     easier to trigger by accident. -->
							{#if decidedCount > 0}
								<Button
									variant="ghost"
									size="sm"
									class="h-7 px-2 text-xs"
									onclick={() => unsavedChange.undoAll(pageId)}>Undo all</Button
								>
							{/if}
							{#if pendingCount > 0}
								<Button
									variant="ghost"
									size="sm"
									class="h-7 px-2 text-xs"
									onclick={() => unsavedChange.rejectAll(pageId)}>Reject all</Button
								>
								<Button
									variant="ghost"
									size="sm"
									class="h-7 px-2 text-xs text-sfds-action"
									onclick={() => unsavedChange.acceptAll(pageId)}>Accept all</Button
								>
							{/if}
						</span>
					</div>

					<ul class="mt-2 space-y-2 px-5 pb-4">
						{#each cards as [fieldId, suggestion] (fieldId)}
							{@const badge = pageStore.badgeNumber(fieldId)}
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
										{resolveFields(pageData as never, [fieldId])[0]?.field.name ?? fieldId}
									</span>
									{#if suggestion.status === 'accepted'}
										<span class="text-[0.6875rem] font-bold text-sfds-green uppercase"
											>Accepted</span
										>
									{:else if suggestion.status === 'rejected'}
										<span class="text-[0.6875rem] font-bold text-sfds-slate-l3 uppercase"
											>Rejected</span
										>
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
											onclick={() => unsavedChange.reject(fieldId)}>Reject</Button
										>
										<Button
											size="sm"
											class="h-7 px-2 text-xs"
											disabled={pageStore.hasUnsavedChange(pageId, fieldId)}
											title={pageStore.hasUnsavedChange(pageId, fieldId)
												? 'Save or cancel your unsaved change to this field first'
												: undefined}
											onclick={() => unsavedChange.accept(fieldId)}>Accept</Button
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
											onclick={() => unsavedChange.undo(fieldId)}>Undo</Button
										>
									</div>
								{/if}
							</li>
						{/each}
					</ul>
				</section>
			{/if}
		{/if}
	</div>

	<!-- Footer. `Save N changes` counts this page's UNSAVED CHANGES -- typed or
	     accepted -- not selected fields: they look alike and are routinely
	     different numbers. Changes on other pages are named at the top of the
	     panel, not counted here: this button cannot save them. -->
	<!-- Only when there is something in play: a selection, an unsaved change on
	     this page, a save running or its error. With none, the panel's own
	     empty state already says what to do, and a permanent disabled "No
	     changes to save" bar was the loudest thing on it. Changes on OTHER pages
	     are named at the top of the panel; this button cannot save them. -->
	{#if selected.length > 0 || unsavedHere > 0 || unsavedChange.savingAll || unsavedChange.saveAllError}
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
						class="font-semibold text-sfds-action underline underline-offset-2">Sign in</a
					> to save changes
				</p>
			{/if}
			<!-- Disabled keeps its label legible: the default 50% opacity left
		     white-on-blue text well under 4.5:1. -->
			<Button
				class="w-full disabled:bg-muted disabled:text-sfds-slate-l3 disabled:opacity-100"
				disabled={unsavedHere === 0 || unsavedChange.savingAll || sessionStore.knownSignedOut}
				onclick={saveAll}
			>
				<!-- "Save 0 changes" named an action that cannot happen; at zero the
			     disabled button says why it is disabled instead. -->
				{unsavedChange.savingAll
					? 'Saving…'
					: unsavedHere === 0
						? 'No changes to save'
						: `Save ${unsavedHere} ${unsavedHere === 1 ? 'change' : 'changes'}`}
			</Button>
		</div>
	{/if}
</div>
