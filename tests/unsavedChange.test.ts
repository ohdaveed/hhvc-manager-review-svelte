/**
 * The rules of an unsaved change and of the suggestion it may come from
 * (`#lib/review/unsavedChange.ts`), with no component mounted.
 *
 * The book is the real `pageStore`, so a change is on a real page object and
 * "the mockup shows it" is an assertion about that object. The insert, the hash
 * and the assistant are stand-ins the test controls: `persist` records what
 * would have been inserted and answers when told to.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { pageStore } from '../src/lib/stores/pageData.svelte';
import {
	createUnsavedChanges,
	noNotices,
	MAX_FIELD_TEXT_CHARS,
	MAX_INSTRUCTION_CHARS,
	type Suggestion
} from '../src/lib/review/unsavedChange';

const PAGE = 'unsaved-change--a';
const OTHER = 'unsaved-change--b';
const LIVE = 'live-a';
const TITLE = 'About vector control';
const SUMMARY = 'What the program does.';

const pageOf = (id: string) => {
	let page = pageStore.pages.find((p) => p.id === id);
	if (!page) {
		pageStore.addPage({ id, title: TITLE, summary: SUMMARY, sections: [] } as never);
		page = pageStore.pages.find((p) => p.id === id)!;
	}
	return page;
};

/** A promise the test settles by hand: an insert or a request that is still out. */
function deferred<T>() {
	let resolve!: (value: T) => void;
	let reject!: (reason: Error) => void;
	const promise = new Promise<T>((res, rej) => {
		resolve = res;
		reject = rej;
	});
	return { promise, resolve, reject };
}

const hash = async (text: string) => `h:${text}`;
const persist =
	vi.fn<(live: string, field: string, value: string, anchor: string) => Promise<boolean>>();
const generate = vi.fn<(payload: Record<string, unknown>) => Promise<unknown>>();
const notices = noNotices();
const changes = createUnsavedChanges({ book: pageStore, notices, persist, hash, generate });

const waiting = (suggested: string, pageId = PAGE): Suggestion => ({
	pageId,
	original: TITLE,
	suggested,
	status: 'pending'
});
const rewritten = (text: string) => ({ result: { rewrittenText: text } });

/** The selection as the panel hands it to the assistant. */
const asked = (fieldIds: string[], pageOnScreen = () => PAGE as string | undefined) => ({
	pageId: PAGE,
	fields: fieldIds.map((fieldId) => ({
		fieldId,
		name: fieldId,
		value: String(pageOf(PAGE)[fieldId])
	})),
	pageOnScreen
});

beforeEach(() => {
	for (const id of [PAGE, OTHER]) Object.assign(pageOf(id), { title: TITLE, summary: SUMMARY });
	pageStore.clearSelection();
	pageStore.suggestions = {};
	pageStore.unsavedChanges = {};
	pageStore.agentRec = { state: 'idle', text: '' };
	changes.forgetNotices();
	persist.mockReset().mockResolvedValue(true);
	generate.mockReset();
});

describe('typing', () => {
	it('shows each change on the mockup and remembers what the field said', () => {
		changes.type(PAGE, 'title', 'Typed');
		expect(pageOf(PAGE).title).toBe('Typed');
		expect(pageStore.getChange(PAGE, 'title')).toMatchObject({ original: TITLE, value: 'Typed' });
	});

	it('turns line breaks into spaces', () => {
		changes.type(PAGE, 'title', 'Two\r\n\n  lines');
		expect(pageOf(PAGE).title).toBe('Two lines');
	});

	it('says so when the field is no longer on the page, and clears that on the next good keystroke', () => {
		changes.type(PAGE, 'sections.gone.heading', 'x');
		expect(changes.errorOf(PAGE, 'sections.gone.heading')).toMatch(/no longer on the page/);
		expect(pageStore.getChange(PAGE, 'sections.gone.heading')).toBeUndefined();

		changes.type(PAGE, 'title', 'x');
		expect(changes.errorOf(PAGE, 'title')).toBe('');
	});
});

