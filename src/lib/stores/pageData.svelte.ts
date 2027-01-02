// src/lib/stores/pageData.svelte.ts
import { allPages } from '#lib/data/index.ts';
import { deriveFieldKey } from '#lib/corpus/fieldKey.js';
import { routableId } from '#lib/corpus/pageId.ts';
import { resolveField } from '#lib/corpus/fieldResolver.ts';
import { extractCopy, type CopyMap, type CorpusPage } from '#lib/corpus/fields.ts';
import { pageFieldKey } from '#lib/corpus/overlay.ts';
import { inheritedFieldIds } from '#lib/karl/inheritedCards.ts';
import { hydrateMockup, type EditLike } from './applySavedEdits';
import { guardUnsaved } from './leaveGuard.ts';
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
	kind: 'field' | 'section' | 'whatToKnow' | 'readability';
	target: string;
	nonce: number;
};

const RAIL_KEY = 'hhvc:railCollapsed';
const SHORTCUTS_KEY = 'hhvc:shortcuts';

/** Default rail states: both open at >=1280px; mutually exclusive at 1025-1279px (queue collapsed initially). */
const DEFAULT_RAILS = { queue: false, panel: false } as const;
const NARROW_DEFAULT_RAILS = { queue: true, panel: false } as const;

/** Viewport width (>=1280px) where queue and panel rails fit open side-by-side. */
export const BOTH_RAILS_MIN_WIDTH = 1280;

/** Whether this window is wide enough for both rails. False without a window. */
function roomForBothRails(): boolean {
	return (
		typeof window !== 'undefined' &&
		typeof window.matchMedia === 'function' &&
		window.matchMedia(`(min-width: ${BOTH_RAILS_MIN_WIDTH}px)`).matches
	);
}

function defaultRails(): { queue: boolean; panel: boolean } {
	return roomForBothRails() ? { ...DEFAULT_RAILS } : { ...NARROW_DEFAULT_RAILS };
}
const PREVIEW_WIDTH_KEY = 'hhvc:previewWidth';
const KARL_OUTLINE_KEY = 'hhvc:karlOutline';

/** Preview width presets in px (`null` fits the pane); chosen inside each SF.gov reflow band (>900, 561-900, <=560). */
export const PREVIEW_WIDTHS = {
	fit: null,
	desktop: 1024,
	tablet: 768,
	phone: 390
} as const;

export type PreviewWidth = keyof typeof PREVIEW_WIDTHS;

/** SF.gov layout band for `width` so reviewers know which breakpoint rendering is shown. */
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
 * Computes frame width and zoom scale for Fit mode so panes >= half-desktop render the 1024px layout zoomed
 * rather than reflowing into tablet; narrower panes lock to 390px phone width below 390px.
 */
export function fitFrame(paneWidth: number): { width: number; scale: number } | null {
	if (paneWidth <= 0 || paneWidth >= FIT_LAYOUT_WIDTH) return null;
	const desktop = paneWidth / FIT_LAYOUT_WIDTH;
	if (desktop >= FIT_MIN_SCALE) return { width: FIT_LAYOUT_WIDTH, scale: desktop };
	const phone = PREVIEW_WIDTHS.phone;
	return paneWidth < phone ? { width: phone, scale: paneWidth / phone } : null;
}
const BLUEPRINT_KEY = 'hhvc:blueprintProgress';
const QUEUE_ORDER_KEY = 'hhvc:queueOrder';

/** Blueprint build progress, per page: the Karl panels entered, and whether it is built. */
type BlueprintProgress = { entered: string[]; built: boolean };

/**
 * Assigns a stable section `fieldKey` once from pristine module headings so reordering sections never orphans edits.
 * Known limit: paragraph/bullet keys within a section remain positional indices.
 */
function withFieldKey(section: Record<string, unknown>, index: number) {
	return { ...section, fieldKey: deriveFieldKey(section, index) };
}

