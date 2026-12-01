// src/lib/stores/pageData.svelte.ts
import { allPages } from '#lib/data/index.ts';
import { deriveFieldKey } from '#lib/corpus/fieldKey.js';
import { routableId } from '#lib/corpus/pageId.ts';
import { resolveField } from '#lib/corpus/fieldResolver.ts';
import { extractCopy, type CopyMap, type CorpusPage } from '#lib/corpus/fields.ts';
import { pageFieldKey } from '#lib/corpus/overlay.ts';
import { inheritedFieldIds } from '#lib/karl/inheritedCards.ts';
import { hydrateMockup, type EditLike } from './applySavedEdits';
import {
	isChanged,
	type AgentRec,
	type Suggestion,
	type UnsavedChange
} from '#lib/review/unsavedChange.ts';
import type { DraftPage } from './draftPages';
import type { QueueSectionOrder } from '#lib/landing/groups.ts';

// The shapes and rules of an unsaved change and a suggestion live in
// `#lib/review/unsavedChange.ts`; this store is where they are kept.
export { isChanged };

type Page = {
	id: string;
	title: string;
	/**
	 * A page drafted from the page-ideas plan for supervisor review; its
	 * editorNote opens "PROPOSED PAGE". Absent on every other page.
	 */
	proposed?: boolean;
	/** The corpus modules carry no shared declaration; see `fieldResolver.ts`. */
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	[key: string]: any;
};

type HighlightTarget = {
	kind: 'field' | 'section' | 'whatToKnow' | 'readability' | 'link';
	target: string;
	nonce: number;
};

export type SuggestionCategory = 'plainLanguage' | 'structure' | 'codeAndScope';

type PageSuggestionsState =
	| { status: 'idle' }
	| { status: 'loading' }
	| { status: 'error'; message: string }
	| {
			status: 'ready';
			plainLanguage: string;
			structure: string;
			codeAndScope: string;
			disclosure: string;
			model: string;
			sent: Record<SuggestionCategory, boolean>;
	  };

const RAIL_KEY = 'hhvc:railCollapsed';
const SHORTCUTS_KEY = 'hhvc:shortcuts';

/**
 * How the workspace opens: the page queue collapsed, the review panel open.
 *
 * The page and the decision about it are the work; the queue is how you get to
 * the next page, and the panel's "Next undecided page" does that without it.
 * With both rails open a 1440px window left the mockup a 716px frame, drawn at
 * 70% (16px copy read at 11.2px); with the queue collapsed the frame is 944px.
 *
 * Below `BOTH_RAILS_MIN_WIDTH` the rails are EXCLUSIVE: opening one closes the
 * other (`toggleRail`), so the mockup never loses both columns at once. Both
 * may be collapsed.
 */
const DEFAULT_RAILS = { queue: true, panel: false } as const;

/**
 * The window width from which the queue and the review panel may both be open.
 *
 * Exclusive everywhere, opening the queue to move on hid Fields, Rethink and
 * Karl until it was closed again. Allowed everywhere, it brings back what made
 * the rails exclusive: 280px + 380px of rails leave a 1440px window a ~716px
 * pane, so Fit drew the page at 70%, and 1280px leaves ~560px (55%). At 1600px
 * the pane is ~876px and the page draws at ~85%, which reads.
 */
export const BOTH_RAILS_MIN_WIDTH = 1600;

/** Whether this window is wide enough for both rails. False without a window. */
function roomForBothRails(): boolean {
	return (
		typeof window !== 'undefined' &&
		typeof window.matchMedia === 'function' &&
		window.matchMedia(`(min-width: ${BOTH_RAILS_MIN_WIDTH}px)`).matches
	);
}
const PREVIEW_WIDTH_KEY = 'hhvc:previewWidth';
const KARL_OUTLINE_KEY = 'hhvc:karlOutline';

/**
 * The widths the mockup can be previewed at, in CSS pixels.
 *
 * `null` is "fit the pane", the behaviour that existed before. The other
 * three are chosen to land one clear step inside each of sf.gov's reflow
 * bands (desktop above 900, tablet 560-900, phone below 560) rather than on
 * a boundary, so the label a preset carries stays true if a threshold moves
 * slightly.
 */
export const PREVIEW_WIDTHS = {
	fit: null,
	desktop: 1024,
	tablet: 768,
	phone: 390
} as const;

export type PreviewWidth = keyof typeof PREVIEW_WIDTHS;

/**
 * The sf.gov layout band a given frame width falls in. Shown beside the
 * measured width so the reviewer can see WHICH rendering is on screen, which
 * is the thing that was missing: the number alone does not say that 716px is
 * the tablet layout.
 */
export function previewBand(width: number): 'Desktop' | 'Tablet' | 'Phone' {
	if (width > 900) return 'Desktop';
	if (width > 560) return 'Tablet';
	return 'Phone';
}

/** The width "Fit" lays the page out at whenever the pane is narrower. */
const FIT_LAYOUT_WIDTH = PREVIEW_WIDTHS.desktop;
/** Below this scale the desktop layout is too small to read. */
const FIT_MIN_SCALE = 0.5;

/**
 * The frame "Fit" lays out for a pane `paneWidth` px wide: the width the page
 * is laid out at, and how far it is zoomed to fit. `null` means no fixed frame
 * -- the frame takes the pane's width.
 *
 * The frame is a size container, so letting it shrink to the pane reflows
 * sf.gov into its tablet layout. On a 1440px display with both rails open the
 * pane is ~683px, and reviewers were approving the tablet rendering without
 * knowing it. Instead, Fit keeps the layout at 1024px and zooms it down.
 *
 * Below `FIT_MIN_SCALE` that zoom is unreadable, so the phone layout is shown
 * instead. A pane narrower than a real phone (278px on a 375px window) lays
 * out at `PREVIEW_WIDTHS.phone` and zooms down too: reflowing at 278px showed a
 * page no phone renders, and clipped the sf.gov header's language picker.
 * Between 390px and half-desktop the pane is itself a phone width, so it
 * reflows. Unmeasured (0) and desktop-wide panes need no frame.
 */
