/**
 * Plain-language findings for one mockup page, as the Analysis panel shows them.
 *
 * The rules are the vendored standards in `#lib/standards/plain-language.js`,
 * the same ones the AI output validator applies, so a drafted rewrite and the
 * page it lands on are judged alike. This module only shapes the result for a
 * reviewer: failing checks, errors first, each offender joined to the field it
 * sits in so the panel can point at it.
 *
 * Rule 7.5 (`descriptive-links`) is widened here to button labels. The vendored
 * check reads only markdown links and card titles, so a button edited to
 * "Learn more" would otherwise pass.
 *
 * `reading-target-match` is left out. It judges a page's declared target
 * against a per-type table and would put a second reading-level verdict beside
 * the Reading level card, which already compares the measured grade with that
 * same declared target.
 */

import plainLanguage, { analyzePlainLanguage } from '#lib/standards/plain-language.js';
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

const GENERIC_LINK_LABELS: readonly string[] = plainLanguage.GENERIC_LINK_LABELS;

function isVagueLabel(label: unknown): label is string {
	if (typeof label !== 'string') return false;
	const text = label.trim();
	return GENERIC_LINK_LABELS.includes(text.toLowerCase()) || /^https?:\/\//i.test(text);
}

/** Section and step buttons whose label says nothing about where they go. */
function vagueButtonOffenders(page: CorpusPage): VendorCheck['offenders'] {
	const hits: VendorCheck['offenders'] = [];
	const note = 'Button text must describe its destination';
	(Array.isArray(page.sections) ? page.sections : []).forEach((section, s) => {
		if (!section || typeof section !== 'object') return;
		if (isVagueLabel(section.button)) {
			hits.push({ path: `sections[${s}].button`, text: section.button, note });
		}
		const steps: unknown[] = Array.isArray(section.steps) ? section.steps : [];
		steps.forEach((step, i) => {
			const button = (step as { button?: unknown } | null)?.button;
			if (isVagueLabel(button)) {
				hits.push({ path: `sections[${s}].steps[${i}].button`, text: button, note });
			}
		});
	});
	return hits;
}

/** The page's failing plain-language checks, errors first, then in rule order. */
export function plainLanguageFindings(page: CorpusPage): PlainLanguageResult {
	// Inherited cards are judged on the page they link to, not this one.
	const { checks, metrics } = analyzePlainLanguage(withoutInheritedCopy(page)) as VendorResult;
	const copy = extractCopy(page);
	const buttonHits = vagueButtonOffenders(page);
	if (buttonHits.length > 0) {
		const links = checks.find((check) => check.id === 'descriptive-links');
		if (links) {
			links.offenders = [...links.offenders, ...buttonHits];
			links.pass = false;
			links.detail = `${links.offenders.length} link(s) are generic or omit a file format`;
		}
	}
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
