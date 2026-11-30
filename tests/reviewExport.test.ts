import { describe, expect, it } from 'vitest';
import { buildReviewExport } from '#lib/data/exportReview.ts';
import type { ReviewPage, Edit } from '#lib/stores/reviewState.ts';

describe('buildReviewExport', () => {
	it('combines corpus metadata with live review decisions and edits', () => {
		const corpus = [
			{ id: 'page-1', title: 'Page 1', slug: 'https://sf.gov/page-1', type: 'Service' },
			{ id: 'page-2', title: 'Page 2', slug: 'https://sf.gov/page-2', type: 'Information' }
		];

		const livePages: ReviewPage[] = [
			{
				id: 'live-1',
				review_id: 'rev-1',
				path: 'page-1',
				status: 'approved',
				manager_notes: 'Looks great.',
				page_checks: { altText: { status: 'pass', message: 'All images have alt' } }
			}
		];

		const edits: Edit[] = [
			{
				id: 'edit-1',
				page_id: 'live-1',
				field_id: 'heading-1',
				new_content: 'Updated Heading',
				created_at: '2026-11-22T05:10:00Z'
			}
		];

		const exportData = buildReviewExport(corpus, livePages, edits);

		expect(exportData.totalPages).toBe(2);
		expect(exportData.decidedCount).toBe(1);
		expect(exportData.pages).toHaveLength(2);

		const p1 = exportData.pages.find((p) => p.id === 'page-1');
		expect(p1?.status).toBe('approved');
		expect(p1?.managerNotes).toBe('Looks great.');
		expect(p1?.pageChecks).toEqual({
			altText: { status: 'pass', message: 'All images have alt' }
		});

		const p2 = exportData.pages.find((p) => p.id === 'page-2');
		expect(p2?.status).toBe('needs-review');
		expect(p2?.managerNotes).toBe('');

		expect(exportData.edits).toHaveLength(1);
		expect(exportData.edits[0].fieldId).toBe('heading-1');
		expect(exportData.edits[0].newContent).toBe('Updated Heading');
	});

	describe('edits', () => {
		const livePages: ReviewPage[] = [
			{
				id: 'live-1',
				review_id: 'rev-1',
				path: 'page-1',
				status: 'needs-review',
				manager_notes: null,
				page_checks: null
			}
		];
		const corpus = [{ id: 'page-1', title: 'Page 1' }];
		const row = (id: string, field: string, text: string, at: string): Edit => ({
			id,
			page_id: 'live-1',
			field_id: field,
			new_content: text,
			created_at: at
		});
		const first = row('edit-1', 'title', 'First', '2026-11-22T05:10:00Z');
		const second = row('edit-2', 'title', 'Second', '2026-11-22T05:11:00Z');
		const summary = row('edit-3', 'summary', 'Summary', '2026-11-22T05:09:00Z');
		const saving = row('temp-8d1f', 'title', 'Saving', '2026-11-22T05:12:00Z');
		const exported = (edits: Edit[]) => buildReviewExport(corpus, livePages, edits).edits;

		it('exports the newest confirmed edit of each field, and never one still in flight', () => {
			expect(exported([first, second, summary, saving]).map((e) => e.id)).toEqual([
				'edit-3',
				'edit-2'
			]);
		});

		it('exports the same thing from a long-open tab as from one that has just loaded', () => {
			// A fresh tab holds one row per field (`latest_edits`); an old one also
			// holds what has been superseded since, in whatever order it arrived.
			const fresh = exported([second, summary]);
			expect(exported([saving, second, summary, first])).toEqual(fresh);
			expect(exported([summary, first, second])).toEqual(fresh);
		});

		it('leaves out an edit whose page is not in the review', () => {
			expect(exported([{ ...first, page_id: 'not-a-live-row' }])).toEqual([]);
		});
	});
});
