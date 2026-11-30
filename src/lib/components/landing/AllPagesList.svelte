<script lang="ts">
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import { tick } from 'svelte';
	import { SvelteSet } from 'svelte/reactivity';
	import { Button } from '#lib/components/ui/button/index.js';
	import { isDraftPath } from '#lib/corpus/draftPath.ts';
	import { pageTitleFor } from '#lib/corpus/pageTitle.ts';
	import { filterPages, type StatusFilter } from '#lib/landing/filter.ts';
	import { groupPaths } from '#lib/landing/groups.ts';
	import { STATUS_LABELS } from '#lib/review/statusLabels.ts';
	import { draftsStore, isStaleDraft } from '#lib/stores/draftPages.ts';
	import { fieldCopy } from '#lib/review/fieldCopy.svelte.ts';
	import { pageStore } from '#lib/stores/pageData.svelte.ts';
	import { pagesStore, QUEUE_STATUS_ORDER } from '#lib/stores/reviewState.ts';
	import AllPagesFilters from './AllPagesFilters.svelte';
	import AllPagesRowList from './AllPagesRowList.svelte';

	let {
		query = $bindable(''),
		status = $bindable<StatusFilter>('all')
	}: {
		/** The search box. Bindable so the page can clear it. */
		query?: string;
		/** The status filter. Bindable so the progress card's legend can set it. */
		status?: StatusFilter;
	} = $props();

	const titleFor = (path: string) => pageTitleFor(path, pageStore.pages, $draftsStore);

	/**
	 * A path's review row, or `undefined` when the review has none.
	 *
	 * "No row" is NOT the same as `needs-review`, and `filterPages` depends on
	 * the difference: a corpus page with no row has no decision to be undecided
	 * about, and defaulting it to `needs-review` would list it as awaiting a
	 * decision that cannot be recorded. Signed out there are no rows at all,
	 * which is why the status column and the filters are hidden rather than
	 * showing 39 Undecided.
	 */
	const rowOf = (path: string) => fieldCopy.liveRow(path);
	const statusOf = (path: string) => rowOf(path)?.status;
	const hasNotes = (path: string) => (rowOf(path)?.manager_notes ?? '').trim() !== '';

	/**
	 * Drafts are listed under their own heading, not sorted into a theme: a
	 * drafted page is described in free text at request time and has none.
	 *
	 * EVERY draft, whatever its state, by its `draft:` path. A ready draft is
	 * merged into `pageStore` under that same path, and this used to exclude
	 * drafts found there -- on the assumption a ready draft was "already in a
	 * themed group". It was not: `PAGE_GROUPS` can never name a `draft:<uuid>`,
	 * so a finished draft drifted into "Other pages" the moment it was ready.
	 * Both sources are read, deduplicated, so a ready draft whose row has not
	 * reached `draftsStore` is still listed here.
	 */
	function buildListIndex(
		pages: typeof pageStore.pages,
		drafts: typeof $draftsStore,
		queueOrder: typeof pageStore.queueSectionOrder
	) {
		const draftSet = new SvelteSet<string>();
		for (const d of drafts) draftSet.add(d.path);

		const nonDraftIds: string[] = [];
		const templateSet = new SvelteSet<string>();
		for (const p of pages) {
			if (isDraftPath(p.id)) {
				draftSet.add(p.id);
			} else {
				nonDraftIds.push(p.id);
			}
			if (p.type) templateSet.add(p.type);
		}

		const draftPaths = [...draftSet];
		const sections = groupPaths([...nonDraftIds, ...draftPaths], queueOrder);
		const allPaths: string[] = [];
		for (const s of sections) {
			for (const p of s.paths) allPaths.push(p);
		}
		const templates = [...templateSet].sort((a, b) => a.localeCompare(b));
		return { sections, allPaths, templates };
	}

	const listIndex = $derived(
		buildListIndex(pageStore.pages, $draftsStore, pageStore.queueSectionOrder)
	);
	const sections = $derived(listIndex.sections);
	const allPaths = $derived(listIndex.allPaths);
	const templates = $derived(listIndex.templates);

	// Review data is `TO authenticated`, so signed out there is no status to show
	// and nothing to filter by. The corpus still renders -- that is the point of
	// being readable without an account.
	//
	// Keyed on the store having rows rather than on `sessionStore`, because the
	// rows are what the columns and the filters actually need: during the initial
	// check, and after a load that failed, a reviewer IS signed in and there is
	// still nothing to show. So the controls appear when they can work, which
	// also means they appear once rather than flashing in and out.
	const hasReview = $derived($pagesStore.length > 0);

	/** The page's Karl template -- its `type` -- or '' for a draft not yet built. */
	const typeOf = (path: string) => pageStore.pages.find((p) => p.id === path)?.type ?? '';

	/** The page's path on SF.gov, from its slug: `sf.gov/report-mold` -> `/report-mold`. */
	const sfPathOf = (path: string) => {
		const slug = pageStore.pages.find((p) => p.id === path)?.slug;
		return typeof slug === 'string' ? slug.replace(/^sf\.gov/, '') || '/' : '';
	};

	let template = $state('');
	let withNotes = $state(false);
	let sort = $state<'section' | 'title'>('section');

	const shownIn = (paths: string[]) =>
		filterPages({
			paths,
			query,
			status,
			statusOf,
			titleOf: titleFor,
			template,
			typeOf,
			withNotes,
			hasNotes
		});

	/**
	 * What is listed. In section order, the themed headings with their matches
	 * (a heading with none is dropped, so a filter never leaves a count with
	 * nothing under it). Sorted by title, one list with no headings: a title
	 * order that restarted under every heading would not be one.
	 */
	function computeVisible(secs: typeof sections, paths: string[], sortMode: 'section' | 'title') {
		if (sortMode === 'title') {
			const shown = shownIn(paths).sort((a, b) => titleFor(a).localeCompare(titleFor(b)));
			return {
				visible: shown.length > 0 ? [{ id: 'by-title', heading: '', paths, shown }] : [],
				totalShown: shown.length
			};
		}
		const visible: ((typeof secs)[number] & { shown: string[] })[] = [];
		let totalShown = 0;
		for (const s of secs) {
			const shown = shownIn(s.paths);
			if (shown.length > 0) {
				visible.push({ ...s, shown });
				totalShown += shown.length;
			}
		}
		return { visible, totalShown };
	}

	const visibleState = $derived(computeVisible(sections, allPaths, sort));
	const filtering = $derived(
		query.trim() !== '' || status !== 'all' || template !== '' || withNotes
	);

	/**
	 * A chip's count is how many rows clicking it shows -- nothing else.
	 *
	 * It is therefore computed over the listed paths with `statusOf`, NOT over
	 * `$pagesStore`. Those two differ whenever the review has no row for a listed
	 * page, and the first version of this counted `All` one way (listed pages)
	 * and each status the other (review rows), so the chips read `All 43` beside
	 * `6 · 2 · 1 · 1` and did not add up. A reviewer reads a row of counts as
	 * parts of a whole and will try to sum them.
	 *
	 * They still need not sum to `All`, and that is honest: the difference is
	 * exactly the pages with no review row, which belong to no status. The query
	 * is deliberately ignored, so a chip reads the same whatever is typed.
	 */
	const countFor = (s: StatusFilter) => {
		if (s === 'all') return allPaths.length;
		let count = 0;
		for (const p of allPaths) {
			if (statusOf(p) === s) count++;
		}
		return count;
	};

	function countNotes(paths: string[]) {
		let count = 0;
		for (const p of paths) {
			if (hasNotes(p)) count++;
		}
		return count;
	}
	const notesCount = $derived(countNotes(allPaths));

	/**
	 * A status with no pages gets no chip: clicking it would show an empty list,
	 * the dead end the progress card's legend already avoids by the same rule.
	 * The ACTIVE filter is kept even at zero, so a reviewer who filtered to
	 * Approved and then un-approved its last page can still see, and leave,
	 * the filter that is running. "Has notes" follows the same rule.
	 */
	function buildFilters(paths: string[], activeStatus: StatusFilter) {
		const out: { value: StatusFilter; label: string }[] = [{ value: 'all', label: 'All' }];
		for (const s of QUEUE_STATUS_ORDER) {
			if (s === activeStatus || paths.some((p) => statusOf(p) === s)) {
				out.push({ value: s, label: STATUS_LABELS[s].label });
			}
		}
		return out;
	}
	const FILTERS = $derived(buildFilters(allPaths, status));

	/**
	 * A draft's meta line is its drafting state, not its path: a reviewer who
	 * left while it drafted comes back here to see whether it finished. That
	 * state is a different fact from the review decision, which stays the badge.
	 */
	const metaFor = (path: string): { meta: string; tone: 'default' | 'progress' | 'danger' } => {
		const draft = $draftsStore.find((d) => d.path === path);
		if (!draft) return { meta: sfPathOf(path), tone: 'default' };
		if (draft.state === 'failed') return { meta: 'Draft failed — open to retry', tone: 'danger' };
		if (isStaleDraft(draft)) return { meta: 'Drafting stalled — open to retry', tone: 'danger' };
		if (draft.state === 'drafting')
			return { meta: 'Drafting, about a minute. Safe to keep reviewing.', tone: 'progress' };
		return { meta: 'Draft ready — needs edits', tone: 'default' };
	};

	/** "1 of 7 decided" for a heading: of its pages that have a review row. */
	const decidedIn = (paths: string[]) => {
		const rowed = paths.filter((p) => statusOf(p) !== undefined);
		const decided = rowed.filter((p) => statusOf(p) !== 'needs-review').length;
		return { decided, of: rowed.length };
	};

	/** The empty message names everything applied, so it can be undone. */
	const statusName = $derived(status === 'all' ? '' : STATUS_LABELS[status].label);
	const emptyMessage = $derived.by(() => {
		const q = query.trim();
		const subject = withNotes ? 'pages with notes' : 'pages';
		const marked = statusName ? ` marked “${statusName}”` : '';
		const using = template ? ` using the ${template} template` : '';
		if (q) return `No ${subject}${marked}${using} match “${q}”.`;
		return `No ${subject}${marked}${using}.`;
	});

	let searchInput: HTMLInputElement | undefined = $state();

	async function clearAll() {
		query = '';
		status = 'all';
		template = '';
		withNotes = false;
		await tick();
		searchInput?.focus();
	}

	/**
	 * Which headings are collapsed. Absent means open: SECTIONS DEFAULT TO OPEN.
	 * A closed `<details>` has its contents removed from the accessibility tree
	 * -- not merely hidden visually -- so rows inside a collapsed section are
	 * unreachable by a screen reader and invisible to `getByRole`. Scannable rows
	 * that start hidden are not scannable, and collapsing is the affordance for
	 * tidying 39 of them away, not the resting state.
	 *
	 * While a filter runs every matching heading is shown open: a search hit
	 * inside a heading collapsed earlier would otherwise be counted in "3 of 41
	 * pages" and be nowhere on screen.
	 */
	let collapsed = $state<Record<string, boolean>>({});
	const hasAnyOpen = () => visibleState.visible.some((s) => filtering || !collapsed[s.id]);

	function toggleAll() {
		const close = hasAnyOpen();
		collapsed = Object.fromEntries(sections.map((s) => [s.id, close]));
	}

	// One grid for the column header and every row, so the columns line up.
	// Signed out there is no status, note or Karl column to show. Keyed on the
	// LIST's width (`@container`, `@3xl:`), not the viewport's: with the Propose
	// panel open beside it the list is ~680px on a 1280px screen, and four fixed
	// columns left the title about 100px.
	//
	// Notes and Karl appear once some page has one: on a fresh review every cell
	// in both is "—", two columns of nothing beside every row. Decided over the
	// whole list, not the filtered rows, so filtering never moves a column.
	// Every combination is a full literal: Tailwind generates only the class
	// strings it finds in the source, so a template assembled from parts would
	// leave the grid with no columns at all.
	const showNotes = $derived(hasReview && notesCount > 0);
	const showKarl = $derived(hasReview && allPaths.some((p) => statusOf(p) === 'approved'));
	const columns = $derived(
		!hasReview
			? '@3xl:grid-cols-[minmax(0,1fr)_8.5rem]'
			: showNotes && showKarl
				? '@3xl:grid-cols-[minmax(0,1fr)_8.5rem_8.5rem_4rem_10.5rem]'
				: showNotes
					? '@3xl:grid-cols-[minmax(0,1fr)_8.5rem_8.5rem_4rem]'
					: showKarl
						? '@3xl:grid-cols-[minmax(0,1fr)_8.5rem_8.5rem_10.5rem]'
						: '@3xl:grid-cols-[minmax(0,1fr)_8.5rem_8.5rem]'
	);
