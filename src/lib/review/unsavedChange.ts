/**
 * Unsaved changes and the suggestions they come from -- the rules, without
 * Svelte or Supabase. `CONTEXT.md` defines the terms.
 *
 * `./fieldCopy` answers what a field reads; this is the other half, what a
 * reviewer DOES to one: type over it, accept or reject a suggestion, undo
 * that, cancel, and save -- which is the only step that records an edit.
 * `FieldsPanel.svelte` used to hold the save protocol and the suggestion
 * lifecycle in its script, with half of accept and undo in `pageStore`, and
 * the only way to run any of it was to mount the panel.
 *
 * Everything that reaches outside is handed in (`UnsavedChangeDeps`): the
 * book the changes and suggestions are kept in, the insert, the hash, and the
 * call to the assistant. So the rules run in a test with a recording insert
 * and no component (`tests/unsavedChange.test.ts`). `./unsavedChange.svelte`
 * is the reactive face components use.
 */
import { pageFieldKey } from '$lib/corpus/overlay';

/**
 * One AI rewrite of one field, keyed by the field it belongs to.
 *
 * `original` is captured when the rewrite is requested, so the diff still shows
 * what the copy said even after the reviewer accepts it and the page changes
 * underneath.
 */
export type Suggestion = {
	/**
	 * The routable id of the page this rewrite was produced for.
	 *
	 * Field ids are page-relative -- `title` and `summary` name a live field on
	 * every one of the 29 pages -- so an id alone cannot say which page a
	 * suggestion belongs to. Accepted suggestions deliberately survive
	 * navigation, being unsaved changes, and without this they resolved against
	 * whatever page was on screen when `Save` was pressed: wording accepted for
	 * page A was written to page B and persisted under B's row.
	 */
	pageId: string;
	original: string;
	suggested: string;
	/** `pending` is a suggestion still waiting for the reviewer. */
	status: 'pending' | 'accepted' | 'rejected' | 'error';
	/** Present only on `error`; shown on the card rather than in an alert. */
	message?: string;
};

/**
 * New wording for one field, on the mockup but not saved: typed in the Fields
 * panel, or taken from a suggestion the reviewer accepted.
 *
 * The mockup already shows `value` -- every keystroke, and an acceptance, goes
 * through the field's setter so the preview is live -- but nothing is
 * persisted until Save. `original` is what the field said before the change: what Cancel puts
 * back, and how a save that changes nothing is recognised and skipped.
 */
export type UnsavedChange = {
	pageId: string;
	fieldId: string;
	original: string;
	value: string;
	/**
	 * The id of the field's newest confirmed edit when this change started,
	 * `null` when it had none, and absent until the layout has stamped it. A confirmed edit with
	 * any other id, from another reviewer, was saved during the typing.
	 */
	baseEditId?: string | null;
	/** Another reviewer saved this field after the change started. */
	savedElsewhere?: boolean;
	/**
	 * Saving the same wording again, deliberately: re-confirming an expired edit
	 * against the base copy now. Makes the change worth saving although its
	 * value equals what the field already shows.
	 */
	reconfirm?: boolean;
};

/** Whether an unsaved change would record anything if saved. */
export function isChanged(c: UnsavedChange): boolean {
	return c.value !== c.original || c.reconfirm === true;
}

/** The assistant's reading of the selected copy: advice, not a rewrite. */
export type AgentRec = {
	state: 'idle' | 'loading' | 'done' | 'error';
	text: string;
};

/**
 * The assistant's caps on one request, checked before sending so the reviewer
 * gets a number instead of a bare `API Error`.
 *
 * They repeat `fieldText: max(8000)` and `instruction: max(2000)` in
 * `$lib/server/ai/vendor/schemas.js`. That file is vendored and server-only,
 * so it cannot import these and the browser cannot import it: change both.
 */
export const MAX_FIELD_TEXT_CHARS = 8_000;
export const MAX_INSTRUCTION_CHARS = 2_000;