describe('accepting, rejecting and undoing a suggestion', () => {
	it('accepting makes it an unsaved change: on the mockup, nothing recorded', () => {
		pageStore.suggestions = { title: waiting('About pests') };
		changes.accept('title');

		expect(pageOf(PAGE).title).toBe('About pests');
		expect(pageStore.suggestions.title.status).toBe('accepted');
		expect(pageStore.getChange(PAGE, 'title')).toMatchObject({
			original: TITLE,
			value: 'About pests'
		});
		expect(persist).not.toHaveBeenCalled();
	});

	it('accepts onto the page the suggestion was made for, whatever page is asked about later', () => {
		pageStore.suggestions = { title: waiting('For the other page', OTHER) };
		changes.accept('title');
		expect(pageOf(OTHER).title).toBe('For the other page');
		expect(pageOf(PAGE).title).toBe(TITLE);
	});

	it('will not accept over typing that is not saved', () => {
		changes.type(PAGE, 'title', 'Mine');
		pageStore.suggestions = { title: waiting('About pests') };
		changes.accept('title');
		expect(pageOf(PAGE).title).toBe('Mine');
		expect(pageStore.suggestions.title.status).toBe('pending');
	});

	it('only a waiting suggestion can be accepted', () => {
		pageStore.suggestions = { title: { ...waiting('About pests'), status: 'rejected' } };
		changes.accept('title');
		expect(pageOf(PAGE).title).toBe(TITLE);
		expect(pageStore.suggestions.title.status).toBe('rejected');
	});

	it('undoing an acceptance restores the copy and puts the suggestion back to waiting', () => {
		pageStore.suggestions = { title: waiting('About pests') };
		changes.accept('title');
		changes.undo('title');

		expect(pageOf(PAGE).title).toBe(TITLE);
		expect(pageStore.getChange(PAGE, 'title')).toBeUndefined();
		expect(pageStore.suggestions.title.status).toBe('pending');
	});

	it('undoing an acceptance keeps typing done on top of it', () => {
		pageStore.suggestions = { title: waiting('About pests') };
		changes.accept('title');
		changes.type(PAGE, 'title', 'About pests and rats');
		changes.undo('title');

		expect(pageOf(PAGE).title).toBe('About pests and rats');
		expect(pageStore.hasUnsavedChange(PAGE, 'title')).toBe(true);
		expect(pageStore.suggestions.title.status).toBe('pending');
	});

	it('rejecting records nothing and can be undone', () => {
		pageStore.suggestions = { title: waiting('About pests') };
		changes.reject('title');
		expect(pageStore.suggestions.title.status).toBe('rejected');
		expect(pageOf(PAGE).title).toBe(TITLE);

		changes.undo('title');
		expect(pageStore.suggestions.title.status).toBe('pending');
	});

	it('leaves an errored card alone: it has no wording to go back to', () => {
		const errored: Suggestion = { ...waiting(''), status: 'error', message: 'Rewrite failed.' };
		pageStore.suggestions = { title: errored };
		changes.undo('title');
		changes.reject('title');
		changes.accept('title');
		expect(pageStore.suggestions.title).toEqual(errored);
	});

	it('the bulk forms reach only the page asked about', () => {
		pageStore.suggestions = {
			title: waiting('About pests'),
			summary: { ...waiting('Shorter.', OTHER), original: SUMMARY }
		};
		changes.acceptAll(PAGE);
		expect(pageStore.suggestions.title.status).toBe('accepted');
		expect(pageStore.suggestions.summary.status).toBe('pending');
		expect(pageOf(OTHER).summary).toBe(SUMMARY);

		changes.undoAll(PAGE);
		expect(pageStore.suggestions.title.status).toBe('pending');
		expect(pageOf(PAGE).title).toBe(TITLE);

		changes.rejectAll(PAGE);
		expect(pageStore.suggestions.title.status).toBe('rejected');
		expect(pageStore.suggestions.summary.status).toBe('pending');
	});
});