export function fitFrame(paneWidth: number): { width: number; scale: number } | null {
	if (paneWidth <= 0 || paneWidth >= FIT_LAYOUT_WIDTH) return null;
	const desktop = paneWidth / FIT_LAYOUT_WIDTH;
	if (desktop >= FIT_MIN_SCALE) return { width: FIT_LAYOUT_WIDTH, scale: desktop };
	const phone = PREVIEW_WIDTHS.phone;
	return paneWidth < phone ? { width: phone, scale: paneWidth / phone } : null;
}
const COPIED_KEY = 'hhvc:walkthroughCopied';
const BLUEPRINT_KEY = 'hhvc:blueprintProgress';
const QUEUE_ORDER_KEY = 'hhvc:queueOrder';

/** Blueprint build progress, per page: the Karl panels entered, and whether it is built. */
type BlueprintProgress = { entered: string[]; built: boolean };

/**
 * Gives a section a stable key for `edits.field_id`.
 *
 * Derived from the heading rather than the array index, so inserting or
 * reordering a section no longer renumbers the ones after it and orphans every
 * edit saved against their old positions. All 136 sections across the corpus
 * have a heading and none repeats within a page, so this is unique in practice;
 * the index fallback covers a section added later without one.
 *
 * Computed ONCE here, from the pristine module data, and never recomputed --
 * the heading is itself an edit target, so deriving the key live would mean a
 * reviewer editing a heading silently orphaned that section's other edits.
 *
 * Known limit: paragraph and bullet positions within a section are still
 * indexes, so inserting a paragraph mid-section shifts the ones after it. That
 * is a much smaller blast radius than the whole page and needs no change to the
 * 30 data modules.
 */
function withFieldKey(section: Record<string, unknown>, index: number) {
	return { ...section, fieldKey: deriveFieldKey(section, index) };
}

/**
 * The one mapping from a corpus-shaped page object to a store page.
 *
 * Shared by the constructor and `mergeDraftPages`. A second, parallel mapping
 * is the defect `withFieldKey` warns about: field keys must be computed once,
 * from the pristine data, by one rule, or saved edits orphan.
 */
export function toStorePage(page: object): Page {
	const p = page as { sections?: Record<string, unknown>[] };
	return {
		...(page as Page),
		// `routableId` rather than the expression inlined here before: an
		// internal markdown link resolves a `pagesByKey` key to the route its
		// page renders at, and two copies of this rule would drift into a link
		// that 404s with nothing to report it.
		id: routableId(page),
		sections: (p.sections ?? []).map(withFieldKey)
	};
}

class PageStore {
	pages = $state<Page[]>([]);

	/**
	 * The selected edit targets, in the order they were picked.
	 *
	 * Replaces the old single `activeField`. The index of an id here plus one is
	 * the number on its badge on the mockup and on its suggestion card, which is
	 * what ties the two together for the reviewer — so this is ordered, not a Set.
	 *
	 * Ids only. Values and setters come from `#lib/corpus/fieldResolver.ts` on
	 * demand, because a captured value goes stale the moment an edit lands and a
	 * captured setter can close over a detached object after a re-render.
	 */
	selectedFieldIds = $state<string[]>([]);

	/**
	 * The section a Rethink is about.
	 *
	 * A selection KIND distinct from `selectedFieldIds`, not another entry in
	 * it: the badge numbering on the mockup belongs to the field selection and
	 * cannot mean two things at once. Choosing one clears the other.
	 */
	selectedSectionKey = $state<string | undefined>(undefined);

	/** Ephemeral highlight target inside `#mockPage` triggered from sidebar panels. */
	highlight = $state<HighlightTarget | null>(null);
	#highlightNonce = 0;

	/** Cached page-level AI suggestions for the Rethink tab, keyed by `pageId`. */
	pageSuggestions = $state<Record<string, PageSuggestionsState>>({});

	/** Pending/decided rewrites, keyed by field id. */
	suggestions = $state<Record<string, Suggestion>>({});

	/**
	 * Unsaved changes, keyed by `pageFieldKey(pageId, fieldId)`. See `UnsavedChange`.
	 *
	 * Keyed by page as well as field because field ids are page-relative
	 * (`title` names a field on every page), and an unsaved change outlives navigation.
	 */
	unsavedChanges = $state<Record<string, UnsavedChange>>({});

	/**
	 * The routable id of the page on screen, as `enterPage` last set it.
	 *
	 * The review layout stays mounted across slug navigation, so nothing was
	 * observing the page change and the selection simply carried over: clicking
	 * a title on one page left the badge sitting on the next page's title.
	 */
	activePageId = $state<string | undefined>(undefined);

	/** The free-text batch instruction, applied to every selected field. */
	rewriteInstruction = $state('');

	agentRec = $state<AgentRec>({ state: 'idle', text: '' });

	/** Per-user, per-device chrome. Not review data, so it never leaves the browser. */
	railCollapsed = $state<{ queue: boolean; panel: boolean }>({ ...DEFAULT_RAILS });

	/**
	 * Each page's BASE COPY, by field id, captured before anything is written
	 * into the page: the corpus text for a corpus page, the drafted text for a
	 * draft page. The page objects themselves cannot answer "what did the base
	 * say" once hydration has written saved edits into them, and an edit's
	 * `base_hash` and its expiry are both about the base, not the screen.
	 * Plain, not `$state`: it changes only when a page is (re)built.
	 */
	private baseCopy: Record<string, CopyMap> = {};

	/**
	 * Puts confirmed saved edits on the mockup's page objects -- one hydration
	 * pass, as `hydrateMockup` describes it. A field the reviewer is typing into
	 * is left alone, and a save made elsewhere during the typing is flagged on
	 * the unsaved change. Returns how many fields changed.
	 */
	hydrate(args: {
		livePages: readonly { id: string; path: string }[];
		edits: readonly EditLike[];
		editsLoaded: boolean;
		isOwnEdit: (id: string) => boolean;
	}): number {
		return hydrateMockup({ ...args, pages: [...this.pages], changes: this });
	}

