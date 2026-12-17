/**
 * @vitest-environment jsdom
 *
 * The Fields tab is where a rewrite becomes a saved edit, so the things worth
 * pinning are the ones that lose a reviewer's work when they drift:
 *
 *  - `Save N changes` counts UNSAVED CHANGES, typed or accepted, not selected
 *    fields. They look alike and are routinely different numbers.
 *  - Accepting puts the rewrite on the mockup at once; Undo takes it off.
 *  - Saving writes through `resolveField`, so the corpus actually changes.
 *  - A selected field with no confirmed source raises the unverified callout.
 *
 * What is mounted here is rendering and wiring: each thing a reviewer can do --
 * accept, undo, cancel, save, rewrite -- once through the real controls. The
 * rules behind them (the save protocol, the caps, what a late answer may
 * touch) are `tests/unsavedChange.test.ts`, with no component.
 *
 * `#lib/ai/generate` and `$lib/stores/reviewState` are mocked, which also keeps
 * `#lib/supabase` -- a `createClient` at module scope -- out of the run.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, fireEvent, screen } from '@testing-library/svelte';
import FieldsPanel from '../src/lib/components/workspace/FieldsPanel.svelte';
import { pageStore } from '../src/lib/stores/pageData.svelte.js';
import { pageFieldKey } from '../src/lib/review/fieldCopy';
import { fieldCopy } from '../src/lib/review/fieldCopy.svelte';
import { unsavedChange } from '../src/lib/review/unsavedChange.svelte';
import { hashTextBrowser } from '../src/lib/corpus/hashBrowser';
import { editsStore, pagesStore, type ReviewPage } from '#lib/stores/reviewState.ts';

/** No save button of any kind: the bar is gone while there is nothing to save. */
const noSaveButton = () =>
	screen.queryByRole('button', { name: /^Save \d|No changes to save/ }) === null;

/** Any edit anchor: sha256 hex of the field's base copy (ADR 0001). */
const ANCHOR = expect.stringMatching(/^[0-9a-f]{64}$/);

const requestGeneration = vi.fn();
const saveInlineEdit = vi.fn();

vi.mock('#lib/ai/generate.ts', () => ({ requestGeneration: (p: unknown) => requestGeneration(p) }));
vi.mock('#lib/stores/reviewState.ts', async () => {
	const { writable } = await import('svelte/store');
	return {
		pagesStore: writable([]),
		editsStore: writable([]),
		saveInlineEdit: (...args: unknown[]) => saveInlineEdit(...args)
	};
});
const session = vi.hoisted(() => ({ knownSignedOut: false }));
vi.mock('#lib/stores/session.svelte.ts', () => ({ sessionStore: session }));

const fixture = () => ({
	id: 'topic-x--about',
	title: 'About vector control',
	summary: 'What the program does.',
	sections: [
		{
			heading: 'How to report',
			fieldKey: 'how-to-report',
			paragraphs: [
				'First paragraph.',
				{ text: 'Unsourced claim.', unverified: true, unverifiedReason: 'no tier-1 source' }
			]
		}
	]
});

/**
 * Accepting writes through `pageStore`, which resolves against
 * `pageStore.pages` -- so the fixture is put there, fresh each call, and the
 * panel is handed that same object, as the layout does.
 */
const storePage = (id = 'topic-x--about') => {
	const fresh = { ...fixture(), id };
	const at = pageStore.pages.findIndex((p) => p.id === id);
	if (at < 0) pageStore.addPage(fresh as never);
	else Object.assign(pageStore.pages[at], fresh);
	return pageStore.pages.find((p) => p.id === id) as unknown as ReturnType<typeof fixture>;
};

