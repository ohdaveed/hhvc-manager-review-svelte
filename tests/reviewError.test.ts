/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import ReviewError from '../src/routes/review/+error.svelte';

// `+error.svelte` reads the status and message from `$app/state`'s `page`, a
// plain object whose properties are read during render.
const page = vi.hoisted(() => ({ status: 404, error: { message: '' } as { message: string } }));
vi.mock('$app/state', () => ({ page }));

function renderAt(status: number, message: string) {
	page.status = status;
	page.error = { message };
	render(ReviewError);
}

describe('/review error page', () => {
	it('shows a 404 with the message the route passed to error()', () => {
		renderAt(404, 'This page isn’t in the review.');
		expect(screen.getByText('Page not found')).toBeTruthy();
		const h1 = screen.getByRole('heading', { level: 1, name: 'Page not found' });
		expect(h1.className).toContain('text-base!');
		expect(screen.getByText('This page isn’t in the review.')).toBeTruthy();
		expect(screen.getByRole('link', { name: 'Back to all pages' }).getAttribute('href')).toBe('/');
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