describe('resolving an expired edit', () => {
	// A saved edit is on the mockup, and the base copy under it has since moved.
	beforeEach(() => {
		pageOf(PAGE).title = 'Wording saved last week';
	});

	it('re-confirming is an unsaved change worth saving although the wording is the same', async () => {
		expect(changes.reconfirm(PAGE, 'title')).toBe(true);
		expect(pageOf(PAGE).title).toBe('Wording saved last week');
		expect(pageStore.hasUnsavedChange(PAGE, 'title')).toBe(true);
		expect(persist).not.toHaveBeenCalled();

		expect(await changes.save(PAGE, 'title', LIVE)).toBe(true);
		// A new edit, anchored to the base copy as it is now.
		expect(persist).toHaveBeenCalledWith(LIVE, 'title', 'Wording saved last week', `h:${TITLE}`);
	});

	it('keeping the base copy puts the base text on the mockup, unsaved until Save', async () => {
		expect(changes.keepBaseCopy(PAGE, 'title')).toBe(true);
		expect(pageOf(PAGE).title).toBe(TITLE);
		expect(pageStore.getChange(PAGE, 'title')).toMatchObject({
			original: 'Wording saved last week',
			value: TITLE
		});
		expect(persist).not.toHaveBeenCalled();

		await changes.save(PAGE, 'title', LIVE);
		expect(persist).toHaveBeenCalledWith(LIVE, 'title', TITLE, `h:${TITLE}`);
	});

	it('cancelling either puts the saved wording back', () => {
		changes.keepBaseCopy(PAGE, 'title');
		changes.cancel(PAGE, 'title');
		expect(pageOf(PAGE).title).toBe('Wording saved last week');

		changes.reconfirm(PAGE, 'title');
		changes.cancel(PAGE, 'title');
		expect(pageStore.getChange(PAGE, 'title')).toBeUndefined();
	});

	it('says so for a field that is no longer on the page', () => {
		expect(changes.reconfirm(PAGE, 'sections.gone.heading')).toBe(false);
		expect(changes.keepBaseCopy(PAGE, 'sections.gone.heading')).toBe(false);
		expect(changes.errorOf(PAGE, 'sections.gone.heading')).toMatch(/no longer on the page/);
	});

	it('is refused while the field is being saved', async () => {
		const insert = deferred<boolean>();
		persist.mockReturnValueOnce(insert.promise);
		changes.type(PAGE, 'title', 'New wording');
		const saving = changes.save(PAGE, 'title', LIVE);
		await vi.waitFor(() => expect(persist).toHaveBeenCalledTimes(1));

		expect(changes.keepBaseCopy(PAGE, 'title')).toBe(false);
		expect(changes.reconfirm(PAGE, 'title')).toBe(false);
		expect(pageOf(PAGE).title).toBe('New wording');

		insert.resolve(true);
		expect(await saving).toBe(true);
	});
});

describe('cancelling', () => {
	it('restores what the field said before', () => {
		changes.type(PAGE, 'title', 'Typed');
		changes.cancel(PAGE, 'title');
		expect(pageOf(PAGE).title).toBe(TITLE);
		expect(pageStore.getChange(PAGE, 'title')).toBeUndefined();
	});

	it('puts the suggestion the change came from back to waiting, not rejected', () => {
		pageStore.suggestions = { title: waiting('About pests') };
		changes.accept('title');
		changes.cancel(PAGE, 'title');

		expect(pageOf(PAGE).title).toBe(TITLE);
		expect(pageStore.suggestions.title.status).toBe('pending');
	});

	it('clears the message on the change', async () => {
		persist.mockResolvedValue(false);
		changes.type(PAGE, 'title', 'Typed');
		await changes.save(PAGE, 'title', LIVE);
		expect(changes.errorOf(PAGE, 'title')).not.toBe('');

		changes.cancel(PAGE, 'title');
		expect(changes.errorOf(PAGE, 'title')).toBe('');
	});
});

