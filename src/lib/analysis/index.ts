/**
 * The reading level of one mockup page, as the Analysis panel shows it.
 *
 * The score is compared against the page's own declared `reading` target, which
 * a live SF.gov page does not carry. A page with no text or no target reports
 * `unavailable`, never `pass`: a green tick for having measured nothing would be
 * a claim this tool has not earned.
 */

import type { CorpusPage } from '$lib/corpus/fields';
import { analyzableCopy, readabilityTextFrom, type CopyEntry } from './pageCopy';
import {
	normalizeForReadability,
	parseReadingTarget,
	scoreReadability,
	type Readability
} from './readability';

export type FindingStatus = 'pass' | 'issue' | 'unavailable';

export type ReadabilityAnalysis = {
	readability: Readability;
	/** The grade the page's corpus module declares, or null if it declares none. */
	target: number | null;
	/** Whether the score meets the declared target. `unavailable` when there is no target or no text. */
	targetStatus: FindingStatus;
};

/** SF.gov's site-wide guideline. "5th grade reading level is not required on SF.gov, but it's a helpful guideline." */
export const SFGOV_READING_GUIDELINE = 5;

/**
 * The reading level alone: the score, the page's declared target and whether
 * it is met. `page` is the copy as shown, with saved edits and unsaved changes
 * already on it.
 */
export function analyzeReadability(
	page: CorpusPage & { reading?: unknown },
	entries: CopyEntry[] = analyzableCopy(page)
): ReadabilityAnalysis {
	const text = normalizeForReadability(readabilityTextFrom(entries));
	const readability = scoreReadability(text);

	const target = parseReadingTarget(page.reading);
	const targetStatus: FindingStatus =
		!readability.hasContent || target === null
			? 'unavailable'
			: readability.score <= target
				? 'pass'
				: 'issue';
	return { readability, target, targetStatus };
}
