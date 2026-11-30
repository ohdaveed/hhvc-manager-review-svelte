import { pagesByKey } from '#lib/data/index.ts';
import { routableId } from '#lib/corpus/pageId.ts';
import { reviewHrefFor } from '#lib/corpus/draftPath.ts';
import { fieldCopy } from '#lib/review/fieldCopy.svelte.ts';

/**
 * What an inherited card shows: the linked page's title and summary as
 * recorded (its corpus text with saved edits, never another page's unsaved
 * changes; decision D2), and where to edit them. Null when `target` names no
 * page in the corpus, which Karl renders as nothing.
 */
export function linkedPageCopy(
	target: unknown
): { title: string; summary: string; href: `review/${string}` } | null {
	if (typeof target !== 'string') return null;
	const page = (pagesByKey as Record<string, { slug?: string; title?: string }>)[target];
	if (!page) return null;
	const id = routableId(page);
	const recorded = (fieldCopy.recordedPage(id) ?? page) as { title?: unknown; summary?: unknown };
	return {
		title: typeof recorded.title === 'string' ? recorded.title : '',
		summary: typeof recorded.summary === 'string' ? recorded.summary : '',
		href: reviewHrefFor(id)
	};
}
