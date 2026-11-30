<script lang="ts">
	import { tick, untrack } from 'svelte';
	import { warnBeforeLeaving } from '$lib/stores/leaveGuard';
	import { page } from '$app/stores';
	import { afterNavigate, goto, replaceState } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { draftsStore } from '$lib/stores/draftPages';
	import { pageTitleFor } from '$lib/corpus/pageTitle';
	import { reviewHrefFor, routePathFor } from '$lib/corpus/draftPath';
	import { pageStore, fitFrame, PREVIEW_WIDTHS } from '$lib/stores/pageData.svelte';
	import { editsLoaded, editsStore, isOwnEdit, pagesStore } from '$lib/stores/reviewState';
	import { STATUS_LABELS } from '$lib/review/statusLabels';
	import { supabase } from '$lib/supabase';
	import ReviewQueueRail from '$lib/components/workspace/ReviewQueueRail.svelte';
	import ReviewMainPane from '$lib/components/workspace/ReviewMainPane.svelte';
	import ReviewPanelRail from '$lib/components/workspace/ReviewPanelRail.svelte';
	import { wantsWalkthrough, withWalkthrough } from '$lib/karl/walkthroughLink';
	import { fieldCopy } from '$lib/review/fieldCopy.svelte';
	import { setOutlineContext } from '$lib/karl/outlineContext';
	import {
		applySidebarHighlight,
		computeKarlPlacements,
		computeWalkthroughState,
		showFieldOnPage
	} from '$lib/review/layoutKarl';
	import { queueSteps } from '$lib/review/queueSteps.svelte';
	import { ReviewLoad } from '$lib/review/reviewLoad.svelte';
	import { WalkthroughDeepLink } from '$lib/review/walkthroughDeepLink.svelte';
	import { QUEUE_KEY, isPlainKey } from '$lib/review/shortcuts';
	import { triggerReviewExportDownload } from '$lib/data/exportReview';
	import './review-shell.css';

	let { children } = $props();

	const currentPath = $derived(routePathFor($page.params));
	const pageData = $derived(pageStore.pages.find((p) => p.id === currentPath));
	const walkthroughState = $derived(computeWalkthroughState(pageStore.mode, pageData));
	const karlState = $derived(
		computeKarlPlacements(pageData, currentPath, pageStore.mode, pageStore.karlOutline)
	);

	setOutlineContext({
		get placements() {
			return karlState.outlinePlacements;
		},
		get always() {
			return karlState.placementsHere;
		},
		get page() {
			return karlState.placementsOfPage;
		}
	});

	const livePageId = $derived(fieldCopy.liveRow(pageData?.id)?.id);

	$effect.pre(() => {
		pageStore.enterPage(pageData?.id);
	});

	$effect(() => {
		void [...pageStore.pages];
		void fieldCopy.syncStatus();
	});

	$effect(() => {
		const edits = $editsStore;
		const loaded = $editsLoaded;
		const live = $pagesStore;
		void [...pageStore.pages];
		void Object.keys(pageStore.unsavedChanges);
		untrack(() => pageStore.hydrate({ livePages: live, edits, editsLoaded: loaded, isOwnEdit }));
	});

	const unsavedCount = $derived(pageStore.unsavedChangeCount());
	const stepHere = $derived(queueSteps.around(currentPath || undefined));
	const prevPath = $derived(stepHere.prev);
	const nextPath = $derived(stepHere.next);
	const titleOf = (path: string) => pageTitleFor(path, pageStore.pages, $draftsStore, 'empty');

	const status = $derived(fieldCopy.liveRow(currentPath)?.status);
	const statusLabel = $derived(status ? STATUS_LABELS[status].label : '');

	let frameWidth = $state(0);
	let paneBox = $state<DOMRectReadOnly | undefined>();
	const fit = $derived(pageStore.previewWidth === 'fit' ? fitFrame(paneBox?.width ?? 0) : null);
	const scale = $derived(fit?.scale ?? 1);
	const presetWidth = $derived(PREVIEW_WIDTHS[pageStore.previewWidth]);
	const frameWidthPx = $derived(presetWidth ?? fit?.width);

	const queueCollapsed = $derived(
		pageStore.railCollapsed.queue && pageStore.mobileSheet !== 'queue'
	);
	const panelCollapsed = $derived(
		pageStore.railCollapsed.panel && pageStore.mobileSheet !== 'panel'
	);

	let sheetOpener: HTMLElement | null = null;

	const openSheet = async (which: 'queue' | 'panel', event: MouseEvent) => {
		sheetOpener = event.currentTarget as HTMLElement;
		pageStore.openSheet(which);
		await tick();
		document.getElementById(which === 'panel' ? 'reviewPanel' : 'reviewQueueRail')?.focus();
	};

	const closeSheet = async () => {
		pageStore.closeSheet();
		const opener = sheetOpener;
		sheetOpener = null;
		await tick();
		opener?.focus();
	};

	let signOutError = $state('');
	const signOut = async () => {
		signOutError = '';
		const { error } = await supabase.auth.signOut();
		if (error) signOutError = 'Could not sign out. Try again.';
	};

	const onWindowKeydown = (event: KeyboardEvent) => {
		if (event.key === 'Escape' && !event.defaultPrevented && pageStore.mobileSheet !== 'none')
			closeSheet();

		if (
			event.key === QUEUE_KEY &&
			pageStore.shortcutsOn &&
			pageStore.mode === 'review' &&
			!karlState.building &&
			isPlainKey(event)
		) {
			event.preventDefault();
			if (window.matchMedia('(min-width: 1025px)').matches) pageStore.toggleRail('queue');
			else if (pageStore.mobileSheet === 'queue') closeSheet();
			else pageStore.openSheet('queue');
		}
	};

	function handleBeforeUnload(e: BeforeUnloadEvent) {
		warnBeforeLeaving(e, pageStore.unsavedChangeCount());
	}

	function collapseOrCloseQueue() {
		if (pageStore.mobileSheet === 'queue') closeSheet();
		else pageStore.toggleRail('queue');
	}

	function collapseOrClosePanel() {
		if (pageStore.mobileSheet === 'panel') closeSheet();
		else pageStore.toggleRail('panel');
	}

	function expandPanel() {
		pageStore.toggleRail('panel');
	}

	function toggleQueueRail() {
		pageStore.toggleRail('queue');
	}

	function togglePresent() {
		pageStore.togglePresent();
	}

	function showSitemap() {
		pageStore.showSitemap();
	}

	function showReview() {
		pageStore.showReview();
	}

	function exitWalkthrough() {
		pageStore.exitWalkthrough();
	}

	function hideKarlOutline() {
		pageStore.setKarlOutline(false);
	}

	function goToPage(path: string) {
		void goto(resolve(reviewHrefFor(path)));
	}

	function exportReviewData() {
		triggerReviewExportDownload(pageStore.pages, $pagesStore, $editsStore);
	}

	$effect(() => {
		const wide = window.matchMedia('(min-width: 1024px)');
		const onChange = () => {
			if (wide.matches && pageStore.mobileSheet !== 'none') pageStore.closeSheet();
		};
		wide.addEventListener('change', onChange);
		return () => wide.removeEventListener('change', onChange);
	});

	$effect(() =>
		untrack(() => {
			pageStore.loadRailState();
			pageStore.loadShortcuts();
			pageStore.loadPreviewWidth();
			pageStore.loadKarlOutline();
			pageStore.loadCopiedSteps();
			pageStore.loadBlueprintProgress();
			pageStore.loadQueueSectionOrder();
			deepLink.arm();
			return reviewLoad.start();
		})
	);

	const reviewLoad = new ReviewLoad('Review workspace: could not load the review:');
	const queueLoad = $derived(reviewLoad.state === 'retrying' ? 'loading' : reviewLoad.state);

	const deepLink = new WalkthroughDeepLink();
	afterNavigate(({ to }) => deepLink.navigated(Boolean(to && wantsWalkthrough(to.url))));
	$effect(() => {
		if (!deepLink.takeOpen(Boolean(pageData))) return;
		if (pageStore.mode !== 'walkthrough') pageStore.enterWalkthrough();
	});

	$effect(() => {
		const on = pageStore.mode === 'walkthrough';
		void currentPath;
		const here = new URL(location.href);
		if (!deepLink.urlIsStale(on, wantsWalkthrough(here))) return;
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		replaceState(withWalkthrough(here, on), $page.state);
	});

	$effect(() => {
		const target = pageStore.highlight;
		if (!target) return;
		if (pageStore.mode !== 'review') pageStore.showReview();
		let cancelled = false;
		tick().then(() => {
			if (!cancelled) applySidebarHighlight(target);
		});
		return () => {
			cancelled = true;
		};
	});
