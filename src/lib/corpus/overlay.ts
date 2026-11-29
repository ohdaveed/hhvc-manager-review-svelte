/**
 * The overlay: the saved edits a review has produced, applied on top of the
 * base copy (`CONTEXT.md`).
 *
 * `edits` is append-only, so a field can carry several rows and only the newest
 * is current. That fold -- last write wins, ordered explicitly by `created_at`
 * rather than by PostgREST's return order -- used to be written out in four
 * places, and the copies disagreed at the edges: most of all over a row still
 * in flight. The fold (`latestEdits`) and the in-flight rule (`overlayEdits`)
 * live here and only here.
 */
import { deriveFieldKey } from './fieldKey';
import { resolveField } from './fieldResolver';

/** One `edits` row, narrowed to what the fold needs. */
export type EditRow = { field_id: string; new_content: string; created_at?: string | null };

/**
 * The newest row per key. Rows `keyOf` maps to `undefined` are dropped, as are
 * rows whose `new_content` is not a string.
 */
export function latestBy<T extends { new_content: unknown; created_at?: string | null }>(
	rows: readonly T[],
	keyOf: (row: T) => string | undefined
): Map<string, T> {
	const latest = new Map<string, T>();
	const ordered = [...rows].sort((a, b) => (a.created_at ?? '').localeCompare(b.created_at ?? ''));
	for (const row of ordered) {
		const key = keyOf(row);
		if (key === undefined || typeof row.new_content !== 'string') continue;
		latest.set(key, row);
	}
	return latest;
}

/**
 * The one key a field is filed under across pages: page id, then field id.
 * Field ids are page-relative (`title` names a field on every page), so the
 * overlay, the unsaved changes and the expired/orphaned flags all key on both
 * -- through this function, so a writer and a reader cannot drift apart.
 */
export const pageFieldKey = (pageId: string, fieldId: string): string =>
	`${pageId}\u0000${fieldId}`;

/** The id prefix `saveInlineEdit` gives its optimistic row until the insert returns. */
export const IN_FLIGHT_PREFIX = 'temp-';

/** True for an edit still in flight: saved by the reviewer, not yet confirmed by the database. */
export const isInFlight = (edit: { id?: string }): boolean =>
	edit.id?.startsWith(IN_FLIGHT_PREFIX) ?? false;

/** One `edits` row as the review holds it: hung off a live `pages` row by `page_id`. */
export type OverlayRow = EditRow & { id?: string; page_id: string };

/** The live `pages` row for a page id: `pages.path` is the routable page id. */
export function liveRowFor<R extends { path: string }>(
	livePages: readonly R[],
	pageId: string | undefined
): R | undefined {
	return pageId === undefined ? undefined : livePages.find((p) => p.path === pageId);
}

/**
 * The newest edit per field across every page, keyed by `pageFieldKey`, each
 * carrying its page id as `path`. Rows for a page with no live row are dropped.
 * In-flight rows are folded like any other: this is "the newest row", which
 * is what stamps an unsaved change and what says a field is in flight. What the
 * review has RECORDED is `overlayEdits`.
 */
export function latestEdits<E extends OverlayRow>(
	livePages: readonly { id: string; path: string }[],
	edits: readonly E[]
): Map<string, E & { path: string }> {
	const pathOf = new Map(livePages.map((p) => [p.id, p.path]));
	const withPath = edits.flatMap((edit) => {
		const path = pathOf.get(edit.page_id);
		return path === undefined ? [] : [{ ...edit, path }];
	});
	return latestBy(withPath, (edit) => pageFieldKey(edit.path, edit.field_id));
}

/** `latestEdits` for one page, keyed by field id. */
export function latestEditsOn<E extends OverlayRow>(
	pageId: string,
	livePages: readonly { id: string; path: string }[],
	edits: readonly E[]
): Map<string, E & { path: string }> {
	const onPage = new Map<string, E & { path: string }>();
	for (const edit of latestEdits(livePages, edits).values()) {
		if (edit.path === pageId) onPage.set(edit.field_id, edit);
	}
	return onPage;
}

/**
 * The overlay proper: the newest edit per field, MINUS every field whose
 * newest edit is still in flight. The one in-flight rule, for every reader --
 * the mockup, the copy as recorded, the review record and the expired/orphaned
 * classification.
 *
 * Such a field has no saved edit yet. Its in-flight row may be rolled back, so
 * it is not recorded; and an older confirmed row is not fallen back to, because
 * the reviewer has just replaced that wording and showing it again would put
 * stale copy back. So the field reads its base copy until the database answers.
 * (`saveInlineEdit` already drops the older row from the store when it adds the
 * optimistic one, so this is also what a reviewer's own tab holds.)
 */
export function overlayEdits<E extends OverlayRow>(
	livePages: readonly { id: string; path: string }[],
	edits: readonly E[]
): Map<string, E & { path: string }> {
	const overlay = latestEdits(livePages, edits);
	for (const [key, edit] of overlay) if (isInFlight(edit)) overlay.delete(key);
	return overlay;
}

/** `overlayEdits` for one page, keyed by field id. */
export function overlayOn<E extends OverlayRow>(
	pageId: string,
	livePages: readonly { id: string; path: string }[],
	edits: readonly E[]
): Map<string, E & { path: string }> {
	const onPage = new Map<string, E & { path: string }>();
	for (const edit of overlayEdits(livePages, edits).values()) {
		if (edit.path === pageId) onPage.set(edit.field_id, edit);
	}
	return onPage;
}

/** The newest row per field, for one page's edits. */
export function latestByField<T extends EditRow>(edits: readonly T[]): Map<string, T> {
	return latestBy(edits, (e) => e.field_id);
}

/**
 * The copy as recorded (`CONTEXT.md`): a copy of `page` with its saved edits
 * applied, newest per field. `page` itself is not touched.
 *
 * Sections are keyed by `deriveFieldKey`, the rule the page store uses, so a
 * raw corpus page and a store page resolve the same field ids. An edit whose
 * field no longer resolves -- an orphan -- is left off, as on the mockup; the
 * slug is not a field of the page object and stays in the review record.
 */
export function copyAsRecorded<P extends object>(page: P, edits: readonly EditRow[]): P {
	const copy = structuredClone(page) as P & { sections?: Record<string, unknown>[] };
	if (Array.isArray(copy.sections)) {
		copy.sections = copy.sections.map((section, index) => ({
			...section,
			fieldKey: deriveFieldKey(section, index)
		}));
	}
	for (const [fieldId, edit] of latestByField(edits)) {
		resolveField(copy, fieldId)?.set(edit.new_content);
	}
	return copy;
}
