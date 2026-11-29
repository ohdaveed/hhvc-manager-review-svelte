// src/lib/stores/devicePrefs.ts
import { PREVIEW_WIDTHS, type PreviewWidth } from '$lib/corpus/previewFrame';
import type { QueueSectionOrder } from '$lib/landing/groups';

const RAIL_KEY = 'hhvc:railCollapsed';
const SHORTCUTS_KEY = 'hhvc:shortcuts';
const PREVIEW_WIDTH_KEY = 'hhvc:previewWidth';
const KARL_OUTLINE_KEY = 'hhvc:karlOutline';
const COPIED_KEY = 'hhvc:walkthroughCopied';
const BLUEPRINT_KEY = 'hhvc:blueprintProgress';
const QUEUE_ORDER_KEY = 'hhvc:queueOrder';

/**
 * How the workspace opens: the page queue collapsed, the review panel open.
 *
 * The page and the decision about it are the work; the queue is how you get to
 * the next page, and the panel's "Next undecided page" does that without it.
 * With both rails open a 1440px window left the mockup a 716px frame, drawn at
 * 70% (16px copy read at 11.2px); with the queue collapsed the frame is 944px.
 *
 * The rails are also EXCLUSIVE: opening one closes the other (`toggleRail`),
 * so the mockup never loses both columns at once. Both may be collapsed.
 */
export const DEFAULT_RAILS = { queue: true, panel: false } as const;

export type RailState = { queue: boolean; panel: boolean };

/** Blueprint build progress, per page: the Karl panels entered, and whether it is built. */
export type BlueprintProgress = { entered: string[]; built: boolean };

function readStorage<T>(read: () => T): T | null {
	try {
		return read();
	} catch {
		// Private mode, disabled storage, or a hand-edited value.
		// Chrome preferences and progress are not worth failing a page load over.
		return null;
	}
}

function writeStorage(write: () => void): void {
	try {
		write();
	} catch {
		// Storage unavailable: the choice still works for this session.
	}
}

export function loadRailState(): RailState | null {
	return readStorage(() => {
		const raw = localStorage.getItem(RAIL_KEY);
		// No choice recorded yet: the default, NOT persisted. The first toggle
		// records the reviewer's own choice, which wins from then on. Below
		// 1024px the rails are sheets and this is moot.
		if (!raw) return { ...DEFAULT_RAILS };
		const parsed = JSON.parse(raw);
		const queue = parsed?.queue === true;
		const panel = parsed?.panel === true;
		// "Both open" was a state a reviewer could save before the rails
		// became exclusive (2026-11-27). It is no longer one they can reach,
		// so it loads as the default rather than as a layout with no way back
		// to it.
		return !queue && !panel ? { ...DEFAULT_RAILS } : { queue, panel };
	});
}

export function saveRailState(next: RailState): void {
	writeStorage(() => localStorage.setItem(RAIL_KEY, JSON.stringify(next)));
}

export function loadShortcuts(): boolean | null {
	return readStorage(() => localStorage.getItem(SHORTCUTS_KEY) !== 'off');
}

export function saveShortcuts(on: boolean): void {
	writeStorage(() => {
		if (on) localStorage.removeItem(SHORTCUTS_KEY);
		else localStorage.setItem(SHORTCUTS_KEY, 'off');
	});
}

export function loadPreviewWidth(): PreviewWidth | null {
	return readStorage(() => {
		const raw = localStorage.getItem(PREVIEW_WIDTH_KEY);
		return raw && raw in PREVIEW_WIDTHS ? (raw as PreviewWidth) : null;
	});
}

export function savePreviewWidth(width: PreviewWidth): void {
	writeStorage(() => localStorage.setItem(PREVIEW_WIDTH_KEY, width));
}

export function loadKarlOutline(): boolean | null {
	return readStorage(() => localStorage.getItem(KARL_OUTLINE_KEY) === '1');
}

export function saveKarlOutline(on: boolean): void {
	writeStorage(() => localStorage.setItem(KARL_OUTLINE_KEY, on ? '1' : '0'));
}

export function loadCopiedSteps(): Record<string, string[]> | null {
	return readStorage(() => {
		const raw = localStorage.getItem(COPIED_KEY);
		if (!raw) return null;
		const parsed = JSON.parse(raw);
		if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
		const out: Record<string, string[]> = {};
		for (const [pageId, ids] of Object.entries(parsed)) {
			if (Array.isArray(ids)) out[pageId] = ids.filter((id) => typeof id === 'string');
		}
		return out;
	});
}

export function saveCopiedSteps(copied: Record<string, string[]>): void {
	writeStorage(() => localStorage.setItem(COPIED_KEY, JSON.stringify(copied)));
}

export function loadBlueprintProgress(): Record<string, BlueprintProgress> | null {
	return readStorage(() => {
		const raw = localStorage.getItem(BLUEPRINT_KEY);
		if (!raw) return null;
		const parsed = JSON.parse(raw);
		if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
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
		return out;
	});
}

export function saveBlueprintProgress(progress: Record<string, BlueprintProgress>): void {
	writeStorage(() => localStorage.setItem(BLUEPRINT_KEY, JSON.stringify(progress)));
}

export function loadQueueOrder(): QueueSectionOrder | null {
	return readStorage(() => {
		const raw = localStorage.getItem(QUEUE_ORDER_KEY);
		if (!raw) return null;
		const parsed = JSON.parse(raw);
		if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
		const out: QueueSectionOrder = {};
		for (const [sectionId, paths] of Object.entries(parsed)) {
			if (Array.isArray(paths)) {
				out[sectionId] = paths.filter((p): p is string => typeof p === 'string');
			}
		}
		return out;
	});
}

export function saveQueueOrder(order: QueueSectionOrder | null): void {
	writeStorage(() => {
		if (order === null) localStorage.removeItem(QUEUE_ORDER_KEY);
		else localStorage.setItem(QUEUE_ORDER_KEY, JSON.stringify(order));
	});
}
