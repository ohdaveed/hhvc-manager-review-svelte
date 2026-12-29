/**
 * The corpus, held to Wagtail's Content Checker patterns (see `./contentChecks`).
 *
 * A ratchet in both directions, like the repo's other baselines: a new finding
 * fails, and so does a fixed one still listed here, so the list only shrinks
 * and nobody has to remember to tighten it. The 2026-12-19 paste-readiness
 * audit found 19; the copy fixes that followed the same day brought the list
 * to zero, so any finding now is new.
 * A failing run prints the list it expects; copy it, never hand-edit a count.
 */
import { describe, expect, it } from 'vitest';
import { pagesByKey } from '#lib/data/index.ts';
import { contentCheckFindings } from './contentChecks';
import { transcriptFor, type Corpus, type Transcript } from './transcript';

// Copied from the Karl drafts on 2026-12-29. Fix these in Karl, then here.
const KNOWN: string[] = [
	'moldInMyHome · p-as-heading · **Landlord Responsibilities:**',
	'moldInMyHome · p-as-heading · **Notify your landlord**',
	'article11Compliance · pdf-link-unlabelled · See all Environmental Health fees (PDF)',
	'ownerGuidance · pdf-link-unlabelled · complaint response log (PDF)',
	'stepPestReport · p-as-heading · **Who this guide is for:**'
];

const corpus = pagesByKey as unknown as Corpus;

function corpusFindings(): string[] {
	return Object.entries(pagesByKey).flatMap(([key, page]) =>
		contentCheckFindings(transcriptFor(page as object, null, corpus)).map(
			(f) => `${key} · ${f.rule} · ${f.detail}`
		)
	);
}

const one = (field: { label: string; value: string }, uiLabel = 'Body'): Transcript => ({
	type: 'Information',
	entries: [{ uiLabel, fields: [field], choices: [], links: [] }],
	claims: {},
	unmapped: []
});
const rulesOf = (t: Transcript) => contentCheckFindings(t).map((f) => f.rule);

describe('contentCheckFindings', () => {
	it('flags a bold line standing in for a heading, not a bold lead-in', () => {
		expect(rulesOf(one({ label: 'Text', value: '**Before you call**' }))).toEqual(['p-as-heading']);
		expect(
			rulesOf(one({ label: 'Text', value: '**Before you call:** have your address.' }))
		).toEqual([]);
	});

	it('flags an empty heading and an empty meta description', () => {
		expect(rulesOf(one({ label: 'Block 1 — Title', value: ' ' }))).toEqual(['empty-heading']);
		expect(rulesOf(one({ label: 'Meta description (`search_description`)', value: '' }))).toEqual([
			'empty-meta-description'
		]);
	});

	it('flags link text that is a URL, says nothing, or is reused for another target', () => {
		const value =
			'[sf.gov](https://sf.gov) [Learn more](https://a.org) [Rules](https://a.org/1) [Rules](https://a.org/2)';
		expect(rulesOf(one({ label: 'Text', value }))).toEqual([
			'link-name-raw-url',
			'link-name-generic',
			'link-name-duplicate'
		]);
	});

	it('wants a PDF link to name its type and size', () => {
		expect(rulesOf(one({ label: 'Text', value: '[Guide (PDF)](https://x.gov/g.pdf)' }))).toEqual([
			'pdf-link-unlabelled'
		]);
		expect(
			rulesOf(one({ label: 'Text', value: '[Guide (PDF, 420 KB)](https://x.gov/g.pdf)' }))
		).toEqual([]);
	});
});

describe('the corpus against the Content Checker patterns', () => {
	it('has exactly the known findings, no new ones and none already fixed', () => {
		const actual = corpusFindings();
		const message = `expected KNOWN to be:\n${JSON.stringify(actual, null, '\t')}`;
		expect(actual, message).toEqual(KNOWN);
	});
});