</script>

<svelte:window onkeydown={onWindowKeydown} onbeforeunload={handleBeforeUnload} />

<svelte:head>
	<noscript>
		<style>
			figure.mockup-frame[data-measured='false'] {
				visibility: visible;
			}
		</style>
	</noscript>
</svelte:head>

<div
	class="review-shell grid h-screen w-full grid-rows-[minmax(0,1fr)] overflow-hidden bg-muted/40"
	data-sheet={pageStore.mobileSheet}
	data-build={karlState.building ? '' : undefined}
	style:--review-grid-cols={karlState.building
		? 'minmax(0, 1fr)'
		: `${pageStore.railCollapsed.queue ? '' : '280px '}1fr ${
				pageStore.railCollapsed.panel ? '52px' : '380px'
			}`}
>
	{#if pageStore.mobileSheet !== 'none'}
		<button
			type="button"
			class="sheet-backdrop"
			tabindex="-1"
			aria-label={pageStore.mobileSheet === 'queue' ? 'Close queue' : 'Close review panel'}
			onclick={closeSheet}
		></button>
	{/if}

	<a href="#reviewPanel" class="skip-to-panel" inert={pageStore.mobileSheet !== 'none'}
		>Skip to review panel</a
	>

	<ReviewQueueRail
		{queueCollapsed}
		isSheetOpen={pageStore.mobileSheet === 'queue'}
		isInert={pageStore.mobileSheet === 'panel'}
		{queueLoad}
		{signOutError}
		onRetry={reviewLoad.retry}
		onCollapseOrClose={collapseOrCloseQueue}
		onSignOut={signOut}
		onShowSitemap={showSitemap}
		onExport={exportReviewData}
	/>

	<ReviewMainPane
		{children}
		isInert={pageStore.mobileSheet !== 'none'}
		{currentPath}
		{pageData}
		{prevPath}
		{nextPath}
		{titleOf}
		{status}
		{statusLabel}
		{unsavedCount}
		bind:frameWidth
		bind:paneBox
		{scale}
		{frameWidthPx}
		{presetWidth}
		{fit}
		{panelCollapsed}
		walkthrough={walkthroughState.walkthrough}
		copiedHere={walkthroughState.copiedHere}
		outlinePlacements={karlState.outlinePlacements}
		blueprintPlacements={karlState.blueprintPlacements}
		onGo={goToPage}
		onExport={exportReviewData}
		onShowReview={showReview}
		onShowField={showFieldOnPage}
		onExitWalkthrough={exitWalkthrough}
		onOpenSheet={openSheet}
		onToggleQueueRail={toggleQueueRail}
		onTogglePresent={togglePresent}
		onShowSitemap={showSitemap}
		onSignOut={signOut}
		onHideOutline={hideKarlOutline}
	/>

	<ReviewPanelRail
		{panelCollapsed}
		isSheetOpen={pageStore.mobileSheet === 'panel'}
		isInert={pageStore.mobileSheet === 'queue'}
		{pageData}
		{livePageId}
		karlReadiness={karlState.karlReadiness}
		karlViews={!karlState.onDraft}
		{status}
		{statusLabel}
		{unsavedCount}
		onExpand={expandPanel}
		onCollapseOrClose={collapseOrClosePanel}
	/>
</div>
