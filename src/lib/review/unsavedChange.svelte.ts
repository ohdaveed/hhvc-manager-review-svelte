import { requestGeneration } from '#lib/ai/generate.ts';
import { hashTextBrowser } from '#lib/corpus/hashBrowser.ts';
import { pageStore } from '#lib/stores/pageData.svelte.ts';
import { saveInlineEdit } from '#lib/stores/reviewState.ts';
import { createUnsavedChanges, noNotices, type ChangeNotices } from './unsavedChange';

/**
 * What a reviewer does to a field, for components: type, accept, reject,
 * undo, cancel, save, and ask the assistant.
 *
 * The rules are `createUnsavedChanges` in `./unsavedChange`, tested there
 * against an in-memory book. This wires them to the app -- the changes and
 * suggestions `pageStore` holds, `saveInlineEdit` for the insert, the browser
 * SHA-256 for the anchor (ADR 0001), `requestGeneration` for the assistant --
 * and keeps the flags the controls read in `$state`.
 *
 * One instance for the app, not one per panel: a save that is out stays out
 * when the Fields tab is closed and reopened, and so does its guard on Cancel.
 */
const notices: ChangeNotices = $state(noNotices());

const changes = createUnsavedChanges({
	book: pageStore,
	notices,
	persist: saveInlineEdit,
	hash: hashTextBrowser,
	generate: (payload) => requestGeneration(payload)
});

export const unsavedChange = {
	...changes,
	/** A `saveAll` is running. */
	get savingAll() {
		return notices.savingAll;
	},
	/** How the last `saveAll` fell short, or `''`. */
	get saveAllError() {
		return notices.saveAllError;
	},
	/** A rewrite is out. */
	get rewriting() {
		return notices.rewriting;
	},
	/** Which selected fields the last rewrite left out, or `''`. */
	get rewriteNotice() {
		return notices.rewriteNotice;
	},
	/** The instruction is over the assistant's cap, or `''`. */
	get instructionError() {
		return notices.instructionError;
	}
};