/**
 * Where the unsaved changes and suggestions are kept, and how one is put on
 * the mockup. `pageStore` is this in the app.
 *
 * The book holds the storage and the two things only it can do: write a
 * field on the mockup (`setChange`, `cancelChange`) and prune by selection.
 * Which transitions are allowed, and when, is decided here.
 */
export type ChangeBook = {
	/** Every suggestion, keyed by field id. */
	readonly suggestions: Readonly<Record<string, Suggestion>>;
	/** The field ids selected on the page on screen, in the order picked. */
	readonly selectedFieldIds: readonly string[];
	readonly agentRec: AgentRec;
	isSelected(fieldId: string): boolean;
	getChange(pageId: string | undefined, fieldId: string): UnsavedChange | undefined;
	hasUnsavedChange(pageId: string | undefined, fieldId: string): boolean;
	unsavedChangesOn(pageId: string | undefined): UnsavedChange[];
	/** Starts or updates a change and shows it on the mockup. False when the field is gone. */
	setChange(pageId: string, fieldId: string, value: string): boolean;
	/**
	 * Ends a change unsaved: the mockup gets `original` back, and a suggestion
	 * the change came from goes back to waiting.
	 */
	cancelChange(pageId: string, fieldId: string): void;
	/** Ends a change whose wording is now saved. The mockup keeps it. */
	forgetChange(pageId: string, fieldId: string): void;
	/**
	 * Starts a change that says what the field already shows, marked so that
	 * saving records it. False when the field is gone.
	 */
	reconfirmChange(pageId: string, fieldId: string): boolean;
	/** Makes `saved` what a change that kept moving now cancels back to. */
	rebaseChange(pageId: string, fieldId: string, saved: string): void;
	putSuggestion(fieldId: string, suggestion: Suggestion): void;
	forgetSuggestion(fieldId: string): void;
	setAgentRec(rec: AgentRec): void;
	/** The field's base copy now: what an edit is anchored to (ADR 0001). */
	baseCopyOf(pageId: string, fieldId: string): string | undefined;
};

/**
 * What the controls show about work in progress. Mutated in place, so the face
 * can hand in a `$state` object and have every flag reactive.
 */
export type ChangeNotices = {
	/** Changes whose save is out, by `pageFieldKey`. */
	saving: Record<string, true>;
	/** Why a change was not applied or not saved, by `pageFieldKey`. */
	errors: Record<string, string>;
	/** A `saveAll` is running. */
	savingAll: boolean;
	/** How the last `saveAll` fell short. */
	saveAllError: string;
	/** A `rewrite` is out. */
	rewriting: boolean;
	/** Which selected fields the last rewrite left out, and why. */
	rewriteNotice: string;
	/** The instruction is over the assistant's cap. */
	instructionError: string;
};

export const noNotices = (): ChangeNotices => ({
	saving: {},
	errors: {},
	savingAll: false,
	saveAllError: '',
	rewriting: false,
	rewriteNotice: '',
	instructionError: ''
});

export type UnsavedChangeDeps = {
	book: ChangeBook;
	notices: ChangeNotices;
	/**
	 * Records one edit under a live `pages` row id and answers whether it reached
	 * the database. `saveInlineEdit` in the app.
	 */
	persist: (
		liveRowId: string,
		fieldId: string,
		value: string,
		baseHash: string
	) => Promise<boolean>;
	/** The hash an edit's anchor is made with. */
	hash: (text: string) => Promise<string>;
	/** One request to the assistant. `requestGeneration` in the app. */
	generate: (payload: Record<string, unknown>) => Promise<unknown>;
};

/** One rewrite or recommendation, as the panel asks for it. */
export type AssistantRequest = {
	/** The page the selection is on. */
	pageId: string | undefined;
	/** The selected fields, resolved against the page now. */
	fields: readonly { fieldId: string; name: string; value: string }[];
	/**
	 * The page on screen when asked -- read again when the answer arrives, so a
	 * slow answer is not put on a page the reviewer has since opened.
	 */
	pageOnScreen: () => string | undefined;
};

