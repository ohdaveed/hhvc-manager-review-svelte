<script lang="ts">
	import { page as routePage } from '$app/state';
	import { resolve } from '$app/paths';
	import { tick } from 'svelte';
	import { SvelteMap } from 'svelte/reactivity';
	import { pagesStore } from '#lib/stores/reviewState.ts';
	import { groupPaths, movePageInSections } from '#lib/landing/groups.ts';
	import { dndState, type DragDropState } from '@thisux/sveltednd';
	import { review } from '#lib/review/review.svelte.ts';
	import { fieldCopy } from '#lib/review/fieldCopy.svelte.ts';
	import { pageStore } from '#lib/stores/pageData.svelte.ts';
	import { isDraftPath, routePathFor } from '#lib/corpus/draftPath.ts';
	import { pageTitleFor } from '#lib/corpus/pageTitle.ts';
	import { pageTypeLabel } from '#lib/corpus/pageTypeLabel.ts';
	import { draftsStore } from '#lib/stores/draftPages.ts';
	import { sessionStore } from '#lib/stores/session.svelte.ts';
	import { STATUS_LABELS } from '#lib/review/statusLabels.ts';
	import { Button } from '#lib/components/ui/button/index.js';
	import QueuePinnedHeader from './QueuePinnedHeader.svelte';
	import QueueSectionList from './QueueSectionList.svelte';
	import QueueUnreviewedSection from './QueueUnreviewedSection.svelte';

	let {
		loadState = 'ready',
		onRetry
	}: {
		/**
		 * Where the layout's `loadReview` stands. Only consulted while the queue is
		 * empty: an empty store is a load in flight, a load that failed, or a
		 * review with no pages, and each needs different words.
		 */
		loadState?: 'loading' | 'ready' | 'failed';
		/** Re-runs the load after a failure. */
		onRetry?: () => void;
	} = $props();
	let retrying = $state(false);
	async function retry() {
		if (retrying) return;
		retrying = true;
		await onRetry?.();
		retrying = false;
	}

	// The pages table has no title column, so a hydrated row carries only `path`.
	// Titles come from the static corpus (whose derived id is that same path) or,
	// for a draft that is not ready, from `draftsStore`. See `pageTitleFor`.
	const corpusFor = (path: string) => pageStore.pages.find((p) => p.id === path);
	const draftFor = (path: string) => $draftsStore.find((d) => d.path === path);
	const titleFor = (path: string) => pageTitleFor(path, pageStore.pages, $draftsStore);
	const currentPath = $derived(routePathFor(routePage.params));

	// The review squared with the corpus (`review`, from `#lib/review/review.svelte.ts`):
	// retired pages' rows are left out, corpus pages with no row are listed and
	// counted, and the landing page reads the same numbers. `loaded` is about the
	// load, not the corpus -- the empty, loading and failed states below key on it.
	const loaded = $derived(review.loaded);
	const decided = $derived(review.decided);
	const total = $derived(review.total);
	const pct = $derived(total === 0 ? 0 : Math.round((decided / total) * 100));

	// Fields with a saved edit, not saves made: `edits` is append-only, so a
	// field can hold several rows and one still in flight, and only the fold
	// (`fieldCopy.savedEditsOn`) says how many fields the review has changed.
	const editCount = (path: string) => fieldCopy.savedEditsOn(path).size;

	// Filters the rows only. Progress above stays computed on every page, since
	// "N of M decided" describes the review, not the current search.
	let query = $state('');
	const needle = $derived(query.trim().toLowerCase());
	// A corpus page flagged `proposed`, or an AI draft: a draft is a proposed
	// page too (the queue files it under "AI-drafted pages"), so the toggle keeps it.
	let proposedOnly = $state(false);
	const isProposed = (path: string) => isDraftPath(path) || corpusFor(path)?.proposed === true;
	// The step after the decision: approved, and not yet marked built in Build
	// in Karl. Progress is per device (`pageStore.blueprintProgress`), as the
	// Blueprint keeps it.
	let karlTodoOnly = $state(false);
	const awaitingKarl = (path: string) =>
		!isDraftPath(path) &&
		fieldCopy.liveRow(path)?.status === 'approved' &&
		!pageStore.isPageBuilt(path);
	const matches = (path: string) =>
		(!proposedOnly || isProposed(path)) &&
		(!karlTodoOnly || awaitingKarl(path)) &&
		(needle === '' ||
			titleFor(path).toLowerCase().includes(needle) ||
			path.toLowerCase().includes(needle));

	// Signed out, the review data is unreadable but the corpus is not, so the
	// queue lists the mockups in corpus order. No status, notes or progress:
	// those are review data.
	const browsing = $derived(!loaded && sessionStore.knownSignedOut);

	// What the corpus says about a page, for every row's second line: its type,
	// and "Proposed" as a word for a page not yet in the reviewed set.
	const pageFacts = (path: string) => {
		const page = corpusFor(path);
		return [pageTypeLabel(page?.type), page?.proposed && 'Proposed'];
	};
	const joinMeta = (parts: unknown[]) => parts.filter(Boolean).join(' · ') || undefined;

	// The row's second line, as text. The queue is grouped by theme, the same
	// headings as the landing page, so the decision is the first thing said here
	// -- as a word, which needs no colour key (WCAG 1.4.1). Then the per-row
	// facts worth a glance: type, edits, notes.
	// Undecided is the default, so it is not said: at 0 decided every row
	// carried the same word. A decided row says its status, and a dot in the
	// status colour leads the line (`dotFor`); the word is what carries it.
	const decidedStatus = (p: (typeof $pagesStore)[number]) =>
		p.status === 'needs-review' ? undefined : STATUS_LABELS[p.status];
	const dotFor = (p: (typeof $pagesStore)[number]) => decidedStatus(p)?.bar;
	const metaFor = (p: (typeof $pagesStore)[number]) => {
		const edits = editCount(p.path);
		return joinMeta([
			decidedStatus(p)?.label,
			...pageFacts(p.path),
			edits > 0 && `${edits} edited ${edits === 1 ? 'field' : 'fields'}`,
			p.manager_notes?.trim() && 'has a note',
			karlMeta(p.path)
		]);
	};

	// Where the page stands in Karl, from Build in Karl's checkboxes: built, or
	// how many panels are entered. A count, not "N of M": the total needs the
	// page's Karl placements, which the queue does not build for every row.
	const karlMeta = (path: string) => {
		const progress = pageStore.blueprintProgress[path];
		if (!progress) return undefined;
		if (progress.built) return 'In Karl';
		const n = progress.entered.length;
		return n > 0 ? `Karl: ${n} ${n === 1 ? 'panel' : 'panels'} entered` : undefined;
	};

	const counts = $derived(review.counts);
	const isDraft = (path: string) => Boolean(draftFor(path));
	const unreviewedMetaFor = (path: string) => joinMeta(pageFacts(path));
	function resetOrder() {
		pageStore.resetQueueSectionOrder();
	}

	// Under the landing page's headings and in its order (`groupPaths`), so the
	// two lists of the same pages read the same way -- with the reviewer's own
	// order from dragging rows, which `review.order` (previous/next, the next
	// undecided page, the resume point) takes too. Signed out there are no rows,
	// so the corpus is grouped instead, with the page type as the meta.
	type Row = { path: string; title: string; meta: string | undefined; dot?: string };

	function computeQueueView(
		rows: typeof review.rows,
		unreviewed: typeof review.unreviewed,
		pages: typeof pageStore.pages,
		isBrowsing: boolean,
		sectionOrder: typeof pageStore.queueSectionOrder,
		isDragging: boolean,
		isFiltering: boolean
	) {
		const shown: typeof rows = [];
		const rowsByPath = new SvelteMap<string, (typeof rows)[number]>();
		const shownIds: string[] = [];
		for (const r of rows) {
			if (matches(r.path)) {
				shown.push(r);
				rowsByPath.set(r.path, r);
				if (!isBrowsing) shownIds.push(r.path);
			}
		}

		const unreviewedShown: string[] = [];
		for (const p of unreviewed) {
			if (matches(p)) unreviewedShown.push(p);
		}

		const corpusShown: typeof pages = [];
		if (isBrowsing) {
			for (const p of pages) {
				if (matches(p.id)) {
					corpusShown.push(p);
					shownIds.push(p.id);
				}
			}
		}

		const sections = groupPaths(shownIds, sectionOrder);
		const dropTargets = isDragging && !isFiltering;
		const themed: ((typeof sections)[number] & { rows: Row[] })[] = [];
		for (const section of sections) {
			if (section.paths.length === 0 && !dropTargets) continue;
			const sectionRows: Row[] = [];
			for (const path of section.paths) {
				const r = rowsByPath.get(path);
				sectionRows.push(
					r
						? { path, title: titleFor(path), meta: metaFor(r), dot: dotFor(r) }
						: { path, title: titleFor(path), meta: joinMeta(pageFacts(path)) }
				);
			}
			themed.push({ ...section, rows: sectionRows });
		}

		return { shown, unreviewedShown, corpusShown, sections, themed };
	}

	// Dragging is off while the list is filtered: a drop between two visible rows
	// would land among rows the filter is hiding, somewhere the reviewer cannot
	// see. The saved order is kept, and returns when the filter is cleared.
	const filtering = $derived(needle !== '' || proposedOnly || karlTodoOnly);
	let filterInput = $state<HTMLInputElement | null>(null);

	async function clearFilters() {
		query = '';
		proposedOnly = false;
		karlTodoOnly = false;
		await tick();
		filterInput?.focus();
	}

	const queueView = $derived(
		computeQueueView(
			review.rows,
			review.unreviewed,
			pageStore.pages,
			browsing,
			pageStore.queueSectionOrder,
			dndState.isDragging,
			filtering
		)
	);

	const visibleCount = $derived(
		browsing
			? queueView.corpusShown.length
			: queueView.shown.length + queueView.unreviewedShown.length
	);
	const totalFilterableCount = $derived(browsing ? pageStore.pages.length : total);

	type DragItem = { path: string };

	// Container ids are `section:<id>` for a section's list and
	// `row:<sectionId>:<path>` for a row. A path can itself contain ':'
	// (`draft:<uuid>`), so only the first ':' after the prefix separates them.
	function dropOnQueue(state: DragDropState<DragItem>) {
		const { draggedItem, targetContainer, dropPosition } = state;
		if (filtering || !draggedItem?.path || !targetContainer) return;
		let targetSectionId: string;
		let targetPath: string | undefined;
		if (targetContainer.startsWith('row:')) {
			const rest = targetContainer.slice('row:'.length);
			const sep = rest.indexOf(':');
			if (sep === -1) return;
			targetSectionId = rest.slice(0, sep);
			targetPath = rest.slice(sep + 1);
		} else if (targetContainer.startsWith('section:')) {
			targetSectionId = targetContainer.slice('section:'.length);
		} else return;
		const next = movePageInSections(queueView.sections, {
			path: draggedItem.path,
			targetSectionId,
			targetPath,
			dropPosition
		});
		if (next) pageStore.setQueueSectionOrder(next);
	}

	// Keep the current row on screen. Without this, landing on a page near the
	// bottom of the queue left the sidebar showing 30 other rows and not the one
	// being reviewed. Re-runs on navigation and on hydration (the row only
	// exists once `pagesStore` has loaded).
	//
	// Sets `scrollTop` on the nearest scrolling ancestor, not `scrollIntoView`:
	// the queue sits in a nested scroll area inside a fixed grid, and
	// `scrollIntoView` scrolls whatever ancestor it picks, dragging the whole
	// shell. See WalkthroughDrawer's note 3 for the same trap.
	let navEl = $state<HTMLElement | null>(null);
	$effect(() => {
		void currentPath;
		void $pagesStore;
		void browsing;
		const row = navEl?.querySelector<HTMLElement>('[aria-current="page"]');
		let box = row?.parentElement ?? null;
		while (box && box.scrollHeight <= box.clientHeight) box = box.parentElement;
		if (!row || !box) return;
		const r = row.getBoundingClientRect();
		const b = box.getBoundingClientRect();
		// Below the pinned progress and filter, not under them.
		const top =
			b.top + (navEl?.querySelector<HTMLElement>('[data-queue-pinned]')?.offsetHeight ?? 0);
		if (r.top < top) box.scrollTop += r.top - top - 8;
		else if (r.bottom > b.bottom) box.scrollTop += r.bottom - b.bottom + 8;
	});
