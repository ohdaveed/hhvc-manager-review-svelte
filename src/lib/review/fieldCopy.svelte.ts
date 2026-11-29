import { fromStore } from 'svelte/store';
import { pageStore } from '$lib/stores/pageData.svelte';
import { editsStore, pagesStore, type Edit, type ReviewPage } from '$lib/stores/reviewState';
import type { ReviewRecord, StaleEdits } from '$lib/karl/reviewRecord';
import { overlayOn } from '$lib/corpus/overlay';
import {
	classifyStale,
	fieldStatus,
	liveRowFor,
	recordedPage,
	reviewRecord,
	staleEditsOn,
	type FieldStatus,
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

	get #sources() {
		const lastPass = () => this.stale;
		return {
			livePages: this.#rows.current,
			edits: this.#edits.current,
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

	/** One page's overlay: the newest confirmed edit of each field, keyed by field id. */
	savedEditsOn(pageId: string): Map<string, Edit> {
		return overlayOn(pageId, this.#rows.current, this.#edits.current);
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
