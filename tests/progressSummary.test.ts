/**
 * @vitest-environment jsdom
 *
 * The landing card's end state. Its total counts corpus pages with no review
 * row, and those are undecided: while one is left the page passes a `nextHref`
 * to it, so "every page has a decision" is said only when it is true.
 */
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import ProgressSummary from '../src/lib/components/landing/ProgressSummary.svelte';

const base = {
	counts: { approved: 33 },
	nextHref: undefined,
	nextTitle: undefined,
	nextMeta: undefined,
	onShow: () => {}
};

describe('ProgressSummary end state', () => {
	it('says every page has a decision when every page is in the review', () => {
		render(ProgressSummary, { ...base, decided: 33, total: 33 });
		expect(screen.getByText('Every page has a decision.')).toBeTruthy();
	});

	it('names the pages not in the review, and claims nothing is finished over them', () => {
		render(ProgressSummary, {
			...base,
			decided: 33,
			total: 38,
			unreviewed: 5,
			nextHref: 'review/report-mold'
		});
		expect(screen.queryByText(/has a decision/)).toBeNull();
		expect(screen.getByText(/5 not in the review yet/)).toBeTruthy();
	});

	it('is the count alone before anything is decided', () => {
		render(ProgressSummary, { ...base, counts: { 'needs-review': 41 }, decided: 0, total: 41 });
		expect(screen.getByText('0 of 41 decided')).toBeTruthy();
		// No empty bar, no 0%, and no one-entry key repeating the list's filter.
		expect(screen.queryByText('0%')).toBeNull();
		expect(screen.queryByRole('list', { name: 'Show pages by decision' })).toBeNull();
		expect(screen.queryByRole('button', { name: /^Undecided/ })).toBeNull();
	});

	it('splits what is left into undecided and not in the review, so the parts add up', () => {
		render(ProgressSummary, {
			...base,
			counts: { 'needs-review': 24 },
			decided: 0,
			total: 41,
			unreviewed: 17,
			nextHref: 'review/report-mold'
		});
		expect(screen.getByText('0 of 41 decided')).toBeTruthy();
		const line = screen.getByText(/24 undecided/);
		expect(line.textContent?.replace(/\s+/g, ' ').trim()).toBe(
			'24 undecided · 17 not in the review yet'
		);
	});
});