	/**
	 * An unsaved change carrying the text the field already shows, marked so
	 * that Save records it. How `unsavedChange.reconfirm` resolves an expired
	 * edit; components go through that.
	 */
	reconfirmChange(pageId: string, fieldId: string): boolean {
		const field = this.resolveOn(pageId, fieldId);
		if (!field || !this.setChange(pageId, fieldId, field.value)) return false;
		const key = pageFieldKey(pageId, fieldId);
		this.unsavedChanges = {
			...this.unsavedChanges,
			[key]: { ...this.unsavedChanges[key], reconfirm: true }
		};
		return true;
	}

	/** The base copy of one field, or undefined when the page has no such field. */
	baseCopyOf(pageId: string, fieldId: string): string | undefined {
		return this.baseCopy[pageId]?.[fieldId];
	}

	/**
	 * Each page as built, before hydration or typing writes into it -- the page
	 * object `baseCopy` is the field map of. What the copy as recorded is laid
	 * on. Plain, not `$state`, for the same reason as `baseCopy`.
	 */
	private basePages: Record<string, Page> = {};

	/** Records `page` as its id's base. Every place a page is (re)built calls this. */
	private captureBase(page: Page) {
		// An inherited card's words belong to the page it links to, so they are
		// not fields here: an edit saved against one has no base copy on this
		// page and reads as orphaned. `extractCopy` itself keeps them, because the
		// corpus lock hashes it and a `cardClass` change must not move a hash.
		const copy = extractCopy(page as CorpusPage);
		for (const id of inheritedFieldIds(page)) delete copy[id];
		this.baseCopy[page.id] = copy;
		this.basePages[page.id] = structuredClone($state.snapshot(page)) as Page;
	}

	/**
	 * One page as built: its base copy as a whole page object, or undefined for
	 * a page this store never built. What the copy as recorded is laid on --
	 * see `fieldCopy.recordedPage` in `#lib/review/fieldCopy.svelte.ts`.
	 */
	basePageOf(pageId: string): Page | undefined {
		return this.basePages[pageId];
	}

	constructor() {
		const pages = allPages.map(toStorePage);
		for (const page of pages) this.captureBase(page);
		this.pages = pages;
	}

	/**
	 * Merges ready AI drafts into the page list.
	 *
	 * A draft's store id is its `pages.path` (`draft:<uuid>`), not the routable
	 * id `toStorePage` derives from the page's slug (or title if it has none), so it matches the queue row.
	 * Re-merging replaces in place. Drafts still drafting or failed have no
	 * content to show and are skipped.
	 */
	mergeDraftPages(drafts: DraftPage[]): void {
		for (const draft of drafts) {
			if (draft.state !== 'ready' || !draft.content) continue;
			// One malformed row (a non-array `sections`, a null entry) must not cost
			// the rest of the merge, nor reject `loadReview`. Skipped and named.
			try {
				const page = { ...toStorePage(draft.content), id: draft.path };
				// A re-merge is the draft as the database now holds it: its base.
				this.captureBase(page);
				const at = this.pages.findIndex((p) => p.id === draft.path);
				if (at === -1) this.pages.push(page);
				else this.pages[at] = page;
				this.reapplyUnsavedChanges(draft.path);
			} catch (err) {
				console.error(`Skipped malformed draft ${draft.path}:`, err);
			}
		}
	}

	/**
	 * Puts `pageId`'s unsaved changes back onto its page object after that
	 * object was replaced. An unsaved change lives on the mockup by having been
	 * written through the field's setter; a re-merged draft page is a fresh
	 * object from the database, so without this the change was still counted,
	 * listed and saveable while the mockup showed the drafted text instead.
	 * Saved edits need nothing here: the layout re-hydrates on a page swap.
	 */
	private reapplyUnsavedChanges(pageId: string) {
		for (const change of Object.values(this.unsavedChanges)) {
			if (change.pageId !== pageId) continue;
			this.resolveOn(pageId, change.fieldId)?.set(change.value);
		}
	}

	addPage(page: Page) {
		this.captureBase(page);
		this.pages.push(page);
	}

	// ---- selection -------------------------------------------------------
	// Single selection is `selectedFieldIds.length === 1`, deliberately, rather
	// than a second code path beside a multi-select one. Two paths here is how
	// the badge number and the suggestion card drift apart.

	isSelected(fieldId: string): boolean {
		return this.selectedFieldIds.includes(fieldId);
	}

	/** Whether any field of one item is selected, e.g. `sections.k.cards.2.`
	 *  for a card's title, text and url. Link URLs show only while true. */
	hasSelectionUnder(prefix: string): boolean {
		return this.selectedFieldIds.some((id) => id.startsWith(prefix));
	}

	/** 1-based position, or 0 when not selected. This is the badge number. */
	badgeNumber(fieldId: string): number {
		return this.selectedFieldIds.indexOf(fieldId) + 1;
	}

	/**
	 * Plain click replaces the selection; shift-click adds, or removes if the
	 * field was already in it. A plain click never deselects -- clearing is
	 * `clearSelection`, which the panel header exposes, so that clicking again on
	 * the field a reviewer is already working on does not throw the tab away.
	 *
	 * Replacing drops the *undecided* suggestions with it: they are keyed by
	 * field id and a pending card for a field no longer on screen has no badge
	 * to point at.
	 */
	select(fieldId: string, additive = false) {
		// Two selection kinds cannot both be live; see `selectedSectionKey`.
		this.selectedSectionKey = undefined;
		if (!additive) {
			this.selectedFieldIds = [fieldId];
			this.dropNoOpChanges([fieldId]);
			this.suggestions = this.pruneSuggestions([fieldId]);
			return;
		}

		if (this.isSelected(fieldId)) {
			const next = this.selectedFieldIds.filter((id) => id !== fieldId);
			this.selectedFieldIds = next;
			this.dropNoOpChanges(next);
			this.suggestions = this.pruneSuggestions(next);
		} else {
			this.selectedFieldIds = [...this.selectedFieldIds, fieldId];
		}
	}

	clearSelection() {
		this.selectedFieldIds = [];
		this.dropNoOpChanges([]);
		this.suggestions = this.pruneSuggestions([]);
		this.rewriteInstruction = '';
	}