describe('saving', () => {
	it('accept, then save: one edit under the live row, anchored to the base copy, and nothing left unsaved', async () => {
		pageStore.suggestions = { title: waiting('About pests') };
		changes.accept('title');

		expect(await changes.save(PAGE, 'title', LIVE)).toBe(true);

		expect(persist).toHaveBeenCalledTimes(1);
		expect(persist).toHaveBeenCalledWith(LIVE, 'title', 'About pests', `h:${TITLE}`);
		expect(pageStore.getChange(PAGE, 'title')).toBeUndefined();
		expect(pageOf(PAGE).title).toBe('About pests');
		// The suggestion goes with the save: its original is the copy just replaced.
		expect(pageStore.suggestions.title).toBeUndefined();
		expect(changes.isSaving(PAGE, 'title')).toBe(false);
	});

	it('anchors to the base copy, not to what the mockup showed (ADR 0001)', async () => {
		// A saved edit is on screen; the reviewer types over that, not over the base.
		pageOf(PAGE).title = 'Wording saved last week';
		changes.type(PAGE, 'title', 'Typed over the saved edit');
		await changes.save(PAGE, 'title', LIVE);
		expect(persist).toHaveBeenCalledWith(LIVE, 'title', 'Typed over the saved edit', `h:${TITLE}`);
	});

	it('saves the same wording again when it is a re-confirmation', async () => {
		pageOf(PAGE).title = 'Wording saved last week';
		changes.reconfirm(PAGE, 'title');
		expect(await changes.save(PAGE, 'title', LIVE)).toBe(true);
		expect(persist).toHaveBeenCalledWith(LIVE, 'title', 'Wording saved last week', `h:${TITLE}`);
	});

	it('drops a change that changes nothing, without an insert', async () => {
		changes.type(PAGE, 'title', 'Typed');
		changes.type(PAGE, 'title', TITLE);
		expect(await changes.save(PAGE, 'title', LIVE)).toBe(true);
		expect(persist).not.toHaveBeenCalled();
		expect(pageStore.getChange(PAGE, 'title')).toBeUndefined();
	});

	it('has nothing to do for a field with no change', async () => {
		expect(await changes.save(PAGE, 'title', LIVE)).toBe(true);
		expect(persist).not.toHaveBeenCalled();
	});

	it('will not save a page with no live row, and keeps the change', async () => {
		changes.type(PAGE, 'title', 'Preview only');
		expect(await changes.save(PAGE, 'title', undefined)).toBe(false);
		expect(persist).not.toHaveBeenCalled();
		expect(changes.errorOf(PAGE, 'title')).toMatch(
			/isn’t in the review yet, so the change can’t be saved/
		);
		expect(pageStore.getChange(PAGE, 'title')?.value).toBe('Preview only');
	});

	it('will not save a field with no base copy on record: there is nothing to anchor to', async () => {
		const book = { ...bookOf(), baseCopyOf: () => undefined };
		const unanchored = createUnsavedChanges({ book, notices, persist, hash, generate });
		changes.type(PAGE, 'title', 'Typed');
		expect(await unanchored.save(PAGE, 'title', LIVE)).toBe(false);
		expect(persist).not.toHaveBeenCalled();
		expect(unanchored.errorOf(PAGE, 'title')).toMatch(/no base copy on record/);
	});

	it('a failed save keeps the change and its suggestion, says so, and a retry lands', async () => {
		pageStore.suggestions = { title: waiting('About pests') };
		changes.accept('title');
		persist.mockResolvedValueOnce(false);

		expect(await changes.save(PAGE, 'title', LIVE)).toBe(false);
		expect(changes.errorOf(PAGE, 'title')).toBe(
			'The change could not be saved. It is still here to retry.'
		);
		expect(pageStore.getChange(PAGE, 'title')?.value).toBe('About pests');
		expect(pageStore.suggestions.title.status).toBe('accepted');
		expect(pageOf(PAGE).title).toBe('About pests');

		expect(await changes.save(PAGE, 'title', LIVE)).toBe(true);
		expect(persist).toHaveBeenCalledTimes(2);
		expect(changes.errorOf(PAGE, 'title')).toBe('');
		expect(pageStore.getChange(PAGE, 'title')).toBeUndefined();
	});

	it('sends one insert however many times Save is pressed while it is out', async () => {
		const insert = deferred<boolean>();
		persist.mockReturnValueOnce(insert.promise);
		changes.type(PAGE, 'title', 'Typed');

		const first = changes.save(PAGE, 'title', LIVE);
		await vi.waitFor(() => expect(persist).toHaveBeenCalledTimes(1));
		expect(changes.isSaving(PAGE, 'title')).toBe(true);
		expect(await changes.save(PAGE, 'title', LIVE)).toBe(false);

		insert.resolve(true);
		expect(await first).toBe(true);
		expect(persist).toHaveBeenCalledTimes(1);
	});

	it('keeps the change on its field for as long as the insert is out', async () => {
		const insert = deferred<boolean>();
		persist.mockReturnValueOnce(insert.promise);
		changes.type(PAGE, 'title', 'Typed');

		const saving = changes.save(PAGE, 'title', LIVE);
		await vi.waitFor(() => expect(persist).toHaveBeenCalledTimes(1));
		// What hydration goes by to leave the field alone (`applySavedEdits`).
		expect(pageStore.getChange(PAGE, 'title')?.value).toBe('Typed');

		insert.resolve(true);
		await saving;
	});

	it('refuses Cancel and Undo while the insert is out', async () => {
		const insert = deferred<boolean>();
		persist.mockReturnValueOnce(insert.promise);
		pageStore.suggestions = { title: waiting('About pests') };
		changes.accept('title');

		const saving = changes.save(PAGE, 'title', LIVE);
		await vi.waitFor(() => expect(persist).toHaveBeenCalledTimes(1));
		changes.cancel(PAGE, 'title');
		changes.undo('title');
		expect(pageOf(PAGE).title).toBe('About pests');
		expect(pageStore.suggestions.title.status).toBe('accepted');

		insert.resolve(true);
		expect(await saving).toBe(true);
		expect(pageOf(PAGE).title).toBe('About pests');
	});

	it('typing during a save: the change goes on, and Cancel now returns to what was saved', async () => {
		const insert = deferred<boolean>();
		persist.mockReturnValueOnce(insert.promise);
		changes.type(PAGE, 'title', 'Saved wording');
		pageStore.markSavedElsewhere(PAGE, 'title', 'someone-elses-edit');

		const saving = changes.save(PAGE, 'title', LIVE);
		await vi.waitFor(() => expect(persist).toHaveBeenCalledTimes(1));
		changes.type(PAGE, 'title', 'Saved wording, and more');
		insert.resolve(true);

		// Not finished: something is still unsaved on the field.
		expect(await saving).toBe(false);
		expect(pageStore.getChange(PAGE, 'title')).toMatchObject({
			original: 'Saved wording',
			value: 'Saved wording, and more',
			savedElsewhere: false,
			reconfirm: false
		});
		expect(changes.errorOf(PAGE, 'title')).toBe('');

		changes.cancel(PAGE, 'title');
		expect(pageOf(PAGE).title).toBe('Saved wording');
	});

	describe('when the insert or the hash throws', () => {
		let logged: ReturnType<typeof vi.spyOn>;
		beforeEach(() => {
			logged = vi.spyOn(console, 'error').mockImplementation(() => {});
		});
		afterEach(() => logged.mockRestore());

		it('a throw from the insert clears the saving flag, keeps the change and offers a retry', async () => {
			persist.mockRejectedValueOnce(new Error('fetch failed'));
			changes.type(PAGE, 'title', 'Typed');

			expect(await changes.save(PAGE, 'title', LIVE)).toBe(false);
			expect(changes.isSaving(PAGE, 'title')).toBe(false);
			expect(changes.errorOf(PAGE, 'title')).toMatch(/still here to retry/);
			expect(pageStore.getChange(PAGE, 'title')?.value).toBe('Typed');
			expect(logged).toHaveBeenCalledWith('Failed to save change:', expect.any(Error));

			// Not stuck: it can be cancelled, or saved again.
			expect(await changes.save(PAGE, 'title', LIVE)).toBe(true);
		});

		it('a throw from the hash does the same, before any insert', async () => {
			const noCrypto = createUnsavedChanges({
				book: pageStore,
				notices,
				persist,
				hash: () => Promise.reject(new Error('crypto.subtle is undefined')),
				generate
			});
			changes.type(PAGE, 'title', 'Typed');

			expect(await noCrypto.save(PAGE, 'title', LIVE)).toBe(false);
			expect(persist).not.toHaveBeenCalled();
			expect(noCrypto.isSaving(PAGE, 'title')).toBe(false);
			changes.cancel(PAGE, 'title');
			expect(pageOf(PAGE).title).toBe(TITLE);
		});
	});
});

