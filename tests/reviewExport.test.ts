import { describe, expect, it } from 'vitest';
import { buildReviewExport } from '$lib/data/exportReview';
import type { ReviewPage, Edit } from '$lib/stores/reviewState';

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

	it('exports every confirmed edit, superseded ones included, and never one still in flight', () => {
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
		const row = (id: string, text: string, at: string): Edit => ({
			id,
			page_id: 'live-1',
			field_id: 'title',
			new_content: text,
			created_at: at
		});
		const exportData = buildReviewExport([{ id: 'page-1', title: 'Page 1' }], livePages, [
			row('edit-1', 'First', '2026-11-22T05:10:00Z'),
			row('edit-2', 'Second', '2026-11-22T05:11:00Z'),
			row('temp-8d1f', 'Saving', '2026-11-22T05:12:00Z')
		]);

		expect(exportData.edits.map((e) => e.id)).toEqual(['edit-1', 'edit-2']);
	});
});
