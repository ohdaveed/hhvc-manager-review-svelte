/**
 * What a page's placements owe to its review record: nothing.
 *
 * `placementsFor` takes the record because the transcript it reads does, and
 * its callers once disagreed about it -- the review layout and the placement
 * checks passed the real record, while the Fields tab's Karl Readiness and two
 * Analysis checks passed `null`. Had a placement depended on the record, the
 * Fields tab could have contradicted the outline over the same copy.
 *
 * It does not. `transcriptFor` keeps only the record's decision, edited slug and
 * stale-edit flags (the copy is on the page). The decision and the flags reach
 * the transcript's banner and nothing a placement reads. The slug reaches the
 * Promote tab's entry -- and the Promote tab is in no content type's panel
 * inventory in `schema.ts`, so no placement lists it either.
 *
 * These pin that, so the day a rule does read the record, the callers that
 * compute their own placements are known to matter again.
 */
import { describe, expect, it } from 'vitest';
import { pagesByKey } from '#lib/data/index.ts';
import { toStorePage } from '#lib/stores/pageData.svelte.ts';
import { placementsFor } from './placement';
import type { ReviewRecord } from './reviewRecord';
import { schemaFor } from './schema';
import { transcriptFor } from './transcript';

const everything: ReviewRecord = {
	section_edits: { title: 'An edit the page does not carry' },
	decision: 'Approved with edits',
	edited_title: 'A title the page does not carry',
	edited_summary: 'A summary the page does not carry',
	url_slug: 'sf.gov/a-slug-the-reviewer-edited',
	expired: { title: { accepted: 'Accepted wording', base: 'Base copy now' } },
	orphaned: { 'sections.gone.heading': 'A heading whose field is gone' }
};

const pages = Object.entries(pagesByKey as Record<string, object>).map(
	([key, mod]) => [key, toStorePage(mod) as never] as const
);

describe('placements and the review record', () => {
	it.each(pages)('%s: the same placements with no record and with a full one', (_key, page) => {
		expect(placementsFor(page, everything, pagesByKey)).toEqual(
			placementsFor(page, null, pagesByKey)
		);
	});

	it('is the transcript that the record moves: its slug and its approval', () => {
		const [, page] = pages[0];
		const bare = transcriptFor(page, null);
		const recorded = transcriptFor(page, everything);
		expect(recorded.slug).toBe('sf.gov/a-slug-the-reviewer-edited');
		expect(bare.slug).not.toBe(recorded.slug);
		expect([bare.approved, recorded.approved]).toEqual([false, true]);
	});

	it('has a schema for every content type in the corpus, so no panel list falls back to the transcript’s entries', () => {
		// Without a schema the Blueprint's panels are the transcript's own
		// entries, Promote tab included, and the edited slug would show there.
		for (const [key, page] of pages) {
			expect(schemaFor((page as { type?: unknown }).type), key).not.toBeNull();
		}
	});
});