describe('saving every change on a page', () => {
	it('saves each field on its own, so one failure leaves the rest saved', async () => {
		changes.type(PAGE, 'title', 'New title');
		changes.type(PAGE, 'summary', 'New summary');
		changes.type(OTHER, 'title', 'Another page');
		persist.mockImplementation(async (_live, field) => field !== 'title');

		expect(await changes.saveAll(PAGE, LIVE)).toBe(1);

		expect(persist.mock.calls.map((c) => c.slice(0, 3))).toEqual([
			[LIVE, 'title', 'New title'],
			[LIVE, 'summary', 'New summary']
		]);
		expect(notices.saveAllError).toBe('1 change could not be saved and is still here to retry.');
		expect(pageStore.getChange(PAGE, 'title')?.value).toBe('New title');
		expect(pageStore.getChange(PAGE, 'summary')).toBeUndefined();
		// Another page's change is not this page's to save.
		expect(pageStore.getChange(OTHER, 'title')?.value).toBe('Another page');
		expect(notices.savingAll).toBe(false);
	});

	it('clears the message once everything lands', async () => {
		changes.type(PAGE, 'title', 'New title');
		persist.mockResolvedValueOnce(false);
		await changes.saveAll(PAGE, LIVE);
		expect(await changes.saveAll(PAGE, LIVE)).toBe(0);
		expect(notices.saveAllError).toBe('');
	});

	it('does not start twice', async () => {
		const insert = deferred<boolean>();
		persist.mockReturnValueOnce(insert.promise);
		changes.type(PAGE, 'title', 'New title');

		const first = changes.saveAll(PAGE, LIVE);
		await vi.waitFor(() => expect(persist).toHaveBeenCalledTimes(1));
		expect(notices.savingAll).toBe(true);
		await changes.saveAll(PAGE, LIVE);
		insert.resolve(true);
		await first;
		expect(persist).toHaveBeenCalledTimes(1);
	});
});

