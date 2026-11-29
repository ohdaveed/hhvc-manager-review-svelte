<script lang="ts">
	import { review } from '$lib/review/review.svelte';
	import { onMount, tick, untrack } from 'svelte';
	import { warnBeforeLeaving } from '$lib/stores/leaveGuard';
	import { page } from '$app/stores';
	import { afterNavigate, goto, replaceState } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { draftsStore } from '$lib/stores/draftPages';
	import { pageTitleFor } from '$lib/corpus/pageTitle';
	import { isDraftPath, reviewHrefFor, routePathFor } from '$lib/corpus/draftPath';
	import { PREVIEW_WIDTHS, fitFrame, pageStore } from '$lib/stores/pageData.svelte';
	import {
		editsLoaded,
		editsStore,
		isOwnEdit,
		loadReview,
		pagesStore,
		queueOrder
	} from '$lib/stores/reviewState';
	import { STATUS_LABELS } from '$lib/review/statusLabels';
	import { sessionStore } from '$lib/stores/session.svelte';
	import ReviewWorkspace from '$lib/components/workspace/ReviewWorkspace.svelte';
	import WalkthroughHeader from '$lib/components/workspace/WalkthroughHeader.svelte';
	import SiteMapView from '$lib/components/workspace/SiteMapView.svelte';
	import BlueprintView from '$lib/components/workspace/BlueprintView.svelte';
	import CollapsedPanelRail from '$lib/components/workspace/layout/CollapsedPanelRail.svelte';
	import MockupCanvas from '$lib/components/workspace/layout/MockupCanvas.svelte';
	import QueueRailContent from '$lib/components/workspace/layout/QueueRailContent.svelte';
	import ReviewToolbar from '$lib/components/workspace/layout/ReviewToolbar.svelte';
	import SignedOutBanner from '$lib/components/workspace/layout/SignedOutBanner.svelte';
	import { buildWalkthrough } from '$lib/karl/walkthrough';
	import { wantsWalkthrough, withWalkthrough } from '$lib/karl/walkthroughLink';
	import { reviewRecordFor } from '$lib/karl/reviewRecord';
	import { outlineSummary, placementsFor } from '$lib/karl/placement';
	import { setOutlineContext } from '$lib/karl/outlineContext';
	import { pagesByKey } from '$lib/data';
	import { orderGroupedSections } from '$lib/landing/groups';
	import { QUEUE_KEY, isPlainKey } from '$lib/review/shortcuts';
	import { triggerReviewExportDownload } from '$lib/data/exportReview';

	let { children } = $props();

	// Dynamically pick the page data based on slug for the workspace
	const currentPath = $derived(routePathFor($page.params));
	const pageData = $derived(pageStore.pages.find((p) => p.id === currentPath));

	// This page's review record: its decision, edited slug and stale-edit flags.
	// The Karl outline, the Blueprint and the walkthrough all take this one.
	const recordHere = $derived(
		pageData
			? reviewRecordFor(pageData.id, $pagesStore, $editsStore, pageStore.staleEditsOn(pageData.id))
			: null
	);

	// Built on demand rather than eagerly: it walks the page against the whole
	// Karl panel inventory, and 28 of the 29 pages are not the one on screen.
	//
	// Two arguments here are the ones to get right, and both were wrong before:
	//
	// - `pagesByKey`, NOT `pageStore.pages`. The transcript resolves card and
	//   link destinations by TARGET KEY; handed the array it resolved none, and
	//   130 chooser labels across the corpus degraded to raw keys.
	// - the copy as RECORDED, not the page on screen. The walkthrough rebuilds
	//   the page the reviewer approved: their saved edits, and none of the typing
	//   still unsaved on the mockup. `pageData` is the copy as shown.
	const walkthrough = $derived(
		pageStore.mode === 'walkthrough' && pageData
			? buildWalkthrough(
					pageStore.recordedPage(pageData.id, $pagesStore, $editsStore) ?? pageData,
					pagesByKey,
					recordHere
				)
			: null
	);
	// The Karl outline (decisions in docs/plans/2026-11-23-karl-field-mapping-layer.md).
	// Off on draft routes by an explicit check, not by `pageData` being absent:
	// a draft IS in `pageStore.pages`, and its content type is the model's guess,
	// so a placement there would read as more settled than it is (decision 12).
	const onDraft = $derived(Boolean(currentPath && isDraftPath(currentPath)));
	// Built once for every Karl reader: the outline over the mockup, the
	// Blueprint, and the decision panel's readiness line. No longer gated on a
	// Karl view being open, because the readiness line is shown beside every
	// decision; `$derived` is lazy, so it still only runs while something reads it.
	const placementsHere = $derived(
		pageData && !onDraft
			? placementsFor(
					pageData as unknown as Parameters<typeof placementsFor>[0],
					recordHere,
					pagesByKey
				)
			: null
	);
	const outlinePlacements = $derived(pageStore.karlOutline ? placementsHere : null);
	const blueprintPlacements = $derived(pageStore.mode === 'blueprint' ? placementsHere : null);
	// The Build in Karl view is on screen: not merely the mode, which stays set
	// on a page that has no Karl view and falls back to the review.
	const building = $derived(Boolean(blueprintPlacements && pageData));
	// The outline's own one-line summary, so the decision panel and the outline
	// bar can never describe the same page two ways.
	const karlReadiness = $derived(placementsHere ? outlineSummary(placementsHere) : null);

	/**
	 * Blueprint → page: back to the mockup with the outline on, the field
	 * scrolled into the preview and focused, and a brief highlight.
	 *
	 * `scrollTop` on the preview region, not `scrollIntoView`, for the reason the
	 * walkthrough drawer gives: the preview is a nested scroll container inside a
	 * fixed-height grid, and `scrollIntoView` scrolls every ancestor too. Signed
	 * out, the field is plain text, so it gets `tabindex="-1"` to take focus.
	 */
	async function showOnPage(fieldId: string) {
		pageStore.setKarlOutline(true);
		pageStore.showReview();
		await tick();
		const region = document.querySelector<HTMLElement>(
			'[role="region"][aria-label="Mockup preview"]'
		);
		const el = region?.querySelector<HTMLElement>(`[data-rewrite-field="${CSS.escape(fieldId)}"]`);
		if (!region || !el) return;
		region.scrollTop += el.getBoundingClientRect().top - region.getBoundingClientRect().top - 32;
		if (el.tagName !== 'BUTTON') el.setAttribute('tabindex', '-1');
		el.focus({ preventScroll: true });
		el.classList.add('karl-jump-highlight');
		setTimeout(() => el.classList.remove('karl-jump-highlight'), 2000);
	}

	setOutlineContext({
		get placements() {
			return outlinePlacements;
		},
		get always() {
			return placementsHere;
		}
	});

	const copiedHere = $derived(
		walkthrough && pageData
			? walkthrough.steps.filter((s) => pageStore.isCopied(pageData.id, s.id)).length
			: 0
	);

	// `pagesStore` is keyed by the routable id, the same lookup `reviewRecordFor`
	// uses.
	// No live row means this page is not part of the loaded review (or nothing
	// loaded at all), so an edit here has nothing to attach itself to. The Fields
	// tab needs it to persist, so it is resolved once here rather than in three
	// places further down.
	const livePageId = $derived($pagesStore.find((p) => p.path === pageData?.id)?.id);

	// The layout stays mounted across slug navigation, so the page change has to
	// be announced -- nothing else observes it, and the selection used to carry
	// over onto the next page's fields. `pre`, so the store is scoped to the new
	// page before its edit targets render and read `isSelected`.
	$effect.pre(() => {
		pageStore.enterPage(pageData?.id);
	});

	// Which saved edits no longer answer their base copy (ADR 0001); the store
	// drops a slow pass a newer one has overtaken. Tracks the page list
	// shallowly, since a re-merged draft page is a new base.
	$effect(() => {
		const edits = $editsStore;
		const live = $pagesStore;
		void [...pageStore.pages];
		void pageStore.syncEditStatus(live, edits);
	});

	// Saved edits onto the mockup: after `loadReview`, on every realtime insert,
	// and when an unsaved change closes (a save that arrived during the typing was held
	// back for it). Tracks the stores, the page list shallowly and the unsaved change
	// keys -- not the copy itself, which this effect writes.
	$effect(() => {
		const edits = $editsStore;
		const loaded = $editsLoaded;
		const live = $pagesStore;
		void [...pageStore.pages];
		void Object.keys(pageStore.unsavedChanges);
		untrack(() => pageStore.hydrate({ livePages: live, edits, editsLoaded: loaded, isOwnEdit }));
	});

	// Unsaved changes on EVERY page, typed or accepted -- work does not follow the
	// reviewer, and a pill that dropped to zero on navigating would say it was
	// gone. Deliberately NOT the selected-field count; the footer's "Save N
	// changes" is this page's share of the same number.
	const unsavedCount = $derived(pageStore.unsavedChangeCount());

	// The toolbar's previous / next buttons step through the queue in the order
	// the sidebar renders it (`queueOrder`: themed groups, then the pages not in
	// the review yet), so they land on the row above or below the current one. Signed out
	// the queue lists the corpus, so the fallback is corpus order. (They replace
	// a single "First page" link, which jumped to the queue's top and was the
	// toolbar's only navigation.)
	//
	// The order is taken when the queue's MEMBERSHIP changes, not on every
	// decision. When the queue grouped by status, a decision moved its row to
	// another group, so an order that followed it sent Next somewhere else the
	// moment a reviewer chose Approved: measured on 2026-11-26, approving the
	// About page moved it to the end of the queue and greyed Next out, with 37
	// undecided pages still to go. Themed groups no longer move a decided row,
	// but holding the order keeps Next stable even if they ever do again.
	const queueMembership = $derived(
		review.rows.map((p) => p.path).join('\n') + '\n\n' + review.unreviewed.join('\n')
	);
	const order = $derived.by(() => {
		void queueMembership;
		const customOrder = pageStore.queueSectionOrder;
		return untrack(() => {
			return review.rows.length > 0
				? queueOrder(review.rows, review.unreviewed, customOrder)
				: orderGroupedSections(
						pageStore.pages.map((p) => p.id),
						customOrder
					).flatMap((s) => s.paths);
		});
	});
	const at = $derived(currentPath ? order.indexOf(currentPath) : -1);
	const prevPath = $derived(at > 0 ? order[at - 1] : undefined);
	const nextPath = $derived(at >= 0 && at < order.length - 1 ? order[at + 1] : undefined);
	const titleOf = (path: string) => pageTitleFor(path, pageStore.pages, $draftsStore, 'empty');

	/**
	 * Build in Karl hides both rails, so the queue becomes a stepper in its top
	 * bar: every page in the queue's own order, named by its section and its
	 * place in it ("Report a problem · 3 of 12"). Drafts are left out: a draft
	 * has no Karl view (decision 12), so stepping onto one would drop out of the
	 * mode with no rail to get back by.
	 */
	const buildPages = $derived(
		orderGroupedSections(
			order.filter((path) => !isDraftPath(path)),
			pageStore.queueSectionOrder
		).flatMap((section) =>
			section.paths.map((path, i) => ({
				path,
				title: titleOf(path),
				section: section.heading,
				n: i + 1,
				of: section.paths.length
			}))
		)
	);

	/**
	 * This page's recorded decision, for the toolbar badge, the collapsed panel's
	 * dot and the phone Review button. Undefined with no review row (signed out),
	 * when there is no decision to show.
	 */
	const status = $derived($pagesStore.find((p) => p.path === currentPath)?.status);
	const statusLabel = $derived(status ? STATUS_LABELS[status].label : '');

	/**
	 * The mockup frame's real rendered width, bound from the element.
	 *
	 * Measured rather than derived from the preset, because for `fit` -- the
	 * default -- there is no preset to derive from, and that is exactly the
	 * case where the reviewer most needs telling: the frame is whatever the
	 * pane leaves it, which on a 1440px display is 716px, the tablet
	 * rendering.
	 */
	let frameWidth = $state(0);

	/**
	 * Under Fit, how far the frame is zoomed down so the page keeps its desktop
	 * layout in a pane narrower than 1024px (see `fitScale`). 1 means no zoom.
	 * `paneBox` is the canvas's content box: its width minus padding and scrollbar.
	 */
	let paneBox = $state<DOMRectReadOnly | undefined>();
	const fit = $derived(pageStore.previewWidth === 'fit' ? fitFrame(paneBox?.width ?? 0) : null);
	const scale = $derived(fit?.scale ?? 1);
	const frameStyle = $derived.by(() => {
		const preset = PREVIEW_WIDTHS[pageStore.previewWidth];
		if (preset) return `width:${preset}px;max-width:none;flex:none`;
		// `--fit-scale` lets review annotations inside the frame undo the zoom
		// (app.css): the page is previewed small, the tool's own marks are not.
		if (fit)
			return `width:${fit.width}px;max-width:none;flex:none;zoom:${fit.scale};--fit-scale:${fit.scale}`;
		return '';
	});

	/**
	 * In sheet mode the rail always shows its contents: a collapsed rail
	 * inside an overlay would be a 52px strip holding one expand button,
	 * which is not what opening the sheet asked for.
	 */
	const queueCollapsed = $derived(
		pageStore.railCollapsed.queue && pageStore.mobileSheet !== 'queue'
	);
	const panelCollapsed = $derived(
		pageStore.railCollapsed.panel && pageStore.mobileSheet !== 'panel'
	);

	/** Returns focus to whichever button opened the sheet. */
	let sheetOpener: HTMLElement | null = null;

	const openSheet = async (which: 'queue' | 'panel', event: MouseEvent) => {
		sheetOpener = event.currentTarget as HTMLElement;
		pageStore.openSheet(which);
		// A modal sheet takes focus: left on the opener, focus sat behind the
		// sheet in content the `inert` below has just made unreachable.
		await tick();
		document.getElementById(which === 'panel' ? 'reviewPanel' : 'reviewQueueRail')?.focus();
	};

	const closeSheet = async () => {
		pageStore.closeSheet();
		// After the render that lifts `inert` from the toolbar: focusing the
		// opener while it is still inert is silently ignored.
		const opener = sheetOpener;
		sheetOpener = null;
		await tick();
		opener?.focus();
	};

	const onWindowKeydown = (event: KeyboardEvent) => {
		// `defaultPrevented`: an Escape a popover or menu inside the sheet
		// already handled closes that, not the sheet around it.
		if (event.key === 'Escape' && !event.defaultPrevented && pageStore.mobileSheet !== 'none')
			closeSheet();

		// Backslash opens or closes the page queue: the rail from 1024px, the
		// sheet below it. Only where the toolbar's Queue button is on screen to
		// do the same (the review view), and never while typing.
		if (
			event.key === QUEUE_KEY &&
			pageStore.shortcutsOn &&
			pageStore.mode === 'review' &&
			!building &&
			isPlainKey(event)
		) {
			event.preventDefault();
			// 1025px: the stylesheet's sheet rules apply up to and including 1024.
			if (window.matchMedia('(min-width: 1025px)').matches) pageStore.toggleRail('queue');
			else if (pageStore.mobileSheet === 'queue') closeSheet();
			else pageStore.openSheet('queue');
		}
	};

	// A sheet exists only below 1024px. Widened past it (a tablet rotating, a
	// window resized) with one open, nothing reset `mobileSheet`, so the canvas
	// and the other rail stayed `inert` and the backdrop covered the desktop.
	$effect(() => {
		const wide = window.matchMedia('(min-width: 1024px)');
		const onChange = () => {
			if (wide.matches && pageStore.mobileSheet !== 'none') pageStore.closeSheet();
		};
		wide.addEventListener('change', onChange);
		return () => wide.removeEventListener('change', onChange);
	});

	onMount(() => {
		// Rail state is per-device chrome in `localStorage`, read here rather than
		// in the store's constructor: that module is imported during SSR, where
		// `localStorage` does not exist.
		pageStore.loadRailState();
		pageStore.loadShortcuts();
		pageStore.loadPreviewWidth();
		pageStore.loadKarlOutline();
		pageStore.loadCopiedSteps();
		pageStore.loadBlueprintProgress();
		pageStore.loadQueueSectionOrder();

		loadQueue();

		return () => {
			disposed = true;
			cleanup?.();
		};
	});

	// Where the review load stands, for the queue. An empty `pagesStore` means
	// three different things -- still loading, the load failed, or a review with
	// no pages -- and the queue said "This review has no pages yet." for all
	// three, measured 1.5s into a normal load. The landing page tells them apart
	// the same way.
	let queueLoad = $state<'loading' | 'ready' | 'failed'>('loading');

	// If the layout is torn down before loadReview resolves -- a slow Supabase
	// round trip plus quick navigation -- the destroy callback fires while
	// cleanup is still undefined, and the subscription then installs after
	// teardown with nothing left to remove it. Remounting would stack channels.
	// Plain `let`s, at this scope so Try again can reach them.
	let disposed = false;
	let cleanup: (() => void) | undefined;

	function loadQueue() {
		queueLoad = 'loading';
		return loadReview()
			.then((fn) => {
				if (disposed) fn();
				else cleanup = fn;
				queueLoad = 'ready';
			})
			.catch((err: unknown) => {
				// A rejection means loadReview returned no cleanup, so there is none to
				// store and nothing believed subscribed. `warn`, not `error`: the e2e
				// console gate fails on `console.error` only.
				console.warn('Review workspace: could not load the review:', err);
				queueLoad = 'failed';
			});
	}

	// ---- the walkthrough's deep link (`?view=walkthrough`) ----------------
	//
	// URL -> view: a navigation that arrives with the parameter opens the
	// walkthrough. It is held as `pendingWalkthrough` until the page exists,
	// because a draft route renders before its draft has loaded. Registered
	// AFTER the onMount above, so on first load the rail state is read before
	// `enterWalkthrough` captures it to restore on exit.
	let pendingWalkthrough = $state(false);
	// False until SvelteKit's first `afterNavigate`. The hydration effects run
	// INSIDE the root component's constructor, before the client has assigned
	// `root`, and `replaceState` calls `root.$set` -- measured: an uncaught
	// "Cannot read properties of undefined (reading '$set')" on a deep-linked
	// load. SvelteKit fires `afterNavigate` only once that assignment is done.
	let routerReady = $state(false);
	afterNavigate(({ to }) => {
		routerReady = true;
		pendingWalkthrough = Boolean(to && wantsWalkthrough(to.url));
	});
	$effect(() => {
		if (!pendingWalkthrough || !pageData) return;
		pendingWalkthrough = false;
		if (pageStore.mode !== 'walkthrough') pageStore.enterWalkthrough();
	});

	// View -> URL: entering adds the parameter, so the address bar can be
	// bookmarked or sent; leaving strips it, so a reload after Exit lands on
	// the mockup. Read from `location`, not `$page.url`: this effect should run
	// on a change of view or page, not on its own `replaceState`.
	$effect(() => {
		if (!routerReady) return;
		const on = pageStore.mode === 'walkthrough';
		void currentPath;
		const here = new URL(location.href);
		if (wantsWalkthrough(here) === on) return;
		// The current location with one query parameter changed: it is already a
		// resolved URL (base path included), so there is nothing to resolve().
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		replaceState(withWalkthrough(here, on), $page.state);
	});

	$effect(() => {
		const target = pageStore.highlight;
		if (!target) return;
		if (pageStore.mode !== 'review') pageStore.showReview();
		let cancelled = false;
		tick().then(() => {
			if (cancelled) return;
			const root = document.getElementById('mockPage');
			if (!root) return;
			for (const prev of root.querySelectorAll('[data-sidebar-highlight]')) {
				prev.removeAttribute('data-sidebar-highlight');
			}
			let match: Element | null = null;
			if (target.kind === 'field' || target.kind === 'link') {
				match = root.querySelector(`[data-rewrite-field="${CSS.escape(target.target)}"]`);
			} else if (target.kind === 'section') {
				match = root.querySelector(`[data-section-key="${CSS.escape(target.target)}"]`);
			} else if (target.kind === 'whatToKnow') {
				match = root.querySelector('.what-to-know');
			} else if (target.kind === 'readability') {
				match = root.querySelector('.page-summary') ?? root.querySelector('.page-content');
			}
			if (match) {
				match.setAttribute('data-sidebar-highlight', 'true');
				match.scrollIntoView({ behavior: 'smooth', block: 'center' });
			}
		});
		return () => {
			cancelled = true;
		};
	});