/** Single mapping from a corpus-shaped page to a store page (shared by constructor and `mergeDraftPages`). */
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

	/** Ordered selected field IDs (1-based index sets badge numbers; values resolve live via fieldResolver). */
	selectedFieldIds = $state<string[]>([]);

	/** Ephemeral highlight target inside `#mockPage` triggered from sidebar panels. */
	highlight = $state<HighlightTarget | null>(null);
	#highlightNonce = 0;

	/** Pending/decided rewrites, keyed by field id. */
	suggestions = $state<Record<string, Suggestion>>({});

	/** Unsaved changes keyed by `pageFieldKey(pageId, fieldId)` because field IDs repeat across pages. */
	unsavedChanges = $state<Record<string, UnsavedChange>>({});

	/** Active route page ID set by `enterPage`; layout persists across slug changes so navigation clears selection. */
	activePageId = $state<string | undefined>(undefined);

	/** The free-text batch instruction, applied to every selected field. */
	rewriteInstruction = $state('');

	agentRec = $state<AgentRec>({ state: 'idle', text: '' });

	/** Per-user, per-device chrome. Not review data, so it never leaves the browser. */
	railCollapsed = $state<{ queue: boolean; panel: boolean }>({ ...DEFAULT_RAILS });

	/** Pristine base copy per page (captured before edit hydration; plain object, non-reactive). */
	private baseCopy: Record<string, CopyMap> = {};

	/** Hydrates saved edits onto mockup pages while preserving active unsaved edits and flagging concurrent saves. */
	hydrate(args: {
		livePages: readonly { id: string; path: string }[];
		edits: readonly EditLike[];
		editsLoaded: boolean;
		isOwnEdit: (id: string) => boolean;
	}): number {
		return hydrateMockup({ ...args, pages: [...this.pages], changes: this });
	}

	/** Marks an unchanged field value as a reconfirmed unsaved change so Save can resolve an expired edit. */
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

	/** Pristine page snapshots paired with `baseCopy` before hydration or typing mutates them. */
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

	/** Base page snapshot prior to hydration, used by `fieldCopy.recordedPage`. */
	basePageOf(pageId: string): Page | undefined {
		return this.basePages[pageId];
	}

	constructor() {
		const pages = allPages.map(toStorePage);
		for (const page of pages) this.captureBase(page);
		this.pages = pages;
	}

	/** Merges ready AI drafts into `pages` keyed by `draft:<uuid>` and re-applies any unsaved edits. */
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

	/** Re-applies typed unsaved edits onto freshly re-merged draft page objects (saved edits hydrate on page swap). */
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

	// Selection (single selection stays selectedFieldIds.length === 1 so badge numbers never drift)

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

	/** Plain click replaces selection and drops pending suggestions; shift-click toggles additively without losing edits. */
	select(fieldId: string, additive = false) {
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

	// Page identity

	/** Resets selection-scoped state on page change (idempotent on re-render; accepted suggestions persist across pages). */
	enterPage(pageId: string | undefined) {
		if (pageId === this.activePageId) return;
		this.activePageId = pageId;
		this.dropNoOpChanges([]);
		this.selectedFieldIds = [];
		this.rewriteInstruction = '';
		this.agentRec = { state: 'idle', text: '' };
		this.suggestions = this.pruneSuggestions([]);
		this.highlight = null;
	}

	highlightTarget(kind: HighlightTarget['kind'], target: string) {
		this.highlight = { kind, target, nonce: ++this.#highlightNonce };
	}

	clearHighlight() {
		this.highlight = null;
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

	// Unsaved changes (persisted across selection/navigation until Save or Cancel; no-ops drop on blur)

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

	/** Restores original copy, drops the unsaved change, and resets any accepted suggestion back to pending. */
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

	/** Retains `keep` field suggestions plus all `accepted` suggestions (those back pending unsaved work). */
	private pruneSuggestions(keep: string[]): Record<string, Suggestion> {
		const next: Record<string, Suggestion> = {};
		for (const [id, s] of Object.entries(this.suggestions)) {
			if (s.status === 'accepted' || keep.includes(id)) next[id] = s;
		}
		return next;
	}

	// Rail collapse

	/** Reads persisted rail state from `localStorage` on mount (safe for SSR; falls back to narrow defaults if both open). */
	loadRailState() {
		try {
			const raw = localStorage.getItem(RAIL_KEY);
			// No choice recorded yet: the default, NOT persisted. The first toggle
			// records the reviewer's own choice, which wins from then on. Below
			// 1024px the rails are sheets and this is moot.
			if (!raw) {
				this.railCollapsed = defaultRails();
				return;
			}
			const parsed = JSON.parse(raw);
			const queue = parsed?.queue === true;
			const panel = parsed?.panel === true;
			// "Both open" is a layout only a wide window can hold. Saved on one
			// and loaded on a narrower one, it loads as the narrow default rather
			// than squeezing the page.
			this.railCollapsed =
				!queue && !panel && !roomForBothRails() ? { ...NARROW_DEFAULT_RAILS } : { queue, panel };
		} catch {
			// Private mode, disabled storage, or a value someone hand-edited.
			// Chrome preferences are not worth failing a page load over.
			this.railCollapsed = defaultRails();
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

	/** Folds queue rail when window narrows below `BOTH_RAILS_MIN_WIDTH` without overwriting the saved preference. */
	fitRailsToWindow() {
		if (!this.railCollapsed.queue && !this.railCollapsed.panel && !roomForBothRails()) {
			this.railCollapsed = { ...NARROW_DEFAULT_RAILS };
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

	// Keyboard shortcuts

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

	// Narrow-viewport sheets (<1024px overlay state, never persisted across reloads)
	mobileSheet = $state<'none' | 'queue' | 'panel'>('none');

	openSheet(which: 'queue' | 'panel') {
		this.mobileSheet = which;
	}

	closeSheet() {
		this.mobileSheet = 'none';
	}

	// Preview width presets (fit or explicit viewport widths so reviewers do not approve the wrong breakpoint)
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

	/** Persisted Karl overlay toggle (`localStorage`, off on first visit so default review needs no Karl context). */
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

	// Mode and site map

	/** Ephemeral center-pane view mode (not persisted across reloads). */
	mode = $state<'review' | 'sitemap' | 'blueprint'>('review');

	// Blueprint progress (stored per-device in localStorage rather than shared Supabase `pages`)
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
			// Progress is a convenience; losing it must not cost the page load.
		}
	}

	// Queue order (persisted per-device in localStorage; shared by sidebar, prev/next, and resume)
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
			// An order is a convenience, not worth a failed load.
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

	// Present mode (collapses both rails and disables edit targets for full-width SF.gov preview)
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

	showSitemap() {
		this.mode = 'sitemap';
	}

	/** Rail state captured on entering the Blueprint, restored on leaving it. */
	#railsBeforeBlueprint: { queue: boolean; panel: boolean } | null = null;

	/** Switches to Build in Karl (ephemeral; collapses both rails even if a page has no Karl view). */
	showBlueprint() {
		if (this.presenting && this.#railsBeforePresent) this.railCollapsed = this.#railsBeforePresent;
		this.#endPresenting();
		this.mobileSheet = 'none';
		if (this.mode !== 'blueprint') this.#railsBeforeBlueprint = { ...this.railCollapsed };
		this.railCollapsed = { queue: true, panel: true };
		this.mode = 'blueprint';
	}

	/** Monotonic counter triggering the Edit tab in `ReviewWorkspace` (opens panel rail on desktop). */
	aiEditRequest = $state(0);
	/**
	 * The last request the panel acted on. Here, not in the panel: a request
	 * made while the panel is collapsed is answered by a panel that mounts
	 * AFTER it, which would otherwise take it as already seen.
	 */
	#aiEditHandled = 0;

	/** True once per request: the panel calls it from an effect. */
	takeAiEditRequest(): boolean {
		if (this.aiEditRequest === this.#aiEditHandled) return false;
		this.#aiEditHandled = this.aiEditRequest;
		return true;
	}

	requestAiEdit() {
		if (this.mode === 'blueprint' || this.mode === 'sitemap') this.showReview();
		if (this.presenting) this.togglePresent();
		if (this.railCollapsed.panel) this.#openRail('panel');
		this.aiEditRequest++;
	}

	/** As `aiEditRequest`, for the Checks tab, where the Analysis sits: Build in Karl's "Analysis". */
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
guardUnsaved(() => pageStore.unsavedChangeCount());
