<script lang="ts">
	import { tick } from 'svelte';
	import Check from '@lucide/svelte/icons/check';
	import Copy from '@lucide/svelte/icons/copy';
	import Download from '@lucide/svelte/icons/download';
	import ExternalLink from '@lucide/svelte/icons/external-link';
	import Page from '#lib/components/Page.svelte';
	import SiteFooter from '#lib/components/sfgov/SiteFooter.svelte';
	import SiteHeader from '#lib/components/sfgov/SiteHeader.svelte';
	import { setMockupReadonly } from '#lib/components/mockupReadonly.ts';
	import { setOutlineContext } from '#lib/karl/outlineContext.ts';
	import type { BlueprintHandoff } from '#lib/karl/handoff.ts';
	import { PLACEMENT_LABELS, outlineSummary, type PagePlacements } from '#lib/karl/placement.ts';
	import {
		clipboardHtmlOf,
		isFormatted,
		parseRichValue,
		plainTextOf
	} from '#lib/karl/richValue.ts';
	import type { ReviewStatus } from '#lib/review/statusLabels.ts';
	import { fitFrame, pageStore } from '#lib/stores/pageData.svelte.ts';
	import BlueprintGaps from './BlueprintGaps.svelte';
	import BlueprintHeader from './BlueprintHeader.svelte';
	import BlueprintSlotCard from './BlueprintSlotCard.svelte';
	import BlueprintUnplacedTray from './BlueprintUnplacedTray.svelte';
	import './blueprint-view.css';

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
		handoff = { stale: [], markdown: '' },
		page,
		pageId,
		status,
		unsavedCount = 0,
		onGo,
		onExport,
		onExit,
		onShow
	}: {
		placements: PagePlacements;
		handoff?: BlueprintHandoff;
		/** The page as recorded: saved copy, with unsaved edits left out. */
		page: { title?: unknown } & Record<string, unknown>;
		/** The routable id, which progress is stored under. */
		pageId: string;
		/** The review decision; `undefined` when the page is not in the review. */
		status: ReviewStatus | undefined;
		/** Number of unsaved edits in Review not reflected in this view. */
		unsavedCount?: number;
		/** Open another page, staying in this view. Takes a `pages.path`. */
		onGo: (path: string) => void;
		onExport: () => void;
		onExit: () => void;
		onShow: (fieldId: string) => void;
	} = $props();

	setOutlineContext({ placements: null, always: null });
	setMockupReadonly();

	function computeBlueprintSlots(panels: PagePlacements['panels'], id: string) {
		const slots: (PagePlacements['panels'][number] & { n: number })[] = [];
		const filled: (PagePlacements['panels'][number] & { n: number })[] = [];
		let enteredCount = 0;
		let fixCount = 0;
		for (const p of panels) {
			if (p.inert) continue;
			const slot = { ...p, n: slots.length + 1 };
			slots.push(slot);
			if (slot.filled) {
				filled.push(slot);
				if (pageStore.isPanelEntered(id, slot.rawName)) enteredCount++;
			}
			if (slot.status === 'needs-fix') fixCount++;
		}
		return {
			slots,
			filled,
			enteredCount,
			allEntered: enteredCount === filled.length,
			fixCount
		};
	}

	const title = $derived(String(page.title ?? ''));
	const slotStats = $derived(computeBlueprintSlots(placements.panels, pageId));
	const slots = $derived(slotStats.slots);
	const filled = $derived(slotStats.filled);
	const enteredCount = $derived(slotStats.enteredCount);
	const allEntered = $derived(slotStats.allEntered);
	const built = $derived(pageStore.isPageBuilt(pageId));
	const fixCount = $derived(slotStats.fixCount);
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
	function reveal(pane: HTMLElement | undefined, el: Element | null | undefined, toTop = false) {
		if (!pane || !el || !scrolls(pane)) return;
		const top = el.getBoundingClientRect().top - pane.getBoundingClientRect().top;
		if (toTop || top < 0 || top > pane.clientHeight - 64) pane.scrollTop += top - 32;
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

	// ---- copying -------------------------------------------------------------

	let copied = $state<string | null>(null);
	let failed = $state<string | null>(null);
	let announcement = $state('');
	let copyTimer: ReturnType<typeof setTimeout> | undefined;
	$effect(() => () => clearTimeout(copyTimer));

	/**
	 * Copy one value as the text it stands for, never as the markdown it is
	 * stored in (`richValue`).
	 *
	 * A formatted value goes on the clipboard twice: bare HTML, so a rich text
	 * field can take its paragraphs, lists, bold and outside links in one paste,
	 * and the words alone, which is what a plain field takes and what
	 * Ctrl+Shift+V pastes anywhere. A plain value is written as text only, so a
	 * title never arrives wrapped in a paragraph. `ClipboardItem` is missing in
	 * some browsers; the words alone still copy there.
	 */
	async function copyValue(key: string, what: string, value: string) {
		const blocks = parseRichValue(value);
		const text = plainTextOf(blocks);
		try {
			if (isFormatted(blocks) && typeof ClipboardItem !== 'undefined') {
				await navigator.clipboard.write([
					new ClipboardItem({
						'text/html': new Blob([clipboardHtmlOf(blocks)], { type: 'text/html' }),
						'text/plain': new Blob([text], { type: 'text/plain' })
					})
				]);
			} else {
				await navigator.clipboard.writeText(text);
			}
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

	/**
	 * A pick from the panel list brings the panel's copy to the top of the
	 * mockup every time -- including a second pick of the same panel after the
	 * reviewer scrolled away, which changes nothing the effect above tracks.
	 * A click on the copy itself does not scroll: it is already under the pointer.
	 */
	async function handlePick(rawName: string) {
		picked = rawName;
		await tick();
		reveal(mockPane, active ? fieldEls(active.fieldIds)[0] : null, true);
	}

	async function handleToggleEntered(rawName: string, checked: boolean) {
		pageStore.setPanelEntered(pageId, rawName, checked);
		if (!checked) return;
		const currentIdx = slots.findIndex((s) => s.rawName === rawName);
		if (currentIdx < 0) return;
		const ordered = [...slots.slice(currentIdx + 1), ...slots.slice(0, currentIdx)];
		const nextSlot = ordered.find((s) => s.filled && !pageStore.isPanelEntered(pageId, s.rawName));
		if (!nextSlot) return;
		picked = nextSlot.rawName;
		await tick();
		reveal(
			listPane,
			listPane?.querySelector(`[data-karl-panel="${CSS.escape(nextSlot.rawName)}"]`)
		);
	}

	async function copyMarkdown() {
		try {
			await navigator.clipboard.writeText(handoff.markdown);
			copied = 'markdown';
			failed = null;
			announcement = 'Copied Karl markdown transcript.';
			clearTimeout(copyTimer);
			copyTimer = setTimeout(() => {
				if (copied === 'markdown') copied = null;
			}, 1600);
		} catch {
			copied = null;
			failed = 'markdown';
			announcement = 'Couldn’t reach the clipboard. Use Download .md instead.';
		}
	}

	function downloadMarkdown() {
		const name = `${(title || 'page')
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/^-|-$/g, '')}-karl-transcript.md`;
		const url = URL.createObjectURL(new Blob([handoff.markdown], { type: 'text/markdown' }));
		const a = document.createElement('a');
		a.href = url;
		a.download = name;
		a.click();
		setTimeout(() => URL.revokeObjectURL(url), 0);
	}

	function markPageBuilt() {
		pageStore.setPageBuilt(pageId, true);
	}

	function unmarkPageBuilt() {
		pageStore.setPageBuilt(pageId, false);
	}
</script>

<div class="blueprint">
	<BlueprintHeader
		{pageId}
		{title}
		{enteredCount}
		filledCount={filled.length}
		{status}
		{fixCount}
		{approved}
		{unsavedCount}
		{onGo}
		{onExport}
		{onExit}
	/>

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
				style:width={fit ? `${fit.width}px` : undefined}
				style:max-width={fit ? 'none' : undefined}
				style:zoom={fit ? fit.scale : undefined}
				style:--fit-scale={fit ? fit.scale : undefined}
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
					<!-- `&nbsp;` holds the space before the dot: Svelte trims whitespace at
					     the start of a block, which printed "Campaign page· 2 to fix".
					     The count says what the Karl tab and chips say ("needs a fix"). -->
					{placements.type} page{#if fixCount}&nbsp;·
						<strong class="bp-fix-count">
							{fixCount}
							{fixCount === 1
								? PLACEMENT_LABELS['needs-fix'].counted[0]
								: PLACEMENT_LABELS['needs-fix'].counted[1]}
						</strong>{/if}
				</p>
			</div>

			<div class="bp-handoff">
				{#if placements.navPath}
					<p class="bp-nav-path">{placements.navPath}</p>
				{/if}
				<div class="bp-handoff-actions">
					<!-- api.sf.gov is the real Karl admin, not a route in this app. -->
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
					<a class="bp-handoff-link" href={placements.formUrl} target="_blank" rel="noreferrer">
						Open Karl add-page form
						<ExternalLink class="size-3.5" aria-hidden="true" />
					</a>
					<button type="button" class="bp-handoff-btn" onclick={copyMarkdown}>
						{#if copied === 'markdown'}
							<Check class="size-3.5" aria-hidden="true" />
							Copied
						{:else}
							<Copy class="size-3.5" aria-hidden="true" />
							Copy markdown
						{/if}
					</button>
					<button type="button" class="bp-handoff-btn" onclick={downloadMarkdown}>
						<Download class="size-3.5" aria-hidden="true" />
						Download .md
					</button>
				</div>
				{#if failed === 'markdown'}
					<p class="bp-handoff-error" role="alert">
						Couldn’t reach the clipboard. Use Download .md instead.
					</p>
				{/if}
			</div>

			<p class="bp-howto">
				Copy each value, then paste it into the matching Karl field. Copy carries bold, lists and
				links to other websites; to paste the words alone, use Ctrl+Shift+V. Links to SF.gov pages
				are chosen in Karl, and each is listed under its text.
			</p>

			<p class="bp-summary"><strong>On the mockup:</strong> {outlineSummary(placements)}</p>

			{#if placements.url}
				<!-- The page's own URL when the mockup names a plain one, so the builder
				     copies it instead of working it out from "sf.gov/[slug]" (critique,
				     2026-12-01). A slug with "--" flattens a nested path and is not a
				     URL anyone types, so those pages keep only the pattern. -->
				{@const own =
					typeof page.slug === 'string' &&
					/^sf\.gov\/[a-z0-9-]+$/.test(page.slug) &&
					!page.slug.includes('--')
						? page.slug
						: null}
				<p class="bp-url">
					<strong>URL:</strong>
					{#if own}
						<code class="bp-url-value">{own}</code>
						<button
							type="button"
							class="bp-url-copy"
							data-testid="copy-page-url"
							onclick={() => copyValue('page-url', 'URL', own)}
						>
							{copied === 'page-url' ? 'Copied' : 'Copy'}<span class="sr-only"> URL</span>
						</button>
						<span class="bp-url-note">Karl’s pattern: {placements.url.pattern}</span>
					{:else}
						{placements.url.pattern}
					{/if}
					{#if placements.url.status === 'unconfirmed'}
						<span class="bp-url-note">— Karl’s own pages disagree on this pattern.</span>
					{/if}
				</p>
			{/if}

			{#each placements.pageCaveats as caveat, i (i)}
				<p class="bp-page-caveat"><strong>Before you start:</strong> {caveat}</p>
			{/each}

			<p class="bp-live" role="status" aria-live="polite">{announcement}</p>

			<BlueprintGaps stale={handoff.stale} {page} {onShow} />

			<ol class="bp-slots" aria-label="Karl form panels, in order">
				{#each slots as slot (slot.rawName)}
					<BlueprintSlotCard
						{slot}
						active={active?.rawName === slot.rawName}
						entered={pageStore.isPanelEntered(pageId, slot.rawName)}
						{copied}
						{failed}
						onPick={handlePick}
						onCopy={copyValue}
						onToggleEntered={handleToggleEntered}
						{onShow}
					/>
				{/each}
			</ol>

			<BlueprintGaps flags={placements.flags} {page} {onShow} />

			<BlueprintUnplacedTray unplaced={placements.unplaced} {onShow} />
		</section>
	</div>

	<div class="bp-footer">
		<p class="bp-footer-hint">
			{#if built}
				Built in Karl. Marked on this device.
			{:else if allEntered}
				Every panel with copy is entered. Mark the page built.
			{:else}
				{filled.length - enteredCount}
				{filled.length - enteredCount === 1 ? 'panel' : 'panels'} left to enter in Karl. Check each one
				off as you paste it.
			{/if}
		</p>
		{#if built}
			<button type="button" class="bp-mark bp-mark-undo" onclick={unmarkPageBuilt}>
				Unmark as built
			</button>
		{:else}
			<button type="button" class="bp-mark" disabled={!allEntered} onclick={markPageBuilt}>
				Mark page as built in Karl
			</button>
		{/if}
	</div>
</div>
