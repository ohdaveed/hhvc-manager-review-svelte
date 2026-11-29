import { foldReview, liveRowFor } from '$lib/review/fieldCopy';
import type { ReviewPage, Edit } from '$lib/stores/reviewState';

export interface ExportedPageEntry {
	id: string;
	title: string;
	slug?: string;
	type?: string;
	status: string;
	managerNotes: string;
	pageChecks: Record<string, unknown>;
}

export interface ExportedEditEntry {
	id?: string;
	pageId: string;
	fieldId: string;
	newContent: string;
	createdAt?: string | null;
}

export interface ReviewExportData {
	exportedAt: string;
	totalPages: number;
	decidedCount: number;
	pages: ExportedPageEntry[];
	edits: ExportedEditEntry[];
}

export interface CorpusExportItem {
	id: string;
	title: string;
	slug?: string;
	type?: string;
}

/**
 * Compiles static corpus pages and live review decisions/edits into a
 * structured, portable JSON representation.
 *
 * `edits` is the overlay: the newest confirmed edit of each field, which is
 * what a tab that has just loaded the review holds. Not every row this tab
 * happens to hold -- it also keeps the rows its own saves and other reviewers'
 * have superseded since it loaded, so a dump of them made two exports of one
 * review differ by how long each tab had been open. A row still in flight is
 * not saved and is never exported. Ordered by `page_id`, then `field_id`, so
 * the same review always exports the same file.
 */
export function buildReviewExport(
	corpusPages: CorpusExportItem[],
	livePages: ReviewPage[],
	edits: Edit[]
): ReviewExportData {
	const pages: ExportedPageEntry[] = corpusPages.map((p) => {
		const live = liveRowFor(livePages, p.id);
		return {
			id: p.id,
			title: p.title,
			slug: p.slug,
			type: p.type,
			status: live?.status ?? 'needs-review',
			managerNotes: live?.manager_notes ?? '',
			pageChecks: (live?.page_checks as Record<string, unknown>) ?? {}
		};
	});

	return {
		exportedAt: new Date().toISOString(),
		totalPages: pages.length,
		decidedCount: pages.filter((p) => p.status !== 'needs-review').length,
		pages,
		edits: [...foldReview(livePages, edits).overlay.values()]
			.sort((a, b) => order(a.page_id, b.page_id) || order(a.field_id, b.field_id))
			.map((e) => ({
				id: e.id,
				pageId: e.page_id,
				fieldId: e.field_id,
				newContent: e.new_content,
				createdAt: e.created_at
			}))
	};
}

/** Code-unit order: the same on every machine, which a locale's is not. */
const order = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

/**
 * Triggers a client-side JSON download of the active review data.
 */
export function triggerReviewExportDownload(
	corpusPages: CorpusExportItem[],
	livePages: ReviewPage[],
	edits: Edit[]
): void {
	const data = buildReviewExport(corpusPages, livePages, edits);
	const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
	const url = URL.createObjectURL(blob);
	const a = document.createElement('a');
	a.href = url;
	a.download = `hhvc-review-data-${new Date().toISOString().slice(0, 10)}.json`;
	document.body.appendChild(a);
	a.click();
	document.body.removeChild(a);
	URL.revokeObjectURL(url);
}