const MESSAGES = {
	fieldGone: 'This field is no longer on the page, so the change was not applied.',
	notInReview:
		'This page isn’t in the review yet, so the change can’t be saved. Add it to the review first.',
	noBaseCopy: 'This field has no base copy on record, so the change cannot be saved against it.',
	retry: 'The change could not be saved. It is still here to retry.'
};

const RECOMMEND_INSTRUCTION =
	'Do not rewrite this text. In two or three sentences, say what a plain-language editor would change about it and why.';

/** The text the assistant sent back, or a throw naming its absence. */
function rewrittenText(data: unknown, missing: string): string {
	const text = (data as { result?: { rewrittenText?: unknown } } | undefined)?.result
		?.rewrittenText;
	if (typeof text !== 'string' || text.trim() === '') throw new Error(missing);
	return text;
}

export function createUnsavedChanges(deps: UnsavedChangeDeps) {
	const { book, notices } = deps;

	function setError(key: string, message: string) {
		if (message) notices.errors[key] = message;
		else delete notices.errors[key];
	}

	const isSaving = (pageId: string | undefined, fieldId: string): boolean =>
		pageId !== undefined && notices.saving[pageFieldKey(pageId, fieldId)] === true;

	const errorOf = (pageId: string | undefined, fieldId: string): string =>
		pageId === undefined ? '' : (notices.errors[pageFieldKey(pageId, fieldId)] ?? '');

	/**
	 * The reviewer's own wording for a field, as typed. No field in the corpus
	 * holds a line break -- measured over every string in `pageStore.pages` --
	 * so none is let in: a paste that carries them has them turned into spaces.
	 */
	function type(pageId: string | undefined, fieldId: string, value: string): void {
		if (!pageId) return;
		const key = pageFieldKey(pageId, fieldId);
		setError(key, '');
		if (!book.setChange(pageId, fieldId, value.replace(/\s*[\r\n]+\s*/g, ' '))) {
			setError(key, MESSAGES.fieldGone);
		}
	}

	/**
	 * The two ways to resolve an expired edit without rewording it (`CONTEXT.md`).
	 * Each is an unsaved change until saved, and saving records a new edit
	 * anchored to the base copy as it is now -- which is what un-expires the field.
	 * Typing new wording is the third way, and is `type`.
	 *
	 * Refused while the field's save is out, like every other change to it.
	 */
	function resolve(pageId: string | undefined, fieldId: string, start: () => boolean): boolean {
		if (!pageId || isSaving(pageId, fieldId)) return false;
		const started = start();
		setError(pageFieldKey(pageId, fieldId), started ? '' : MESSAGES.fieldGone);
		return started;
	}

	/** Re-confirms the saved wording: the same text, saved again against the base copy now. */
	const reconfirm = (pageId: string | undefined, fieldId: string): boolean =>
		resolve(pageId, fieldId, () => book.reconfirmChange(pageId as string, fieldId));

	/** Keeps the base copy: an unsaved change that puts the base text back on the mockup. */
	const keepBaseCopy = (pageId: string | undefined, fieldId: string): boolean =>
		resolve(pageId, fieldId, () => {
			const base = book.baseCopyOf(pageId as string, fieldId);
			return base !== undefined && book.setChange(pageId as string, fieldId, base);
		});

	/**
	 * Cancels an unsaved change: the field says what it said before, and a
	 * suggestion the change came from goes back to waiting.
	 *
	 * Refused while that change's save is out: the insert would land after the
	 * cancel, and hydration would put the cancelled wording back, recorded.
	 */
	function cancel(pageId: string | undefined, fieldId: string): void {
		if (!pageId || isSaving(pageId, fieldId)) return;
		setError(pageFieldKey(pageId, fieldId), '');
		book.cancelChange(pageId, fieldId);
	}

	/**
	 * Accepting a suggestion makes it an unsaved change: its wording goes onto
	 * the mockup now, and saving records it like anything typed. Only a waiting
	 * suggestion can be accepted, and not over typing the reviewer has not
	 * saved, which it would otherwise replace unseen.
	 */
	function accept(fieldId: string): void {
		const s = book.suggestions[fieldId];
		if (!s || s.status !== 'pending') return;
		if (book.hasUnsavedChange(s.pageId, fieldId)) return;
		if (!book.setChange(s.pageId, fieldId, s.suggested)) return;
		book.putSuggestion(fieldId, { ...s, status: 'accepted' });
	}

	/**
	 * Takes a decided suggestion to `to`. From accepted, that first cancels the
	 * unsaved change the acceptance made -- but only the acceptance, not typing
	 * done on top of it: the field is restored only while it still says what was
	 * accepted. Otherwise the typing stays, an unsaved change of the reviewer's
	 * own, and only the card moves.
	 *
	 * An errored card is left alone: it has no suggested text, and waiting again
	 * it would offer an Accept that writes nothing.
	 */
	function leave(fieldId: string, to: 'pending' | 'rejected'): void {
		const s = book.suggestions[fieldId];
		if (!s || s.status === 'error') return;
		if (s.status === 'accepted' && book.getChange(s.pageId, fieldId)?.value === s.suggested) {
			if (isSaving(s.pageId, fieldId)) return;
			// Puts the copy back and the card to waiting, which is all an undo is.
			book.cancelChange(s.pageId, fieldId);
			if (to === 'pending') return;
		}
		book.putSuggestion(fieldId, { ...book.suggestions[fieldId], status: to });
	}

	/** Rejects a suggestion. Nothing is recorded; the card says so until it is pruned. */
	const reject = (fieldId: string): void => leave(fieldId, 'rejected');

	/** Takes back an acceptance or a rejection: the suggestion is waiting again. */
	const undo = (fieldId: string): void => leave(fieldId, 'pending');

	/**
	 * The bulk forms, scoped to one page's cards. The book also holds accepted
	 * suggestions waiting on other pages, and a control on this page has no
	 * business deciding copy the reviewer cannot see.
	 */
	function each(
		pageId: string | undefined,
		from: Suggestion['status'][],
		act: (id: string) => void
	) {
		for (const [fieldId, s] of Object.entries(book.suggestions)) {
			if (s.pageId === pageId && from.includes(s.status)) act(fieldId);
		}
	}
	const acceptAll = (pageId: string | undefined): void => each(pageId, ['pending'], accept);
	const rejectAll = (pageId: string | undefined): void => each(pageId, ['pending'], reject);
	const undoAll = (pageId: string | undefined): void =>
		each(pageId, ['accepted', 'rejected'], undo);

	/**
	 * Saves one unsaved change as an edit, under the live row `liveRowId`.
	 * Resolves true once nothing is left unsaved on the field.
	 *
	 * The mockup already shows the wording, so success only has to end the
	 * change; failure keeps it, with a message, to retry. The edit is anchored
	 * to the hash of the field's base copy (ADR 0001), so a field with no base
	 * copy on record is not saved.
	 *
	 * The change stays in the book for as long as the insert is out. That is
	 * what keeps hydration off the field in the meantime (`applySavedEdits`), so
	 * the mockup never shows an older saved edit under the wording being saved.
	 */
	async function save(
		pageId: string | undefined,
		fieldId: string,
		liveRowId: string | undefined
	): Promise<boolean> {
		const change = book.getChange(pageId, fieldId);
		if (!pageId || !change) return true;
		const key = pageFieldKey(pageId, fieldId);
		// One save per change at a time: a second insert would record the edit twice.
		if (notices.saving[key]) return false;
		if (!isChanged(change)) {
			book.forgetChange(pageId, fieldId);
			return true;
		}
		if (!liveRowId) {
			setError(key, MESSAGES.notInReview);
			return false;
		}
		const base = book.baseCopyOf(pageId, fieldId);
		if (base === undefined) {
			setError(key, MESSAGES.noBaseCopy);
			return false;
		}

		const value = change.value;
		notices.saving[key] = true;
		setError(key, '');
		let persisted = false;
		try {
			persisted = await deps.persist(liveRowId, fieldId, value, await deps.hash(base));
		} catch (thrown) {
			console.error('Failed to save change:', thrown);
		} finally {
			// Whatever happened, the change can be cancelled and saved again.
			delete notices.saving[key];
		}
		if (!persisted) {
			setError(key, MESSAGES.retry);
			return false;
		}

		// Typing may have continued while the insert was out; only a change that
		// still says what was saved is finished. One that moved on keeps going,
		// with the saved wording as what Cancel now returns to.
		const now = book.getChange(pageId, fieldId);
		const finished = now === undefined || now.value === value;
		if (now && finished) book.forgetChange(pageId, fieldId);
		else if (now) book.rebaseChange(pageId, fieldId, value);
		// A suggestion for the field goes with the save: its `original` is the copy
		// just replaced, and accepting it later would quietly overwrite the edit.
		if (book.suggestions[fieldId]?.pageId === pageId) book.forgetSuggestion(fieldId);
		return finished;
	}

	/**
	 * Saves every unsaved change on one page, one field at a time through
	 * `save` -- so a failure stays on its field, still unsaved and retryable,
	 * and the rest still land. Resolves with how many did not.
	 *
	 * The page, its live row and the list are fixed before the first insert:
	 * the caller may be showing another page by the time the second goes out.
	 */
	async function saveAll(
		pageId: string | undefined,
		liveRowId: string | undefined
	): Promise<number> {
		if (notices.savingAll) return 0;
		notices.savingAll = true;
		notices.saveAllError = '';
		let failed = 0;
		try {
			const fieldIds = book.unsavedChangesOn(pageId).map((c) => c.fieldId);
			for (const fieldId of fieldIds) {
				if (!(await save(pageId, fieldId, liveRowId))) failed++;
			}
		} finally {
			notices.savingAll = false;
		}
		if (failed > 0) {
			notices.saveAllError = `${failed} ${failed === 1 ? 'change' : 'changes'} could not be saved and ${failed === 1 ? 'is' : 'are'} still here to retry.`;
		}
		return failed;
	}

	/**
	 * Asks for a rewrite of each selected field: one request per field, since
	 * the assistant's `rewrite-field` task takes a single `fieldText`, and
	 * settled separately so one failure does not discard its siblings.
	 *
	 * A field whose suggestion is accepted and not yet saved is left out, and
	 * said so: suggestions are keyed by field id alone, so a new rewrite would
	 * replace the accepted one -- here, or for the same field id on another
	 * page -- and its unsaved change could no longer be undone back to a
	 * waiting card.
	 */
	async function rewrite(request: AssistantRequest & { instruction: string }): Promise<void> {
		const { pageId, fields, instruction } = request;
		if (notices.rewriting || !pageId || fields.length === 0) return;
		if (instruction.length > MAX_INSTRUCTION_CHARS) {
			notices.instructionError = `That instruction is ${instruction.length.toLocaleString()} characters; the limit is ${MAX_INSTRUCTION_CHARS.toLocaleString()}.`;
			return;
		}
		notices.instructionError = '';

		const accepted = (fieldId: string) => book.suggestions[fieldId]?.status === 'accepted';
		const held = fields.filter(({ fieldId }) => accepted(fieldId)).length;
		notices.rewriteNotice =
			held === 0
				? ''
				: `${held} ${held === 1 ? 'field was' : 'fields were'} not rewritten: ${held === 1 ? 'it has' : 'they have'} an accepted rewrite, here or on another page, that is not saved yet. Save or undo it first.`;
		const requested = fields.filter(({ fieldId }) => !accepted(fieldId));
		if (requested.length === 0) return;

		/**
		 * Files ONE answer, into the book as it is now -- never a snapshot taken
		 * before the requests went out, which would put back cards the reviewer
		 * has pruned and undo what they decided meanwhile. An answer with nothing
		 * to point at is dropped: its page is no longer on screen, its field is no
		 * longer selected, or the reviewer accepted an earlier suggestion for the
		 * field while this one was out, and that acceptance stands.
		 */
		const file = (fieldId: string, suggestion: Omit<Suggestion, 'pageId'>) => {
			if (request.pageOnScreen() !== pageId) return;
			if (!book.isSelected(fieldId)) return;
			if (accepted(fieldId)) return;
			book.putSuggestion(fieldId, { ...suggestion, pageId });
		};
		const failed = (fieldId: string, original: string, message: string) =>
			file(fieldId, { original, suggested: '', status: 'error', message });

		notices.rewriting = true;
		try {
			await Promise.allSettled(
				requested.map(async ({ fieldId, value }) => {
					if (value.length > MAX_FIELD_TEXT_CHARS) {
						failed(
							fieldId,
							value,
							`Too long to rewrite (${value.length.toLocaleString()} characters; the limit is ${MAX_FIELD_TEXT_CHARS.toLocaleString()}).`
						);
						return;
					}
					try {
						const data = await deps.generate({
							task: 'rewrite-field',
							provider: 'gemini',
							fieldText: value,
							...(instruction ? { instruction } : {})
						});
						const suggested = rewrittenText(data, 'The assistant returned no rewrite. Try again.');
						file(fieldId, { original: value, suggested, status: 'pending' });
					} catch (e) {
						failed(fieldId, value, e instanceof Error ? e.message : 'Rewrite failed.');
					}
				})
			);
		} finally {
			notices.rewriting = false;
		}
	}

	/** Which `recommend` call is the newest; an older one may not touch the reading. */
	let readings = 0;

	/**
	 * Asks what a plain-language editor would change about the selection. The
	 * same `rewrite-field` task, with an instruction that asks for an assessment,
	 * so what comes back as rewritten text is prose about the copy.
	 *
	 * One payload for every selected field, so the cap applies to the join.
	 *
	 * The reading belongs to the page and selection that asked for it. An answer
	 * that arrives after either changed is advice about copy the reviewer has
	 * left: it is dropped, and the reading goes back to idle rather than staying
	 * on "Reading…" with nothing on the way.
	 */
	async function recommend(request: AssistantRequest): Promise<void> {
		const { pageId, fields } = request;
		if (fields.length === 0) return;

		const fieldText = fields.map(({ name, value }) => `${name}: ${value}`).join('\n\n');
		if (fieldText.length > MAX_FIELD_TEXT_CHARS) {
			book.setAgentRec({
				state: 'error',
				text: `That selection is ${fieldText.length.toLocaleString()} characters; the assistant reads at most ${MAX_FIELD_TEXT_CHARS.toLocaleString()}. Select fewer fields, or shorten the text by hand first.`
			});
			return;
		}

		const reading = ++readings;
		const selection = book.selectedFieldIds.join('|');
		const settle = (rec: AgentRec) => {
			if (reading !== readings) return;
			const current =
				request.pageOnScreen() === pageId && book.selectedFieldIds.join('|') === selection;
			if (current) book.setAgentRec(rec);
			else if (book.agentRec.state === 'loading') book.setAgentRec({ state: 'idle', text: '' });
		};

		book.setAgentRec({ state: 'loading', text: '' });
		try {
			const data = await deps.generate({
				task: 'rewrite-field',
				provider: 'gemini',
				fieldText,
				instruction: RECOMMEND_INSTRUCTION
			});
			settle({ state: 'done', text: rewrittenText(data, 'No recommendation.') });
		} catch (e) {
			settle({
				state: 'error',
				text: e instanceof Error ? e.message : 'Could not reach the assistant.'
			});
		}
	}

	/**
	 * Drops every message and flag, as when nothing has been asked yet. Tests
	 * call it between cases; a save that is out still finishes and clears its own.
	 */
	function forgetNotices(): void {
		Object.assign(notices, noNotices());
	}

	return {
		forgetNotices,
		type,
		reconfirm,
		keepBaseCopy,
		cancel,
		accept,
		reject,
		undo,
		acceptAll,
		rejectAll,
		undoAll,
		save,
		saveAll,
		isSaving,
		errorOf,
		rewrite,
		recommend
	};
}
