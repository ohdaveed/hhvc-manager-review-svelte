import { tick } from 'svelte';
import { isDraftPath } from '#lib/corpus/draftPath.ts';
import { pagesByKey } from '#lib/data/index.ts';
import { handoffFor } from '#lib/karl/handoff.ts';
import { outlineSummary, placementsFor } from '#lib/karl/placement.ts';
import { fieldCopy } from '#lib/review/fieldCopy.svelte.ts';
import { pageStore } from '#lib/stores/pageData.svelte.ts';

type PageEntry = (typeof pageStore.pages)[number];
type HighlightTarget = NonNullable<typeof pageStore.highlight>;

export function computeKarlPlacements(
	page: PageEntry | undefined,
	path: string | undefined,
	mode: typeof pageStore.mode,
	karlOutline: boolean
) {
	const isDraft = Boolean(path && isDraftPath(path));
	const record = page ? fieldCopy.reviewRecord(page.id) : null;
	const ofPage = page
		? placementsFor(page as unknown as Parameters<typeof placementsFor>[0], record, pagesByKey)
		: null;
	const here = isDraft ? null : ofPage;
	const blueprintPage =
		mode === 'blueprint' && !isDraft && page
			? ((fieldCopy.recordedPage(page.id) ?? page) as PageEntry)
			: null;
	const blueprint = blueprintPage
		? placementsFor(
				blueprintPage as unknown as Parameters<typeof placementsFor>[0],
				record,
				pagesByKey
			)
		: null;
	const blueprintHandoff = blueprintPage ? handoffFor(blueprintPage, pagesByKey, record) : null;
	return {
		onDraft: isDraft,
		placementsOfPage: ofPage,
		placementsHere: here,
		outlinePlacements: karlOutline ? here : null,
		blueprintPage,
		blueprintPlacements: blueprint,
		blueprintHandoff,
		building: Boolean(blueprint && blueprintPage),
		karlReadiness: here ? outlineSummary(here) : null
	};
}

/**
 * Blueprint → page: back to the mockup with the outline on, the field
 * scrolled into the preview and focused, and a brief highlight.
 *
 * `scrollTop` on the preview region, not `scrollIntoView`, for the reason the
 * walkthrough drawer gives: the preview is a nested scroll container inside a
 * fixed-height grid, and `scrollIntoView` scrolls every ancestor too. Signed
 * out, the field is plain text, so it gets `tabindex="-1"` to take focus.
 */
export async function showFieldOnPage(fieldId: string) {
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

export function applySidebarHighlight(target: HighlightTarget) {
	const root = document.getElementById('mockPage');
	if (!root) return;
	for (const prev of root.querySelectorAll('[data-sidebar-highlight]')) {
		prev.removeAttribute('data-sidebar-highlight');
	}
	let match: Element | null = null;
	if (target.kind === 'field') {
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
}
