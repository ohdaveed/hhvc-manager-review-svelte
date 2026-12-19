/**
 * The corpus, held to Wagtail's Content Checker patterns (see `./contentChecks`).
 *
 * A ratchet in both directions, like the repo's other baselines: a new finding
 * fails, and so does a fixed one still listed here, so the list only shrinks
 * and nobody has to remember to tighten it. The findings below are the ones
 * the 2026-12-19 paste-readiness audit found, kept until the copy is fixed.
 * A failing run prints the list it expects; copy it, never hand-edit a count.
 */
import { describe, expect, it } from 'vitest';
import { pagesByKey } from '#lib/data/index.ts';
import { contentCheckFindings } from './contentChecks';
import { transcriptFor, type Corpus, type Transcript } from './transcript';

const KNOWN: string[] = [
	"afterReport · p-as-heading · **Complaint → Inspection → Notice of Violation → Compliance period → Follow-up inspection → Reinspection fee → Citation or Director's Hearing if unresolved.**",
	'animalWasteReport · pdf-link-unlabelled · CDC: Raccoon latrines identification and clean-up (PDF)',
	'article11Compliance · pdf-link-unlabelled · tenant complaint form',
	'article11Compliance · pdf-link-unlabelled · complaint response log',
	'mosquitoControl · link-name-raw-url · SFMosquito.org',
	'languageGuides · duplicate-document-title · Bed bug guide for tenants (PDF)',
	'languageGuides · duplicate-document-title · Bed bug guide for hotel managers (PDF)',
	'languageGuides · duplicate-document-title · Sample bed bug plan for owners (PDF)',
	'languageGuides · duplicate-document-title · Tenant complaint form (PDF)',
	'languageGuides · duplicate-document-title · Bed bug guide for tenants (PDF)',
	'languageGuides · duplicate-document-title · Bed bug guide for hotel managers (PDF)',
	'languageGuides · duplicate-document-title · Sample bed bug plan for owners (PDF)',
	'languageGuides · duplicate-document-title · Bed bug complaint response log (PDF)',
	'languageGuides · duplicate-document-title · Mosquito prevention flyer (PDF)',
	'languageGuides · duplicate-document-title · Tenant complaint form (PDF)',
	'languageGuides · duplicate-document-title · Tenant complaint form (PDF)',
	'languageGuides · duplicate-document-title · Mosquito prevention flyer (PDF)',
	'bedBugsInfo · pdf-link-unlabelled · bed bug disposal label (PDF)',
	'bedBugsInfo · pdf-link-unlabelled · sample bed bug plan (PDF)'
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
