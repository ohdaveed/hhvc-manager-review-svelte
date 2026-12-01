/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, fireEvent, screen } from '@testing-library/svelte';
import AnalysisPanel from '../src/lib/components/workspace/AnalysisPanel.svelte';
import { pageStore } from '../src/lib/stores/pageData.svelte.js';

vi.mock('#lib/supabase.ts', () => ({ ensureDevSession: async () => {}, supabase: {} }));

const { pagesStore, editsStore } = await import('../src/lib/stores/reviewState.js');

const PAGE_ID = 'report-rats-or-mice';

const shownPage = () => ({
	id: PAGE_ID,
	slug: 'sf.gov/report-rats-or-mice',
	type: 'Information',
	title: 'Report rats or mice',
	summary:
		'See [CDC guidance](https://www.cdc.gov/rodents/index.html) or [SF.gov housing](https://sf.gov/housing).',
	sections: [
		{
			fieldKey: 'report-online',
			heading: 'Report online',
			paragraphs: [
				'Use the online form to tell us where you saw the infestation in your building.'
			],
			button: 'Report online',
			buttonUrl: 'https://sf311.org/report'
		}
	]
});

describe('AnalysisPanel', () => {
	beforeEach(() => {
		pageStore.highlight = null;
		editsStore.set([]);
		pagesStore.set([
			{
				id: 'row-1',
				review_id: 'r1',
				path: PAGE_ID,
				status: 'needs-review',
				manager_notes: null,
				page_checks: null
			},
			{
				id: 'row-2',
				review_id: 'r1',
				path: 'pay-your-annual-healthy-housing-fee-apartment-buildings',
				status: 'needs-review',
				manager_notes: null,
				page_checks: null
			}
		]);
	});

	it('renders Reading level with Show on page trigger', async () => {
		render(AnalysisPanel, { pageData: shownPage() });
		expect(screen.getByRole('heading', { name: 'Reading level' })).toBeTruthy();
		expect(screen.getByText(/^Grade \d/)).toBeTruthy();

		await fireEvent.click(screen.getByRole('button', { name: 'Show on page: reading level' }));
		expect(pageStore.highlight).toMatchObject({ kind: 'readability', target: 'page' });
	});

	it('lists Link targets, filters by All / External / Internal, and shows a link on the page', async () => {
		render(AnalysisPanel, { pageData: shownPage() });
		expect(screen.getByRole('heading', { name: 'Link targets' })).toBeTruthy();
		// The counts are the filter chips'; the separate "3 checked · 2 external"
		// line that repeated them is gone (F024).
		expect(screen.getByRole('button', { name: 'All 3' })).toBeTruthy();
		expect(screen.getByRole('button', { name: 'External 2' })).toBeTruthy();
		expect(screen.queryByText(/checked ·/)).toBeNull();

		await fireEvent.click(screen.getByRole('button', { name: /External/i }));
		expect(screen.getByText('cdc.gov/rodents/index.html')).toBeTruthy();
		expect(screen.queryByText('sf.gov/housing')).toBeNull();

		await fireEvent.click(screen.getByRole('button', { name: /Internal/i }));
		expect(screen.getByText('sf.gov/housing')).toBeTruthy();
		expect(screen.queryByText('cdc.gov/rodents/index.html')).toBeNull();

		await fireEvent.click(screen.getByRole('button', { name: 'Show on page: sf.gov/housing' }));
		expect(pageStore.highlight).toMatchObject({ kind: 'link', target: 'summary' });
	});
});
