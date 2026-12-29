/**
 * The Decisions tab (docs/reviews/2026-11-24-karl-review-all-tabs.md): text
 * shared by every report page lives on What happens after you report, which
 * each report page links from Related pages. Report pages keep only what is
 * specific to their condition.
 */
import { describe, expect, it } from 'vitest';
import { pagesByKey } from '#lib/data/index.ts';
import { extractCopy, type CorpusPage } from '#lib/corpus/fields.ts';

const pages = pagesByKey as unknown as Record<
	string,
	CorpusPage & { sections: { cards?: { target: string }[] }[] }
>;
// The condition pages (report regroup, completed 2026-11-25). Cockroaches and
// the other pests split into two pages on 2026-12-29.
const CONDITION_PAGES = [
	'rodentsReport',
	'bedBugReport',
	'insectsReport',
	'otherPestsReport',
	'mosquitoReport',
	'pigeonReport',
	'sewageReport',
	'animalWasteReport',
	'moldReport',
	'garbageReport'
];
const REPORT_PAGES = CONDITION_PAGES;
const CONFIDENTIALITY =
	'If you share your name, email, or phone number, we keep it private as much as the law allows.';
const SHARED = [
	/\*\*Review time:\*\*/,
	/\*\*If you gave contact information:\*\*/,
	/\*\*If you reported anonymously:\*\*/,
	/\*\*If we find a problem:\*\*/,
	/cannot retaliate/,
	/do not have to give your name/
];

describe('shared report text', () => {
	it.each(REPORT_PAGES)('%s carries none of it', (key) => {
		const copy = Object.values(extractCopy(pages[key])).join('\n');
		for (const pattern of SHARED) expect(copy, String(pattern)).not.toMatch(pattern);
	});

	it.each(REPORT_PAGES)('%s links What happens after you report', (key) => {
		// A card or an inline link: Report mold links it from an accordion.
		const targets = pages[key].sections.flatMap((s) => s.cards ?? []).map((c) => c.target);
		const inline = Object.values(extractCopy(pages[key])).some((t) => t.includes('](afterReport)'));
		expect(inline || targets.includes('afterReport')).toBe(true);
	});

	// Decided: one confidentiality sentence, the same on every page, said once.
	it.each(CONDITION_PAGES)('%s states the confidentiality sentence exactly once', (key) => {
		const copy = Object.values(extractCopy(pages[key])).join('\n');
		expect(copy.split(CONFIDENTIALITY).length - 1).toBe(1);
		expect(copy).not.toMatch(/City Attorney/);
	});

	// The one-line SRO note each report page carried was removed by the owner
	// on 2026-11-26, overriding the earlier decision that required it.
});
