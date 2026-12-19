import { describe, expect, it } from 'vitest';
import { pagesByKey } from '#lib/data/index.ts';
import {
	afterPasteMarkdown,
	buildOrderMarkdown,
	linkLoop,
	pagesToLink,
	pickGraph
} from './afterPaste';
import { buildTranscriptMarkdown } from './handoff';
import { transcriptFor, type Corpus, type Transcript } from './transcript';

const corpus = pagesByKey as unknown as Corpus;
const transcriptOf = (key: keyof typeof pagesByKey) =>
	transcriptFor(pagesByKey[key] as object, null, corpus);

const bare = (entries: Transcript['entries']): Transcript => ({
	type: 'Transaction',
	entries,
	claims: {},
	unmapped: []
});

describe('pagesToLink', () => {
	it('reads the Primary agency, named by title only, as the corpus Agency page', () => {
		const agency = pagesToLink(transcriptOf('garbageReport'), corpus).find(
			(p) => p.pageKey === 'hhvcAgency'
		);
		expect(agency).toMatchObject({ source: 'mockup', title: 'Healthy Housing and Vector Control' });
		expect(agency?.where).toContain('Primary agency');
	});

	it('lists a page once, naming every panel that picks it', () => {
		const pages = pagesToLink(
			bare([
				{ uiLabel: 'Resources', choices: [{ label: 'x', pageKey: 'afterReport' }], links: [] },
				{
					uiLabel: 'Things to Know',
					choices: [],
					links: [{ label: 'what happens next', target: 'afterReport' }]
				}
			]),
			corpus
		);
		expect(pages).toHaveLength(1);
		expect(pages[0].where).toEqual(['Resources', 'Things to Know: link “what happens next”']);
	});

	it('leaves external links out, because the clipboard carries them', () => {
		const pages = pagesToLink(
			bare([
				{ uiLabel: 'Body', choices: [], links: [{ label: 'EPA', target: 'https://www.epa.gov/' }] }
			]),
			corpus
		);
		expect(pages).toEqual([]);
	});

	it('marks a chooser that points at a live sf.gov URL as live', () => {
		const [page] = pagesToLink(
			bare([
				{
					uiLabel: 'Partner agencies',
					choices: [{ label: 'Environmental Health', pageKey: '', slug: 'https://www.sf.gov/x' }],
					links: []
				}
			]),
			corpus
		);
		expect(page).toMatchObject({ source: 'live', address: 'https://www.sf.gov/x' });
	});
});

describe('afterPasteMarkdown', () => {
	it('is empty when there is nothing to pick', () => {
		expect(afterPasteMarkdown([])).toBe('');
	});

	it('ends every page’s Markdown export', () => {
		const md = buildTranscriptMarkdown(pagesByKey.garbageReport as object, corpus);
		const at = md.indexOf('## After you paste');
		expect(at).toBeGreaterThan(md.indexOf('### '));
		expect(md.slice(at)).toContain(
			'- [ ] **Healthy Housing and Vector Control** (new page in this set)'
		);
	});
});

describe('linkLoop', () => {
	it('finds the largest set of pages that reach one another', () => {
		const graph = new Map([
			['a', new Set(['b'])],
			['b', new Set(['c'])],
			['c', new Set(['a'])],
			['d', new Set(['a'])]
		]);
		expect(linkLoop(graph)).toEqual(['a', 'b', 'c']);
	});

	it('is empty when nothing loops', () => {
		expect(
			linkLoop(
				new Map([
					['a', new Set(['b'])],
					['b', new Set<string>()]
				])
			)
		).toEqual([]);
	});
});

describe('the corpus build order', () => {
	it('picks the Agency page from every other page', () => {
		const graph = pickGraph(corpus);
		const missing = [...graph].filter(([k, t]) => k !== 'hhvcAgency' && !t.has('hhvcAgency'));
		expect(missing.map(([k]) => k)).toEqual([]);
	});

	it('is what docs/karl-build-order.md says (run with -u to regenerate)', async () => {
		await expect(buildOrderMarkdown(corpus)).toMatchFileSnapshot(
			'../../../docs/karl-build-order.md'
		);
	});
});
