/**
 * @vitest-environment jsdom
 */
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import Page from '../src/routes/resources/+page.svelte';
import { RESOURCE_LIBRARY } from '../src/lib/resources/catalog';

describe('resource library page', () => {
	it('renders each downloadable document with format, size, and mockup links', () => {
		render(Page);

		expect(screen.getByRole('heading', { level: 1, name: 'Resource library' })).toBeTruthy();
		expect(screen.getByRole('link', { name: 'All pages' }).getAttribute('href')).toBe('/');

		for (const item of RESOURCE_LIBRARY) {
			expect(screen.getByRole('heading', { level: 3, name: item.title })).toBeTruthy();

			const download = screen.getByRole('link', {
				name: new RegExp(`Download ${item.format} \\(${item.sizeLabel}\\)`)
			});
			expect(download.getAttribute('href')).toBe(item.filePath);
			expect(download.getAttribute('download')).toBe(item.downloadName);

			for (const target of item.usedOn) {
				expect(screen.getByRole('link', { name: target.title }).getAttribute('href')).toBe(
					`/review/${target.slug}`
				);
			}
		}
	});
});
