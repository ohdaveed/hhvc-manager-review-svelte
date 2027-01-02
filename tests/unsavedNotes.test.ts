import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render } from '@testing-library/svelte';

vi.mock('#lib/stores/reviewState.ts', () => ({ updatePageNotes: vi.fn() }));
vi.mock('$app/navigation', () => ({ onNavigate: () => {} }));

const { updatePageNotes } = await import('#lib/stores/reviewState.ts');
const { unsavedNotes } = await import('#lib/review/unsavedNotes.svelte.ts');
const { default: RootLayout } = await import('../src/routes/+layout.svelte');
const send = vi.mocked(updatePageNotes);

/** Whether the browser would ask before closing the tab. */
const asks = async () =>
	!(await fireEvent(window, new Event('beforeunload', { cancelable: true })));

describe('unsavedNotes', () => {
	it('warns on every route until the note is saved, including during a retry', async () => {
		render(RootLayout);
		expect(await asks()).toBe(false);

		send.mockRejectedValueOnce(new Error('offline'));
		const logged = vi.spyOn(console, 'error').mockImplementation(() => {});
		expect(await unsavedNotes.save('row-1', 'Typed')).toBe(false);
		logged.mockRestore();
		expect(unsavedNotes.get('row-1')).toBe('Typed');
		expect(await asks()).toBe(true);

		let finish: (ok: boolean) => void = () => {};
		send.mockReturnValueOnce(new Promise((r) => (finish = r)));
		const retry = unsavedNotes.save('row-1', 'Typed');
		expect(unsavedNotes.get('row-1')).toBeUndefined();
		expect(await asks()).toBe(true);

		finish(true);
		await retry;
		expect(await asks()).toBe(false);
	});

	it('ignores the failure of a save that a newer one replaced', async () => {
		let fail: () => void = () => {};
		send.mockReturnValueOnce(new Promise((r) => (fail = () => r(false))));
		send.mockResolvedValueOnce(true);
		const older = unsavedNotes.save('row-1', 'Older');
		await unsavedNotes.save('row-1', 'Newer');
		fail();
		await older;
		expect(unsavedNotes.count).toBe(0);
	});
});