	selectSection(sectionKey: string) {
		this.selectedFieldIds = [];
		this.dropNoOpChanges([]);
		this.suggestions = this.pruneSuggestions([]);

		this.selectedSectionKey = sectionKey;

		// "Rethink section" does all of its work in the review panel. With the
		// panel collapsed -- which opening the queue now does -- the click
		// selected the section and showed nothing: measured 2026-11-27, the panel
		// stayed a 52px strip. The panel opens, as a field's suggestion would
		// have no other place to appear either.
		if (this.railCollapsed.panel) this.#openRail('panel');
	}

	clearSectionSelection() {
		this.selectedSectionKey = undefined;
	}

	// ---- page identity ---------------------------------------------------

	/**
	 * Called when the route's page changes. Idempotent, so a re-render that
	 * names the same page does not throw a live selection away.
	 *
	 * Everything scoped to a selection goes with it -- the ids, the instruction,
	 * the assistant's reading of copy that is no longer on screen. Accepted
	 * suggestions stay, by the same rule `pruneSuggestions` already follows:
	 * they are unsaved work, not selection chrome, and they now carry the page
	 * they belong to so they can only be saved back to it.
	 */
	enterPage(pageId: string | undefined) {
		if (pageId === this.activePageId) return;
		this.activePageId = pageId;
		this.dropNoOpChanges([]);
		this.selectedFieldIds = [];
		this.rewriteInstruction = '';
		this.agentRec = { state: 'idle', text: '' };
		this.suggestions = this.pruneSuggestions([]);
		this.selectedSectionKey = undefined;
		this.highlight = null;
	}

