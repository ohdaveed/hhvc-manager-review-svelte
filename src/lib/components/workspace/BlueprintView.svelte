<script lang="ts">
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import Page from '$lib/components/Page.svelte';
	import SiteFooter from '$lib/components/sfgov/SiteFooter.svelte';
	import SiteHeader from '$lib/components/sfgov/SiteHeader.svelte';
	import { setMockupReadonly } from '$lib/components/mockupReadonly';
	import { setOutlineContext } from '$lib/karl/outlineContext';
	import { outlineSummary, type PagePlacements } from '$lib/karl/placement';
	import { STATUS_LABELS, type ReviewStatus } from '$lib/review/statusLabels';
	import { fitFrame, pageStore } from '$lib/stores/pageData.svelte';
	import BlueprintFooter from './blueprint/BlueprintFooter.svelte';
	import BlueprintHeader from './blueprint/BlueprintHeader.svelte';
	import BlueprintPanelCard from './blueprint/BlueprintPanelCard.svelte';
	import BlueprintUnplacedTray from './blueprint/BlueprintUnplacedTray.svelte';
	import { writeRichClipboard } from './blueprint/clipboard';

	// Every "Show on page" and "Copy" button's accessible name STARTS with its
	// visible text (WCAG 2.5.3 Label in Name), so a voice-control user saying
	// the words on screen reaches it; the panel name follows.

	/**
	 * The Blueprint: the page as the public sees it, beside the same page as
	 * its content type's Karl form, panel by panel in the form's own order.
	 *
	 * The right column is a build list for whoever enters the page in Karl:
	 * every value a panel takes, each with its own Copy button, and an
	 * "Entered in Karl" check per panel. Picking a panel outlines its copy in
	 * the mockup on the left, and clicking copy in the mockup picks its panel,
	 * so the two columns always say which words go where. Numbers tie them:
	 * a panel's number is drawn on its first piece of copy in the mockup.
	 *
	 * Three things a rendered mockup cannot show, which is why this view exists:
	 * - an EMPTY panel (dashed: "Contact us (empty)"), including a required one
	 *   Karl will not save without;
	 * - the ORDER Karl will present the copy in, which can differ from the
	 *   mockup's;
	 * - everything that WON'T CARRY OVER, collected in one tray.
	 *
	 * The view takes the whole window, as the design it follows does
	 * (SplitKarl, 2026-11-27): neither rail is drawn. The queue is the page
	 * stepper in the top bar, which moves between pages without leaving the
	 * view, and the review is the other half of the mode switch beside it.
	 *
	 * Where this departs from that design, on purpose: the mockup column is the
	 * real SF.gov rendering at two thirds of the width (by request), statuses
	 * are the app's own `KarlChip` words rather than "Mapped"/"Fix", and
	 * "Show on page" and the won't-carry-over tray stay, because they do work
	 * the design's sample data had no case for.
	 *
	 * The mockup here is read-only (`setMockupReadonly`): edits belong to the
	 * review view, whose unsaved-change count this view never shows. And it
	 * carries no Karl outline -- the right column says all of that, once.
	 * Progress (panels entered, page built) is per device, in `localStorage`,
	 * for the reasons `pageStore.copiedSteps` gives.
	 */
	let {
		placements,
		page,
		pageId,
		status,
		pages,
		onGo,
		onExport,
		onExit,
		onShow
	}: {
		placements: PagePlacements;
		/** The page as shown in the review: the copy the mockup renders. */
		page: { title?: unknown } & Record<string, unknown>;
		/** The routable id, which progress is stored under. */
		pageId: string;
		/** The review decision; `undefined` when the page is not in the review. */
		status: ReviewStatus | undefined;
		/** Every page the stepper can reach, in queue order, with its section. */
		pages: { path: string; title: string; section: string; n: number; of: number }[];
		/** Open another page, staying in this view. Takes a `pages.path`. */
		onGo: (path: string) => void;
		onExport: () => void;
		onExit: () => void;
		onShow: (fieldId: string) => void;
	} = $props();

	setOutlineContext({ placements: null, always: null });
	setMockupReadonly();

	const title = $derived(String(page.title ?? ''));
	const slots = $derived(
		placements.panels.filter((p) => !p.inert).map((slot, i) => ({ ...slot, n: i + 1 }))
	);
	const filled = $derived(slots.filter((s) => s.filled));
	const enteredCount = $derived(
		filled.filter((s) => pageStore.isPanelEntered(pageId, s.rawName)).length
	);
	const fixCount = $derived(slots.filter((s) => s.status === 'needs-fix').length);
	const approved = $derived(status === 'approved');

	// ---- which panel is picked ---------------------------------------------

	let picked = $state<string | null>(null);
	// A pick from another page, or none yet, falls back to the first panel
	// with copy on the mockup.
	const active = $derived(
		slots.find((s) => s.rawName === picked && s.fieldIds.length) ??
			slots.find((s) => s.fieldIds.length)
	);

	let mockPane = $state<HTMLElement>();
	let listPane = $state<HTMLElement>();
	let mockPaneWidth = $state(0);

	/** True when `el` is its own scroll container, i.e. the two-column layout. */
	const scrolls = (el: HTMLElement) => getComputedStyle(el).overflowY !== 'visible';

	/**
	 * Scroll a pane, never its ancestors: `scrollIntoView` would also scroll
	 * the workspace's fixed-height grid (see the layout's `showOnPage`).
	 */
	function reveal(pane: HTMLElement | undefined, el: Element | null | undefined) {
		if (!pane || !el || !scrolls(pane)) return;
		const top = el.getBoundingClientRect().top - pane.getBoundingClientRect().top;
		if (top < 0 || top > pane.clientHeight - 64) pane.scrollTop += top - 32;
	}

	const fieldEls = (ids: readonly string[]) =>
		ids.flatMap((id) => [
			...(mockPane?.querySelectorAll<HTMLElement>(`[data-rewrite-field="${CSS.escape(id)}"]`) ?? [])
		]);

	// The panel's number on its first piece of copy. Data attributes, not
	// classes, for the walkthrough drawer's reason: Svelte owns `class`.
	$effect(() => {
		const marked = slots.flatMap((s) => {
			const [first] = fieldEls(s.fieldIds);
			if (!first) return [];
			first.setAttribute('data-bp-n', String(s.n));
			first.toggleAttribute('data-bp-fix', s.status === 'needs-fix');
			return [first];
		});
		return () =>
			marked.forEach((el) => {
				el.removeAttribute('data-bp-n');
				el.removeAttribute('data-bp-fix');
			});
	});

	// The picked panel's copy, outlined, and scrolled into the mockup pane.
	$effect(() => {
		const els = active ? fieldEls(active.fieldIds) : [];
		els.forEach((el) => el.setAttribute('data-bp-active', ''));
		reveal(mockPane, els[0]);
		return () => els.forEach((el) => el.removeAttribute('data-bp-active'));
	});

	// Clicking copy in the mockup picks its panel. A pointer convenience only:
	// the panel buttons on the right do the same from the keyboard, so this is
	// a listener rather than a handler that would make the copy look operable.
	$effect(() => {
		const pane = mockPane;
		if (!pane) return;
		const onClick = (event: MouseEvent) => {
			const id = (event.target as Element | null)
				?.closest('[data-rewrite-field]')
				?.getAttribute('data-rewrite-field');
			const slot = id ? slots.find((s) => s.fieldIds.includes(id)) : undefined;
			if (!slot) return;
			picked = slot.rawName;
			reveal(listPane, listPane?.querySelector(`[data-karl-panel="${CSS.escape(slot.rawName)}"]`));
		};
		pane.addEventListener('click', onClick);
		return () => pane.removeEventListener('click', onClick);
	});

	// Under Fit the review canvas zooms a 1024px frame down so the page keeps
	// its desktop layout; the mockup pane here does the same, for the same
	// reason (`fitFrame`). Measured on the column's header, which spans the
	// pane's content box.
	const fit = $derived(fitFrame(mockPaneWidth));
	const frameStyle = $derived(
		fit ? `width:${fit.width}px;max-width:none;zoom:${fit.scale};--fit-scale:${fit.scale}` : ''
	);

	// ---- copying -------------------------------------------------------------

	let copied = $state<string | null>(null);
	let failed = $state<string | null>(null);
	let announcement = $state('');
	let copyTimer: ReturnType<typeof setTimeout> | undefined;
	$effect(() => () => clearTimeout(copyTimer));

	async function copyValue(key: string, what: string, value: string) {
		try {
			await writeRichClipboard(value);
			copied = key;
			failed = null;
			announcement = `Copied ${what}.`;
			clearTimeout(copyTimer);
			copyTimer = setTimeout(() => {
				if (copied === key) copied = null;
			}, 1600);
		} catch {
			// Permission-gated, and unavailable over plain http. The value is on
			// screen and selects in one click, so this is a detour, not a dead end.
			copied = null;
			failed = key;
			announcement = `Couldn’t reach the clipboard. Select the ${what} text and copy it by hand.`;
		}
	}
