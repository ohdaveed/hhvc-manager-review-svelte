<script lang="ts">
	import { review } from '#lib/review/review.svelte.ts';
	import * as ToggleGroup from '#lib/components/ui/toggle-group/index.js';
	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';
	import {
		DECISION_KEYS,
		NEXT_UNDECIDED_KEY,
		decisionFor,
		isPlainKey
	} from '#lib/review/shortcuts.ts';
	import { reviewHrefFor } from '#lib/corpus/draftPath.ts';
	import { draftsStore } from '#lib/stores/draftPages.ts';
	import { pageTitleFor } from '#lib/corpus/pageTitle.ts';
	import { fieldCopy } from '#lib/review/fieldCopy.svelte.ts';
	import { pageStore } from '#lib/stores/pageData.svelte.ts';
	import { sessionStore } from '#lib/stores/session.svelte.ts';
	import { STATUS_LABELS } from '#lib/review/statusLabels.ts';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Ban, Check, PencilLine } from '@lucide/svelte';
	import { PLACEMENT_LABELS } from '#lib/karl/placement.ts';
	import NoteSection from './NoteSection.svelte';
	import { addPageToReview, updatePageStatus, pagesStore } from '#lib/stores/reviewState.ts';

	type Decision = 'needs-review' | 'approved' | 'blocked' | 'revise';

	let {
		pageData,
		karlReadiness = null,
		onDecided,
		onWriteFeedback,
		onShowKarl
	}: {
		pageData?: { id?: string } | null;
		/** The Karl outline's summary for this page. */
		karlReadiness?: string | null;
		/** A decision was saved. The workspace opens the Karl tab on an approval. */
		onDecided?: (status: Decision) => void;
		/** The page is being sent back with no feedback yet: the Note section opens. */
		onWriteFeedback?: () => void;
		/**
		 * Open the Karl tab, whose readiness list names each item the summary
		 * counts. Absent while that tab is already open.
		 */
		onShowKarl?: () => void;
	} = $props();

	// What a decision is being made over. PRODUCT.md: a review succeeds when
	// the Karl builder never has to go back to the manager, so Approve should
	// not be pressed blind to the page's Karl outline or to edits still in
	// flight. The Karl outline is shown, not enforced; unsaved edits now lock
	// the control (below), because a decision over copy that is not saved is a
	// decision about a page that does not exist yet.
	const unsavedHere = $derived(pageData?.id ? pageStore.unsavedChangesOn(pageData.id).length : 0);
	// Deciding is off while the page has unsaved changes and while presenting:
	// the footer said "save or discard before deciding" and left the buttons
	// live, and a key pressed while showing the manager a page could record a
	// decision mid-demo (critique, 2026-12-01).
	const locked = $derived(unsavedHere > 0 || pageStore.presenting);
	const expiredHere = $derived(
		pageData?.id ? Object.keys(fieldCopy.staleEditsOn(pageData.id).expired).length : 0
	);
	// "3 sections go into Karl." says nothing to act on, so the line shows only
	// when the summary names something that needs attention.
	const karlProblem = $derived(
		!!karlReadiness &&
			(['needs-fix', 'unconfirmed', 'unplaced'] as const).some((s) =>
				PLACEMENT_LABELS[s].counted.some((w) => karlReadiness.includes(w))
			)
	);
	const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

	// Where the button under the decision goes. Only meaningful once a review
	// has loaded: with no live rows (signed out) there is nothing to move on to.
	// `review.nextUndecided` covers undecided rows first, then pages not yet in
	// the review, and never names a retired page's row, whose link would 404.
	// So with a live record and no next path, no page is left unreviewed either.
	const nextPath = $derived(pageData?.id ? review.nextUndecided(pageData.id) : undefined);
	const nextTitle = $derived(
		nextPath ? pageTitleFor(nextPath, pageStore.pages, $draftsStore, 'empty') : ''
	);

	// Find the live record in the store matching the static corpus id
	let liveRecord = $derived(fieldCopy.liveRow(pageData?.id));

	// A corpus page with no row can be added to the review from here, as from
	// the queue's "Not in the review yet" list. `review.unreviewed` is exactly
	// those pages: never a draft (its row is made with it) and never a retired
	// row. The decision controls come alive once the row lands in the store.
	const addable = $derived(pageData?.id ? review.unreviewed.includes(pageData.id) : false);
	let adding = $state(false);
	let addFailed = $state(false);
	$effect(() => {
		void pageData?.id;
		addFailed = false;
	});
	async function addToReview() {
		if (adding || !pageData?.id) return;
		adding = true;
		addFailed = false;
		addFailed = !(await addPageToReview(pageData.id));
		adding = false;
	}

	// `tone` is the FILLED selected state: a faint ring was the only cue once,
	// and in a ~380px panel it was easy to miss. The fills are the SFDS status
	// triplets the pills, the progress bar and DESIGN.md use, so a status is one
	// colour everywhere. Unselected, all three read alike; a red "Blocked" at
	// rest looked like an error. White text on each fill, measured 2026-11-26:
	// green 5.4, amber 5.7, red 6.4. The hover override keeps the outline
	// variant's `hover:bg-muted` from washing out the selected item.
	//
	// THREE options, and pressing the selected one again CLEARS the decision.
	// History, because this has been wrong before: with three pills and no
	// handler for the deselect, clicking Approve twice put every pill in
	// `data-state="off"`, sent NO write, and left the queue row under
	// "Approved" -- the control said "no decision" while the database said
	// approved. A fourth "Undecided" pill fixed that; this keeps the fix
	// without the pill, by making the deselect a real write of `needs-review`
	// (see `handleDecision`). Undecided is then what the control shows when
	// nothing is pressed, which is what it is.
	//
	// The LABELS are `STATUS_LABELS[].label`, shared with the queue and the
	// landing page. `tone` stays here: it is this control's selected fill, not
	// the badge colour (white on a solid fill, where a badge is a solid
	// foreground on a tint).
	// `rest` is the unselected cell's text: the status colour on white,
	// measured 2026-12-01 at green 5.4:1, amber 5.7:1, red 6.4:1.
	/**
	 * The letter that records a status with Shift, read from `DECISION_KEYS` so
	 * the hint on a cell cannot drift from the key that actually works.
	 */
	function keyFor(status: Decision): string {
		const letter = Object.keys(DECISION_KEYS).find((k) => DECISION_KEYS[k] === status);
		return letter ? letter.toUpperCase() : '';
	}

	type DecisionOption = { value: Decision; tone: string; rest: string; glyph: typeof Check };
	const decisions = (
		[
			{
				value: 'approved',
				tone: 'data-[state=on]:bg-sfds-green data-[state=on]:hover:bg-sfds-green',
				rest: 'text-sfds-green',
				glyph: Check
			},
			{
				value: 'revise',
				tone: 'data-[state=on]:bg-sfds-amber data-[state=on]:hover:bg-sfds-amber',
				rest: 'text-sfds-amber',
				glyph: PencilLine
			},
			{
				value: 'blocked',
				tone: 'data-[state=on]:bg-sfds-red data-[state=on]:hover:bg-sfds-red',
				rest: 'text-sfds-red',
				glyph: Ban
			}
		] satisfies DecisionOption[]
	).map((d) => ({ ...d, label: STATUS_LABELS[d.value].label, key: keyFor(d.value) }));

	/** What the control should show for the stored row: Undecided presses nothing. */
	const stored = () =>
		liveRecord?.status && liveRecord.status !== 'needs-review' ? liveRecord.status : '';

	// The RENDERED decision, kept in step with the stored row.
	//
	// `bind:value` is what makes the group controlled. Handed a one-way
	// `value={...}` the bits-ui primitive keeps its own copy once the reviewer
	// clicks, and no later render can correct it.
	let decision = $state('');
	let syncedFrom = $state<string | undefined>(undefined);
	$effect(() => {
		// Keyed on id AND status so a rollback (which restores the old status
		// on the same row) re-syncs, not just a navigation to another page.
		const key = `${liveRecord?.id ?? ''}:${liveRecord?.status ?? ''}`;
		if (key !== syncedFrom) {
			syncedFrom = key;
			decision = stored();
		}
	});

	let decisionError = $state(false);
	// Proof the write landed. Before this the only signs were the fill
	// changing and the queue row moving -- possibly out of view -- for the
	// one action whose output is which pages may publish. Cleared on page
	// change, and shown only while it still matches the stored status, so a
	// realtime change from elsewhere cannot leave a stale receipt behind.
	// `previous` is what Undo restores: clearing a decision used to drop it to
	// Undecided, and a wrong press had no way back to what was there before.
	// An undo's own receipt carries none, so Undo never ping-pongs.
	let receipt = $state<{ status: Decision; at: string; previous?: Decision } | null>(null);

	let lastRecordId = $state<string | undefined>(undefined);
	$effect(() => {
		const id = liveRecord?.id;
		if (id !== lastRecordId) {
			lastRecordId = id;
			receipt = null;
			decisionError = false;
		}
	});

	const handleDecision = async (status: string, { undo = false } = {}) => {
		// No row to write to (signed out, or no review record), or deciding is
		// locked. The controls are disabled then, but never let the bound value
		// show a choice that was not written.
		if (!liveRecord || (locked && !undo)) {
			decision = stored();
			return;
		}
		// Pressing the selected item again emits ''. That clears the decision:
		// a real write of `needs-review`, never a control left showing nothing
		// over a row that still says approved.
		const next = (status || 'needs-review') as Decision;
		if (next === liveRecord.status) return;
		decisionError = false;
		receipt = null;
		const recordId = liveRecord.id;
		const previous = liveRecord.status as Decision;
		const saved = await updatePageStatus(recordId, next);
		// The optimistic update already moved the queue row; on failure the
		// store rolls back, the `$effect` above pulls `decision` with it, and
		// this is the only thing that tells the reviewer their click was lost.
		if (!saved) {
			decisionError = true;
			decision = stored();
		} else if (lastRecordId === recordId) {
			receipt = {
				status: next,
				at: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
				previous: undo ? undefined : previous
			};
			onDecided?.(next);
		}
	};

	/** Put back the status the last decision replaced. */
	function undoDecision() {
		if (!receipt?.previous) return;
		const previous = receipt.previous;
		decision = previous === 'needs-review' ? '' : previous;
		handleDecision(previous, { undo: true });
	}

	// ---- keyboard shortcuts (see `#lib/review/shortcuts.ts`) ------------------

	let root = $state<HTMLElement>();
	let note = $state<{ focusNote: () => Promise<void> }>();

	/** Open the Note section and put the cursor in it. */
	export function focusNote() {
		return note?.focusNote() ?? Promise.resolve();
	}

	/**
	 * Shift+A, R, B and U record a decision; ] opens the next undecided page.
	 *
	 * Handled HERE, not in the layout, and only while this footer is laid out
	 * (`offsetParent`): it is unmounted when the panel's rail is collapsed, and
	 * hidden below 1024px until its sheet opens. So a key can only make a
	 * decision where the control and its receipt are on screen to show it.
	 */
	function onShortcut(event: KeyboardEvent) {
		if (!pageStore.shortcutsOn || !isPlainKey(event)) return;
		if (!root || root.offsetParent === null) return;

		if (event.key === NEXT_UNDECIDED_KEY && nextPath) {
			event.preventDefault();
			goto(resolve(reviewHrefFor(nextPath)));
			return;
		}

		const status = decisionFor(event);
		// No row to decide (signed out, or the page is not in the review), or
		// deciding is locked: the buttons are disabled, and a key must not do
		// what they cannot.
		if (!status || !liveRecord || locked) return;
		event.preventDefault();
		// Undecided presses nothing: the control has three options, not four.
		decision = status === 'needs-review' ? '' : status;
		handleDecision(status);
	}

	// The one button under the decision: where to go now. A decision saves the
	// moment it is pressed, so this never submits anything -- it moves on, or,
	// for a page being sent back with nothing written, opens the feedback box.
	function footerPresentation(record: typeof liveRecord) {
		const s = record?.status;
		const sending = s === 'revise' || s === 'blocked';
		return {
			status: s,
			decided: s === 'approved' || sending,
			sendingBack: sending,
			missingNote: sending && (record?.manager_notes ?? '').trim() === '',
			nextLabel:
				s === 'approved'
					? 'Approved, next page'
					: sending && s
						? `${STATUS_LABELS[s].label}, next page`
						: 'Skip for now',
			// White on each fill: green 5.4:1, action blue 5.5:1.
			nextTone:
				s === 'approved'
					? 'bg-sfds-green text-white hover:bg-sfds-green/90'
					: sending
						? 'bg-sfds-action text-white hover:bg-sfds-blue-dark'
						: 'border border-slate-300 bg-white text-sfds-black hover:bg-muted'
		};
	}

	const footer = $derived(footerPresentation(liveRecord));
	const missingNote = $derived(footer.missingNote);
	const nextLabel = $derived(footer.nextLabel);
	const nextTone = $derived(footer.nextTone);
	const PRIMARY =
		'flex h-12 w-full items-center justify-center rounded-full px-4 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sfds-black';
