/**
 * @vitest-environment jsdom
 *
 * Present is the page as SF.gov shows it: nothing is an edit target, links go
 * where they point, and `supporting` sections are real accordions, closed until
 * clicked. Outside Present the same page keeps the review's behaviour -- copy
 * is click-to-select, links are inert, accordions stay open -- and the second
 * half of this file pins that, so Present cannot leak into the review.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, fireEvent } from '@testing-library/svelte';
import Page from '../src/lib/components/Page.svelte';
import { pageStore } from '../src/lib/stores/pageData.svelte.js';
import { sessionStore } from '../src/lib/stores/session.svelte.js';
import { deriveFieldKey } from '../src/lib/corpus/fieldKey.js';
import { pagesByKey } from '../src/lib/data/index.js';
import { routableId } from '../src/lib/corpus/pageId.js';

const INTERNAL_KEY = 'afterReport';
const internalSlug = routableId((pagesByKey as Record<string, { slug: string }>)[INTERNAL_KEY]);

const fixture = {
	id: 'topic-x--about',
	title: 'Healthy housing',
	sections: [
		{
			heading: 'What to do',
			fieldKey: deriveFieldKey({ heading: 'What to do' }, 0),
			paragraphs: [
				`Read [what happens next](${INTERNAL_KEY}) or [the code](https://example.org/code).`,
				'A [link still to decide](#).'
			],
			button: 'Report online',
			buttonUrl: 'https://example.org/report'
		},
		{
			heading: 'Special cases',
			component: 'supporting',
			fieldKey: deriveFieldKey({ heading: 'Special cases' }, 1),
			paragraphs: ['Tips for renters.'],
			button: 'Not decided',
			buttonUrl: '#'
		},
		{
			heading: 'Related',
			component: 'related',
			fieldKey: deriveFieldKey({ heading: 'Related' }, 2),
			cards: [
				{ title: 'After you report', target: INTERNAL_KEY },
				{ title: 'Nowhere yet', target: 'not-a-corpus-page' }
			]
		},
		{
			heading: 'Resources',
			fieldKey: deriveFieldKey({ heading: 'Resources' }, 3),
			cards: [{ title: 'Outside help', url: 'https://example.org/help' }]
		},
		{
			// Karl publishes the linked page's own words for these cards, so they
			// render that page's title, read-only, under a provenance note.
			heading: 'Next steps',
			cardClass: 'inherits',
			fieldKey: deriveFieldKey({ heading: 'Next steps' }, 4),
			cards: [{ title: 'Stale words of our own', target: INTERNAL_KEY }]
		}
	]
};
const linkedTitle = (pagesByKey as Record<string, { title: string }>)[INTERNAL_KEY].title;

const renderPage = () => render(Page, { props: { page: structuredClone(fixture) } });
const anchorNamed = (container: HTMLElement, text: string) =>
	[...container.querySelectorAll<HTMLAnchorElement>('a[href]')].find(
		(a) => a.textContent?.trim() === text
	);

beforeEach(() => {
	sessionStore.signedIn = true;
	pageStore.clearSelection();
});

afterEach(() => {
	if (pageStore.presenting) pageStore.togglePresent();
});

describe('Present', () => {
	beforeEach(() => {
		pageStore.togglePresent();
	});

	it('renders no edit targets', () => {
		const { container } = renderPage();
		expect(container.querySelectorAll('button.edit-target')).toHaveLength(0);
		expect(container.querySelectorAll('.rethink-section')).toHaveLength(0);
	});

	it('makes inline links real: internal to its review, external to a new tab', () => {
		const { container } = renderPage();
		expect(anchorNamed(container, 'what happens next')?.getAttribute('href')).toBe(
			`/review/${internalSlug}`
		);
		const external = anchorNamed(container, 'the code');
		expect(external?.getAttribute('href')).toBe('https://example.org/code');
		expect(external?.target).toBe('_blank');
		expect(external?.rel).toContain('noopener');
		// `#` is "destination not decided", not a link.
		expect(anchorNamed(container, 'link still to decide')).toBeUndefined();
	});

	it('links Related titles, card titles and CTA buttons that have a destination', () => {
		const { container } = renderPage();
		expect(anchorNamed(container, 'After you report')?.getAttribute('href')).toBe(
			`/review/${internalSlug}`
		);
		expect(anchorNamed(container, 'Outside help')?.getAttribute('href')).toBe(
			'https://example.org/help'
		);
		const cta = anchorNamed(container, 'Report online');
		expect(cta?.getAttribute('href')).toBe('https://example.org/report');
		expect(cta?.classList.contains('button-block-cta')).toBe(true);
		// No destination: plain text, never a dead anchor.
		expect(anchorNamed(container, 'Nowhere yet')).toBeUndefined();
		expect(anchorNamed(container, 'Not decided')).toBeUndefined();
		expect(container.textContent).toContain('Nowhere yet');
		expect(container.textContent).toContain('Not decided');
	});

	it('draws a supporting section as a closed accordion that opens on click', async () => {
		const { container } = renderPage();
		const details = container.querySelector<HTMLDetailsElement>(
			'[data-component="supporting"] details.page-section-accordion'
		);
		expect(details).not.toBeNull();
		expect(details!.open).toBe(false);
		// The heading stays an h2, inside the summary.
		const summary = details!.querySelector('summary');
		expect(summary?.querySelector('h2.section-heading')?.textContent).toContain('Special cases');
		expect(details!.querySelector('.page-section-body')?.textContent).toContain(
			'Tips for renters.'
		);

		await fireEvent.click(summary!);
		expect(details!.open).toBe(true);
	});

	it('links an inherited card by the linked page’s title and drops the review note', () => {
		const { container } = renderPage();
		const link = anchorNamed(container, linkedTitle);
		expect(link?.getAttribute('href')).toBe(`/review/${internalSlug}`);
		expect(container.textContent).not.toContain('Stale words of our own');
		expect(container.textContent).not.toContain('From the linked page');
	});

	it('leaves other sections alone', () => {
		const { container } = renderPage();
		expect(container.querySelectorAll('details')).toHaveLength(1);
	});
});

describe('outside Present (the review)', () => {
	it('keeps copy editable, links inert and the accordion open', () => {
		const { container } = renderPage();
		expect(container.querySelectorAll('button.edit-target').length).toBeGreaterThan(0);
		// The one anchor is the inherited card's note, which is review chrome.
		const anchors = [...container.querySelectorAll('a[href]')].map((a) => a.textContent?.trim());
		expect(anchors).toEqual(['From the linked page']);
		expect(anchorNamed(container, linkedTitle)).toBeUndefined();
		expect(container.querySelector('details')).toBeNull();
		expect(container.textContent).toContain('Tips for renters.');
	});
});
