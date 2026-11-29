<script lang="ts">
	import { review } from '$lib/review/review.svelte';
	import { onMount, tick, untrack } from 'svelte';
	import { warnBeforeLeaving } from '$lib/stores/leaveGuard';
	import { page } from '$app/stores';
	import { afterNavigate, goto, replaceState } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { Button, buttonVariants } from '$lib/components/ui/button/index.js';
	import { ScrollArea } from '$lib/components/ui/scroll-area/index.js';
	import { Separator } from '$lib/components/ui/separator/index.js';
	import { draftsStore } from '$lib/stores/draftPages';
	import { pageTitleFor } from '$lib/corpus/pageTitle';
	import { isDraftPath, reviewHrefFor, routePathFor } from '$lib/corpus/draftPath';
	import { pageStore } from '$lib/stores/pageData.svelte';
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
	import { supabase } from '$lib/supabase';
	import {
		ArrowLeft,
		ChevronLeft,
		ChevronRight,
		ChevronsLeft,
		Download,
		Ellipsis,
		List,
		Maximize2,
		Monitor,
		Presentation,
		Smartphone,
		Tablet
	} from '@lucide/svelte';
	import * as ToggleGroup from '$lib/components/ui/toggle-group/index.js';
	import {
		PREVIEW_WIDTHS,
		fitFrame,
		previewBand,
		type PreviewWidth
	} from '$lib/stores/pageData.svelte';
	import ReviewQueue from '$lib/components/workspace/ReviewQueue.svelte';
	import ReviewWorkspace from '$lib/components/workspace/ReviewWorkspace.svelte';
	import SiteHeader from '$lib/components/sfgov/SiteHeader.svelte';
	import SiteFooter from '$lib/components/sfgov/SiteFooter.svelte';
	import WalkthroughHeader from '$lib/components/workspace/WalkthroughHeader.svelte';
	import WalkthroughDrawer from '$lib/components/workspace/WalkthroughDrawer.svelte';
	import SiteMapView from '$lib/components/workspace/SiteMapView.svelte';
	import BlueprintView from '$lib/components/workspace/BlueprintView.svelte';
	import { buildWalkthrough } from '$lib/karl/walkthrough';
	import { wantsWalkthrough, withWalkthrough } from '$lib/karl/walkthroughLink';
	import { reviewRecordFor } from '$lib/karl/reviewRecord';
	import { outlineSummary, placementsFor } from '$lib/karl/placement';
	import { setOutlineContext } from '$lib/karl/outlineContext';
	import { pagesByKey } from '$lib/data';
	import { groupPaths } from '$lib/landing/groups';
	import { QUEUE_KEY, isPlainKey } from '$lib/review/shortcuts';
	import { triggerReviewExportDownload } from '$lib/data/exportReview';

	let { children } = $props();

	// The "Karl tags" switch that used to sit in the toolbar is gone. It was
	// permanently `disabled` because nothing reads the state, so it was a
	// control that could never do anything, and it cost ~100px of a toolbar
	// measured at ZERO slack between 1080px and 1400px -- at 1100px the page
	// slug was being squeezed to 0px wide and the type badge collided with
	// this switch's label. Removing dead chrome is what makes room for the
	// preview-width control, which reviewers can actually use.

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
		return untrack(() => {
			return review.rows.length > 0
				? queueOrder(review.rows, review.unreviewed)
				: pageStore.pages.map((p) => p.id);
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
		groupPaths(order.filter((path) => !isDraftPath(path))).flatMap((section) =>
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

	/** Stays on this page: the banner and read-only mode follow
	 *  `onAuthStateChange`, so there is nowhere to send anyone. */
	let signOutError = $state('');
	const signOut = async () => {
		signOutError = '';
		const { error } = await supabase.auth.signOut();
		if (error) signOutError = 'Could not sign out. Try again.';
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

	/**
	 * The "More" menu is a native popover, so the browser owns its open state,
	 * light dismiss and Escape. It is top-layer and so not positioned by its
	 * parent: on opening it is put under the button that opened it.
	 */
	const placeMore = (event: ToggleEvent) => {
		if (event.newState !== 'open') return;
		const menu = event.currentTarget as HTMLElement;
		const opener = document.getElementById('toolbarMoreButton')?.getBoundingClientRect();
		if (!opener) return;
		menu.style.top = `${opener.bottom + 6}px`;
		menu.style.right = `${Math.max(8, window.innerWidth - opener.right)}px`;
	};

	const previewOptions: { value: PreviewWidth; label: string; icon: typeof Monitor }[] = [
		{ value: 'fit', label: 'Fit to pane', icon: Maximize2 },
		{ value: 'desktop', label: 'Desktop width, 1024px', icon: Monitor },
		{ value: 'tablet', label: 'Tablet width, 768px', icon: Tablet },
		{ value: 'phone', label: 'Phone width, 390px', icon: Smartphone }
	];

	const setPreview = (value: string) => {
		// ToggleGroup emits '' when the active item is toggled off. There is
		// always a width, so that is a no-op rather than a write -- the same
		// trap the decision control fell into.
		if (value) pageStore.setPreviewWidth(value as PreviewWidth);
	};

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

<!-- The decision as a dot: the bar colour for a decided status, a ring for
     "Undecided" (an empty slot, as the queue's progress bar shows it).
     Decorative wherever it appears beside the words; the collapsed panel
     gives its own a label. -->
<!-- How far the review is, on the Queue button: "4/41" to the eye, and
     "4 of 41 decided" to a screen reader, after the visible word "Queue". No
     comma: markup whitespace lands before it, and the name read "Queue , 4 of
     41 decided". Only once a review has loaded: signed out there is nothing to
     count. -->
{#snippet queueCount()}
	{#if review.loaded}
		<span class="font-normal text-sfds-slate-l3 tabular-nums" aria-hidden="true"
			>{review.decided}/{review.total}</span
		><span class="sr-only"> {review.decided} of {review.total} decided</span>
	{/if}
{/snippet}

{#snippet statusDot(s: NonNullable<typeof status>)}
	<span
		class="inline-block size-2.5 flex-none rounded-full {s === 'needs-review'
			? 'border border-sfds-slate-l2 bg-white'
			: STATUS_LABELS[s].bar}"
		aria-hidden="true"
	></span>
{/snippet}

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
			<!-- The way back to `/`, which nothing in the workspace offered before:
			     the landing page (progress, propose a page, every page) was a dead
			     end once a reviewer left it. The app name and the account moved
			     out of this row -- the name to the link's destination, the account
			     to the rail footer -- so the queue starts 35px higher. -->
			<div class="flex h-12 flex-none items-center gap-2 border-b border-border pr-3 pl-5">
				<a
					href={resolve('/')}
					class="flex min-w-0 flex-1 items-center gap-1.5 text-[0.8125rem] font-semibold text-sfds-action hover:underline max-lg:min-h-11"
					data-testid="all-pages-link"
				>
					<ArrowLeft class="size-3.5 flex-none" aria-hidden="true" />
					All pages
				</a>
				<Button
					variant="outline"
					size="icon"
					class="size-7 flex-none max-lg:size-11"
					title={pageStore.mobileSheet === 'queue' ? 'Close queue' : 'Collapse queue'}
					aria-label={pageStore.mobileSheet === 'queue' ? 'Close queue' : 'Collapse queue'}
					onclick={() =>
						pageStore.mobileSheet === 'queue' ? closeSheet() : pageStore.toggleRail('queue')}
				>
					<ChevronsLeft class="size-3.5" />
				</Button>
			</div>
			<ScrollArea class="min-h-0 flex-1">
				<ReviewQueue loadState={queueLoad} onRetry={loadQueue} />
			</ScrollArea>
			<Separator />
			<!-- Who is signed in, and the way out: account business, so it sits with
			     the rail's other utilities rather than above the work. Still inside
			     the rail, so the queue sheet carries it below 1024px. -->
			{#if sessionStore.signedIn && sessionStore.email}
				<div class="flex min-w-0 items-center gap-2 px-5 pt-3 text-xs">
					<span
						class="min-w-0 truncate text-sfds-slate-l3"
						title={sessionStore.email}
						data-testid="signed-in-email">{sessionStore.email}</span
					>
					<button
						type="button"
						class="min-h-6 flex-none font-semibold text-sfds-action underline-offset-2 hover:underline max-lg:min-h-11 max-lg:px-2"
						onclick={signOut}>Sign out</button
					>
				</div>
				{#if signOutError}
					<p class="px-5 pt-1 text-xs text-sfds-red" role="alert">{signOutError}</p>
				{/if}
			{/if}
			<div class="flex items-center justify-between gap-2 px-5 py-3">
				<!-- No longer dead. It is a view of this same route rather than a
				     page of its own: the queue and the review panel stay put, so
				     making it a route would remount both to change the middle column.
				     Styled as a nav link because that is what it does; still a
				     button, since it switches a mode rather than loading a URL. -->
				<button
					type="button"
					class="shrink-0 text-[0.8125rem] font-semibold whitespace-nowrap text-sfds-action underline-offset-2 hover:underline max-lg:min-h-11 max-lg:px-1"
					onclick={() => pageStore.showSitemap()}>Site map</button
				>
				<!-- Client-side export of live review statuses, checks, notes, and
				     inline edits compiled against the static corpus. A secondary
				     button with a download icon, so it reads as producing a file
				     rather than as another place to go. -->
				<Button
					variant="outline"
					size="sm"
					class="h-7 gap-1.5 px-2.5 text-xs max-lg:h-11"
					data-testid="export-review-data"
					onclick={() => triggerReviewExportDownload(pageStore.pages, $pagesStore, $editsStore)}
				>
					<Download class="size-3.5" aria-hidden="true" />
					Export review data
				</Button>
			</div>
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
			<!-- Anonymous browsing is supported on purpose: the mockups come from
			     static modules, so a stakeholder can read them without an account.
			     What is not acceptable is doing it silently -- the `edits` INSERT
			     policy only accepts a row whose user_id is the caller, so nothing a
			     signed-out visitor types can be saved, and before this banner the
			     edit simply vanished on reload with no signal. EditTarget also
			     drops the affordance entirely. -->
			<div
				class="border-b border-sfds-amber bg-sfds-amber-l1 px-4 py-2 text-sm text-sfds-black"
				role="status"
			>
				<strong class="font-semibold">Viewing signed out.</strong> You can read every mockup, but
				editing is disabled because edits cannot be saved without an account.
				<a href={resolve('/login')} class="font-semibold underline underline-offset-2">Sign in</a> to
				edit.
			</div>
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
				<nav
					aria-label="Page toolbar"
					class="review-toolbar @container/toolbar flex h-12 flex-none items-center justify-between border-b border-border bg-background px-3 sm:px-5"
				>
					<!-- `grow` with no `min-w-0`: the group never shrinks below its
					     fixed controls, so a narrow bar wraps the right-hand group
					     onto a second row instead of overlapping it. -->
					<div class="flex min-w-0 grow flex-wrap items-center gap-2">
						<!-- The only way to the queue and the panel below 1024px, where
						     both rails leave the grid. Hidden above it, where the rails
						     are on screen and these would be a second way to do nothing
						     new. `h-7` like the bar's other controls: 28px still clears
						     WCAG 2.5.8's 24px target. -->
						<Button
							variant="outline"
							size="sm"
							class="narrow-only h-7 flex-none gap-1.5 px-2.5 text-xs font-semibold"
							onclick={(e: MouseEvent) => openSheet('queue', e)}
						>
							Queue{@render queueCount()}
						</Button>
						<!-- Above 1024px, the same button opens the queue's rail whenever it
						     is collapsed, which is how the workspace opens. With it, the
						     way back to the landing page the collapsed rail used to carry.
						     `wide-only`: hidden up to 1024px, where the button above opens
						     the sheet.

						     The bar has no slack at laptop widths. MEASURED at 1100px (a
						     720px bar): the labelled button and the link wrapped it onto a
						     second row. So below a 50rem bar the link goes and the button
						     is its icon alone, named by `aria-label` and its tooltip; from
						     50rem (a 1280px window gives 900px) both show in full. -->
						{#if pageStore.railCollapsed.queue}
							<a
								href={resolve('/')}
								class="{buttonVariants({
									variant: 'outline',
									size: 'icon'
								})} wide-only size-7 flex-none text-sfds-action @max-[50rem]/toolbar:hidden!"
								title="All pages"
								aria-label="All pages"
								data-testid="all-pages-link-toolbar"
							>
								<ArrowLeft class="size-3.5" aria-hidden="true" />
							</a>
							<Button
								variant="outline"
								size="sm"
								class="wide-only h-7 flex-none gap-1.5 px-2.5 text-xs font-semibold @max-[50rem]/toolbar:px-1.5"
								title="Open the page queue ({QUEUE_KEY})"
								data-testid="open-queue"
								onclick={() => pageStore.toggleRail('queue')}
							>
								<List class="size-3.5" aria-hidden="true" />
								<span class="@max-[50rem]/toolbar:sr-only">Queue</span>
								<span class="contents @max-[50rem]/toolbar:hidden">{@render queueCount()}</span>
							</Button>
						{/if}
						<!-- Below 1024px the panel is off screen, so this button carries the
						     decision: a dot, and the status in the accessible name after
						     the visible "Review", as "Review (Undecided)" (WCAG 2.5.3). -->
						<Button
							variant="outline"
							size="sm"
							class="narrow-only h-11 flex-none gap-1.5 px-3.5 text-xs font-semibold"
							onclick={(e: MouseEvent) => openSheet('panel', e)}
						>
							Review{#if status}<span class="sr-only">({statusLabel})</span>
								{@render statusDot(status)}{/if}
						</Button>
						<!-- Previous / next in queue order. An end of the queue renders an
						     inert placeholder of the same size rather than nothing, so the
						     title beside them does not shift as the reviewer steps through. -->
						<div class="flex flex-none items-center gap-1">
							{#if prevPath}
								<a
									href={resolve(reviewHrefFor(prevPath))}
									class="{buttonVariants({
										variant: 'outline',
										size: 'icon'
									})} size-7 max-lg:size-11"
									aria-label="Previous page: {titleOf(prevPath)}"
									title="Previous page: {titleOf(prevPath)}"
									data-testid="prev-page"
								>
									<ChevronLeft class="size-3.5" aria-hidden="true" />
								</a>
							{:else}
								<span
									class="flex size-7 items-center justify-center text-slate-400 max-lg:size-11"
									aria-hidden="true"><ChevronLeft class="size-3.5" /></span
								>
							{/if}
							{#if nextPath}
								<a
									href={resolve(reviewHrefFor(nextPath))}
									class="{buttonVariants({
										variant: 'outline',
										size: 'icon'
									})} size-7 max-lg:size-11"
									aria-label="Next page: {titleOf(nextPath)}"
									title="Next page: {titleOf(nextPath)}"
									data-testid="next-page"
								>
									<ChevronRight class="size-3.5" aria-hidden="true" />
								</a>
							{:else}
								<span
									class="flex size-7 items-center justify-center text-slate-400 max-lg:size-11"
									aria-hidden="true"><ChevronRight class="size-3.5" /></span
								>
							{/if}
						</div>
						<!-- The page itself, not its URL: the title always (it used to show
						     only with the queue collapsed, the slug otherwise), the slug in
						     its tooltip. `w-0 grow` truncates instead of letting a long
						     title decide where the bar wraps. Hidden on a phone, where the
						     mockup's own heading is the first thing under the bar.
						     `min-w-40` is the floor: below it the bar wraps its right-hand
						     group onto a second row rather than squeezing the title, which
						     measured 12px wide at 768px and 24px at 1280px -- "A." -- with
						     270px of title to show. -->
						<span
							class="w-0 min-w-40 grow truncate text-sm font-semibold text-sfds-black max-sm:hidden"
							title={pageData?.slug ?? ''}
							data-testid="toolbar-title">{pageData?.title ?? titleOf(currentPath ?? '')}</span
						>
						{#if status}
							<span
								class="wide-only inline-flex flex-none items-center rounded-full border px-2 py-0.5 text-xs font-medium {STATUS_LABELS[
									status
								].badge}"
								data-testid="toolbar-status">{statusLabel}</span
							>
						{/if}
					</div>

					<div class="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
						{#if unsavedCount > 0}
							<span
								class="inline-flex items-center rounded-full border border-sfds-action/40 bg-sfds-blue-l1 px-2.5 py-[3px] text-xs font-semibold text-sfds-blue-dark"
								role="status"
							>
								{unsavedCount} unsaved {unsavedCount === 1 ? 'change' : 'changes'}
							</span>
						{/if}
						<!-- Which rendering is on screen, and how to change it.
						     Icon-only because the toolbar had zero slack to spend:
						     four labelled buttons would not fit beside the walkthrough
						     button at 1280px. Each carries an aria-label and a title. -->
						<div class="flex min-w-0 flex-wrap items-center gap-2">
							<span
								class="text-[0.6875rem] font-semibold text-sfds-slate-l3 tabular-nums"
								data-testid="preview-width"
								title="Rendered at {frameWidth}px: the sf.gov {previewBand(
									frameWidth
								).toLowerCase()} layout"
							>
								<!-- The layout and the zoom are what a reviewer reads off this;
								     the pixel width is a detail, so it moved to the tooltip.
								     Blank until the frame is measured: `frameWidth` starts at 0,
								     which `previewBand` calls Phone, so every load said "Phone"
								     before settling on "Desktop · 70%". -->
								{#if frameWidth > 0}
									{previewBand(frameWidth)}{scale < 1 ? ` · ${Math.round(scale * 100)}%` : ''}
								{/if}
							</span>
							<ToggleGroup.Root
								type="single"
								variant="outline"
								size="sm"
								spacing={0}
								aria-label="Mockup preview width"
								value={pageStore.previewWidth}
								onValueChange={setPreview}
							>
								{#each previewOptions as option (option.value)}
									<ToggleGroup.Item
										value={option.value}
										aria-label={option.label}
										title={option.label}
										class="size-7 max-lg:size-11"
									>
										<option.icon class="size-3.5" />
									</ToggleGroup.Item>
								{/each}
							</ToggleGroup.Root>
							<!-- Present: both rails away and the review controls hidden, so
							     the page is shown the way it would look on SF.gov and at
							     full size. Icon-only for the same reason as the width
							     control beside it. -->
							<Button
								variant={pageStore.presenting ? 'default' : 'outline'}
								size="icon-sm"
								class="size-7"
								aria-pressed={pageStore.presenting}
								aria-label="Present"
								title={pageStore.presenting
									? 'Stop presenting: show the review controls again'
									: 'Present: hide the review controls and show the page full size'}
								data-testid="present-toggle"
								onclick={() => pageStore.togglePresent()}
							>
								<Presentation class="size-3.5" aria-hidden="true" />
							</Button>
							<!-- Site map, the export and the account live in the queue rail,
							     and the queue opens collapsed: until it was opened there was
							     no sign any of the three existed. While it is collapsed they
							     are one click away here. `wide-only`: up to 1024px the Queue
							     button opens the sheet, which carries them. -->
							{#if pageStore.railCollapsed.queue}
								<Button
									id="toolbarMoreButton"
									variant="outline"
									size="icon-sm"
									class="wide-only size-7"
									aria-label="More"
									title="Site map, export and account"
									popovertarget="toolbarMore"
									data-testid="toolbar-more"
								>
									<Ellipsis class="size-3.5" aria-hidden="true" />
								</Button>
								<div
									id="toolbarMore"
									popover
									ontoggle={placeMore}
									class="fixed inset-auto m-0 w-60 rounded-md border border-border bg-background p-1.5 text-sm text-sfds-black shadow-lg"
								>
									<button
										type="button"
										class="flex min-h-9 w-full items-center rounded px-2.5 text-left font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-sfds-black"
										popovertarget="toolbarMore"
										popovertargetaction="hide"
										onclick={() => pageStore.showSitemap()}>Site map</button
									>
									<button
										type="button"
										class="flex min-h-9 w-full items-center gap-2 rounded px-2.5 text-left font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-sfds-black"
										popovertarget="toolbarMore"
										popovertargetaction="hide"
										onclick={() =>
											triggerReviewExportDownload(pageStore.pages, $pagesStore, $editsStore)}
									>
										<Download class="size-3.5" aria-hidden="true" />
										Export review data
									</button>
									{#if sessionStore.signedIn && sessionStore.email}
										<Separator class="my-1.5" />
										<p
											class="truncate px-2.5 pt-1 text-xs text-sfds-slate-l3"
											title={sessionStore.email}
										>
											{sessionStore.email}
										</p>
										<button
											type="button"
											class="flex min-h-9 w-full items-center rounded px-2.5 text-left font-semibold text-sfds-action hover:bg-muted focus-visible:outline-2 focus-visible:outline-sfds-black"
											popovertarget="toolbarMore"
											popovertargetaction="hide"
											onclick={signOut}>Sign out</button
										>
									{/if}
								</div>
							{/if}
						</div>
						<!-- Canvas controls only. The Karl walkthrough, the Karl field
						     outline and Build in Karl live in the review panel's Karl tab
						     (2026-11-26 layout review): the bar had two jobs, and the black
						     walkthrough button was the heaviest thing on screen while the same
						     entry sat in the panel. -->
					</div>
				</nav>
			{/if}

			<div class="relative flex min-h-0 flex-1 overflow-hidden">
				{#if outlinePlacements}
					<!-- The outline paints the canvas, but its switch lives in the review
					     panel. With that panel collapsed (or off screen below 1024px) a
					     reviewer would have to reopen it just to turn the outline off, so
					     the canvas carries its own way out. CSS decides visibility: the
					     narrow-viewport case is a media query, not state. -->
					<div class="karl-outline-pill" data-panel-collapsed={panelCollapsed}>
						<span>Karl fields shown</span>
						<button type="button" onclick={() => pageStore.setKarlOutline(false)}>Hide</button>
					</div>
				{/if}
				{#if pageStore.mode === 'walkthrough' && walkthrough && pageData}
					<WalkthroughDrawer {walkthrough} pageId={pageData.id} />
				{/if}
				<!-- Scrollable Mockup Container.
			     tabindex="0" is what axe's scrollable-region-focusable asks for: a
			     region that scrolls but cannot be focused is unreachable by keyboard,
			     so a keyboard-only reviewer could not scroll the mockup at all. The
			     role and label give the focus stop a meaning once it exists.

			     MEASURED, 2026-11-22: removing this attribute fails 5 of the 7
			     specs in tests/accessibility.e2e.ts with
			     "scrollable-region-focusable (serious) x1: Scrollable region must
			     have keyboard access". Svelte's a11y_no_noninteractive_tabindex and
			     axe's rule contradict each other here, and axe is the one that
			     gates CI -- so the warning is suppressed rather than obeyed. Do not
			     "fix" the warning by deleting the attribute. -->
				<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
				<!-- `overflow-x-auto` so a preset wider than the pane can be panned.
				     Centering moved OFF the flex container and onto the figure's
				     `mx-auto`: with `justify-content: center`, an overflowing flex
				     item has its start edge pushed out of the scrollable area and
				     cannot be scrolled back to. `margin-inline: auto` centres the
				     same way and keeps both edges reachable. -->
				<div
					class="flex flex-1 overflow-x-auto overflow-y-auto px-3 pt-4 pb-30 sm:px-8 sm:pt-7"
					bind:contentRect={paneBox}
					tabindex="0"
					role="region"
					aria-label="Mockup preview"
				>
					<!-- `self-start` is load-bearing: without it this flex parent stretches
				     the figure to the container height and the page footer becomes
				     unreachable by scrolling. -->
					<!-- `overflow-hidden` so the footer's two illustrations clip at the
				     rounded corners instead of squaring them off; they are laid out
				     flush to the left and right edges. -->
					<!-- The frame is a named CONTAINER, and that is what makes the
				     mockup honest. SF.gov's own components reflow on
				     `@media (max-width: 900px)` -- the VIEWPORT -- but the mockup
				     lives in a pane far narrower than the window: at a 1280px
				     viewport this frame is ~620px while both media queries still
				     report desktop, so the mockup rendered a desktop layout at
				     phone width and never showed the tablet or mobile view at any
				     window size. Querying the frame instead ties the reflow to the
				     space the page actually has.
				     `max-width` scales with the pane rather than sitting at 880px,
				     so a wide monitor shows a wide page instead of a narrow card in
				     a field of grey. 1440px is the ceiling because beyond it SF.gov
				     only adds gutter, not layout. -->
					<!-- A chosen preset sets an explicit width and stops the frame
					     shrinking to the pane; `fit` leaves both unset and the old
					     `w-full` / 1440px ceiling applies. `flex-none` so a preset
					     wider than the pane is not squeezed back down -- the canvas
					     scrolls horizontally instead, which is honest about the fact
					     that a 1024px rendering does not fit in a 440px pane.
					     Under `fit`, a pane narrower than 1024px gets a 1024px frame
					     zoomed down to fit (`frameStyle`), so the container query
					     still sees desktop width and the reviewer sees the desktop
					     layout, not the tablet one. -->
					<figure
						bind:clientWidth={frameWidth}
						style={frameStyle}
						data-measured={paneBox ? 'true' : 'false'}
						class="mockup-frame mx-auto w-full self-start overflow-hidden rounded-[4px] border border-border bg-site-surface shadow-[0_2px_8px_rgba(12,20,100,.12),0_8px_24px_rgba(12,20,100,.14)]"
					>
						<SiteHeader />

						<!-- Page specific content. 1076px is live sf.gov's content grid
					     (`max-w-xl`, measured 2026-11-22). Title and summary span it;
					     body copy sits in 7 of its 12 columns (app.css). The chrome
					     above and below is full-bleed, which is why it sits outside. -->
						<div
							id="mockPage"
							class="mock-page"
							class:karl-outline-on={outlinePlacements}
							data-presenting={pageStore.presenting ? '' : undefined}
							data-rethink={pageStore.rethinkTabOpen ? '' : undefined}
						>
							{#if outlinePlacements}
								<!-- Review-tool chrome, like the Karl notices inside sections: the
								     one-line count a reviewer reads before the chips. -->
								<p class="karl-outline-summary" role="status">
									<strong>Karl outline:</strong>
									{outlineSummary(outlinePlacements)}
									{#each outlinePlacements.pageCaveats as caveat, i (i)}
										<br /><strong>Before you start:</strong> {caveat}
									{/each}
								</p>
							{/if}
							<div class="mx-auto max-w-[1076px]">
								{@render children()}
							</div>
						</div>

						<SiteFooter />
					</figure>
				</div>
			</div>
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
			<div class="flex flex-col items-center gap-4">
				<div class="flex h-12 w-full items-center justify-center border-b border-border">
					<Button
						variant="outline"
						size="icon"
						class="size-7"
						title="Expand review panel"
						aria-label="Expand review panel"
						onclick={() => pageStore.toggleRail('panel')}
					>
						<ChevronsLeft class="size-3.5" />
					</Button>
				</div>
				<!-- Collapsed, the panel hid the one thing it exists for. The dot keeps
				     the decision on screen; its label carries it for a screen reader. -->
				{#if status}
					<span
						role="img"
						aria-label="Decision: {statusLabel}"
						title="Decision: {statusLabel}"
						class="flex size-7 items-center justify-center"
					>
						{@render statusDot(status)}
					</span>
				{/if}
				<!-- Collapsed, the panel is the only place the unsaved count lives, so
				     it is repeated here rather than hidden with the tabs. -->
				{#if unsavedCount > 0}
					<span
						class="inline-flex size-6 items-center justify-center rounded-full bg-sfds-action text-[0.6875rem] font-bold text-white"
						role="status"
						aria-label="{unsavedCount} unsaved {unsavedCount === 1 ? 'change' : 'changes'}"
					>
						{unsavedCount}
					</span>
				{/if}
			</div>
		{:else}
			<ReviewWorkspace
				{pageData}
				{livePageId}
				{karlReadiness}
				karlViews={!onDraft}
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

	/* Unpainted until the pane is measured. Before then `fit` has no width to
	   work from, so the frame took the pane's width unzoomed -- sf.gov's tablet
	   layout -- and then jumped to the zoomed desktop one. Measured on a
	   production build at 1440px: 716px wide with a 32px title, then a 1024px
	   frame at 70% with a 46px title. Measurement lands on the first frame
	   after hydration; `noscript` in <svelte:head> shows it without JS. */
	.mockup-frame[data-measured='false'] {
		visibility: hidden;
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
	/* The sheet triggers are narrow-viewport only. Declared here as the
	   default so they are absent at desktop widths, where both rails are
	   already on screen.

	   This rule has to come BEFORE the media query that turns them on: both
	   are `:global(.narrow-only)` with identical specificity, so whichever
	   is later in source order wins, and with the override first the buttons
	   never appeared at any width. */
	:global(.narrow-only) {
		display: none;
	}

	/* The toolbar wraps rather than overflowing.
	   It was measured at ZERO slack between 1080px and 1400px even before
	   anything was added to it -- the page slug was being squeezed to 0px
	   and the two groups met exactly -- and the preview-width control and
	   the two sheet triggers both land here. Fixed height and
	   `justify-between` with no wrap do not degrade, they overlap: at 768px
	   the right-hand group sat on top of the Queue button and swallowed its
	   clicks, which is how this was caught. */
	.review-toolbar {
		column-gap: 0.75rem;
		row-gap: 0.5rem;
		flex-wrap: wrap;
		height: auto;
		min-height: 3rem;
		padding-block: 0.375rem;
	}

	.karl-outline-pill {
		position: absolute;
		right: 1rem;
		bottom: 1rem;
		z-index: 20;
		display: none;
		align-items: center;
		gap: 0.5rem;
		padding: 0.25rem 0.25rem 0.25rem 0.75rem;
		border: 1px solid var(--color-sfds-grey-l2, #d3d3d3);
		border-radius: 9999px;
		background: var(--background, #fff);
		box-shadow: 0 2px 8px rgb(0 0 0 / 0.12);
		font-size: 0.8125rem;
		font-weight: 600;
	}

	.karl-outline-pill[data-panel-collapsed='true'] {
		display: flex;
	}

	.karl-outline-pill button {
		min-height: 24px;
		padding: 0.125rem 0.625rem;
		border: 1px solid currentColor;
		border-radius: 9999px;
		background: transparent;
		color: var(--color-sfds-action, #005ea2);
		cursor: pointer;
	}

	@media (max-width: 1024px) {
		.karl-outline-pill {
			display: flex;
		}
	}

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

		/* `:global`, because the class is handed to the shadcn `Button`
		   component and Svelte's scoping would neither match it nor keep the
		   rule. */
		:global(.narrow-only) {
			display: inline-flex;
		}

		/* The toolbar's status badge. Down here the Review sheet trigger
		   carries the status as a dot and in its name, so the badge only
		   repeated it, in width the page title needed. */
		:global(.wide-only) {
			display: none;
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