describe('FieldsPanel', () => {
	beforeEach(() => {
		pageStore.clearSelection();
		// `clearSelection` deliberately KEEPS accepted suggestions -- they are
		// unsaved work, not selection chrome -- so it is not a reset. Without this
		// an accepted card from one test is still in the store for the next.
		pageStore.suggestions = {};
		pageStore.unsavedChanges = {};
		pageStore.agentRec = { state: 'idle', text: '' };
		unsavedChange.forgetNotices();
		requestGeneration.mockReset();
		saveInlineEdit.mockReset();
		// The success path. `saveInlineEdit` returns whether the row reached the
		// database, and a bare `vi.fn()` returns undefined -- which the panel now
		// correctly reads as a failed save.
		saveInlineEdit.mockResolvedValue(true);
		session.knownSignedOut = false;
	});

	it('disables Save signed out and says why, even with an accepted change', async () => {
		session.knownSignedOut = true;
		const page = storePage();
		pageStore.selectedFieldIds = ['title'];
		pageStore.suggestions = {
			title: { pageId: 'topic-x--about', original: 'a', suggested: 'b', status: 'pending' }
		};
		render(FieldsPanel, { props: { pageData: page, livePageId: 'live-1' } });
		await fireEvent.click(screen.getByRole('button', { name: 'Accept' }));

		expect(screen.getByRole('button', { name: 'Save 1 change' }).hasAttribute('disabled')).toBe(
			true
		);
		expect(screen.getByRole('link', { name: 'Sign in' }).getAttribute('href')).toBe('/login');
		expect(screen.getByText(/to save changes/)).toBeTruthy();
	});

	it('shows the selection guidance when nothing is selected', () => {
		render(FieldsPanel, { props: { pageData: fixture() } });
		expect(screen.queryByRole('heading', { name: 'Karl readiness' })).toBeNull();
		expect(screen.getByRole('heading', { name: 'Choose the copy to edit' })).toBeTruthy();
		expect(
			screen.getByText('Close this panel, then tap a heading, paragraph or bullet on the page.')
		).toBeTruthy();
		expect(
			screen.getByText('Click a heading, paragraph or bullet on the page. Shift-click to add more.')
		).toBeTruthy();
	});

	it('numbers the selection in the order it was picked', () => {
		pageStore.selectedFieldIds = ['summary', 'title'];
		render(FieldsPanel, { props: { pageData: fixture() } });

		const items = screen.getByLabelText('Selected fields').querySelectorAll('li > label');
		expect([...items].map((li) => li.textContent?.trim().replace(/\s+/g, ' '))).toEqual([
			'1 Summary',
			'2 Title'
		]);
	});

	it('raises the unverified callout for copy with no confirmed source', () => {
		pageStore.selectedFieldIds = ['sections.how-to-report.paragraphs.1'];
		render(FieldsPanel, { props: { pageData: fixture() } });

		expect(screen.getByText('Unverified copy')).toBeTruthy();
		expect(screen.getByText(/no tier-1 source/)).toBeTruthy();
	});

	// "Plain language" on an agency name asked the model for nonsense.
	it('offers the prose presets only when the selection holds some prose', async () => {
		const page = { ...fixture(), primaryAgency: 'Healthy Housing and Vector Control' };
		pageStore.selectedFieldIds = ['primaryAgency'];
		const { unmount } = render(FieldsPanel, { props: { pageData: page } });
		expect(screen.queryByRole('button', { name: 'Plain language' })).toBeNull();
		expect(screen.queryByRole('button', { name: 'Shorten' })).toBeNull();
		expect(screen.getByLabelText('Rewrite instruction')).toBeTruthy();
		unmount();

		pageStore.selectedFieldIds = ['primaryAgency', 'summary'];
		render(FieldsPanel, { props: { pageData: page } });
		expect(screen.getByRole('button', { name: 'Plain language' })).toBeTruthy();
		expect(screen.getByRole('button', { name: 'Shorten' })).toBeTruthy();
	});

	it('counts unsaved changes in the footer, not selected fields', async () => {
		const page = storePage();
		pageStore.selectedFieldIds = ['title', 'summary'];
		pageStore.suggestions = {
			title: { pageId: 'topic-x--about', original: 'a', suggested: 'b', status: 'pending' },
			summary: { pageId: 'topic-x--about', original: 'c', suggested: 'd', status: 'pending' }
		};
		render(FieldsPanel, { props: { pageData: page } });

		// Two fields selected, two suggestions, none decided: nothing to save, so
		// no save bar. A disabled "No changes to save" bar took 57px for nothing.
		expect(noSaveButton()).toBe(true);

		await fireEvent.click(screen.getAllByRole('button', { name: 'Accept' })[0]);

		expect(screen.getByRole('button', { name: 'Save 1 change' })).toBeTruthy();
	});

	it('shows the old and new copy as separate blocks, never interleaved', () => {
		pageStore.selectedFieldIds = ['title'];
		pageStore.suggestions = {
			title: {
				pageId: 'topic-x--about',
				original: 'About vector control',
				suggested: 'About pest control',
				status: 'pending'
			}
		};
		render(FieldsPanel, { props: { pageData: fixture() } });

		const before = screen.getByText('About vector control');
		const after = screen.getByText('About pest control');
		expect(before).not.toBe(after);
		expect(before.contains(after)).toBe(false);
	});

	it('shows an accepted suggestion on the mockup at once, and Save persists it', async () => {
		const page = storePage();
		const fieldId = 'sections.how-to-report.paragraphs.0';
		pageStore.selectedFieldIds = [fieldId];
		pageStore.suggestions = {
			[fieldId]: {
				pageId: 'topic-x--about',
				original: 'First paragraph.',
				suggested: 'Rewritten paragraph.',
				status: 'pending'
			}
		};
		render(FieldsPanel, { props: { pageData: page, livePageId: 'live-1' } });

		await fireEvent.click(screen.getByRole('button', { name: 'Accept' }));
		// Accepting makes it an unsaved change: on the mockup, not yet recorded.
		expect(page.sections[0].paragraphs[0]).toBe('Rewritten paragraph.');
		expect(saveInlineEdit).not.toHaveBeenCalled();

		await fireEvent.click(screen.getByRole('button', { name: 'Save 1 change' }));

		await vi.waitFor(() =>
			expect(saveInlineEdit).toHaveBeenCalledWith('live-1', fieldId, 'Rewritten paragraph.', ANCHOR)
		);
		// Saved work leaves the panel: the footer count is unsaved work.
		await vi.waitFor(() => expect(pageStore.suggestions[fieldId]).toBeUndefined());
		expect(pageStore.getChange('topic-x--about', fieldId)).toBeUndefined();
		expect(page.sections[0].paragraphs[0]).toBe('Rewritten paragraph.');
	});

	it('keeps an entry that carries an unverified flag in that shape when saving', async () => {
		const page = storePage();
		const fieldId = 'sections.how-to-report.paragraphs.1';
		pageStore.selectedFieldIds = [fieldId];
		pageStore.suggestions = {
			[fieldId]: {
				pageId: 'topic-x--about',
				original: 'Unsourced claim.',
				suggested: 'Clearer claim.',
				status: 'pending'
			}
		};
		render(FieldsPanel, { props: { pageData: page, livePageId: 'live-1' } });

		await fireEvent.click(screen.getByRole('button', { name: 'Accept' }));
		await fireEvent.click(screen.getByRole('button', { name: 'Save 1 change' }));

		// A reviewer rewording the copy has not thereby verified it.
		await vi.waitFor(() => expect(saveInlineEdit).toHaveBeenCalled());
		expect(page.sections[0].paragraphs[1]).toEqual({
			text: 'Clearer claim.',
			unverified: true,
			unverifiedReason: 'no tier-1 source'
		});
	});

	it('keeps the other rewrites when one field fails', async () => {
		pageStore.selectedFieldIds = ['title', 'summary'];
		requestGeneration.mockImplementation((payload: { fieldText: string }) =>
			payload.fieldText.startsWith('About')
				? Promise.reject(new Error('API Error'))
				: Promise.resolve({ result: { rewrittenText: 'Rewritten.' } })
		);
		render(FieldsPanel, { props: { pageData: fixture() } });

		await fireEvent.click(screen.getByRole('button', { name: 'Plain language' }));
		await vi.waitFor(() => expect(Object.keys(pageStore.suggestions).length).toBe(2));

		expect(pageStore.suggestions.title?.status).toBe('error');
		expect(pageStore.suggestions.summary).toMatchObject({
			status: 'pending',
			suggested: 'Rewritten.'
		});
	});

	it('Ask reads the whole selection in one request and shows what the assistant would change', async () => {
		pageStore.selectedFieldIds = ['title', 'summary'];
		let answer!: (data: unknown) => void;
		requestGeneration.mockReturnValue(new Promise((resolve) => (answer = resolve)));
		render(FieldsPanel, { props: { pageData: fixture() } });
		const reading = screen.getByRole('region', { name: 'Assistant recommendation' });

		await fireEvent.click(screen.getByRole('button', { name: 'Ask' }));

		// While it is out: said, and not askable twice.
		expect(await screen.findByText('Reading the selection…')).toBeTruthy();
		expect(screen.getByRole('button', { name: 'Reading…' }).hasAttribute('disabled')).toBe(true);
		expect(requestGeneration).toHaveBeenCalledTimes(1);
		expect(requestGeneration).toHaveBeenCalledWith(
			expect.objectContaining({
				task: 'rewrite-field',
				fieldText: 'Title: About vector control\n\nSummary: What the program does.',
				instruction: expect.stringMatching(/^Do not rewrite this text\./)
			})
		);

		answer({ result: { rewrittenText: 'Lead with what the reader can do.' } });
		await vi.waitFor(() =>
			expect(reading.textContent).toContain('Lead with what the reader can do.')
		);
		expect(screen.getByRole('button', { name: 'Ask' }).hasAttribute('disabled')).toBe(false);
		// Advice, not a rewrite: no suggestion card comes of it.
		expect(pageStore.suggestions).toEqual({});
	});

	it('Ask shows a failure in the same place, as an alert', async () => {
		pageStore.selectedFieldIds = ['title'];
		requestGeneration.mockRejectedValue(new Error('The assistant timed out.'));
		render(FieldsPanel, { props: { pageData: fixture() } });

		await fireEvent.click(screen.getByRole('button', { name: 'Ask' }));

		const alert = await screen.findByRole('alert');
		expect(alert.textContent).toContain('The assistant timed out.');
	});

	it('reverses an acceptance until Save records it', async () => {
		const page = storePage();
		pageStore.selectedFieldIds = ['title', 'summary'];
		requestGeneration.mockResolvedValue({ result: { rewrittenText: 'Rewritten.' } });
		render(FieldsPanel, { props: { pageData: page, livePageId: 'live-1' } });

		await fireEvent.click(screen.getByRole('button', { name: 'Plain language' }));
		await screen.findByRole('button', { name: 'Accept all' });

		await fireEvent.click(screen.getByRole('button', { name: 'Accept all' }));
		await screen.findByRole('button', { name: 'Save 2 changes' });
		expect(page.title).toBe('Rewritten.');

		// `Accept all` decides every card at once, so it is the easiest way to
		// reach a state there used to be no way out of: with nothing pending, the
		// per-card buttons were gone and `decideAll` only ever touched pending.
		await fireEvent.click(screen.getByRole('button', { name: 'Undo all' }));
		await vi.waitFor(() => expect(noSaveButton()).toBe(true));
		expect(Object.values(pageStore.suggestions).every((s) => s.status === 'pending')).toBe(true);
		// Undo takes the rewrite back off the mockup, and nothing was recorded.
		expect(page.title).toBe('About vector control');
		expect(saveInlineEdit).not.toHaveBeenCalled();

		// And one card on its own.
		await fireEvent.click(screen.getAllByRole('button', { name: 'Accept' })[0]);
		await screen.findByRole('button', { name: 'Save 1 change' });
		await fireEvent.click(screen.getByRole('button', { name: 'Undo accepting this rewrite' }));
		await vi.waitFor(() => expect(noSaveButton()).toBe(true));
		expect(page.title).toBe('About vector control');
	});

	it('offers no undo on an errored card, which has nothing to go back to', async () => {
		const page = fixture();
		page.title = 'x'.repeat(20_001);
		pageStore.selectedFieldIds = ['title'];
		render(FieldsPanel, { props: { pageData: page } });

		await fireEvent.click(screen.getByRole('button', { name: 'Plain language' }));
		await screen.findByRole('alert');

		expect(screen.queryByRole('button', { name: /^Undo/ })).toBeNull();
	});

	it('keeps an accepted suggestion whose edit did not persist', async () => {
		const page = storePage();
		const fieldId = 'sections.how-to-report.paragraphs.0';
		pageStore.selectedFieldIds = [fieldId];
		pageStore.suggestions = {
			[fieldId]: {
				pageId: 'topic-x--about',
				original: 'First paragraph.',
				suggested: 'Rewritten paragraph.',
				status: 'pending'
			}
		};
		saveInlineEdit.mockResolvedValue(false);
		render(FieldsPanel, { props: { pageData: page, livePageId: 'live-1' } });

		await fireEvent.click(screen.getByRole('button', { name: 'Accept' }));
		await fireEvent.click(screen.getByRole('button', { name: 'Save 1 change' }));

		// Still an unsaved change, still there to retry. Before `saveInlineEdit`
		// returned a boolean a failed save dropped the card as if it had landed.
		await screen.findByText(/1 change could not be saved/);
		expect(pageStore.suggestions[fieldId]?.status).toBe('accepted');
		expect(pageStore.hasUnsavedChange('topic-x--about', fieldId)).toBe(true);
		expect(screen.getByRole('button', { name: 'Save 1 change' })).toBeTruthy();
	});

	it('will not save an unsaved change that belongs to a different page', async () => {
		const page = storePage();
		pageStore.selectedFieldIds = [];
		// `title` names a live field on every page in the corpus, so a field id
		// alone cannot say which page a change belongs to.
		pageStore.unsavedChanges = {
			[pageFieldKey('some-other-page', 'title')]: {
				pageId: 'some-other-page',
				fieldId: 'title',
				original: 'Elsewhere.',
				value: 'Rewritten elsewhere.'
			}
		};
		render(FieldsPanel, { props: { pageData: page, livePageId: 'live-1' } });

		// Nothing selected and nothing unsaved on THIS page, so there is no save
		// bar at all -- the other page's change is named, not offered.
		expect(screen.queryByRole('button', { name: /save/i })).toBeNull();
		await screen.findByText(/waiting on other pages/);
		expect(saveInlineEdit).not.toHaveBeenCalled();
		expect(page.title).toBe('About vector control');
	});
});