</script>

<section
	aria-labelledby="all-pages"
	class="@container overflow-hidden rounded-[4px] border border-sfds-grey-l2 bg-white"
>
	<AllPagesFilters
		bind:query
		bind:status
		bind:template
		bind:withNotes
		bind:sort
		bind:searchInput
		{templates}
		{hasReview}
		filters={FILTERS}
		{countFor}
		{notesCount}
		{filtering}
		totalShown={visibleState.totalShown}
		allCount={allPaths.length}
		hasAnyOpen={hasAnyOpen()}
		onToggleAll={toggleAll}
	/>

	{#if visibleState.totalShown === 0}
		<div class="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-sfds-grey-l2 px-5 py-4">
			<p role="status" class="text-slate-800">{emptyMessage}</p>
			<Button variant="outline" onclick={clearAll}>Clear search and filters</Button>
		</div>
	{:else}
		<!-- Column labels for the eye. Each row's link already carries its status,
		     template and note in its name, so these are hidden from the
		     accessibility tree rather than announced as a stray line of text. -->
		<div
			aria-hidden="true"
			class="hidden gap-4 border-t border-sfds-grey-l2 bg-slate-50 px-5 py-2 text-xs font-semibold tracking-wide text-slate-700 uppercase @3xl:grid {columns}"
		>
			<span>Page</span>
			<span>Template</span>
			{#if hasReview}
				<span>Decision</span>
				{#if showNotes}<span>Notes</span>{/if}
				{#if showKarl}<span>Karl</span>{/if}
			{/if}
		</div>
	{/if}

	{#each visibleState.visible as section (section.id)}
		{#if section.heading}
			{@const progress = decidedIn(section.paths)}
			<!-- Native `<details>`, the same mechanism as the review guide, so the
			     page has one disclosure pattern rather than two keyboard behaviours. -->
			<details
				open={filtering || !collapsed[section.id]}
				ontoggle={(e) => (collapsed[section.id] = !e.currentTarget.open)}
				class="group"
			>
				<summary
					class="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 border-t border-sfds-grey-l2 bg-slate-100 px-4 py-2 marker:content-none hover:bg-sfds-blue-l1 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sfds-black sm:px-5"
				>
					<span class="flex min-w-0 items-center gap-2 font-semibold text-slate-900">
						<ChevronDown
							class="size-4 shrink-0 -rotate-90 text-slate-700 transition-transform group-open:rotate-0"
							aria-hidden="true"
						/>
						<span>{section.heading}</span>
					</span>
					{#if hasReview && progress.of > 0}
						<span class="shrink-0 text-sm whitespace-nowrap text-slate-700 tabular-nums">
							{progress.decided} of {progress.of} decided
						</span>
					{/if}
				</summary>
				<AllPagesRowList
					paths={section.shown}
					{hasReview}
					{columns}
					{showNotes}
					{showKarl}
					{titleFor}
					{statusOf}
					{metaFor}
					{typeOf}
					{hasNotes}
				/>
			</details>
		{:else}
			<AllPagesRowList
				paths={section.shown}
				{hasReview}
				{columns}
				{showNotes}
				{showKarl}
				{titleFor}
				{statusOf}
				{metaFor}
				{typeOf}
				{hasNotes}
			/>
		{/if}
	{/each}
</section>
