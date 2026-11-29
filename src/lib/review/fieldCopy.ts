/**
 * The join between the base copy, the live review rows, the saved edits and
 * the reviewer's unsaved changes -- the pure half. It answers, for one page or
 * one field: which live row is this, what does the saved review say it reads
 * (the copy as recorded), is its edit current, expired, orphaned or still in
 * flight, and what record does the transcript get. `CONTEXT.md` defines the
 * terms.
 *
 * The parts were already here and tested -- `copyAsRecorded` and the fold in
 * `$lib/corpus/overlay`, `classifyLatestEdits` in `$lib/stores/editStatus`,
 * `reviewRecordFor` in `$lib/karl/reviewRecord` -- and each caller joined them
 * by hand, handing in the two review stores and its own idea of which rows
 * count. This module is that join, written once. No Svelte and no Supabase:
 * `./fieldCopy.svelte` is the reactive face components read.
 */
import {
	copyAsRecorded,
	isInFlight,
	latestEdits,
	liveRowFor,
	overlayEdits,
	pageFieldKey
} from '$lib/corpus/overlay';
import { reviewRecordFor, type ReviewRecord, type StaleEdits } from '$lib/karl/reviewRecord';
import { classifyLatestEdits } from '$lib/stores/editStatus';
import type { Edit, ReviewPage } from '$lib/stores/reviewState';

export { isInFlight, liveRowFor, pageFieldKey };

/** Saved edits that are not current, keyed by `pageFieldKey`. Absent means current. */
export type StaleMap = Readonly<Record<string, 'expired' | 'orphaned'>>;

/** One `edits` row with the page id it belongs to. */
type PlacedEdit = Edit & { path: string };

/**
 * The review's edits, folded once (`foldReview`). Every answer below is a
 * lookup in this, so asking about a hundred fields costs one fold, not a
 * hundred.
 */
export type FoldedEdits = {
	/** The overlay: the newest confirmed edit per field, by `pageFieldKey`. */
	overlay: ReadonlyMap<string, PlacedEdit>;
	/** The same edits by page id, then field id. */
	saved: ReadonlyMap<string, ReadonlyMap<string, PlacedEdit>>;
	/** The newest row per field, in flight or not, by `pageFieldKey`. */
	newest: ReadonlyMap<string, PlacedEdit>;
};

const NO_EDITS: ReadonlyMap<string, PlacedEdit> = new Map();

/**
 * Folds the live rows and edits into what the join looks things up in. The
 * sorting is all here; the face runs it once per change to either review
 * store and keeps the result.
 */
export function foldReview(
	livePages: readonly { id: string; path: string }[],
	edits: readonly Edit[]
): FoldedEdits {
	const overlay = overlayEdits(livePages, edits);
	const saved = new Map<string, Map<string, PlacedEdit>>();
	for (const edit of overlay.values()) {
		const onPage = saved.get(edit.path) ?? new Map<string, PlacedEdit>();
		onPage.set(edit.field_id, edit);
		saved.set(edit.path, onPage);
	}
	return { overlay, saved, newest: latestEdits(livePages, edits) };
}

/** One page's overlay, keyed by field id. */
export const savedEditsOn = (
	folded: FoldedEdits,
	pageId: string
): ReadonlyMap<string, PlacedEdit> => folded.saved.get(pageId) ?? NO_EDITS;

/** Everything the join reads. The face fills it from the two state systems. */
export type FieldCopySources<P extends object = object> = {
	/** The live `pages` rows of the loaded review. */
	livePages: readonly ReviewPage[];
	/** The live `edits` rows, in-flight rows included, folded. */
	folded: FoldedEdits;
	/** One page as built, before any edit or typing: its base copy as a page. */
	basePageOf: (pageId: string) => P | undefined;
	/** One field's base copy now, or undefined when the page has no such field. */
	baseCopyOf: (pageId: string, fieldId: string) => string | undefined;
	/** The reviewer's unsaved wording for one field, if it has any. */
	unsavedValueOf: (pageId: string, fieldId: string) => string | undefined;
	/** The last finished classification from `classifyStale`. */
	stale: StaleMap;
};

/**
 * Which of the review's saved edits no longer answer their base copy (ADR
 * 0001). Async because the hash is: the caller stores the answer and hands it
 * back as `sources.stale`. `hash` defaults to the browser SHA-256.
 */
export function classifyStale(
	sources: Pick<FieldCopySources, 'livePages' | 'folded' | 'baseCopyOf'>,
	hash?: (text: string) => Promise<string>
): Promise<StaleMap> {
	// The overlay's rows, already one per field: classifying them folds nothing new.
	const saved = [...sources.folded.overlay.values()];
	return classifyLatestEdits(sources.livePages, saved, sources.baseCopyOf, hash);
}