</script>

<div class="blueprint">
	<BlueprintHeader
		{pages}
		{pageId}
		{title}
		{enteredCount}
		filledCount={filled.length}
		{onGo}
		{onExport}
		{onExit}
	/>

	{#if !approved}
		<div class="bp-approval" role="note">
			<strong class="bp-approval-title">Not approved yet</strong>
			<span class="bp-approval-text">
				{status
					? `This page is ${STATUS_LABELS[status].label} in the review`
					: 'This page has no review decision yet'}{fixCount
					? ` and ${fixCount} Karl ${fixCount === 1 ? 'panel needs' : 'panels need'} a fix`
					: ''}. Don’t publish it in Karl until it’s approved.
			</span>
			<button type="button" class="bp-link" onclick={onExit}>
				Go to review <ArrowRight class="inline size-3.5" aria-hidden="true" />
			</button>
		</div>
	{/if}

	<div class="bp-split">
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<!-- `tabindex="0"` for the same conflict the review canvas documents:
		     from 1024px this column scrolls on its own and, read-only, holds
		     nothing focusable, so without a tab stop axe's
		     `scrollable-region-focusable` (serious) fails and a keyboard user
		     cannot scroll it -- measured on three pilot pages. axe gates CI. -->
		<section
			class="bp-col bp-col-mock"
			aria-labelledby="bp-mock-title"
			tabindex="0"
			bind:this={mockPane}
		>
			<div class="bp-col-head" bind:clientWidth={mockPaneWidth}>
				<p id="bp-mock-title" class="bp-col-title">What the public sees</p>
				<p class="bp-col-meta">SF.gov mockup · read only</p>
			</div>
			<figure
				style={frameStyle}
				class="bp-frame mockup-frame mx-auto w-full overflow-hidden rounded-[4px] border border-sfds-grey-l2 bg-site-surface shadow-[0_2px_4px_rgba(12,20,100,.06),0_4px_12px_rgba(12,20,100,.1)]"
			>
				<SiteHeader />
				<div id="mockPage" class="mock-page" data-presenting="">
					<div class="mx-auto max-w-[1076px]">
						<Page {page} />
					</div>
				</div>
				<SiteFooter />
			</figure>
		</section>

		<section class="bp-col bp-col-karl" aria-labelledby="bp-karl-title" bind:this={listPane}>
			<div class="bp-col-head">
				<p id="bp-karl-title" class="bp-col-title">How it’s built in Karl</p>
				<p class="bp-col-meta">
					{placements.type} page{#if fixCount}
						· <strong class="bp-fix-count">{fixCount} to fix</strong>{/if}
				</p>
			</div>

			<p class="bp-howto">
				Copy each value, then paste it into the matching Karl field. Copy carries bold, lists and
				links to other websites; to paste the words alone, use Ctrl+Shift+V. Links to SF.gov pages
				are chosen in Karl, and each is listed under its text.
			</p>

			<p class="bp-summary"><strong>On the mockup:</strong> {outlineSummary(placements)}</p>

			{#if placements.url}
				<p class="bp-url">
					<strong>URL:</strong>
					{placements.url.pattern}
					{#if placements.url.status === 'unconfirmed'}
						<span class="bp-url-note">— Karl’s own pages disagree on this pattern.</span>
					{/if}
				</p>
			{/if}

			{#each placements.pageCaveats as caveat, i (i)}
				<p class="bp-page-caveat"><strong>Before you start:</strong> {caveat}</p>
			{/each}

			<p class="bp-live" role="status" aria-live="polite">{announcement}</p>

			<ol class="bp-slots" aria-label="Karl form panels, in order">
				{#each slots as slot (slot.rawName)}
					<BlueprintPanelCard
						{slot}
						{pageId}
						active={active?.rawName === slot.rawName}
						copiedKey={copied}
						failedKey={failed}
						onPick={(rawName) => (picked = rawName)}
						onCopy={copyValue}
						{onShow}
					/>
				{/each}
			</ol>

			<BlueprintUnplacedTray items={placements.unplaced} {onShow} />
		</section>
	</div>

	<BlueprintFooter {pageId} filledCount={filled.length} {enteredCount} />
</div>

<style>
	.blueprint {
		display: flex;
		flex-direction: column;
		min-height: 0;
		flex: 1;
		background: #f5f7fa;
	}

	/* ---- approval banner -------------------------------------------------- */

	.bp-approval {
		flex: none;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px 16px;
		margin: 16px 24px 0;
		padding: 10px 16px;
		border: 1px solid #f0c9a4;
		border-radius: 8px;
		background: #fff7ef;
		font-size: 0.875rem;
	}

	.bp-approval-title {
		color: #8a3a06;
	}

	.bp-approval-text {
		flex: 1 1 320px;
		color: #1c2b39;
	}

	.bp-link {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		min-height: 32px;
		padding: 0;
		border: 0;
		background: none;
		color: #1b519e;
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 2px;
		cursor: pointer;
	}

	/* ---- two columns -------------------------------------------------------
	   Side by side from 1024px, each its own scroll container, so the mockup
	   stays in view while the list is worked through. Narrower, they stack and
	   the whole body scrolls. */

	.bp-split {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}

	.bp-col {
		min-width: 0;
		padding: 16px 24px 32px;
	}

	@media (min-width: 1024px) {
		.bp-split {
			overflow: hidden;
			/* The mockup takes two thirds: 25% wider than the 1.15 : 1 split it
			   started at (~890px against ~715px at 1440), by request. */
			grid-template-columns: minmax(0, 2fr) minmax(380px, 1fr);
		}

		.bp-col {
			overflow-y: auto;
		}

		.bp-col-karl {
			border-left: 1px solid var(--sfds-color-grey-l2);
		}
	}

	.bp-col-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 4px 8px;
		margin-bottom: 10px;
	}

	.bp-col-title {
		margin: 0;
		font-size: 0.8125rem;
		font-weight: 600;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: #3d4551;
	}

	.bp-col-meta {
		margin: 0;
		font-size: 0.75rem;
		color: #545b64;
	}

	.bp-fix-count {
		color: #8a3a06;
	}

	/* Copy in the mockup that belongs to a panel can be clicked to pick it. */
	.bp-col-mock :global([data-rewrite-field]) {
		cursor: pointer;
	}

	/* The picked panel's copy. Outline, not border, so the mockup does not
	   reflow when the pick moves. */
	.bp-col-mock :global([data-bp-active]) {
		outline: 2px solid #0b5f67;
		outline-offset: 4px;
		border-radius: 2px;
		background: #f2fafa;
	}

	/* A panel's number on its first piece of copy, matching the badge in the
	   list. Sized against the Fit zoom, like the review's own annotations. */
	.bp-col-mock :global([data-bp-n]) {
		position: relative;
	}

	.bp-col-mock :global([data-bp-n])::before {
		content: attr(data-bp-n);
		position: absolute;
		top: calc(-10px / var(--fit-scale, 1));
		right: calc(-10px / var(--fit-scale, 1));
		width: calc(20px / var(--fit-scale, 1));
		height: calc(20px / var(--fit-scale, 1));
		border-radius: 999px;
		background: #0b5f67;
		color: #ffffff;
		font:
			700 calc(11px / var(--fit-scale, 1)) / calc(20px / var(--fit-scale, 1)) system-ui,
			sans-serif;
		text-align: center;
	}

	/* A panel that needs a fix is numbered in the list's orange, here too. */
	.bp-col-mock :global([data-bp-fix])::before {
		background: #a84b00;
	}

	/* From sf.gov's 96px desktop gutter there is room to number the copy from
	   the left, where the eye starts each line. Narrower, the gutter is 20-28px
	   and a left badge clips at the frame, so it overlaps the top-right corner.
	   800px, not the frame's 1000: the nearest `mockup` container here is
	   #mockPage, whose content box is 830px at desktop and 710px at tablet. */
	@container mockup (min-width: 800px) {
		.bp-col-mock :global([data-bp-n])::before {
			right: auto;
			left: calc(-32px / var(--fit-scale, 1));
		}
	}

	/* ---- the Karl list ---------------------------------------------------- */

	.bp-summary,
	.bp-url,
	.bp-howto {
		margin: 0 0 10px;
		font-size: 0.875rem;
		color: #1c2b39;
	}

	.bp-howto {
		padding: 8px 12px;
		border: 1px solid #c9d7f5;
		border-radius: 8px;
		background: #eef3fd;
		font-size: 0.8125rem;
	}

	.bp-live {
		min-height: 18px;
		margin: 0 0 4px;
		font-size: 0.75rem;
		color: #1f7a4d;
	}

	.bp-page-caveat {
		margin: 0 0 10px;
		padding: 8px 12px;
		border-left: 3px solid #545b64;
		background: #eef0f3;
		font-size: 0.875rem;
		color: #1c2b39;
	}

	.bp-url-note {
		color: #3d4551;
	}

	.bp-slots {
		margin: 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
</style>
