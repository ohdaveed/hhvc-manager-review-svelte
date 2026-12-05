<script lang="ts">
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import { tick, type Snippet } from 'svelte';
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
		status = $bindable<StatusFilter>('all'),
		rail = true,
		aside
	}: {
		/** The search box. Bindable so the page can clear it. */
		query?: string;
		/** The status filter. Bindable so the progress card's legend can set it. */
		status?: StatusFilter;
		/**
		 * Whether the theme rail sits beside the list on a wide screen. The page
		 * turns it off while the Propose panel is open, which needs the width;
		 * the rail's other content then follows the list.
		 */
		rail?: boolean;
		/** Rendered in the rail under the theme links: the review guide. */
		aside?: Snippet;
	} = $props();

	const titleFor = (path: string) => pageTitleFor(path, pageStore.pages, $draftsStore);

	/** Review row for `path`, or `undefined` when unreviewed (kept distinct from `needs-review`). */
	const rowOf = (path: string) => fieldCopy.liveRow(path);
	const statusOf = (path: string) => rowOf(path)?.status;
	const hasNotes = (path: string) => (rowOf(path)?.manager_notes ?? '').trim() !== '';

	/** Deduplicated index of corpus pages and drafts (drafts live under their own heading rather than themed groups). */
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

	// Key on loaded rows rather than sessionStore so review columns only render once RLS rows exist.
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

	/** Counts visible listed paths by `statusOf` (not `$pagesStore`) so unreviewed pages never skew chip totals. */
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

	/** Builds status filter chips, omitting zero-count or all-matching chips unless currently active. */
	function buildFilters(paths: string[], activeStatus: StatusFilter) {
		const out: { value: StatusFilter; label: string }[] = [{ value: 'all', label: 'All' }];
		for (const s of QUEUE_STATUS_ORDER) {
			const has = paths.some((p) => statusOf(p) === s);
			const everyPage = has && paths.every((p) => statusOf(p) === s);
			if (s === activeStatus || (has && !everyPage)) {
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
		if (draft.state === 'failed') return { meta: 'Draft failed. Open to retry', tone: 'danger' };
		if (isStaleDraft(draft)) return { meta: 'Drafting stalled. Open to retry', tone: 'danger' };
		if (draft.state === 'drafting')
			return { meta: 'Drafting, about a minute. Safe to keep reviewing.', tone: 'progress' };
		return { meta: 'Draft ready: needs edits', tone: 'default' };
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

	/** Sections default to open so rows stay in the accessibility tree; active filters force matches open. */
	let collapsed = $state<Record<string, boolean>>({});
	const hasAnyOpen = () => visibleState.visible.some((s) => filtering || !collapsed[s.id]);

	function toggleAll() {
		const close = hasAnyOpen();
		collapsed = Object.fromEntries(sections.map((s) => [s.id, close]));
	}

	// Shared column grid keyed to container `@3xl:` width rather than viewport width (since Propose panel narrows the list).
	const columns = $derived(
		hasReview ? '@3xl:grid-cols-[minmax(0,1fr)_9rem_11rem]' : '@3xl:grid-cols-[minmax(0,1fr)_9rem]'
	);

	/** The themes the rail links to: section order only, since title order has no headings. */
	const themes = $derived(sort === 'section' ? sections.filter((s) => s.heading) : []);

	/**
	 * A rail link opens its theme if it was collapsed, then moves focus to the
	 * theme's heading, which also scrolls it into view: a keyboard user lands
	 * on the control for that group, as a mouse user sees it. A search that
	 * matches nothing in a theme hides the heading, so the search is cleared
	 * first rather than jumping to nothing.
	 */
	async function jumpTo(id: string) {
		if (!visibleState.visible.some((s) => s.id === id)) {
			query = '';
			status = 'all';
			template = '';
			withNotes = false;
		}
		collapsed[id] = false;
		await tick();
		document.getElementById(`theme-${id}`)?.focus();
	}
</script>

<!-- Beside the list on a wide screen, the rail: the themes as links with
     their progress, then the review guide. Below `lg`, or while the Propose
     panel holds the width, the links are not shown (each theme heading is
     already a collapsible control in the list) and the guide follows the list. -->
<div class="grid gap-6 {rail ? 'lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start' : ''}">
	<div class="order-last space-y-4 {rail ? 'lg:order-first' : ''}">
		{#if rail && themes.length > 1}
			<nav
				aria-label="Themes"
				class="hidden rounded-[4px] border border-sfds-grey-l2 bg-white py-2 lg:block"
			>
				<p class="px-4 pt-1 pb-2 text-[0.8125rem] font-semibold text-slate-700">Themes</p>
				<ul>
					{#each themes as theme (theme.id)}
						{@const progress = decidedIn(theme.paths)}
						<li>
							<button
								type="button"
								onclick={() => jumpTo(theme.id)}
								class="flex min-h-11 w-full flex-col justify-center px-4 py-1.5 text-left transition-colors hover:bg-sfds-blue-l1/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sfds-black"
							>
								<span class="text-[0.9375rem] leading-[1.375rem] font-medium text-sfds-action">
									{theme.heading}
								</span>
								{#if hasReview && progress.of > 0}
									<span class="text-[0.8125rem] leading-[1.125rem] text-slate-700 tabular-nums">
										<span>{progress.decided} of {progress.of}</span><span class="sr-only">
											decided
										</span>
									</span>
								{/if}
							</button>
						</li>
					{/each}
				</ul>
			</nav>
		{/if}
		{@render aside?.()}
	</div>

	<section
		aria-labelledby="all-pages"
		class="@container min-w-0 overflow-hidden rounded-[4px] border border-sfds-grey-l2 bg-white"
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
			<div
				class="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-sfds-grey-l2 px-5 py-4"
			>
				<p role="status" class="text-slate-800">{emptyMessage}</p>
				<Button variant="outline" onclick={clearAll}>Clear search and filters</Button>
			</div>
		{:else}
			<!-- Column labels for the eye, only where the rows are columns (`@3xl`).
			     Quiet on purpose: small secondary text on white, no band, so they
			     name the columns without competing with the theme headings. Each
			     row's link already carries its template and decision in its name,
			     so these are hidden from the accessibility tree rather than read
			     as a stray line. -->
			<div
				aria-hidden="true"
				class="hidden gap-4 border-t border-sfds-grey-l2 px-4 pt-2.5 pb-2 text-[0.75rem] leading-4 font-semibold text-slate-700 sm:px-5 @3xl:grid {columns}"
			>
				<span>Page</span>
				<span>Template</span>
				{#if hasReview}
					<span>Decision</span>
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
						id="theme-{section.id}"
						class="flex min-h-12 cursor-pointer scroll-mt-4 list-none items-center justify-between gap-3 border-t border-sfds-grey-l2 bg-slate-50 px-4 py-2 marker:content-none hover:bg-sfds-blue-l1 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sfds-black sm:px-5"
					>
						<span
							class="flex min-w-0 items-center gap-2 font-heading text-[1.0625rem] leading-6 font-medium text-slate-900"
						>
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
					{titleFor}
					{statusOf}
					{metaFor}
					{typeOf}
					{hasNotes}
				/>
			{/if}
		{/each}
	</section>
</div>
