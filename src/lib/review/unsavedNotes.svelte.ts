import { SvelteMap } from 'svelte/reactivity';
import { guardUnsaved } from '#lib/stores/leaveGuard.ts';
import { updatePageNotes } from '#lib/stores/reviewState.ts';

/**
 * Notes the database refused, by page row id, with the text as typed. Outside
 * the Note section because that section moves on to the next page before a slow
 * save answers, and the store's rollback drops the text.
 */
const failed = new SvelteMap<string, string>();
/** The newest save in flight for each row, so an older answer is ignored. */
const latest: Record<string, symbol> = {};

export const unsavedNotes = {
	get(rowId: string | undefined): string | undefined {
		return rowId ? failed.get(rowId) : undefined;
	},
	get rowIds(): string[] {
		return [...failed.keys()];
	},
	/** Notes not known to be in the database: failed, or still being sent. */
	get count(): number {
		return failed.size + Object.keys(latest).length;
	},
	/** Saves a note. A failure is kept unless a newer save of that note has started. */
	async save(rowId: string, notes: string): Promise<boolean> {
		const attempt = Symbol(rowId);
		latest[rowId] = attempt;
		failed.delete(rowId);
		let saved = false;
		try {
			saved = await updatePageNotes(rowId, notes);
		} catch (error) {
			console.error('Failed to update notes:', error);
		}
		if (latest[rowId] !== attempt) return saved;
		delete latest[rowId];
		if (!saved) failed.set(rowId, notes);
		return saved;
	}
};

guardUnsaved(() => unsavedNotes.count);
