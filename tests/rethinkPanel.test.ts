/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, fireEvent, screen, waitFor } from '@testing-library/svelte';
import RethinkPanel from '../src/lib/components/workspace/RethinkPanel.svelte';
import { pageStore } from '../src/lib/stores/pageData.svelte.js';

const requestGeneration = vi.fn();
const updatePageNotes = vi.fn();

vi.mock('#lib/ai/generate.ts', () => ({
	requestGeneration: (payload: unknown, signal?: AbortSignal) => requestGeneration(payload, signal)
}));

const session = vi.hoisted(() => ({ knownSignedOut: false }));
vi.mock('#lib/stores/session.svelte.ts', () => ({ sessionStore: session }));

vi.mock('#lib/supabase.ts', () => ({ ensureDevSession: async () => {}, supabase: {} }));

const { pagesStore } = await import('../src/lib/stores/reviewState.js');

vi.spyOn(await import('../src/lib/stores/reviewState.js'), 'updatePageNotes').mockImplementation(
	(...args: unknown[]) => updatePageNotes(...args)
);

const pageData = {
	id: 'topic-x--about',
	title: 'About vector control',
	sections: [{ fieldKey: 'what-we-do', heading: 'What we do', paragraphs: ['Our work covers:'] }]
};

const sampleReply = {
	task: 'page-suggestions',
	model: 'gemini-3.1-flash-lite',
	disclosure: 'AI-assisted draft.',
	result: {
		plainLanguage: 'Shorten the opening paragraph to two short sentences.',
		structure: 'Lead with what tenants should do before listing staff roles.',
		codeAndScope: 'Map this section to an Information body block in Karl.'
	}
};

describe('RethinkPanel', () => {
	beforeEach(() => {
		requestGeneration.mockReset();
		updatePageNotes.mockReset();
		updatePageNotes.mockResolvedValue(true);
		session.knownSignedOut = false;
		pageStore.pageSuggestions = {};
		pageStore.enterPage('topic-x--about');
		pagesStore.set([
			{
				id: 'row-1',
				review_id: 'r1',
				path: 'topic-x--about',
				status: 'needs-review',
				manager_notes: 'Existing note.',
				page_checks: null
			}
		]);
	});

	it('prompts to sign in when signed out without calling the AI endpoint', () => {
		session.knownSignedOut = true;
		render(RethinkPanel, { props: { pageData } });
		expect(requestGeneration).not.toHaveBeenCalled();
		expect(screen.getByText(/Sign in for AI Rethink suggestions/i)).toBeTruthy();
	});

	it('does not call the assistant just because the tab opened', () => {
		render(RethinkPanel, { props: { pageData } });
		expect(requestGeneration).not.toHaveBeenCalled();
		expect(screen.getByRole('button', { name: 'Suggest changes for this page' })).toBeTruthy();
	});

	it('generates the three categorized suggestion cards on request and caches them per page', async () => {
		requestGeneration.mockResolvedValueOnce(sampleReply);
		const { unmount } = render(RethinkPanel, { props: { pageData } });
		await fireEvent.click(screen.getByRole('button', { name: 'Suggest changes for this page' }));

		expect(await screen.findByText('Plain language')).toBeTruthy();
		expect(screen.getByText('Structure')).toBeTruthy();
		expect(screen.getByText('Karl scope')).toBeTruthy();
		expect(screen.getByText(/Shorten the opening paragraph/)).toBeTruthy();
		expect(requestGeneration).toHaveBeenCalledTimes(1);

		unmount();
		render(RethinkPanel, { props: { pageData } });
		expect(screen.getByText(/Shorten the opening paragraph/)).toBeTruthy();
		expect(requestGeneration).toHaveBeenCalledTimes(1);
	});

	it('sends a suggestion to Notes and marks the card as sent', async () => {
		requestGeneration.mockResolvedValueOnce(sampleReply);
		render(RethinkPanel, { props: { pageData } });
		await fireEvent.click(screen.getByRole('button', { name: 'Suggest changes for this page' }));

		const sendButtons = await screen.findAllByRole('button', { name: 'Send to Notes' });
		await fireEvent.click(sendButtons[0]);

		expect(updatePageNotes).toHaveBeenCalledWith(
			'row-1',
			'Existing note.\n\n[Plain language] Shorten the opening paragraph to two short sentences.'
		);
		await waitFor(() => {
			expect(screen.getByRole('button', { name: 'Sent to Notes' })).toBeTruthy();
		});
	});

	it('shows an error and allows retrying when generation fails', async () => {
		requestGeneration.mockRejectedValueOnce(
			new Error('The assistant took too long to answer. Try again.')
		);
		render(RethinkPanel, { props: { pageData } });
		await fireEvent.click(screen.getByRole('button', { name: 'Suggest changes for this page' }));

		expect((await screen.findByRole('alert')).textContent).toContain(
			'The assistant took too long to answer. Try again.'
		);

		requestGeneration.mockResolvedValueOnce(sampleReply);
		await fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
		expect(await screen.findByText('Plain language')).toBeTruthy();
	});

	// Retrying cannot help when the assistant is not configured (501) or the
	// page is too large to send (413), so those errors offer no Try again.
	it.each([
		[501, 'AI assistance is not configured.'],
		[413, 'This page is too large to send.']
	])('offers no Try again after a %i', async (status, message) => {
		requestGeneration.mockRejectedValueOnce(Object.assign(new Error(message), { status }));
		render(RethinkPanel, { props: { pageData } });
		await fireEvent.click(screen.getByRole('button', { name: 'Suggest changes for this page' }));

		expect((await screen.findByRole('alert')).textContent).toContain(message);
		expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull();
	});

	it('offers sign-in, not Try again, when the session has expired', async () => {
		requestGeneration.mockRejectedValueOnce(
			Object.assign(new Error('Your sign-in has expired. Sign in again to use the assistant.'), {
				status: 401
			})
		);
		render(RethinkPanel, { props: { pageData } });
		await fireEvent.click(screen.getByRole('button', { name: 'Suggest changes for this page' }));

		expect((await screen.findByRole('alert')).textContent).toContain('Your sign-in has expired');
		expect(screen.getByRole('link', { name: 'Sign in again' })).toBeTruthy();
		expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull();
	});

	it('starts generating when a section is picked for rethinking', async () => {
		requestGeneration.mockResolvedValueOnce(sampleReply);
		pageStore.selectedSectionKey = 'intro';
		render(RethinkPanel, { props: { pageData } });
		await waitFor(() => expect(requestGeneration).toHaveBeenCalledTimes(1));
		expect(requestGeneration.mock.calls[0][0]).toMatchObject({ sectionKey: 'intro' });
		pageStore.selectedSectionKey = undefined;
	});
});