</script>

<!-- Named apart from the rail around it (`aside`, "Review queue"): two
     landmarks with one name read as the same region twice in a landmark list. -->
<nav bind:this={navEl} class="space-y-5 px-5 pb-6" aria-label="Pages in this review">
	<!-- The empty state is not a loading state, and saying so was misleading.
	     An empty `pagesStore` here means one of two things, and the old
	     "No pages loaded. (Waiting for Supabase data)" described neither: it
	     named an implementation detail, promised data was on its way, and gave
	     the reviewer nothing to do.

	     Signed out is the common case BY FAR -- every `TO authenticated`
	     policy denies the read, so the queue is empty while the mockups still
	     render from the static corpus, which is exactly when a reviewer is
	     most likely to think the tool is broken. That case gets the action
	     that fixes it. -->
	{#if !loaded}
		{#if sessionStore.knownSignedOut}
			<p class="pt-4 text-sm text-sfds-slate-l3">
				<a href={resolve('/login')} class="font-semibold text-sfds-action hover:underline">
					Sign in
				</a> to load the review queue.
			</p>
		{:else if loadState === 'failed'}
			<!-- Announced: it replaces a loading line the reviewer was waiting on.
			     Never disabled while retrying, as on the landing page's card. -->
			<div role="alert" class="space-y-2 pt-4">
				<p class="text-sm font-semibold text-sfds-red">The queue didn’t load</p>
				<p class="text-sm text-sfds-black">
					The review data couldn’t be reached. Your decisions are safe.
				</p>
				<Button
					variant="outline"
					size="sm"
					class="max-lg:min-h-11 max-lg:px-3"
					aria-busy={retrying}
					onclick={retry}
				>
					{retrying ? 'Trying…' : 'Try again'}
				</Button>
			</div>
		{:else if loadState === 'loading' || sessionStore.signedIn === undefined}
			<p role="status" class="pt-4 text-sm text-sfds-slate-l3">Loading the queue…</p>
		{:else}
			<p class="pt-4 text-sm text-sfds-slate-l3">This review has no pages yet.</p>
		{/if}
	{/if}

	{#if loaded || browsing}
		<QueuePinnedHeader
			{loaded}
			{decided}
			{total}
			{pct}
			{counts}
			bind:query
			bind:proposedOnly
			bind:karlTodoOnly
			bind:filterInput
			{filtering}
			shownCount={visibleCount}
			totalCount={totalFilterableCount}
			hasCustomOrder={Boolean(pageStore.queueSectionOrder)}
			onResetOrder={resetOrder}
		/>
		{#if visibleCount === 0}
			<div class="space-y-2">
				<p role="status" class="text-sm text-sfds-slate-l3">
					{#if karlTodoOnly && query.trim() === ''}
						No {proposedOnly ? 'proposed ' : ''}pages are ready for Karl.
					{:else if proposedOnly && query.trim() === ''}
						No proposed pages.
					{:else}
						No {proposedOnly ? 'proposed ' : ''}{karlTodoOnly ? 'Karl-ready ' : ''}pages match “{query.trim()}”.
					{/if}
				</p>
				{#if filtering}
					<Button
						variant="outline"
						size="xs"
						class="max-lg:min-h-11 max-lg:px-3"
						onclick={clearFilters}
					>
						Clear filters
					</Button>
				{/if}
			</div>
		{/if}
	{/if}

	<QueueSectionList
		themed={queueView.themed}
		{filtering}
		{currentPath}
		{isDraft}
		onDrop={dropOnQueue}
	/>

	{#if loaded && queueView.unreviewedShown.length > 0}
		<QueueUnreviewedSection
			paths={queueView.unreviewedShown}
			{currentPath}
			{titleFor}
			metaFor={unreviewedMetaFor}
			{isDraft}
		/>
	{/if}

	<!-- Rows for pages retired from the corpus. Not links: `/review/[slug]`
	     404s on a slug the corpus no longer has. Named, so the gap between the
	     table and the count is explained rather than silent. -->
	{#if review.retired.length > 0}
		<p class="text-xs text-sfds-slate-l3" data-testid="queue-retired">
			{review.retired.length}
			{review.retired.length === 1
				? 'review record belongs to a page'
				: 'review records belong to pages'}
			that {review.retired.length === 1 ? 'has' : 'have'} been removed, so {review.retired
				.length === 1
				? 'it is'
				: 'they are'} left out of the count:
			{review.retired.map((p) => p.path).join(', ')}.
		</p>
	{/if}
</nav>