/**
 * The copy as recorded for one page: its base copy with the saved edits
 * applied and none of the unsaved changes. Undefined for a page with no base.
 *
 * Only confirmed edits count (`overlayEdits`): while a save is in flight the
 * field still reads its older confirmed edit, or its base copy if it has none,
 * and never the unconfirmed wording. The review record follows the same rule,
 * so the page body and the record's flags always come from the same rows.
 */
export function recordedPage<P extends object>(
	sources: Pick<FieldCopySources<P>, 'folded' | 'basePageOf'>,
	pageId: string
): P | undefined {
	const base = sources.basePageOf(pageId);
	if (!base) return undefined;
	return copyAsRecorded(base, [...savedEditsOn(sources.folded, pageId).values()]);
}

/**
 * One page's stale edits: each expired field with its base copy now, and the
 * orphaned field ids.
 */
export function staleEditsOn(
	sources: Pick<FieldCopySources, 'baseCopyOf' | 'stale'>,
	pageId: string
): StaleEdits {
	const expired: Record<string, string> = {};
	const orphaned: string[] = [];
	const prefix = pageFieldKey(pageId, '');
	for (const [key, status] of Object.entries(sources.stale)) {
		if (!key.startsWith(prefix)) continue;
		const fieldId = key.slice(prefix.length);
		if (status === 'expired') expired[fieldId] = sources.baseCopyOf(pageId, fieldId) ?? '';
		else orphaned.push(fieldId);
	}
	return { expired, orphaned };
}

/**
 * The review record the transcript, the walkthrough and Analysis take for one
 * page: its decision and saved edits, with the expired and orphaned ones
 * flagged. `null` when nothing is recorded.
 */
export function reviewRecord(
	sources: Pick<FieldCopySources, 'livePages' | 'folded' | 'baseCopyOf' | 'stale'>,
	pageId: string | undefined
): ReviewRecord | null {
	if (!pageId) return null;
	// Handed this page's overlay rather than every edit: `reviewRecordFor` folds
	// what it is given, and these rows are already the newest confirmed per field.
	const saved = [...savedEditsOn(sources.folded, pageId).values()];
	return reviewRecordFor(pageId, sources.livePages, saved, staleEditsOn(sources, pageId));
}

/**
 * Where one field's copy stands, and what decides it.
 *
 * - `unedited`: no saved edit; the field reads its base copy.
 * - `current`: its newest confirmed edit answers the base copy as it is now.
 * - `expired`: the base copy has changed since that edit was saved.
 * - `orphaned`: the edit's field no longer exists on the page.
 * - `in-flight`: its only edit is saved but not yet confirmed. Until it is,
 *   the field has no saved edit: it is neither recorded nor expired.
 *
 * A field with a confirmed edit under one in flight is described by the
 * confirmed edit, as the copy as recorded and the review record are: the save
 * changes the answer when it lands.
 */
export type FieldStatus = {
	status: 'unedited' | 'current' | 'expired' | 'orphaned' | 'in-flight';
	/** The row the status is about: the newest confirmed edit, or the one in flight. */
	edit?: Edit;
	/** The field's base copy now. Undefined when the field does not exist. */
	base?: string;
	/** The reviewer's unsaved wording, shown on the mockup over all of the above. */
	unsaved?: string;
};

export function fieldStatus(
	sources: Pick<FieldCopySources, 'folded' | 'baseCopyOf' | 'unsavedValueOf' | 'stale'>,
	pageId: string,
	fieldId: string
): FieldStatus {
	const about = {
		base: sources.baseCopyOf(pageId, fieldId),
		unsaved: sources.unsavedValueOf(pageId, fieldId)
	};
	const key = pageFieldKey(pageId, fieldId);
	const saved = sources.folded.overlay.get(key);
	if (saved) return { status: sources.stale[key] ?? 'current', edit: saved, ...about };
	const newest = sources.folded.newest.get(key);
	if (newest) return { status: 'in-flight', edit: newest, ...about };
	return { status: 'unedited', ...about };
}

/**
 * Whether one field's saved edit has stopped being current: `expired`,
 * `orphaned`, or undefined for a current edit and for a field with none.
 *
 * `fieldStatus` without the base copy and the unsaved wording. The mockup
 * marks every edit target from this, and an answer that read the unsaved
 * changes would be worked out again for every target on every keystroke.
 */
export function staleStatusOf(
	sources: Pick<FieldCopySources, 'folded' | 'stale'>,
	pageId: string,
	fieldId: string
): 'expired' | 'orphaned' | undefined {
	const key = pageFieldKey(pageId, fieldId);
	return sources.folded.overlay.has(key) ? sources.stale[key] : undefined;
}
