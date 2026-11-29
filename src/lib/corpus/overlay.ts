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
 * A Postgres `timestamptz` as text, in any form the server or a driver prints:
 * `T` or a space between date and time, any number of fractional digits, and
 * an offset written `Z`, `+00`, `+0000`, `+00:00`, or not at all.
 */
const TIMESTAMP =
	/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2}):(\d{2})(?:\.(\d+))?\s*(?:Z|([+-])(\d{2})(?::?(\d{2}))?)?$/i;

/**
 * When a row was saved, as the two numbers the fold orders by: milliseconds,
 * then the microseconds below them.
 *
 * Parsed, not compared as text. Postgres prints a timestamp with only the
 * fractional digits it needs -- `10:00:00+00:00`, `10:00:00.5+00:00` -- and as
 * strings the whole second sorts AFTER its own half second. It also keeps
 * microseconds, which a `Date` drops, so they are read from the text.
 *
 * Parsed here rather than by `Date.parse`, which is stricter than Postgres is
 * varied: V8 answers NaN for the short offset (`+00`), and reads a timestamp
 * with no offset as LOCAL time. A `timestamptz` is an instant, never local, so
 * a missing offset is UTC. Anything this does not recognise is left to
 * `Date.parse` (a bare date, say).
 *
 * A row with no `created_at`, or one that does not parse at all, is older than
 * every row that has one. No confirmed row lacks it (the column is NOT NULL
 * DEFAULT now(), and both the insert and `latest_edits` return it); the rule is
 * stated so that a hand-built row loses to a real one rather than winning by
 * accident.
 */
function savedAt(createdAt: string | null | undefined): [ms: number, micros: number] {
	if (!createdAt) return [-Infinity, 0];
	const parts = TIMESTAMP.exec(createdAt.trim());
	if (!parts) {
		const ms = Date.parse(createdAt);
		return [Number.isNaN(ms) ? -Infinity : ms, 0];
	}
	const [, year, month, day, hour, minute, second, fraction = '', sign, offHours, offMinutes] =
		parts;
	const digits = fraction.padEnd(6, '0');
	const offset = (sign === '-' ? -1 : 1) * (Number(offHours ?? 0) * 60 + Number(offMinutes ?? 0));
	const ms =
		Date.UTC(+year, +month - 1, +day, +hour, +minute, +second, Number(digits.slice(0, 3))) -
		offset * 60_000;
	return [ms, Number(digits.slice(3, 6))];
}

/**
 * The newest row per key. Rows `keyOf` maps to `undefined` are dropped, as are
 * rows whose `new_content` is not a string.
 *
 * Newest by `created_at` (`savedAt`), and between two rows saved at the same
 * instant, the one with the greater `id` -- the order of the `latest_edits`
 * view (`created_at DESC, id DESC`), so a tab that folds its own rows and a
 * tab that has just loaded the view name the same edit.
 */
export function latestBy<
	T extends { new_content: unknown; created_at?: string | null; id?: string }
>(rows: readonly T[], keyOf: (row: T) => string | undefined): Map<string, T> {
	const latest = new Map<string, T>();
	const ordered = rows
		.map((row) => ({ row, at: savedAt(row.created_at), id: row.id ?? '' }))
		.sort(
			(a, b) => a.at[0] - b.at[0] || a.at[1] - b.at[1] || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
		);
	for (const { row } of ordered) {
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
 * is what says a field is in flight. What the review has RECORDED, and what an
 * unsaved change is stamped with, is `overlayEdits`.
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
 * The overlay proper: the newest CONFIRMED edit per field. The one in-flight
 * rule, for every reader of what the review has recorded -- the copy as
 * recorded, the review record, the expired/orphaned classification and
 * hydration.
 *
 * An in-flight row is not a saved edit: its insert may yet be refused and the
 * row taken back, so nothing is recorded from it. The field's older confirmed
 * edit, if it has one, is still what the database says, and so still what the
 * review says: a save in flight changes the record when it lands, not when it
 * leaves. A field with only an in-flight row has no saved edit and reads its
 * base copy.
 *
 * The MOCKUP is a different question -- it shows the copy as shown -- and it is
 * kept off the older edit by the unsaved change, not by this function: the
 * change stays on its field until its save settles, and `applySavedEdits`
 * holds back every field that has one.
 */
export function overlayEdits<E extends OverlayRow>(
	livePages: readonly { id: string; path: string }[],
	edits: readonly E[]
): Map<string, E & { path: string }> {
	return latestEdits(
		livePages,
		edits.filter((edit) => !isInFlight(edit))
	);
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
