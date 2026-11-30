/**
 * Plain-language findings for one mockup page, as the Analysis panel shows them.
 *
 * The rules are the vendored standards in `#lib/standards/plain-language.js`,
 * the same ones the AI output validator applies, so a drafted rewrite and the
 * page it lands on are judged alike. This module only shapes the result for a
 * reviewer: failing checks, errors first, each offender joined to the field it
 * sits in so the panel can point at it.
 *
 * `reading-target-match` is left out. It judges a page's declared target
 * against a per-type table and would put a second reading-level verdict beside
 * the Reading level card, which already compares the measured grade with that
 * same declared target.
 */

import { analyzePlainLanguage } from '#lib/standards/plain-language.js';
import { deriveFieldKey } from '#lib/corpus/fieldKey.ts';
import { extractCopy, type CorpusPage } from '#lib/corpus/fields.ts';
import { withoutInheritedCopy } from '#lib/karl/inheritedCards.ts';

export type PlainLanguageOffender = {
	text: string;
	note?: string;
	/** The mockup field the text sits in, or null when it maps to none. */
	fieldId: string | null;
};

export type PlainLanguageFinding = {
	id: string;
	label: string;
	severity: 'error' | 'warning';
	detail: string;
	citation: string;
	offenders: PlainLanguageOffender[];
};

export type PlainLanguageResult = {
	/**
	 * False when the page has no body sentences. The vendored checks pass on
	 * zero sentences, so without this an empty page would read as compliant.
	 */
	measured: boolean;
	failing: PlainLanguageFinding[];
	passedCount: number;
};

const EXCLUDED = new Set(['reading-target-match']);

type VendorCheck = {
	id: string;
	label: string;
	pass: boolean;
	severity: string;
	detail: string;
	citation: string;
	offenders: { path?: string; text?: string; note?: string }[];
};

type VendorResult = { checks: VendorCheck[]; metrics: { sentenceCount: number } };

/**
 * Turn a vendor text-unit path (`sections[2].steps[0].text[1]`) into the
 * mockup's field id (`sections.<key>.steps.0.text.1`).
 *
 * The vendor walks sections by index; the mockup keys them by section key, so
 * the index goes through `deriveFieldKey`. An object-shaped item
 * (`{ label, text }`) is scored on its text, which `extractCopy` keys with a
 * `.text` suffix. A candidate is returned only if it is a real field.
 */
export function fieldIdForUnitPath(
	page: CorpusPage,
	path: string,
	copy: Record<string, unknown> = extractCopy(page)
): string | null {
	const dotted = path.replace(/\[(\d+)\]/g, '.$1');
	const sectionMatch = dotted.match(/^sections\.(\d+)(\..*)?$/);
	let candidate = dotted;
	let heading: string | null = null;
	if (sectionMatch) {
		const index = Number(sectionMatch[1]);
		const section = Array.isArray(page.sections) ? page.sections[index] : undefined;
		if (!section || typeof section !== 'object') return null;
		const base = `sections.${deriveFieldKey(section, index)}`;
		candidate = `${base}${sectionMatch[2] ?? ''}`;
		heading = `${base}.heading`;
	}
	if (candidate in copy) return candidate;
	if (`${candidate}.text` in copy) return `${candidate}.text`;
	// A whole-section or whole-list offender (`sections[2]`,
	// `sections[2].bullets`, from the cadence and list checks) quotes the
	// section's heading, so that is where it points.
	if (heading && heading in copy) return heading;
	return null;
}

/** The page's failing plain-language checks, errors first, then in rule order. */
export function plainLanguageFindings(page: CorpusPage): PlainLanguageResult {
	// Inherited cards are judged on the page they link to, not this one.
	const { checks, metrics } = analyzePlainLanguage(withoutInheritedCopy(page)) as VendorResult;
	const copy = extractCopy(page);
	const shown = checks.filter((check) => !EXCLUDED.has(check.id));
	const failing = shown
		.filter((check) => !check.pass)
		.map((check): PlainLanguageFinding => ({
			id: check.id,
			label: check.label,
			severity: check.severity === 'error' ? 'error' : 'warning',
			detail: check.detail,
			citation: check.citation,
			offenders: check.offenders.map((offender) => ({
				text: String(offender.text ?? ''),
				note: offender.note,
				fieldId: offender.path ? fieldIdForUnitPath(page, offender.path, copy) : null
			}))
		}));
	const errors = failing.filter((f) => f.severity === 'error');
	const warnings = failing.filter((f) => f.severity === 'warning');
	return {
		measured: metrics.sentenceCount > 0,
		failing: [...errors, ...warnings],
		passedCount: shown.length - failing.length
	};
}