	highlightTarget(kind: HighlightTarget['kind'], target: string) {
		this.highlight = { kind, target, nonce: ++this.#highlightNonce };
	}

	clearHighlight() {
		this.highlight = null;
	}

	getPageSuggestions(pageId: string | undefined): PageSuggestionsState {
		if (!pageId) return { status: 'idle' };
		return this.pageSuggestions[pageId] ?? { status: 'idle' };
	}

	setPageSuggestions(pageId: string, next: PageSuggestionsState) {
		this.pageSuggestions = { ...this.pageSuggestions, [pageId]: next };
	}

	markSuggestionSent(pageId: string, category: SuggestionCategory) {
		const current = this.pageSuggestions[pageId];
		if (!current || current.status !== 'ready') return;
		this.pageSuggestions = {
			...this.pageSuggestions,
			[pageId]: {
				...current,
				sent: { ...current.sent, [category]: true }
			}
		};
	}

	/** The suggestions belonging to `pageId`, which are the only ones it may show. */
	suggestionsFor(pageId: string | undefined): [string, Suggestion][] {
		return Object.entries(this.suggestions).filter(([, s]) => s.pageId === pageId);
	}

	/** An accepted suggestion goes back to waiting when its change ends unsaved. */
	private unaccept(pageId: string, fieldId: string) {
		const s = this.suggestions[fieldId];
		if (s?.pageId !== pageId || s.status !== 'accepted') return;
		this.suggestions = { ...this.suggestions, [fieldId]: { ...s, status: 'pending' } };
	}

	/** Unsaved changes on every page: what the toolbar pill counts. */
	unsavedChangeCount(): number {
		return Object.values(this.unsavedChanges).filter(isChanged).length;
	}

	/** Files one suggestion under its field id, replacing any other for that field. */
	putSuggestion(fieldId: string, suggestion: Suggestion) {
		this.suggestions = { ...this.suggestions, [fieldId]: suggestion };
	}

	setAgentRec(rec: AgentRec) {
		this.agentRec = rec;
	}

	/** Drops one suggestion, once its edit is known to have persisted. */
	forgetSuggestion(fieldId: string) {
		const rest = { ...this.suggestions };
		delete rest[fieldId];
		this.suggestions = rest;
	}

	// ---- unsaved changes ---------------------------------------------------
	// The mockup shows an unsaved change as it is typed. Typing is work, so an unsaved change is
	// never thrown away by a selection change or navigation: only Cancel puts
	// the original copy back, and only Save or Cancel ends an unsaved change. An unsaved change that
	// changes nothing is dropped as soon as the selection moves off it.

	/** The field as it is on the page now, resolved fresh -- never captured. */
	private resolveOn(pageId: string, fieldId: string) {
		return resolveField(
			this.pages.find((p) => p.id === pageId),
			fieldId
		);
	}

	getChange(pageId: string | undefined, fieldId: string): UnsavedChange | undefined {
		return pageId === undefined ? undefined : this.unsavedChanges[pageFieldKey(pageId, fieldId)];
	}

	/**
	 * Sets the unsaved change for one field and shows it on the mockup. The first call
	 * records what the field said, which is what `cancelChange` restores.
	 * Returns false when the field no longer resolves, and writes nothing.
	 */
	setChange(pageId: string, fieldId: string, value: string): boolean {
		const field = this.resolveOn(pageId, fieldId);
		if (!field) return false;
		const existing = this.getChange(pageId, fieldId);
		const original = existing?.original ?? field.value;
		field.set(value);
		this.unsavedChanges = {
			...this.unsavedChanges,
			[pageFieldKey(pageId, fieldId)]: { ...existing, pageId, fieldId, original, value }
		};
		return true;
	}

	/**
	 * Records, for each change not yet stamped, the id of its field's newest
	 * edit -- `null` for a field with none. What `markSavedElsewhere` compares
	 * against, so a save made during the typing is told from one made before.
	 */
	stampChangeBases(newestEditId: (pageId: string, fieldId: string) => string | null) {
		const unstamped = Object.entries(this.unsavedChanges).filter(
			([, c]) => c.baseEditId === undefined
		);
		if (unstamped.length === 0) return;
		const next = { ...this.unsavedChanges };
		for (const [key, c] of unstamped) {
			next[key] = { ...c, baseEditId: newestEditId(c.pageId, c.fieldId) };
		}
		this.unsavedChanges = next;
	}

	/** Flags a change whose field another reviewer saved after it started. */
	markSavedElsewhere(pageId: string, fieldId: string, editId: string) {
		const change = this.getChange(pageId, fieldId);
		if (!change || change.savedElsewhere || change.baseEditId === undefined) return;
		if (change.baseEditId === editId) return;
		this.unsavedChanges = {
			...this.unsavedChanges,
			[pageFieldKey(pageId, fieldId)]: { ...change, savedElsewhere: true }
		};
	}

	/** Whether the field has typing that has not been saved. */
	hasUnsavedChange(pageId: string | undefined, fieldId: string): boolean {
		const change = this.getChange(pageId, fieldId);
		return Boolean(change && isChanged(change));
	}

	/** Unsaved changes on `pageId`, in the order they were started. */
	unsavedChangesOn(pageId: string | undefined): UnsavedChange[] {
		return Object.values(this.unsavedChanges).filter((d) => d.pageId === pageId && isChanged(d));
	}

	/** Unsaved changes waiting on OTHER pages -- said, not hidden. */
	unsavedChangesElsewhere(pageId: string | undefined): number {
		return Object.values(this.unsavedChanges).filter((d) => d.pageId !== pageId && isChanged(d))
			.length;
	}

	/**
	 * Puts the original copy back on the mockup and drops the unsaved change. A
	 * suggestion it came from goes back to waiting, not rejected: Cancel undoes
	 * the last step, and rejecting is its own act. Components cancel through
	 * `unsavedChange.cancel`, which refuses while the change is being saved.
	 */
	cancelChange(pageId: string, fieldId: string) {
		const change = this.getChange(pageId, fieldId);
		if (!change) return;
		this.resolveOn(pageId, fieldId)?.set(change.original);
		this.forgetChange(pageId, fieldId);
		this.unaccept(pageId, fieldId);
	}

	/** Drops an unsaved change whose value is now the saved one. Leaves the mockup as is. */
	forgetChange(pageId: string, fieldId: string) {
		const key = pageFieldKey(pageId, fieldId);
		if (!(key in this.unsavedChanges)) return;
		const rest = { ...this.unsavedChanges };
		delete rest[key];
		this.unsavedChanges = rest;
	}

	/**
	 * A change that kept moving while its save was out: `saved` is now what the
	 * field says in the review, so it is what Cancel returns to, and neither a
	 * save made elsewhere nor a re-confirmation still describes the change.
	 */
	rebaseChange(pageId: string, fieldId: string, saved: string) {
		const change = this.getChange(pageId, fieldId);
		if (!change) return;
		this.unsavedChanges = {
			...this.unsavedChanges,
			[pageFieldKey(pageId, fieldId)]: {
				...change,
				original: saved,
				savedElsewhere: false,
				reconfirm: false
			}
		};
	}

	/**
	 * Drops unsaved changes that change nothing, except those for `keep` on the page on
	 * screen. Their value is already the original, so the mockup needs nothing.
	 */
	private dropNoOpChanges(keep: string[]) {
		const next: Record<string, UnsavedChange> = {};
		for (const [key, d] of Object.entries(this.unsavedChanges)) {
			const kept = d.pageId === this.activePageId && keep.includes(d.fieldId);
			if (isChanged(d) || kept) next[key] = d;
			else this.unaccept(d.pageId, d.fieldId);
		}
		this.unsavedChanges = next;
	}

	/**
	 * Keeps the suggestions for `keep`, plus every `accepted` one anywhere.
	 *
	 * An accepted suggestion is an unsaved change, not a piece of selection
	 * chrome: it is what the toolbar pill counts and what `Save N changes`
	 * commits. Dropping it on the next click would retract work the reviewer
	 * had already approved, silently and with no undo. Pending, rejected and
	 * errored cards carry no such commitment, so they go.
	 */
	private pruneSuggestions(keep: string[]): Record<string, Suggestion> {
		const next: Record<string, Suggestion> = {};
		for (const [id, s] of Object.entries(this.suggestions)) {
			if (s.status === 'accepted' || keep.includes(id)) next[id] = s;
		}
		return next;
	}

	// ---- rail collapse ---------------------------------------------------

	/**
	 * Reads the persisted rail state. Called from the layout's `onMount` rather
	 * than the constructor: this module is imported during SSR, where
	 * `localStorage` does not exist, and a store that throws on import takes the
	 * whole route with it.
	 */
	loadRailState() {
		try {
			const raw = localStorage.getItem(RAIL_KEY);
			// No choice recorded yet: the default, NOT persisted. The first toggle
			// records the reviewer's own choice, which wins from then on. Below
			// 1024px the rails are sheets and this is moot.
			if (!raw) {
				this.railCollapsed = { ...DEFAULT_RAILS };
				return;
			}
			const parsed = JSON.parse(raw);
			const queue = parsed?.queue === true;
			const panel = parsed?.panel === true;
			// "Both open" is a layout only a wide window can hold. Saved on one
			// and loaded on a narrower one, it loads as the default rather than
			// squeezing the page.
			this.railCollapsed =
				!queue && !panel && !roomForBothRails() ? { ...DEFAULT_RAILS } : { queue, panel };
		} catch {
			// Private mode, disabled storage, or a value someone hand-edited.
			// Chrome preferences are not worth failing a page load over.
		}
	}

	toggleRail(which: 'queue' | 'panel') {
		// Opening a rail by hand ends Present: the reviewer asked for review
		// chrome back. The rails stay as they now are rather than jumping back to
		// the pre-Present state, which would undo the toggle just made.
		this.#endPresenting();
		// Opening one closes the other, unless the window has room for both.
		// Closing one leaves the other alone, so both can be collapsed for a
		// wide look at the page.
		if (this.railCollapsed[which]) this.#openRail(which);
		else this.#saveRails({ ...this.railCollapsed, [which]: true });
	}

	/** Open `which`; below `BOTH_RAILS_MIN_WIDTH` that closes the other. */
	#openRail(which: 'queue' | 'panel') {
		if (roomForBothRails()) {
			this.#saveRails({ ...this.railCollapsed, [which]: false });
			return;
		}
		const other = which === 'queue' ? 'panel' : 'queue';
		this.#saveRails({ [which]: false, [other]: true } as { queue: boolean; panel: boolean });
	}