</script>

<!-- Pinned under the tabs: the decision is what the tool exists to record, so
     it is on screen whichever tab is open. -->
<svelte:window onkeydown={onShortcut} />

{#snippet nextLink(path: string)}
	<a
		href={resolve(reviewHrefFor(path))}
		aria-label="{nextLabel}: {nextTitle}"
		title="Next undecided page: {nextTitle}"
		class={footer.decided
			? `${PRIMARY} ${nextTone}`
			: 'flex min-h-11 flex-none items-center justify-end px-1 text-sm font-semibold whitespace-nowrap text-sfds-action underline underline-offset-2 hover:text-sfds-blue-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sfds-black'}
	>
		{nextLabel}
		{#if pageStore.shortcutsOn}
			<!-- The key that does the same. Decorative: the link's name is the
		     words beside it, and the keys are described at the decision. -->
			<kbd
				class="ml-2 flex-none rounded border border-current/40 px-1.5 font-mono text-xs font-semibold"
				aria-hidden="true"
			>
				]
			</kbd>
		{/if}
	</a>
{/snippet}

<footer
	class="flex flex-none flex-col gap-2.5 border-t border-sfds-grey-l2 bg-white p-3"
	bind:this={root}
>
	<!-- Out of the flow (absolute), so it takes no row of the footer. -->
	<h2 id="decision-label" class="sr-only">Decision</h2>
	{#if (!liveRecord && (sessionStore.knownSignedOut || (pageData && sessionStore.signedIn && $pagesStore.length > 0))) || decisionError}
		<div class="flex flex-wrap items-baseline justify-between gap-x-2 text-xs text-sfds-slate-l3">
			{#if !liveRecord && sessionStore.knownSignedOut}
				<span>
					<a
						href={resolve('/login')}
						class="font-semibold text-sfds-action underline underline-offset-2"
					>
						Sign in
					</a> to record a decision
				</span>
			{:else if !liveRecord && pageData && sessionStore.signedIn && $pagesStore.length > 0}
				<!-- Only once the review has loaded: an empty store while signed in
			     is still loading, and saying "no record" then is a false alarm.

			     `pageData` is required because `liveRecord` is looked up by
			     `pageData?.id`. On a drafting, stale or failed draft there is no
			     corpus entry, so the lookup misses even though a `pages` row for
			     that `draft:<uuid>` does exist -- and claiming otherwise would be
			     false. With no page to name, say nothing: the draft banner above
			     already explains the state. -->
				<span>This page is not in the review yet.</span>
			{/if}
			{#if decisionError}
				<span class="text-destructive" role="alert">Not saved — try again</span>
			{/if}
		</div>
	{/if}

	{#if addable && sessionStore.signedIn && $pagesStore.length > 0}
		<!-- Same condition as the "No review record" line above, narrowed to
		     corpus pages: the button creates the row through PUT /api/pages. -->
		<div class="flex flex-wrap items-center gap-2">
			<Button variant="outline" size="sm" aria-busy={adding} onclick={addToReview}>
				{adding ? 'Adding…' : 'Add to review'}
			</Button>
			{#if addFailed}
				<span role="alert" class="text-xs text-destructive">Couldn’t add it. Try again.</span>
			{/if}
		</div>
	{/if}

	{#if liveRecord && (karlProblem || unsavedHere || expiredHere || pageStore.presenting)}
		<!-- Read before the buttons, and tied to them by aria-describedby, so
		     a screen reader hears it with the choice. Words only; nothing
		     here is a status colour, because nothing here is a decision. -->
		<ul id="decision-readiness" class="space-y-0.5 text-xs leading-[18px] text-sfds-slate-l3">
			{#if karlProblem}
				<li>
					<span class="font-semibold text-sfds-black">Karl:</span>
					{karlReadiness}
					{#if onShowKarl}
						<!-- The summary only counts; the Karl tab's list names each item,
						     so "2 details need a fix" leads to which two. -->
						<button
							type="button"
							class="font-semibold text-sfds-action underline underline-offset-2 hover:text-sfds-blue-dark"
							onclick={onShowKarl}
						>
							Show in the Karl tab
						</button>
					{/if}
				</li>
			{/if}
			{#if pageStore.presenting}
				<li>
					<span class="font-semibold text-sfds-black">Decision locked</span> while presenting.
				</li>
			{/if}
			{#if unsavedHere}
				<li>
					<span class="font-semibold text-sfds-black">Decision locked:</span> save or discard your
					{unsavedHere === 1 ? 'change' : 'changes'} first.
				</li>
			{/if}
			{#if expiredHere}
				<li>
					<span class="font-semibold text-sfds-black">
						{plural(expiredHere, 'saved edit has', 'saved edits have')} expired
					</span>: the page copy changed under them. Resolve on the Edit tab.
				</li>
			{/if}
		</ul>
	{/if}

	<!-- A segmented control: three equal cells on a grey track, the selected one
	     filled in its status colour. Unselected cells are WHITE, in their status
	     colour with a glyph: grey-on-grey read as disabled and let "Skip for now"
	     outweigh the decision (critique, 2026-12-01), and the glyph keeps a
	     status from resting on colour alone before anything is chosen. The `!`
	     utilities beat the toggle group's `data-[spacing=0]` border and radius
	     rules, which outrank a plain class. Labels wrap inside their cell, so a
	     20px root still fits three. -->
	<ToggleGroup.Root
		type="single"
		variant="outline"
		size="sm"
		spacing={0}
		class="grid w-full grid-cols-3 items-stretch gap-1 rounded-xl bg-muted p-1"
		aria-labelledby="decision-label"
		aria-describedby={liveRecord &&
		(karlProblem || unsavedHere || expiredHere || pageStore.presenting)
			? 'decision-readiness'
			: undefined}
		bind:value={decision}
		onValueChange={(v) => handleDecision(v)}
		disabled={!liveRecord || locked}
	>
		{#each decisions as decision (decision.value)}
			{@const Glyph = decision.glyph}
			<ToggleGroup.Item
				value={decision.value}
				aria-label={decision.label}
				aria-keyshortcuts={pageStore.shortcutsOn && decision.key
					? `Shift+${decision.key}`
					: undefined}
				class="relative h-auto min-h-11 min-w-0 flex-col gap-0.5 rounded-[9px]! border-0! bg-white px-1! py-1.5 text-sm leading-tight font-semibold whitespace-normal shadow-xs hover:bg-muted disabled:opacity-100 data-[state=off]:disabled:bg-transparent data-[state=off]:disabled:text-sfds-slate-l3 data-[state=off]:disabled:shadow-none data-[state=on]:text-white data-[state=on]:shadow-sm data-[state=on]:hover:text-white data-[state=on]:disabled:opacity-75 {decision.rest} {decision.tone}"
			>
				<Glyph class="size-4 flex-none" aria-hidden="true" />
				{decision.label}
				{#if pageStore.shortcutsOn && decision.key}
					<!-- In the corner, so the cell keeps its height. Decorative: the
					     key is in aria-keyshortcuts for a screen reader. -->
					<kbd
						class="absolute top-1 right-1.5 font-mono text-[0.6875rem] leading-none font-semibold"
						aria-hidden="true"
					>
						⇧{decision.key}
					</kbd>
				{/if}
			</ToggleGroup.Item>
		{/each}
	</ToggleGroup.Root>

	<!-- The receipt sits under the choice it confirms. Always in the DOM so the
	     live region exists before its text does; a region inserted with its
	     content is not announced. -->
	<div
		class="flex flex-wrap items-baseline gap-x-2 text-xs text-sfds-slate-l3 {receipt
			? '-mt-1'
			: '-mt-2.5'}"
	>
		<span aria-live="polite">
			{#if receipt && !decisionError && receipt.status === liveRecord?.status}
				{#if receipt.status === 'needs-review'}
					<span class="font-semibold text-sfds-black">Decision cleared</span> · {receipt.at}
				{:else}
					<span class="font-semibold text-sfds-black">{STATUS_LABELS[receipt.status].label}</span>
					· recorded {receipt.at}
				{/if}
			{/if}
		</span>
		{#if receipt?.previous && !decisionError && receipt.status === liveRecord?.status && !locked}
			<!-- Outside the live region: announcing "Undo" with every receipt
			     would be noise. Restores what the decision replaced. -->
			<button
				type="button"
				class="font-semibold text-sfds-action underline underline-offset-2 hover:text-sfds-blue-dark"
				onclick={undoDecision}
				data-testid="decision-undo"
			>
				Undo<span class="sr-only">, back to {STATUS_LABELS[receipt.previous].label}</span>
			</button>
		{/if}
	</div>

	<!-- Note and Skip share one 44px row, so the footer stays near its budget. -->
	<div class="flex items-start justify-between gap-2">
		<div class="min-w-0 flex-1"><NoteSection bind:this={note} {pageData} /></div>
		{#if nextPath && !footer.decided && !(liveRecord && missingNote)}
			{@render nextLink(nextPath)}
		{/if}
	</div>

	{#if liveRecord && missingNote && onWriteFeedback}
		<button
			type="button"
			onclick={onWriteFeedback}
			class="{PRIMARY} bg-sfds-action text-white hover:bg-sfds-blue-dark"
		>
			Write a note to send back
		</button>
	{:else if nextPath && footer.decided}
		<!-- The visible words start the name, which adds where it goes
		     (WCAG 2.5.3). Undecided, it is "Skip for now" at link weight: a
		     full-width pill there was the strongest shape in the panel and
		     outweighed the decision itself. -->
		{@render nextLink(nextPath)}
	{:else if liveRecord && !nextPath}
		<p class="text-sm text-sfds-slate-l3">
			{liveRecord.status === 'needs-review'
				? 'This is the last page in the review without a decision.'
				: 'Every page has a decision.'}
		</p>
	{/if}
</footer>
