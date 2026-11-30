import { fromStore } from 'svelte/store';
import { pageStore } from '#lib/stores/pageData.svelte.ts';
import { editsStore, pagesStore, type Edit, type ReviewPage } from '#lib/stores/reviewState.ts';
import type { ReviewRecord, StaleEdits } from '#lib/karl/reviewRecord.ts';
import {
	classifyStale,
	fieldStatus,
	foldReview,
	liveRowFor,
	recordedPage,
	reviewRecord,
	savedEditsOn,
	staleEditsOn,
	staleStatusOf,
	type FieldStatus,
	type FoldedEdits,
	type StaleMap
} from './fieldCopy';

/**
 * What a field shows and why, and what the saved review says a page reads --
 * asked by page id and field id, with nothing handed in.
 *
 * The two state systems each hold half of the answer: `pageStore` has the base
 * copy, the copy as shown and the unsaved changes; `reviewState` has the live
 * rows and the saved edits. Every component used to join them itself, passing
 * `$pagesStore` and `$editsStore` into one helper or another. This reads both
 * (`fromStore` for the Svelte 4 stores, as `review.svelte.ts` does) and puts
 * the question to the pure join in `./fieldCopy`, which is tested on its own.
 *
 * Read it from any component or `$derived`; each answer follows both sources.
 */
class FieldCopy {
	readonly #rows = fromStore(pagesStore);
	readonly #edits = fromStore(editsStore);

	/**
	 * Saved edits that no longer answer their field's base copy, keyed by
	 * `pageFieldKey(pageId, fieldId)`: `expired` or `orphaned`. A key's absence
	 * means current. The last finished `syncStatus` pass; nothing else writes it
	 * outside a test, and every reader goes through `statusOf`, `staleEditsOn`
	 * or `reviewRecord`.
	 */
	stale = $state<StaleMap>({});

	/** The last fold, and the two store values it was made from. */
	#memo: { rows: readonly ReviewPage[]; edits: readonly Edit[]; folded: FoldedEdits } | undefined;

	/**
	 * The review's edits folded, once per change to either review store. Every
	 * answer below reads this, so a page of edit targets, the queue's rows and
	 * the transcript share one fold instead of sorting the edits each. Reading
	 * it reads both stores, which is what makes each answer follow them.
	 *
	 * Kept by IDENTITY: the fold is redone when either store holds a different
	 * array, and only then. That is right only while every write to the stores
	 * replaces the array rather than mutating it -- the invariant stated where
	 * `pagesStore` and `editsStore` are declared, and walked writer by writer in
	 * `tests/reviewStoreIdentity.spec.ts`.
	 */
	get #folded(): FoldedEdits {
		const rows = this.#rows.current;
		const edits = this.#edits.current;
		if (this.#memo?.rows !== rows || this.#memo.edits !== edits) {
			this.#memo = { rows, edits, folded: foldReview(rows, edits) };
		}
		return this.#memo.folded;
	}

	get #sources() {
		const lastPass = () => this.stale;
		return {
			livePages: this.#rows.current,
			folded: this.#folded,
			basePageOf: (pageId: string) => pageStore.basePageOf(pageId),
			baseCopyOf: (pageId: string, fieldId: string) => pageStore.baseCopyOf(pageId, fieldId),
			unsavedValueOf: (pageId: string, fieldId: string) =>
				pageStore.getChange(pageId, fieldId)?.value,
			// A getter: `syncStatus` writes this, so it must not read it on the way in.
			get stale() {
				return lastPass();
			}
		};
	}

	/** The live `pages` row for a page id: its decision, notes and checks. */
	liveRow(pageId: string | undefined): ReviewPage | undefined {
		return liveRowFor(this.#rows.current, pageId);
	}

	/**
	 * The copy as recorded for one page: what the transcript and the walkthrough
	 * are written from. Undefined for a page the store never built.
	 */
	recordedPage(pageId: string) {
		return recordedPage(this.#sources, pageId);
	}

	/** One field's status -- unedited, current, expired, orphaned, in flight -- and what decides it. */
	statusOf(pageId: string, fieldId: string): FieldStatus {
		return fieldStatus(this.#sources, pageId, fieldId);
	}

	/** One page's expired edits (with the base copy now) and orphaned field ids. */
	staleEditsOn(pageId: string): StaleEdits {
		return staleEditsOn(this.#sources, pageId);
	}

	/**
	 * Whether one field's saved edit is `expired` or `orphaned`; undefined when
	 * it is current or the field has none. What an edit target reads: unlike
	 * `statusOf` it does not follow the unsaved changes, so typing in one field
	 * leaves every other field's answer standing.
	 */
	staleStatusOf(pageId: string | undefined, fieldId: string): 'expired' | 'orphaned' | undefined {
		if (pageId === undefined) return undefined;
		return staleStatusOf({ folded: this.#folded, stale: this.stale }, pageId, fieldId);
	}

	/** One page's overlay: the newest confirmed edit of each field, keyed by field id. */
	savedEditsOn(pageId: string): ReadonlyMap<string, Edit> {
		return savedEditsOn(this.#folded, pageId);
	}

	/** One page's review record for the transcript, or `null` when nothing is recorded. */
	reviewRecord(pageId: string | undefined): ReviewRecord | null {
		return reviewRecord(this.#sources, pageId);
	}

	/** How many `syncStatus` passes have started; the newest one wins. */
	#statusPass = 0;

	/**
	 * Recomputes which saved edits no longer answer their base copy (ADR 0001).
	 * Until a pass finishes, `statusOf` and the record answer from the last one.
	 *
	 * The rows are read before the first `await`, so an effect calling this
	 * tracks both review stores. Hashing is async (WebCrypto), so a pass a newer
	 * one has overtaken is dropped when it finishes -- otherwise an old result
	 * could land last and mark a field that has since been re-saved. `hash` is
	 * for tests.
	 */
	async syncStatus(hash?: (text: string) => Promise<string>): Promise<void> {
		const pass = ++this.#statusPass;
		const stale = await classifyStale(this.#sources, hash);
		if (pass === this.#statusPass) this.stale = { ...stale };
	}
}

export const fieldCopy = new FieldCopy();
