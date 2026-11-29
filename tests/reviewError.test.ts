/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { writable } from 'svelte/store';
import ReviewError from '../src/routes/review/+error.svelte';

// `+error.svelte` reads the status and message from `$app/stores`' `page`.
const page = vi.hoisted(() => ({ store: null as unknown }));
vi.mock('$app/stores', () => ({
	page: { subscribe: (run: (v: unknown) => void) => (page.store as Store).subscribe(run) }
}));

type Store = ReturnType<typeof writable<{ status: number; error: { message: string } }>>;
page.store = writable({ status: 404, error: { message: '' } });

function renderAt(status: number, message: string) {
	(page.store as Store).set({ status, error: { message } });
	render(ReviewError);
}

describe('/review error page', () => {
	it('shows a 404 with the message the route passed to error()', () => {
		renderAt(404, 'This page isn’t in the review.');
		expect(screen.getByText('Page not found')).toBeTruthy();
		expect(screen.getByText('This page isn’t in the review.')).toBeTruthy();
		expect(document.title).toBe('Page not found · HHVC mockup review');
	});

	it('shows fixed copy for any other status, not its code or message', () => {
		renderAt(500, 'connect ECONNREFUSED 10.0.0.4:8080');
		expect(screen.getByText('Something went wrong')).toBeTruthy();
		expect(screen.getByText('Reload the page, or go back to All pages.')).toBeTruthy();
		expect(document.body.textContent).not.toContain('500');
		expect(document.body.textContent).not.toContain('ECONNREFUSED');
		expect(document.title).toBe('Something went wrong · HHVC mockup review');
	});
});
