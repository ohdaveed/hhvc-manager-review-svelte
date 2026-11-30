<script lang="ts">
	import { tick, untrack } from 'svelte';
	import { warnBeforeLeaving } from '#lib/stores/leaveGuard.ts';
	import { page } from '$app/state';
	import { afterNavigate, goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { draftsStore } from '#lib/stores/draftPages.ts';
	import { pageTitleFor } from '#lib/corpus/pageTitle.ts';
	import { reviewHrefFor, routePathFor } from '#lib/corpus/draftPath.ts';
	import {
		pageStore,
		fitFrame,
		PREVIEW_WIDTHS,
		BOTH_RAILS_MIN_WIDTH
	} from '#lib/stores/pageData.svelte.ts';
	import { editsLoaded, editsStore, isOwnEdit, pagesStore } from '#lib/stores/reviewState.ts';
	import { STATUS_LABELS } from '#lib/review/statusLabels.ts';
	import { supabase } from '#lib/supabase.ts';
	import ReviewQueueRail from '#lib/components/workspace/ReviewQueueRail.svelte';
	import ReviewMainPane from '#lib/components/workspace/ReviewMainPane.svelte';
	import ReviewPanelRail from '#lib/components/workspace/ReviewPanelRail.svelte';
	import CommandPalette, {
		type PaletteItem
	} from '#lib/components/workspace/CommandPalette.svelte';
	import { review } from '#lib/review/review.svelte.ts';
	import { groupPaths } from '#lib/landing/groups.ts';
	import { wantsWalkthrough, withWalkthrough } from '#lib/karl/walkthroughLink.ts';
	import { fieldCopy } from '#lib/review/fieldCopy.svelte.ts';
	import { setOutlineContext } from '#lib/karl/outlineContext.ts';
	import {
		applySidebarHighlight,
		computeKarlPlacements,
		computeWalkthroughState,
		showFieldOnPage
	} from '#lib/review/layoutKarl.ts';
	import { queueSteps } from '#lib/review/queueSteps.svelte.ts';
	import { ReviewLoad } from '#lib/review/reviewLoad.svelte.ts';
	import { WalkthroughDeepLink } from '#lib/review/walkthroughDeepLink.svelte.ts';
	import { QUEUE_KEY, isPlainKey } from '#lib/review/shortcuts.ts';
	import { triggerReviewExportDownload } from '#lib/data/exportReview.ts';
	import './review-shell.css';

	let { children } = $props();

	const currentPath = $derived(routePathFor(page.params));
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

	const narrowWindow = () => !window.matchMedia('(min-width: 1025px)').matches;

	/**
	 * "Edit with AI": the panel on Fix > Fields. Beside the page the store opens
	 * the rail; below 1024px the panel is a sheet, which needs the focus handling
	 * `openSheet` does, so it is opened here and the store only switches the tab.
	 */
	async function editWithAi(event?: MouseEvent) {
		if (narrowWindow() && pageStore.mobileSheet !== 'panel') {
			if (event) await openSheet('panel', event);
			else pageStore.openSheet('panel');
		}
		pageStore.requestAiEdit();
	}

	let paletteOpen = $state(false);
	const openPalette = () => (paletteOpen = true);

	/**
	 * What the palette offers: the commands the toolbar, the panel's tabs and
	 * the More menu hold, each under its own name, then every page by title.
	 * Built only while it is open -- a list of forty-odd titles has no reason to
	 * be recomputed on every keystroke in a notes box.
	 */
	const paletteItems = $derived.by((): PaletteItem[] => {
		if (!paletteOpen) return [];
		const keys = pageStore.shortcutsOn;
		const canBuild = Boolean(pageData) && !karlState.onDraft;
		const commands: PaletteItem[] = [
			{
				id: 'edit-ai',
				label: 'Edit with AI',
				hint: 'Rewrite the copy you select on the page',
				key: keys ? 'E' : undefined,
				group: 'Commands',
				run: () => void editWithAi()
			},
			...(canBuild
				? [
						{
							id: 'mode',
							label: pageStore.mode === 'blueprint' ? 'Back to review' : 'Build in Karl',
							hint:
								pageStore.mode === 'blueprint'
									? 'Leave Build in Karl'
									: 'This page as Karl blocks, beside the mockup',
							key: keys ? 'K' : undefined,
							group: 'Commands' as const,
							run: () => pageStore.toggleBlueprint()
						},
						{
							id: 'overlay',
							label: pageStore.karlOutline ? 'Hide the Karl overlay' : 'Show the Karl overlay',
							hint: 'Mark each Karl field on the mockup',
							key: keys ? 'O' : undefined,
							group: 'Commands' as const,
							run: () => {
								if (pageStore.mode !== 'review') pageStore.showReview();
								pageStore.setKarlOutline(!pageStore.karlOutline);
							}
						},
						{
							id: 'walkthrough',
							label: 'Start the Karl walkthrough',
							hint: 'Copy this page into Karl one field at a time',
							group: 'Commands' as const,
							run: () => pageStore.enterWalkthrough()
						}
					]
				: []),
			{
				id: 'rethink',
				label: 'Rethink this page',
				hint: 'AI suggestions for plain language, structure and Karl scope',
				group: 'Commands',
				run: () => {
					pageStore.requestRethink();
					if (narrowWindow()) pageStore.openSheet('panel');
				}
			},
			{
				id: 'queue',
				label: pageStore.railCollapsed.queue ? 'Open the page queue' : 'Close the page queue',
				key: keys ? QUEUE_KEY : undefined,
				group: 'Commands',
				run: () => (narrowWindow() ? pageStore.openSheet('queue') : pageStore.toggleRail('queue'))
			},
			{
				id: 'present',
				label: pageStore.presenting ? 'Stop presenting' : 'Present',
				hint: 'Hide the review controls and show the page full size',
				group: 'Commands',
				run: togglePresent
			},
			{
				id: 'propose',
				label: 'Propose a page',
				hint: 'Describe a page that does not exist yet; the assistant drafts it',
				group: 'Commands',
				// eslint-disable-next-line svelte/no-navigation-without-resolve -- resolved, plus a query
				run: () => void goto(`${resolve('/')}?propose`)
			},
			{ id: 'sitemap', label: 'Site map', group: 'Commands', run: showSitemap },
			{ id: 'export', label: 'Export review data', group: 'Commands', run: exportReviewData },
			{
				id: 'home',
				label: 'All pages',
				hint: 'The landing page',
				group: 'Commands',
				run: () => void goto(resolve('/'))
			}
		];
		const sectionOf: Record<string, string> = {};
		for (const section of groupPaths(review.order, pageStore.queueSectionOrder)) {
			for (const path of section.paths) sectionOf[path] = section.heading;
		}
		const pages: PaletteItem[] = review.order
			.filter((path) => path !== currentPath)
			.map((path) => ({
				id: `page:${path}`,
				label: titleOf(path) || path,
				hint: sectionOf[path],
				group: 'Pages',
				run: () => goToPage(path)
			}));
		return [...commands, ...pages];
	});

	const onWindowKeydown = (event: KeyboardEvent) => {
		if (event.key === 'Escape' && !event.defaultPrevented && pageStore.mobileSheet !== 'none')
			closeSheet();

		// The palette is a convention, not a single-key shortcut: it needs a
		// modifier, so dictation cannot type it and it stays on with the keys off.
		if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 'k') {
			event.preventDefault();
			paletteOpen = !paletteOpen;
			return;
		}

		// K, O and E: Build in Karl, the Karl overlay and Edit with AI. The same
		// rules as the decision keys (`isPlainKey`): never while typing, never
		// with a modifier, and off with the shortcuts switch.
		if (pageStore.shortcutsOn && isPlainKey(event) && !paletteOpen) {
			const k = event.key.toLowerCase();
			if (k === 'k' && !karlState.onDraft && pageData && pageStore.mode !== 'walkthrough') {
				event.preventDefault();
				pageStore.toggleBlueprint();
				return;
			}
			if (k === 'o' && !karlState.onDraft && pageStore.mode === 'review') {
				event.preventDefault();
				pageStore.setKarlOutline(!pageStore.karlOutline);
				return;
			}
			if (k === 'e' && pageStore.mode !== 'walkthrough') {
				event.preventDefault();
				void editWithAi();
				return;
			}
		}

		if (
			event.key === QUEUE_KEY &&
			pageStore.shortcutsOn &&
			pageStore.mode === 'review' &&
			!karlState.building &&
			isPlainKey(event)
		) {
			event.preventDefault();
			if (!narrowWindow()) pageStore.toggleRail('queue');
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
		const roomy = window.matchMedia(`(min-width: ${BOTH_RAILS_MIN_WIDTH}px)`);
		const onChange = () => pageStore.fitRailsToWindow();
		roomy.addEventListener('change', onChange);
		return () => roomy.removeEventListener('change', onChange);
	});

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
	// SvelteKit 3 runs navigation hooks for shallow routing too, so the URL
	// sync below would arrive here as a navigation and feed the deep link its own
	// echo. Only real navigations are news to it.
	afterNavigate(({ to, shallow, type }) => {
		if (shallow && type === 'goto') return;
		deepLink.navigated(Boolean(to && wantsWalkthrough(to.url)));
	});
	$effect(() => {
		if (!deepLink.takeOpen(Boolean(pageData))) return;
		if (pageStore.mode !== 'walkthrough') pageStore.enterWalkthrough();
	});

	$effect(() => {
		const on = pageStore.mode === 'walkthrough';
		void currentPath;
		const here = new URL(location.href);
		if (!deepLink.urlIsStale(on, wantsWalkthrough(here))) return;
		// Shallow: rewrites the address and history entry, loads nothing.
		// `replaceState` did this until SvelteKit 3 deprecated it for `goto`.
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		void goto(withWalkthrough(here, on), { shallow: true, replace: true, state: page.state });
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

<CommandPalette bind:open={paletteOpen} items={paletteItems} />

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
		onRetry={reviewLoad.retry}
		onCollapseOrClose={collapseOrCloseQueue}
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
		canBuild={!karlState.onDraft}
		{signOutError}
		onEditWithAi={editWithAi}
		onOpenPalette={openPalette}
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