describe('asking for a rewrite', () => {
	beforeEach(() => {
		pageStore.selectedFieldIds = ['title', 'summary'];
	});

	it('files a waiting suggestion for each field, with the copy it was made from', async () => {
		generate.mockImplementation(async (p) => rewritten(`Plain: ${p.fieldText}`));
		await changes.rewrite({ ...asked(['title', 'summary']), instruction: 'Plainly.' });

		expect(generate).toHaveBeenCalledWith({
			task: 'rewrite-field',
			provider: 'gemini',
			fieldText: TITLE,
			instruction: 'Plainly.'
		});
		expect(pageStore.suggestions.title).toEqual({
			pageId: PAGE,
			original: TITLE,
			suggested: `Plain: ${TITLE}`,
			status: 'pending'
		});
		expect(pageStore.suggestions.summary.status).toBe('pending');
		expect(notices.rewriting).toBe(false);
	});

	it('keeps the other suggestions when one request fails', async () => {
		generate.mockImplementation(async (p) => {
			if (p.fieldText === TITLE) throw new Error('The assistant timed out.');
			return rewritten('Shorter.');
		});
		await changes.rewrite({ ...asked(['title', 'summary']), instruction: '' });

		expect(pageStore.suggestions.title).toMatchObject({
			status: 'error',
			message: 'The assistant timed out.'
		});
		expect(pageStore.suggestions.summary).toMatchObject({
			status: 'pending',
			suggested: 'Shorter.'
		});
	});

	it('an answer with no rewritten text is an error card, not an empty suggestion', async () => {
		generate.mockResolvedValue({ result: { rewrittenText: '  ' } });
		await changes.rewrite({ ...asked(['title']), instruction: '' });
		expect(pageStore.suggestions.title).toMatchObject({ status: 'error', suggested: '' });
	});

	it('does not send a field over the cap; its card says the number', async () => {
		pageOf(PAGE).title = 'x'.repeat(MAX_FIELD_TEXT_CHARS + 1);
		generate.mockResolvedValue(rewritten('Shorter.'));
		await changes.rewrite({ ...asked(['title', 'summary']), instruction: '' });

		expect(generate).toHaveBeenCalledTimes(1);
		expect(pageStore.suggestions.title).toMatchObject({ status: 'error' });
		expect(pageStore.suggestions.title.message).toMatch(/Too long to rewrite \(8,001 characters/);
	});

	it('refuses an instruction over the cap before sending anything', async () => {
		await changes.rewrite({
			...asked(['title']),
			instruction: 'x'.repeat(MAX_INSTRUCTION_CHARS + 1)
		});
		expect(generate).not.toHaveBeenCalled();
		expect(notices.instructionError).toMatch(/2,001 characters; the limit is 2,000/);
	});

	it('leaves out a field whose accepted suggestion is not saved, even one from another page', async () => {
		const elsewhere: Suggestion = { ...waiting('Accepted elsewhere', OTHER), status: 'accepted' };
		pageStore.suggestions = { title: elsewhere };
		generate.mockResolvedValue(rewritten('Shorter.'));
		await changes.rewrite({ ...asked(['title', 'summary']), instruction: '' });

		expect(generate).toHaveBeenCalledTimes(1);
		expect(notices.rewriteNotice).toMatch(/^1 field was not rewritten/);
		expect(pageStore.suggestions.title).toEqual(elsewhere);
		expect(pageStore.suggestions.summary.status).toBe('pending');
	});

	it('drops an answer for a field that is no longer selected', async () => {
		const request = deferred<unknown>();
		generate.mockReturnValueOnce(request.promise);
		const asking = changes.rewrite({ ...asked(['title']), instruction: '' });
		pageStore.select('summary');
		request.resolve(rewritten('Late.'));
		await asking;
		expect(pageStore.suggestions.title).toBeUndefined();
	});

	it('drops an answer that arrives after the reviewer opened another page', async () => {
		let onScreen = PAGE;
		const request = deferred<unknown>();
		generate.mockReturnValueOnce(request.promise);
		const asking = changes.rewrite({ ...asked(['title'], () => onScreen), instruction: '' });
		onScreen = OTHER;
		request.resolve(rewritten('Late.'));
		await asking;
		expect(pageStore.suggestions.title).toBeUndefined();
	});

	it('an acceptance made while a second rewrite is out stands', async () => {
		pageStore.suggestions = { title: waiting('First answer') };
		const request = deferred<unknown>();
		generate.mockReturnValueOnce(request.promise);
		const asking = changes.rewrite({ ...asked(['title']), instruction: '' });
		changes.accept('title');
		request.resolve(rewritten('Second answer'));
		await asking;

		expect(pageStore.suggestions.title).toMatchObject({
			status: 'accepted',
			suggested: 'First answer'
		});
		expect(pageOf(PAGE).title).toBe('First answer');
	});

	it('runs one rewrite at a time', async () => {
		const request = deferred<unknown>();
		generate.mockReturnValueOnce(request.promise);
		const asking = changes.rewrite({ ...asked(['title']), instruction: '' });
		expect(notices.rewriting).toBe(true);
		await changes.rewrite({ ...asked(['summary']), instruction: '' });
		expect(generate).toHaveBeenCalledTimes(1);
		request.resolve(rewritten('Done.'));
		await asking;
	});
});

describe('asking what to change', () => {
	beforeEach(() => {
		pageStore.selectedFieldIds = ['title', 'summary'];
	});

	it('reads the whole selection in one request and keeps the answer', async () => {
		generate.mockResolvedValue(rewritten('Lead with the action.'));
		await changes.recommend(asked(['title', 'summary']));

		expect(generate).toHaveBeenCalledTimes(1);
		expect(generate.mock.calls[0][0].fieldText).toBe(`title: ${TITLE}\n\nsummary: ${SUMMARY}`);
		expect(pageStore.agentRec).toEqual({ state: 'done', text: 'Lead with the action.' });
	});

	it('reports a failure as the reading', async () => {
		generate.mockRejectedValue(new Error('The assistant timed out.'));
		await changes.recommend(asked(['title']));
		expect(pageStore.agentRec).toEqual({ state: 'error', text: 'The assistant timed out.' });
	});

	it('applies the cap to the selection together, and sends nothing over it', async () => {
		pageOf(PAGE).title = 'x'.repeat(MAX_FIELD_TEXT_CHARS);
		await changes.recommend(asked(['title', 'summary']));
		expect(generate).not.toHaveBeenCalled();
		expect(pageStore.agentRec.state).toBe('error');
		expect(pageStore.agentRec.text).toMatch(/Select fewer fields/);
	});

	it('drops an answer about a selection the reviewer has changed, and stops reading', async () => {
		const request = deferred<unknown>();
		generate.mockReturnValueOnce(request.promise);
		const asking = changes.recommend(asked(['title', 'summary']));
		expect(pageStore.agentRec.state).toBe('loading');

		pageStore.select('title');
		request.resolve(rewritten('About copy no longer selected.'));
		await asking;
		expect(pageStore.agentRec).toEqual({ state: 'idle', text: '' });
	});

	it('an older answer does not touch a newer reading', async () => {
		let onScreen = PAGE;
		const old = deferred<unknown>();
		generate.mockReturnValueOnce(old.promise);
		const first = changes.recommend(asked(['title'], () => onScreen));

		// Another page, and a new question there.
		onScreen = OTHER;
		pageStore.agentRec = { state: 'idle', text: '' };
		const newer = deferred<unknown>();
		generate.mockReturnValueOnce(newer.promise);
		const second = changes.recommend({ ...asked(['title'], () => onScreen), pageId: OTHER });

		old.resolve(rewritten('About the first page.'));
		await first;
		expect(pageStore.agentRec.state).toBe('loading');

		newer.resolve(rewritten('About the second page.'));
		await second;
		expect(pageStore.agentRec).toEqual({ state: 'done', text: 'About the second page.' });
	});
});

/** `pageStore` as a plain book, for a case that overrides one answer. */
function bookOf() {
	return {
		get suggestions() {
			return pageStore.suggestions;
		},
		get selectedFieldIds() {
			return pageStore.selectedFieldIds;
		},
		get agentRec() {
			return pageStore.agentRec;
		},
		isSelected: (fieldId: string) => pageStore.isSelected(fieldId),
		getChange: (pageId: string | undefined, fieldId: string) =>
			pageStore.getChange(pageId, fieldId),
		hasUnsavedChange: (pageId: string | undefined, fieldId: string) =>
			pageStore.hasUnsavedChange(pageId, fieldId),
		unsavedChangesOn: (pageId: string | undefined) => pageStore.unsavedChangesOn(pageId),
		setChange: (pageId: string, fieldId: string, value: string) =>
			pageStore.setChange(pageId, fieldId, value),
		cancelChange: (pageId: string, fieldId: string) => pageStore.cancelChange(pageId, fieldId),
		forgetChange: (pageId: string, fieldId: string) => pageStore.forgetChange(pageId, fieldId),
		reconfirmChange: (pageId: string, fieldId: string) =>
			pageStore.reconfirmChange(pageId, fieldId),
		rebaseChange: (pageId: string, fieldId: string, saved: string) =>
			pageStore.rebaseChange(pageId, fieldId, saved),
		putSuggestion: (fieldId: string, s: Suggestion) => pageStore.putSuggestion(fieldId, s),
		forgetSuggestion: (fieldId: string) => pageStore.forgetSuggestion(fieldId),
		setAgentRec: (rec: typeof pageStore.agentRec) => pageStore.setAgentRec(rec),
		baseCopyOf: (pageId: string, fieldId: string) => pageStore.baseCopyOf(pageId, fieldId)
	};
}