	/**
	 * The window narrowed below `BOTH_RAILS_MIN_WIDTH` with both rails open:
	 * keep the panel, where the work is, and fold the queue. Not saved, so
	 * widening the window again does not need the reviewer to reopen it --
	 * the saved choice still says both.
	 */
	fitRailsToWindow() {
		if (!this.railCollapsed.queue && !this.railCollapsed.panel && !roomForBothRails()) {
			this.railCollapsed = { queue: true, panel: false };
		}
	}

	#saveRails(next: { queue: boolean; panel: boolean }) {
		this.railCollapsed = next;
		try {
			localStorage.setItem(RAIL_KEY, JSON.stringify(next));
		} catch {
			// As above: the toggle still works for this session.
		}
	}

	// ---- keyboard shortcuts ------------------------------------------------

	/**
	 * Whether the workspace's single-key shortcuts are on (`#lib/review/shortcuts.ts`).
	 * On by default; the off switch is the one WCAG 2.1.4 asks for, and the
	 * choice is kept per device, like the rails.
	 */
	shortcutsOn = $state(true);

	loadShortcuts() {
		try {
			this.shortcutsOn = localStorage.getItem(SHORTCUTS_KEY) !== 'off';
		} catch {
			// Storage unavailable: the default stands.
		}
	}

	setShortcuts(on: boolean) {
		this.shortcutsOn = on;
		try {
			if (on) localStorage.removeItem(SHORTCUTS_KEY);
			else localStorage.setItem(SHORTCUTS_KEY, 'off');
		} catch {
			// The switch still works for this session.
		}
	}

	/**
	 * Whether the review panel's Rethink tab is the one on screen. Set by the
	 * panel; read by the mockup, which shows each section's "Rethink section"
	 * button at rest while it is (they are hover-only otherwise).
	 */
	rethinkTabOpen = $state(false);

	// ---- narrow-viewport sheets ------------------------------------------

	/**
	 * Which rail is open as an overlay sheet, below the 1024px breakpoint.
	 *
	 * Below that width both rails are taken out of the grid -- a 280px queue
	 * and a 380px panel cannot be afforded, and leaving their tracks in place
	 * squeezed the mockup frame to 2px at a 390px viewport. That part was
	 * right. What was wrong was the claim that came with it, that the rails'
	 * own toggles meant the controls were not lost: those toggles are
	 * rendered INSIDE the rails, so `display: none` took them too.
	 *
	 * MEASURED at 390px before this: 19 controls disappeared -- every queue
	 * row, all the panel tabs, the whole decision control, Export, Site map,
	 * and both rail toggles -- with nothing on screen to bring any of them
	 * back. The tool was silently read-only on a tablet or a phone.
	 *
	 * Session state, not persisted: an overlay that was still open on the
	 * next visit would be in the way, not helpful.
	 */
	mobileSheet = $state<'none' | 'queue' | 'panel'>('none');

	openSheet(which: 'queue' | 'panel') {
		this.mobileSheet = which;
	}

	closeSheet() {
		this.mobileSheet = 'none';
	}

	// ---- preview width ---------------------------------------------------

	/**
	 * Which width the mockup is rendered at.
	 *
	 * `fit` is the old and still default behaviour: the frame takes the pane.
	 * The problem with having only that is that the pane is never the width
	 * the page is being approved for. MEASURED, with both rails open: a
	 * 1280px viewport gives a 556px frame, 1440px gives 716px, 1600px gives
	 * 876px. sf.gov's own reflow thresholds -- the ones the body and footer
	 * already query -- are 900px and 560px, so a reviewer on a 1440 display
	 * was approving the TABLET rendering and one on a 1280 the PHONE
	 * rendering, with nothing on screen saying so. The desktop rendering
	 * first appears above a ~1650px viewport.
	 *
	 * The three presets sit one clear step inside each band rather than on
	 * its edge, so a small change to either does not silently reclassify a
	 * preset.
	 */
	previewWidth = $state<PreviewWidth>('fit');

	setPreviewWidth(width: PreviewWidth) {
		this.previewWidth = width;
		try {
			localStorage.setItem(PREVIEW_WIDTH_KEY, width);
		} catch {
			// As with the rails: a chrome preference, not worth failing over.
		}
	}

	/** Same reason as `loadRailState`: called from the layout, never on import. */
	loadPreviewWidth() {
		try {
			const raw = localStorage.getItem(PREVIEW_WIDTH_KEY);
			if (raw && raw in PREVIEW_WIDTHS) this.previewWidth = raw as PreviewWidth;
		} catch {
			// As above.
		}
	}

	/**
	 * Whether the Karl outline is drawn over the mockup.
	 *
	 * Off on a first visit, so the default view needs no Karl knowledge. Once a
	 * reviewer turns it on it stays on across pages and visits (decision 17):
	 * someone checking Karl fit works down the queue, and re-enabling it on
	 * every page is friction. Persisted like `previewWidth`, for the same reason.
	 */
	karlOutline = $state(false);

	setKarlOutline(on: boolean) {
		this.karlOutline = on;
		try {
			localStorage.setItem(KARL_OUTLINE_KEY, on ? '1' : '0');
		} catch {
			// As with the rails: a chrome preference, not worth failing over.
		}
	}

	/** Same reason as `loadRailState`: called from the layout, never on import. */
	loadKarlOutline() {
		try {
			this.karlOutline = localStorage.getItem(KARL_OUTLINE_KEY) === '1';
		} catch {
			// As above.
		}
	}

	// ---- walkthrough and site map ----------------------------------------

	/**
	 * Which of the centre column's three views is showing.
	 *
	 * Ephemeral on purpose. Entering the walkthrough auto-collapses both rails,
	 * and leaving restores them -- that is a view mode, not a preference, so it
	 * should not survive a reload and strand someone in a drawer.
	 */
	mode = $state<'review' | 'walkthrough' | 'sitemap' | 'blueprint'>('review');

	/** Index into the current page's step list. Per page, per session. */
	stepIndex = $state(0);

	/**
	 * Copied step ids, keyed by page id.
	 *
	 * Per user and per device, in `localStorage`, which is a DECISION rather than
	 * a default: `pages` is shared across reviewers over realtime, so storing
	 * this there would make one person's progress everyone's, and two people
	 * rebuilding the same page in Karl is plausible. Keeping it local also means
	 * no migration, and on this repo a migration reaches production the moment
	 * the PR merges.
	 */
	copiedSteps = $state<Record<string, string[]>>({});

	/** Rail state captured on entering the walkthrough, restored on exit. */
	#railsBeforeWalkthrough: { queue: boolean; panel: boolean } | null = null;

	/** Same reason as `loadRailState`: called from the layout, never on import. */
	loadCopiedSteps() {
		try {
			const raw = localStorage.getItem(COPIED_KEY);
			if (!raw) return;
			const parsed = JSON.parse(raw);
			if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
				const out: Record<string, string[]> = {};
				for (const [pageId, ids] of Object.entries(parsed)) {
					if (Array.isArray(ids)) out[pageId] = ids.filter((id) => typeof id === 'string');
				}
				this.copiedSteps = out;
			}
		} catch {
			// Private mode, disabled storage, or a hand-edited value. Progress is a
			// convenience; losing it must not cost the page load.
		}
	}

	isCopied(pageId: string, stepId: string): boolean {
		return (this.copiedSteps[pageId] ?? []).includes(stepId);
	}

	markCopied(pageId: string, stepId: string) {
		if (this.isCopied(pageId, stepId)) return;
		this.copiedSteps = {
			...this.copiedSteps,
			[pageId]: [...(this.copiedSteps[pageId] ?? []), stepId]
		};
		try {
			localStorage.setItem(COPIED_KEY, JSON.stringify(this.copiedSteps));
		} catch {
			// As above.
		}
	}

	// ---- blueprint progress -------------------------------------------------

	/**
	 * Which Karl panels have been entered in Karl, and which pages are built,
	 * keyed by page id. Local for the same reasons as `copiedSteps`: it is one
	 * person's progress through Karl, not a property of the page, and keeping it
	 * out of Supabase keeps a migration out of production.
	 */
	blueprintProgress = $state<Record<string, BlueprintProgress>>({});

	/** Same reason as `loadRailState`: called from the layout, never on import. */
	loadBlueprintProgress() {
		try {
			const raw = localStorage.getItem(BLUEPRINT_KEY);
			if (!raw) return;
			const parsed = JSON.parse(raw);
			if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return;
			const out: Record<string, BlueprintProgress> = {};
			for (const [pageId, value] of Object.entries(parsed)) {
				const v = value as { entered?: unknown; built?: unknown };
				if (!v || typeof v !== 'object') continue;
				out[pageId] = {
					entered: Array.isArray(v.entered)
						? v.entered.filter((id): id is string => typeof id === 'string')
						: [],
					built: v.built === true
				};
			}
			this.blueprintProgress = out;
		} catch {
			// As `loadCopiedSteps`: progress is a convenience, not worth a failed load.
		}
	}

	// ---- queue order ---------------------------------------------------------

	/**
	 * The reviewer's own page order, from dragging rows in the review queue, or
	 * `null` for the default (`groupPaths`). Local for the same reasons as
	 * `copiedSteps`. Every reader of the queue order takes it -- the sidebar,
	 * previous/next, the next undecided page and the resume point -- so the
	 * order on screen is the order "next" follows.
	 */
	queueSectionOrder = $state<QueueSectionOrder | null>(null);

	/** Same reason as `loadRailState`: called from the layout, never on import. */
	loadQueueSectionOrder() {
		try {
			const raw = localStorage.getItem(QUEUE_ORDER_KEY);
			if (!raw) return;
			const parsed = JSON.parse(raw);
			if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return;
			const out: QueueSectionOrder = {};
			for (const [sectionId, paths] of Object.entries(parsed)) {
				if (Array.isArray(paths)) out[sectionId] = paths.filter((p) => typeof p === 'string');
			}
			this.queueSectionOrder = out;
		} catch {
			// As `loadCopiedSteps`: an order is a convenience, not worth a failed load.
		}
	}

	setQueueSectionOrder(next: QueueSectionOrder | null) {
		this.queueSectionOrder = next;
		try {
			if (next === null) localStorage.removeItem(QUEUE_ORDER_KEY);
			else localStorage.setItem(QUEUE_ORDER_KEY, JSON.stringify(next));
		} catch {
			// Storage unavailable: the order still holds for this session.
		}
	}

	resetQueueSectionOrder() {
		this.setQueueSectionOrder(null);
	}

	#saveBlueprintProgress(pageId: string, next: BlueprintProgress) {
		this.blueprintProgress = { ...this.blueprintProgress, [pageId]: next };
		try {
			localStorage.setItem(BLUEPRINT_KEY, JSON.stringify(this.blueprintProgress));
		} catch {
			// As above.
		}
	}

	isPanelEntered(pageId: string, rawName: string): boolean {
		return (this.blueprintProgress[pageId]?.entered ?? []).includes(rawName);
	}

	/** Unchecking a panel also unmarks the page: it is no longer fully built. */
	setPanelEntered(pageId: string, rawName: string, entered: boolean) {
		const current = this.blueprintProgress[pageId] ?? { entered: [], built: false };
		const rest = current.entered.filter((id) => id !== rawName);
		this.#saveBlueprintProgress(pageId, {
			entered: entered ? [...rest, rawName] : rest,
			built: entered ? current.built : false
		});
	}

	isPageBuilt(pageId: string): boolean {
		return this.blueprintProgress[pageId]?.built ?? false;
	}

	setPageBuilt(pageId: string, built: boolean) {
		const current = this.blueprintProgress[pageId] ?? { entered: [], built: false };
		this.#saveBlueprintProgress(pageId, { ...current, built });
	}

	// ---- present ----------------------------------------------------------

	/**
	 * Present: the mockup as it would look on SF.gov, for showing someone.
	 *
	 * Both rails collapse so Fit has the whole window: MEASURED at 1440px with
	 * both rails open, the frame was 716px, so Fit drew the 1024px desktop
	 * layout at 70% -- 16px body copy read at ~11px. With both collapsed the
	 * pane is wider than 1024px and the page renders at 100%. The layout also
	 * hides the review controls inside the mockup (`data-presenting`), and the
	 * copy stops being editable so it behaves as live does: links go where they
	 * point (`MarkdownText`, `MockupLink`) and `supporting` sections collapse
	 * into real accordions (`Section`).
	 *
	 * Not persisted, like the walkthrough: it is a moment, not a preference, and
	 * a reload should land back in the review.
	 */
	presenting = $state(false);
	#railsBeforePresent: { queue: boolean; panel: boolean } | null = null;

	togglePresent() {
		if (this.presenting) {
			if (this.#railsBeforePresent) this.railCollapsed = this.#railsBeforePresent;
			this.#endPresenting();
			return;
		}
		this.mobileSheet = 'none';
		this.#railsBeforePresent = { ...this.railCollapsed };
		this.railCollapsed = { queue: true, panel: true };
		this.presenting = true;
	}

	#endPresenting() {
		this.presenting = false;
		this.#railsBeforePresent = null;
	}

	enterWalkthrough() {
		// Present and the walkthrough both collapse the rails and both restore
		// them on the way out; the walkthrough is the one asked for last, so it
		// takes over, and restores the rails as Present found them.
		if (this.presenting && this.#railsBeforePresent) this.railCollapsed = this.#railsBeforePresent;
		this.#endPresenting();
		// Both entries now live in the review panel, which below 1024px is a
		// modal sheet over the canvas: leaving it open would cover the view just
		// asked for.
		this.mobileSheet = 'none';
		this.#railsBeforeWalkthrough = { ...this.railCollapsed };
		this.railCollapsed = { queue: true, panel: true };
		this.stepIndex = 0;
		this.mode = 'walkthrough';
	}

	exitWalkthrough() {
		if (this.#railsBeforeWalkthrough) {
			this.railCollapsed = this.#railsBeforeWalkthrough;
			this.#railsBeforeWalkthrough = null;
		}
		this.mode = 'review';
	}

	showSitemap() {
		this.mode = 'sitemap';
	}

	/** Rail state captured on entering the Blueprint, restored on leaving it. */
	#railsBeforeBlueprint: { queue: boolean; panel: boolean } | null = null;

	/**
	 * The page redrawn as its Karl form, beside the mockup ("Build in Karl").
	 * A view, like the site map: not persisted. The layout draws neither rail
	 * while it is open (`data-build`); they are also collapsed here, so a page
	 * with no Karl view, which falls back to the review with the mode still
	 * set, keeps the canvas wide rather than springing both rails open.
	 */
	showBlueprint() {
		if (this.presenting && this.#railsBeforePresent) this.railCollapsed = this.#railsBeforePresent;
		this.#endPresenting();
		this.mobileSheet = 'none';
		if (this.mode !== 'blueprint') this.#railsBeforeBlueprint = { ...this.railCollapsed };
		this.railCollapsed = { queue: true, panel: true };
		this.mode = 'blueprint';
	}

	/**
	 * Asks the review panel to open on Fix > Fields: "Edit with AI" in the
	 * toolbar, its `E` key and the command palette. A counter, not a flag, so the
	 * same request twice in a row is still two requests; `ReviewWorkspace`
	 * watches it. Opens the panel rail here, beside the page; below 1024px the
	 * layout opens the panel's sheet itself, since that needs focus handling.
	 */
	aiEditRequest = $state(0);
	/**
	 * The last request the panel acted on. Here, not in the panel: a request
	 * made while the panel is collapsed is answered by a panel that mounts
	 * AFTER it, which would otherwise take it as already seen.
	 */
	#aiEditHandled = 0;
	#rethinkHandled = 0;

	/** True once per request: the panel calls it from an effect. */
	takeAiEditRequest(): boolean {
		if (this.aiEditRequest === this.#aiEditHandled) return false;
		this.#aiEditHandled = this.aiEditRequest;
		return true;
	}

	takeRethinkRequest(): boolean {
		if (this.rethinkRequest === this.#rethinkHandled) return false;
		this.#rethinkHandled = this.rethinkRequest;
		return true;
	}

	requestAiEdit() {
		if (this.mode === 'blueprint' || this.mode === 'sitemap') this.showReview();
		if (this.presenting) this.togglePresent();
		if (this.railCollapsed.panel) this.#openRail('panel');
		this.aiEditRequest++;
	}

	/** As `aiEditRequest`, for Fix > Rethink: the palette's "Rethink this page". */
	rethinkRequest = $state(0);

	requestRethink() {
		if (this.mode === 'blueprint' || this.mode === 'sitemap') this.showReview();
		if (this.presenting) this.togglePresent();
		if (this.railCollapsed.panel) this.#openRail('panel');
		this.rethinkRequest++;
	}

	/** As `aiEditRequest`, for Fix > Checks, where the Analysis sits: Build in Karl's "Analysis". */
	analysisRequest = $state(0);
	#analysisHandled = 0;

	takeAnalysisRequest(): boolean {
		if (this.analysisRequest === this.#analysisHandled) return false;
		this.#analysisHandled = this.analysisRequest;
		return true;
	}

	requestAnalysis() {
		if (this.mode === 'blueprint' || this.mode === 'sitemap') this.showReview();
		if (this.presenting) this.togglePresent();
		if (this.railCollapsed.panel) this.#openRail('panel');
		this.analysisRequest++;
	}

	/** `Review | Build in Karl` and its `K` key: one switch between the two modes. */
	toggleBlueprint() {
		if (this.mode === 'blueprint') this.showReview();
		else this.showBlueprint();
	}

	showReview() {
		if (this.mode === 'blueprint' && this.#railsBeforeBlueprint) {
			this.railCollapsed = this.#railsBeforeBlueprint;
			this.#railsBeforeBlueprint = null;
		}
		this.mode = 'review';
	}
}

export const pageStore = new PageStore();
