import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render } from '@testing-library/svelte';

vi.mock('#lib/supabase.ts', () => ({ supabase: {}, ensureDevSession: async () => {} }));
vi.mock('$app/navigation', () => ({ onNavigate: () => {} }));

const { pageStore } = await import('#lib/stores/pageData.svelte.ts');
const { default: RootLayout } = await import('../src/routes/+layout.svelte');

/** Whether the browser would ask before closing the tab. */
const asks = async () =>
	!(await fireEvent(window, new Event('beforeunload', { cancelable: true })));

describe('leaving the app', () => {
	// The root layout, because the review layout is gone once the reviewer is
	// back on the list of pages, while their unsaved wording is still held.
	it('asks on every route while wording is unsaved, and not otherwise', async () => {
		render(RootLayout);
		expect(await asks()).toBe(false);

		const count = vi.spyOn(pageStore, 'unsavedChangeCount').mockReturnValue(1);
		expect(await asks()).toBe(true);
		count.mockRestore();
		expect(await asks()).toBe(false);
	});
});