</script>

<!-- 280 / 1fr / 380, up from 250 / 1fr / 300. The review panel needs the extra
     80px for the diff cards; the queue needs it for the sub-lines. Collapsed
     rails are 52px (design 2a) — the buttons live here, the rail contents are
     the 2a pass. -->
<svelte:window
	onkeydown={onWindowKeydown}
	onbeforeunload={(e) => warnBeforeLeaving(e, pageStore.unsavedChangeCount())}
/>

<!-- Without JS nothing measures the pane, so the frame would stay unpainted
     (see `.mockup-frame[data-measured='false']`). The mockups are static and
     readable signed out, so they stay readable with scripts off too. -->
<svelte:head>
	<noscript>
		<style>
			.mockup-frame[data-measured='false'] {
				visibility: visible !important;
			}
		</style>
	</noscript>
</svelte:head>

<div
	class="review-shell grid h-screen w-full grid-rows-[minmax(0,1fr)] overflow-hidden bg-muted/40"
	data-sheet={pageStore.mobileSheet}
	data-build={building ? '' : undefined}
	style="grid-template-columns: {building
		? 'minmax(0, 1fr)'
		: `${pageStore.railCollapsed.queue ? '' : '280px '}1fr ${
				pageStore.railCollapsed.panel ? '52px' : '380px'
			}`}"
