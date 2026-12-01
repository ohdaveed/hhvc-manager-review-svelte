/**
 * @vitest-environment jsdom
 *
 * The review panel stays mounted from page to page, so what it remembers
 * between pages is behaviour: an approval opens the Karl tab, and that jump
 * must not follow the reviewer onto the next page.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import ReviewWorkspace from '../src/lib/components/workspace/ReviewWorkspace.svelte';

vi.mock('#lib/supabase.ts', () => ({
	ensureDevSession: async () => {},
	supabase: {
		auth: {
			getSession: async () => ({ data: { session: null } }),
			onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } })
		},
		from: () => ({}),
		channel: () => ({ on: () => ({ subscribe: () => ({}) }) })
	}
}));
vi.mock('#lib/ai/generate.ts', () => ({ requestGeneration: vi.fn() }));
vi.mock('#lib/stores/reviewState.ts', async (importOriginal) => ({
	...(await importOriginal<typeof import('#lib/stores/reviewState.ts')>()),
	updatePageNotes: vi.fn(),
	updatePageStatus: vi.fn(),
	addPageToReview: vi.fn()
}));
vi.mock('#lib/stores/session.svelte.ts', () => ({
	sessionStore: { signedIn: true, knownSignedOut: false }
}));

const { pagesStore, updatePageStatus } = await import('#lib/stores/reviewState.ts');
const saveStatus = vi.mocked(updatePageStatus);

const pageOf = (id: string, title: string) => ({
	id,
	title,
	summary: 'What the program does.',
	sections: [{ heading: 'How to report', fieldKey: 'how-to-report', paragraphs: ['One.'] }]
});
const FIRST = pageOf('topic-x--about', 'About vector control');
const SECOND = pageOf('topic-x--contact', 'Contact vector control');

const selected = (name: RegExp) =>
	screen.getByRole('tab', { name }).getAttribute('aria-selected') === 'true';

describe('ReviewWorkspace', () => {
	beforeEach(() => {
		saveStatus.mockReset();
		saveStatus.mockResolvedValue(true);
		pagesStore.set(
			[FIRST, SECOND].map((p, i) => ({
				id: `row-${i + 1}`,
				review_id: 'r1',
				path: p.id,
				status: 'needs-review' as const,
				manager_notes: null,
				page_checks: null
			}))
		);
	});

	it('has one set of page navigation: no arrows of its own', () => {
		render(ReviewWorkspace, { props: { pageData: FIRST } });
		expect(screen.queryByRole('link', { name: /^(Previous|Next) page/ })).toBeNull();
		expect(screen.getByRole('heading', { name: 'About vector control' })).toBeTruthy();
	});

	it('opens Karl on an approval, and Checks again on the next page', async () => {
		const { rerender } = render(ReviewWorkspace, { props: { pageData: FIRST } });
		await fireEvent.click(screen.getByRole('radio', { name: 'Approved' }));
		await waitFor(() => expect(selected(/^Karl/)).toBe(true));

		await rerender({ pageData: SECOND });
		await waitFor(() => expect(selected(/^Checks/)).toBe(true));
	});

	it('lists Karl readiness in the Karl tab, and its Show on page reaches the mockup', async () => {
		const { pageStore } = await import('#lib/stores/pageData.svelte.ts');
		pageStore.highlight = null;
		const { rerender } = render(ReviewWorkspace, { props: { pageData: FIRST } });
		await fireEvent.click(screen.getByRole('radio', { name: 'Approved' }));
		await waitFor(() => expect(selected(/^Karl/)).toBe(true));
		expect(screen.getByRole('heading', { name: 'Karl readiness' })).toBeTruthy();
		// Rows that are fine fold into one line; open it to reach them.
		await fireEvent.click(screen.getByRole('button', { name: /into Karl/ }));
		await fireEvent.click(screen.getByRole('button', { name: 'Show on page: Title / H1' }));
		expect(pageStore.highlight).toMatchObject({ kind: 'field', target: 'title' });

		// A long label wraps instead of losing its end to an ellipsis.
		for (const item of screen.getAllByRole('listitem')) {
			expect(item.querySelector('.truncate')).toBeNull();
		}
		await rerender({ pageData: FIRST });
	});
});
