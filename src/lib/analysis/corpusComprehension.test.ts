/**
 * The corpus comprehension ratchet: reading level and plain-language errors.
 *
 * axe cannot test cognitive accessibility (#51), so these are the automated
 * guardrails on whether the public can understand a page. Today's pages do not
 * all meet them, so this is a ratchet rather than a gate: the fixture records
 * where each page stands, and the test fails in BOTH directions.
 *
 * - A page that gets harder to read, falls above its target, or gains a
 *   plain-language error fails. That is the regression this exists to stop.
 * - A page that gets easier, or loses an error, also fails until the fixture is
 *   lowered. A baseline nobody tightens only rots.
 *
 * Plain-language warnings are advice and never gate. To update the fixture on
 * purpose, copy the "expected fixture" printed by a failing run.
 */
import { describe, it, expect } from 'vitest';
import { allPages } from '#lib/data/index.ts';
import { analyzeReadability } from './index';
import { plainLanguageFindings } from './plainLanguage';
import baseline from './__fixtures__/comprehensionBaseline.json';

type Baseline = {
	readingOverTarget: Record<string, number>;
	plainLanguageErrors: Record<string, string[]>;
};

function measure(): Baseline {
	const readingOverTarget: Record<string, number> = {};
	const plainLanguageErrors: Record<string, string[]> = {};
	for (const page of allPages as unknown as Array<{ slug: string; reading?: unknown }>) {
		const reading = analyzeReadability(page as never);
		if (reading.targetStatus === 'issue') readingOverTarget[page.slug] = reading.readability.score;
		const errors = plainLanguageFindings(page as never)
			.failing.filter((f) => f.severity === 'error')
			.map((f) => f.id)
			.sort();
		if (errors.length) plainLanguageErrors[page.slug] = errors;
	}
	return { readingOverTarget, plainLanguageErrors };
}

const actual = measure();
const recorded = baseline as Baseline;
const hint = `\nexpected fixture:\n${JSON.stringify(actual, null, '\t')}`;

describe('corpus reading level', () => {
	it('no page reads harder than recorded, and no new page is over its target', () => {
		const worse = Object.entries(actual.readingOverTarget)
			.filter(
				([slug, score]) =>
					!(slug in recorded.readingOverTarget) || score > recorded.readingOverTarget[slug]
			)
			.map(
				([slug, score]) =>
					`${slug}: grade ${score}, recorded ${recorded.readingOverTarget[slug] ?? 'meets target'}`
			);
		expect(worse, `harder to read than recorded${hint}`).toEqual([]);
	});

	it('a page that got easier has its recorded grade lowered (or removed)', () => {
		const better = Object.entries(recorded.readingOverTarget)
			.filter(([slug, score]) => (actual.readingOverTarget[slug] ?? -1) < score)
			.map(
				([slug, score]) =>
					`${slug}: recorded ${score}, now ${actual.readingOverTarget[slug] ?? 'meets target'}`
			);
		expect(better, `lower the baseline${hint}`).toEqual([]);
	});
});

describe('corpus plain-language errors', () => {
	it('matches the recorded errors exactly', () => {
		expect(actual.plainLanguageErrors, `plain-language errors moved${hint}`).toEqual(
			recorded.plainLanguageErrors
		);
	});
});