>
	<!-- Backdrop for the narrow-viewport sheets. A real element rather than a
	     giant box-shadow, because it has to take the click that closes the
	     sheet. Rendered only when one is open. -->
	{#if pageStore.mobileSheet !== 'none'}
		<button
			type="button"
			class="sheet-backdrop"
			tabindex="-1"
			aria-label={pageStore.mobileSheet === 'queue' ? 'Close queue' : 'Close review panel'}
			onclick={closeSheet}
		></button>
	{/if}

	<!-- Skip link. MEASURED before this existed: from a fresh load, 60 Tab
	     presses never reached Approve/Revise/Blocked. Every edit target in the
	     mockup is a focus stop and there are 40+ of them on a typical page, all
	     of them ahead of the review panel in DOM order, so the decision -- the
	     one thing this tool exists to record -- was effectively keyboard-only
	     in theory and unreachable in practice.

	     Deliberately the FIRST focusable element in the shell, ahead of the
	     queue's collapse button, and visible only while focused. -->
	<!-- Inert while a sheet is open: it sits outside both rails, so Tab from
	     inside the modal sheet could reach it, and its target may be inert. -->
	<a href="#reviewPanel" class="skip-to-panel" inert={pageStore.mobileSheet !== 'none'}
		>Skip to review panel</a
	>

	<!-- Left Sidebar: Global Navigation & Review Queue -->
	<!-- Below 1024px either rail can open as a sheet over the canvas. Open, it is
	     a modal dialog: `inert` on everything else keeps focus and the reading
	     cursor inside it, and its close control says Close, not Collapse. -->
	<aside
		id="reviewQueueRail"
		tabindex="-1"
		aria-label="Review queue"
		role={pageStore.mobileSheet === 'queue' ? 'dialog' : undefined}
		aria-modal={pageStore.mobileSheet === 'queue' ? 'true' : undefined}
		inert={pageStore.mobileSheet === 'panel'}
		data-collapsed={queueCollapsed ? '' : undefined}
		class="queue-rail flex h-full min-w-0 flex-col border-r bg-background"
	>
		<!-- Every column's top row is `h-12` with a bottom border, so the queue,
		     the canvas toolbar and the panel's tabs share one 48px band and one
		     border line. They used to be 83px, 48px and 48px-on-grey: three tops
		     that read as three unrelated strips. -->
		<!-- Collapsed, the rail draws nothing and takes no grid track: the
		     toolbar's Queue button opens it. It used to be a 52px strip with two
		     unlabelled icons, on screen most of the time since the queue starts
		     collapsed (2026-11-27). -->
		{#if !queueCollapsed}
			<QueueRailContent {queueLoad} onRetry={loadQueue} onCloseSheet={closeSheet} />
		{/if}
	</aside>

	<!-- Center Canvas: The Mockup -->
	<!-- This carried `onclick={() => (pageStore.activeField = null)}` to deselect
	     on a background click. `activeField` became `selectedFieldIds` in 1b and
	     the handler was not updated, so it has been assigning a property nothing
	     reads -- a no-op, and svelte-check's only error in this file. Removed
	     rather than repointed at `clearSelection()`: that would ALSO drop pending
	     cards and the typed instruction, so a stray click on the canvas would
	     discard work. Restoring the affordance is a design call, not a rename.
	     It also carried `role="presentation"`, there only for that handler. Once
	     the root layout stopped wrapping every page in its own <main>, the role
	     left review pages with NO main landmark, so it is gone too. -->
	<main
		class="relative flex h-full cursor-default flex-col overflow-hidden bg-[#e2e7ef]"
		inert={pageStore.mobileSheet !== 'none'}
	>
		{#if sessionStore.knownSignedOut}
			<SignedOutBanner />
		{/if}

		<!-- Toolbar (Top) -->
		{#if pageStore.mode === 'sitemap'}
			<SiteMapView onExit={() => pageStore.showReview()} />
		{:else if pageStore.mode === 'blueprint' && blueprintPlacements && pageData}
			<BlueprintView
				placements={blueprintPlacements}
				page={pageData}
				pageId={pageData.id}
				{status}
				pages={buildPages}
				onGo={(path) => goto(resolve(reviewHrefFor(path)))}
				onExport={() => triggerReviewExportDownload(pageStore.pages, $pagesStore, $editsStore)}
				onExit={() => pageStore.showReview()}
				onShow={showOnPage}
			/>
		{:else}
			{#if pageStore.mode === 'walkthrough' && walkthrough}
				<!-- The navy bar replaces the canvas toolbar while rebuilding, and
				     spans the drawer as well as the mockup. -->
				<WalkthroughHeader
					{walkthrough}
					copied={copiedHere}
					onExit={() => pageStore.exitWalkthrough()}
				/>
			{:else}
				<ReviewToolbar
					{currentPath}
					{pageData}
					{prevPath}
					{nextPath}
					{titleOf}
					{status}
					{statusLabel}
					{unsavedCount}
					{frameWidth}
					{scale}
					onOpenSheet={openSheet}
				/>
			{/if}

			<MockupCanvas
				{outlinePlacements}
				{panelCollapsed}
				{walkthrough}
				{pageData}
				{frameStyle}
				bind:frameWidth
				bind:paneBox
			>
				{@render children()}
			</MockupCanvas>
		{/if}
	</main>

	<!-- Right Sidebar: Contextual Manager Review & Checks -->
	<!-- `tabindex="-1"` so the skip link's fragment can move focus here. It adds
	     no tab stop of its own; only a non-negative value would. -->
	<section
		id="reviewPanel"
		tabindex="-1"
		aria-label="Review panel"
		role={pageStore.mobileSheet === 'panel' ? 'dialog' : undefined}
		aria-modal={pageStore.mobileSheet === 'panel' ? 'true' : undefined}
		inert={pageStore.mobileSheet === 'queue'}
		class="panel-rail flex h-full min-w-0 flex-col overflow-hidden border-l bg-background"
	>
		{#if panelCollapsed}
			<CollapsedPanelRail {status} {statusLabel} {unsavedCount} />
		{:else}
			<ReviewWorkspace
				{pageData}
				{livePageId}
				{karlReadiness}
				karlViews={!onDraft}
				{prevPath}
				{nextPath}
				{titleOf}
				collapseLabel={pageStore.mobileSheet === 'panel'
					? 'Close review panel'
					: 'Collapse review panel'}
				onCollapse={() =>
					pageStore.mobileSheet === 'panel' ? closeSheet() : pageStore.toggleRail('panel')}
			/>
		{/if}
	</section>
</div>

<style>
	/* Visible only while focused. Off-screen rather than `display: none`, which
	   would take it out of the focus order and defeat the purpose. */
	/* Build in Karl takes the whole window: the queue is the stepper in its top
	   bar and the review is one tab away, so neither rail is drawn -- not even
	   collapsed. The grid template drops their tracks (inline, above); this
	   stops them painting. The skip link goes too: its target is the panel. */
	.review-shell[data-build] > .queue-rail,
	.review-shell[data-build] > .panel-rail,
	.review-shell[data-build] > .skip-to-panel {
		display: none;
	}

	/* Above 1024px a collapsed queue is not drawn at all; its grid track is
	   dropped inline, above. Up to 1024px the rail is a sheet, hidden and shown
	   by the rules further down. */
	@media (min-width: 1025px) {
		.queue-rail[data-collapsed] {
			display: none;
		}
	}

	.skip-to-panel {
		position: absolute;
		left: -9999px;
		z-index: 50;
		border-radius: 0 0 4px 0;
		background: var(--color-sfds-action);
		padding: 0.625rem 1rem;
		font-size: 0.8125rem;
		font-weight: 600;
		color: #fff;
	}

	.skip-to-panel:focus-visible {
		left: 0;
		top: 0;
	}

	/* The rails are viewport business, not container business, and this is the
	   one place a media query is still right: whether a 280px queue and a 380px
	   panel can be afforded depends on the real device, not on any element.
	   Below 1024px they cannot -- at a 390px viewport the two rails claimed
	   660px and squeezed the mockup frame to 2px, so the mockup could never
	   reach its own mobile layout however narrow the window got.

	   Hidden rather than shrunk. Both rails already have toggles
	   (`pageStore.toggleRail`), so the controls are not lost; a 130px queue
	   would be neither usable nor honest about the space. */
	@media (max-width: 1024px) {
		/* The grid template is an inline style, because the rail widths are
		   reactive state (`pageStore.railCollapsed`). `!important` is what
		   overrides an inline declaration from a stylesheet, and this is the
		   case it exists for -- there is no selector specificity that beats
		   inline otherwise.

		   Collapsing the template is required, not merely tidy: `display: none`
		   removes the rails but leaves their grid TRACKS, so at a 390px
		   viewport the canvas still measured 280px and the mockup frame 201px.
		   The rails have to stop reserving width, not just stop painting. */
		.review-shell {
			grid-template-columns: 1fr !important;
		}

		.queue-rail,
		.panel-rail {
			display: none;
		}

		/* ...unless one has been asked for. Then it comes back as a full-height
		   overlay over the canvas, which is the part that was missing: hiding
		   the rails also hid their own toggles, because those are rendered
		   inside them, so 19 controls -- the queue, the tabs, the entire
		   decision control -- had no route back at all. The toolbar's Queue
		   and Review buttons are that route; this is where they lead. */
		.review-shell[data-sheet='queue'] .queue-rail,
		.review-shell[data-sheet='panel'] .panel-rail {
			position: fixed;
			z-index: 40;
			display: flex;
			inset-block: 0;
			width: min(100vw, 360px);
			box-shadow: 0 0 24px rgb(0 0 0 / 0.25);
		}

		@media (max-width: 420px) {
			.review-shell[data-sheet='queue'] .queue-rail,
			.review-shell[data-sheet='panel'] .panel-rail {
				width: 100vw;
			}
		}

		.review-shell[data-sheet='queue'] .queue-rail {
			inset-inline-start: 0;
		}

		.review-shell[data-sheet='panel'] .panel-rail {
			inset-inline-end: 0;
		}
	}

	.sheet-backdrop {
		position: fixed;
		inset: 0;
		z-index: 30;
		border: 0;
		background: rgb(0 0 0 / 0.4);
	}
</style>