/**
 * Typing into a selected field edits the mockup copy directly. The change lives
 * in `pageStore`, which resolves against `pageStore.pages` -- so the fixture is
 * added there, and the panel is handed that same object, as the layout does.
 */
describe('FieldsPanel unsaved changes', () => {
	const PAGE_ID = 'manual-edit--fixture';
	const livePage = () => {
		let page = pageStore.pages.find((p) => p.id === PAGE_ID);
		if (!page) {
			pageStore.addPage({ ...fixture(), id: PAGE_ID } as never);
			page = pageStore.pages.find((p) => p.id === PAGE_ID)!;
		}
		page.title = 'About vector control';
		return page;
	};

	beforeEach(() => {
		pageStore.clearSelection();
		pageStore.suggestions = {};
		pageStore.unsavedChanges = {};
		unsavedChange.forgetNotices();
		saveInlineEdit.mockReset();
		saveInlineEdit.mockResolvedValue(true);
		session.knownSignedOut = false;
	});

	const renderTitle = (livePageId: string | null = 'live-1') => {
		const page = livePage();
		pageStore.selectedFieldIds = ['title'];
		render(FieldsPanel, { props: { pageData: page, livePageId: livePageId ?? undefined } });
		return { page, input: screen.getByRole('textbox', { name: /Title$/ }) as HTMLTextAreaElement };
	};

	it('shows the current copy in a labelled control', () => {
		const { input } = renderTitle();
		expect(input.value).toBe('About vector control');
		expect(screen.queryByRole('button', { name: /Save the edit/ })).toBeNull();
	});

	it('writes each keystroke to the mockup copy', async () => {
		const { page, input } = renderTitle();
		await fireEvent.input(input, { target: { value: 'About pest control' } });
		expect(page.title).toBe('About pest control');
		expect(saveInlineEdit).not.toHaveBeenCalled();
		expect(screen.getByRole('button', { name: 'Save the change to Title' })).toBeTruthy();
	});

	it('Cancel puts the original copy back', async () => {
		const { page, input } = renderTitle();
		await fireEvent.input(input, { target: { value: 'Changed' } });
		await fireEvent.click(screen.getByRole('button', { name: 'Cancel the change to Title' }));
		expect(page.title).toBe('About vector control');
		expect(pageStore.getChange(PAGE_ID, 'title')).toBeUndefined();
	});

	it('Escape cancels too', async () => {
		const { page, input } = renderTitle();
		await fireEvent.input(input, { target: { value: 'Changed' } });
		await fireEvent.keyDown(input, { key: 'Escape' });
		expect(page.title).toBe('About vector control');
	});

	it('Save persists once, under the field id, and keeps the copy', async () => {
		const { page, input } = renderTitle();
		await fireEvent.input(input, { target: { value: 'Saved title' } });
		await fireEvent.click(screen.getByRole('button', { name: 'Save the change to Title' }));
		await vi.waitFor(() => expect(pageStore.getChange(PAGE_ID, 'title')).toBeUndefined());
		expect(saveInlineEdit).toHaveBeenCalledTimes(1);
		expect(saveInlineEdit).toHaveBeenCalledWith('live-1', 'title', 'Saved title', ANCHOR);
		expect(page.title).toBe('Saved title');
	});

	it('a failed save keeps the unsaved change and says so', async () => {
		saveInlineEdit.mockResolvedValue(false);
		const { page, input } = renderTitle();
		await fireEvent.input(input, { target: { value: 'Not saved' } });
		await fireEvent.click(screen.getByRole('button', { name: 'Save the change to Title' }));
		expect(await screen.findByText(/could not be saved/)).toBeTruthy();
		expect(pageStore.getChange(PAGE_ID, 'title')?.value).toBe('Not saved');
		expect(page.title).toBe('Not saved');
	});

	it('disables Accept on a suggestion while the field has unsaved typing', async () => {
		pageStore.suggestions = {
			title: { pageId: PAGE_ID, original: 'a', suggested: 'b', status: 'pending' }
		};
		const { input } = renderTitle();
		const accept = screen.getByRole('button', { name: 'Accept' });
		expect(accept.hasAttribute('disabled')).toBe(false);
		await fireEvent.input(input, { target: { value: 'Typed' } });
		expect(accept.hasAttribute('disabled')).toBe(true);
	});

	it('Enter saves rather than adding a line break', async () => {
		const { page, input } = renderTitle();
		await fireEvent.input(input, { target: { value: 'Saved with Enter' } });
		await fireEvent.keyDown(input, { key: 'Enter' });
		await vi.waitFor(() => expect(pageStore.getChange(PAGE_ID, 'title')).toBeUndefined());
		expect(saveInlineEdit).toHaveBeenCalledWith('live-1', 'title', 'Saved with Enter', ANCHOR);
		expect(page.title).toBe('Saved with Enter');
	});

	it('Cancel on an accepted suggestion restores the copy and puts the card back to waiting', async () => {
		const { page } = renderTitle();
		pageStore.suggestions = {
			title: {
				pageId: PAGE_ID,
				original: 'About vector control',
				suggested: 'About pests',
				status: 'pending'
			}
		};
		await fireEvent.click(await screen.findByRole('button', { name: 'Accept' }));
		expect(page.title).toBe('About pests');

		await fireEvent.click(screen.getByRole('button', { name: 'Cancel the change to Title' }));

		expect(page.title).toBe('About vector control');
		expect(pageStore.suggestions.title?.status).toBe('pending');
		expect(pageStore.getChange(PAGE_ID, 'title')).toBeUndefined();
	});

	it('an accepted suggestion typed back to the original leaves with the selection, like any undecided card', async () => {
		renderTitle();
		pageStore.suggestions = {
			title: {
				pageId: PAGE_ID,
				original: 'About vector control',
				suggested: 'About pests',
				status: 'pending'
			}
		};
		await fireEvent.click(await screen.findByRole('button', { name: 'Accept' }));
		pageStore.setChange(PAGE_ID, 'title', 'About vector control');

		pageStore.select('summary');

		expect(pageStore.getChange(PAGE_ID, 'title')).toBeUndefined();
		// Un-accepted first, then pruned: it no longer outlives the selection.
		expect(pageStore.suggestions.title).toBeUndefined();
	});

	it('says when someone else saved the field during the typing, and still saves', async () => {
		const { input } = renderTitle();
		await fireEvent.input(input, { target: { value: 'Mine' } });
		pageStore.stampChangeBases(() => 'row-1');
		pageStore.markSavedElsewhere(PAGE_ID, 'title', 'row-2');

		expect(await screen.findByText(/Someone else saved this field after you started/)).toBeTruthy();
		await fireEvent.click(screen.getByRole('button', { name: 'Save the change to Title' }));
		await vi.waitFor(() =>
			expect(saveInlineEdit).toHaveBeenCalledWith('live-1', 'title', 'Mine', ANCHOR)
		);
	});

	it('Save all keeps saving the page it started on when the reviewer navigates mid-save', async () => {
		const page = livePage();
		const OTHER = 'manual-edit--other';
		if (!pageStore.pages.some((p) => p.id === OTHER)) {
			pageStore.addPage({ ...fixture(), id: OTHER } as never);
		}
		pageStore.setChange(PAGE_ID, 'title', 'Here title');
		pageStore.setChange(PAGE_ID, 'summary', 'Here summary');
		pageStore.setChange(OTHER, 'title', 'Other title');

		let release!: (ok: boolean) => void;
		saveInlineEdit.mockImplementationOnce(() => new Promise<boolean>((r) => (release = r)));
		const { rerender } = render(FieldsPanel, { props: { pageData: page, livePageId: 'live-1' } });
		await fireEvent.click(screen.getByRole('button', { name: 'Save 2 changes' }));
		await vi.waitFor(() => expect(saveInlineEdit).toHaveBeenCalledTimes(1));

		// Navigate while the first insert is out: the panel is not remounted.
		const other = pageStore.pages.find((p) => p.id === OTHER)!;
		await rerender({ pageData: other, livePageId: 'live-2' });
		release(true);

		await vi.waitFor(() => expect(saveInlineEdit).toHaveBeenCalledTimes(2));
		expect(saveInlineEdit.mock.calls).toEqual([
			['live-1', 'title', 'Here title', ANCHOR],
			['live-1', 'summary', 'Here summary', ANCHOR]
		]);
		expect(pageStore.getChange(OTHER, 'title')?.value).toBe('Other title');
		pageStore.cancelChange(OTHER, 'title');
	});

	it('Cancel and Esc do nothing while that field is saving', async () => {
		const { page, input } = renderTitle();
		await fireEvent.input(input, { target: { value: 'Saving this' } });
		let release!: (ok: boolean) => void;
		saveInlineEdit.mockImplementationOnce(() => new Promise<boolean>((r) => (release = r)));
		await fireEvent.click(screen.getByRole('button', { name: 'Save the change to Title' }));
		await vi.waitFor(() => expect(saveInlineEdit).toHaveBeenCalledTimes(1));

		expect(screen.getByRole('button', { name: 'Cancel the change to Title' })).toHaveProperty(
			'disabled',
			true
		);
		await fireEvent.keyDown(input, { key: 'Escape' });
		expect(page.title).toBe('Saving this');

		release(true);
		await vi.waitFor(() => expect(pageStore.getChange(PAGE_ID, 'title')).toBeUndefined());
		expect(page.title).toBe('Saving this');
	});

	it('a rewrite leaves out a field whose accepted rewrite is not saved, even from another page', async () => {
		const { page } = renderTitle();
		pageStore.suggestions = {
			title: {
				pageId: 'another-page',
				original: 'Elsewhere',
				suggested: 'Accepted elsewhere',
				status: 'accepted'
			}
		};
		const before = requestGeneration.mock.calls.length;

		await fireEvent.click(screen.getByRole('button', { name: 'Plain language' }));

		expect(requestGeneration.mock.calls.length).toBe(before);
		expect(await screen.findByText(/1 field was not rewritten/)).toBeTruthy();
		expect(pageStore.suggestions.title).toMatchObject({
			pageId: 'another-page',
			status: 'accepted'
		});
		expect(page.title).toBe('About vector control');
	});

	/** The title's saved edit, classified expired: its base copy has since moved. */
	const expireTitle = () => {
		pagesStore.set([{ id: 'live-1', path: PAGE_ID }] as ReviewPage[]);
		editsStore.set([
			{ id: 'e1', page_id: 'live-1', field_id: 'title', new_content: 'Wording saved last week' }
		]);
		fieldCopy.stale = { [pageFieldKey(PAGE_ID, 'title')]: 'expired' };
	};
	const clearSavedEdits = () => {
		pagesStore.set([]);
		editsStore.set([]);
		fieldCopy.stale = {};
	};

	it('an expired edit shows the base copy, and Re-confirm saves the same wording again', async () => {
		const { page } = renderTitle();
		// A saved edit on screen whose base copy has since moved.
		page.title = 'Wording saved last week';
		expireTitle();

		const group = await screen.findByRole('group', { name: 'Expired wording for Title' });
		expect(group.textContent).toContain('About vector control');

		await fireEvent.click(screen.getByRole('button', { name: 'Re-confirm wording' }));
		await fireEvent.click(await screen.findByRole('button', { name: 'Save the change to Title' }));
		await vi.waitFor(() => expect(saveInlineEdit).toHaveBeenCalledTimes(1));
		expect(saveInlineEdit.mock.calls[0].slice(0, 3)).toEqual([
			'live-1',
			'title',
			'Wording saved last week'
		]);
		expect(saveInlineEdit.mock.calls[0][3]).toBe(await hashTextBrowser('About vector control'));
		clearSavedEdits();
	});

	it('Use the base copy puts the base text on the mockup as an unsaved change', async () => {
		const { page } = renderTitle();
		page.title = 'Wording saved last week';
		expireTitle();

		await fireEvent.click(await screen.findByRole('button', { name: 'Use the base copy' }));

		expect(page.title).toBe('About vector control');
		expect(pageStore.hasUnsavedChange(PAGE_ID, 'title')).toBe(true);
		expect(saveInlineEdit).not.toHaveBeenCalled();
		pageStore.cancelChange(PAGE_ID, 'title');
		clearSavedEdits();
	});

	it('shows no expired notice for a current edit', () => {
		renderTitle();
		fieldCopy.stale = {};
		expect(screen.queryByRole('group', { name: /Expired wording/ })).toBeNull();
	});

	it('keeps typing when the selection moves, and lists it to save or discard', async () => {
		const { page, input } = renderTitle();
		await fireEvent.input(input, { target: { value: 'Parked' } });
		pageStore.select('summary');
		await vi.waitFor(() => expect(screen.getByText('1 unsaved change')).toBeTruthy());
		expect(page.title).toBe('Parked');

		await fireEvent.click(screen.getByRole('button', { name: 'Discard the change to Title' }));
		expect(page.title).toBe('About vector control');
		expect(screen.queryByText('1 unsaved change')).toBeNull();
	});

	it('an unsaved change waiting on an unselected field can be saved from the list', async () => {
		const { input } = renderTitle();
		await fireEvent.input(input, { target: { value: 'Parked then saved' } });
		pageStore.select('summary');
		// Wait for the list: until the re-render lands, the Save button on screen
		// is the selected field's own, which the re-render then removes.
		await screen.findByText('1 unsaved change');
		await fireEvent.click(screen.getByRole('button', { name: 'Save the change to Title' }));
		await vi.waitFor(() => expect(pageStore.getChange(PAGE_ID, 'title')).toBeUndefined());
		expect(saveInlineEdit).toHaveBeenCalledWith('live-1', 'title', 'Parked then saved', ANCHOR);
	});

	it('submits the rewrite instruction on Ctrl+Enter and shows characters left near the cap', async () => {
		requestGeneration.mockResolvedValue({ ok: true, fields: [] });
		const page = storePage();
		pageStore.selectedFieldIds = ['summary'];
		render(FieldsPanel, { props: { pageData: page, livePageId: 'live-1' } });

		const box = screen.getByLabelText('Rewrite instruction') as HTMLTextAreaElement;
		await fireEvent.input(box, { target: { value: 'a'.repeat(1850) } });
		expect(screen.getByText('150 characters left')).toBeTruthy();

		await fireEvent.keyDown(box, { key: 'Enter', ctrlKey: true, isComposing: true });
		expect(requestGeneration).not.toHaveBeenCalled();

		await fireEvent.keyDown(box, { key: 'Enter', ctrlKey: true });
		await vi.waitFor(() => expect(requestGeneration).toHaveBeenCalledTimes(1));
		pageStore.rewriteInstruction = '';
	});
});
