import { describe, it, expect } from 'vitest';
import { reviewRecordFor } from './reviewRecord';
import { STATUS_LABELS } from '#lib/review/statusLabels.ts';
import { transcriptFor, transcriptMarkdown } from './transcript';
import type { ReviewRecord } from './reviewRecord';
import { pagesByKey } from '#lib/data/index.ts';
import type { Edit, ReviewPage } from '#lib/stores/reviewState.ts';

/**
 * This fold is the only thing standing between a reviewer's saved edits and
 * what an editor is told to type, so each property below is one a caller used
 * to get wrong on its own.
 */
const page = (over: Partial<ReviewPage> = {}): ReviewPage => ({
	id: 'row-1',
	review_id: 'rev-1',
	path: 'about-hhvc',
	status: 'needs-review',
	manager_notes: null,
	page_checks: null,
	...over
});

/** Any corpus page: the transcript's decision line does not depend on which. */
const aboutPage = Object.values(pagesByKey)[0];

const edit = (field_id: string, new_content: string, created_at: string): Edit => ({
	page_id: 'row-1',
	field_id,
	new_content,
	created_at
});

describe('reviewRecordFor', () => {
	it('returns null when nothing is recorded, so the transcript knows no review happened', () => {
		// `buildTranscript` sets `reviewed` from the record's presence, so an
		// empty object here would claim a review that never took place.
		expect(reviewRecordFor('about-hhvc', [], [])).toBeNull();
		expect(reviewRecordFor(undefined, [page()], [])).toBeNull();
	});

	it('returns a record once the page carries a decision, even with no edits', () => {
		const record = reviewRecordFor('about-hhvc', [page({ status: 'approved' })], []);
		expect(record).not.toBeNull();
		expect(record?.decision).toBe('Approved');
		expect(record?.section_edits).toEqual({});
	});

	const STATUSES = ['needs-review', 'approved', 'blocked', 'revise'] as const;

	it('words every decision as the interface does', () => {
		const labels = STATUSES.map(
			(status) => reviewRecordFor('about-hhvc', [page({ status })], [])?.decision
		);
		expect(labels).toEqual(STATUSES.map((status) => STATUS_LABELS[status].label));
		expect(labels).toEqual(['Undecided', 'Approved', 'Blocked', 'Needs revision']);
	});

	it.each(STATUSES)('puts the %s decision on the transcript in those words', (status) => {
		const record = reviewRecordFor('about-hhvc', [page({ status })], []);
		const markdown = transcriptMarkdown(transcriptFor(aboutPage, record));
		expect(markdown).toContain(`**Decision:** ${STATUS_LABELS[status].label}\n`);
	});

	it('reads as approved on the transcript for the approved status and no other', () => {
		// `APPROVED_DECISIONS` in karl-transcript.js matches the label as a string
		// literal, so rewording "Approved" would head a signed-off page "page not
		// approved" with nothing else failing.
		const approved = STATUSES.filter(
			(status) =>
				transcriptFor(aboutPage, reviewRecordFor('about-hhvc', [page({ status })], [])).approved
		);
		expect(approved).toEqual(['approved']);
	});

	it('says Undecided when a record carries no decision', () => {
		const undecided = { section_edits: {} } as ReviewRecord;
		expect(transcriptFor(aboutPage, undecided).decision).toBe(STATUS_LABELS['needs-review'].label);
	});

	it('splits title, summary and slug out of the section edits', () => {
		const record = reviewRecordFor(
			'about-hhvc',
			[page()],
			[
				edit('title', 'New title', '2026-01-01T00:00:00Z'),
				edit('summary', 'New summary', '2026-01-01T00:00:01Z'),
				edit('slug', 'new-slug', '2026-01-01T00:00:02Z'),
				edit('sections.who-we-are.paragraphs.0', 'New body', '2026-01-01T00:00:03Z')
			]
		);
		expect(record?.edited_title).toBe('New title');
		expect(record?.edited_summary).toBe('New summary');
		expect(record?.url_slug).toBe('new-slug');
		expect(record?.section_edits).toEqual({ 'sections.who-we-are.paragraphs.0': 'New body' });
	});

	it('is last-write-wins by created_at, not by row order', () => {
		// The rows arrive newest-first here, which is what PostgREST may do: a
		// fold trusting row order would keep the stale value.
		const record = reviewRecordFor(
			'about-hhvc',
			[page()],
			[
				edit('title', 'Newest', '2026-01-03T00:00:00Z'),
				edit('title', 'Oldest', '2026-01-01T00:00:00Z'),
				edit('title', 'Middle', '2026-01-02T00:00:00Z')
			]
		);
		expect(record?.edited_title).toBe('Newest');
	});

	it('ignores edits belonging to another page', () => {
		// Note the record is still returned: `pages.status` is NOT NULL, so any
		// page in the loaded review has a decision to report. What must not
		// happen is another page's text arriving in this page's fields.
		const record = reviewRecordFor(
			'about-hhvc',
			[page()],
			[{ page_id: 'row-2', field_id: 'title', new_content: 'Someone else', created_at: 'z' }]
		);
		expect(record?.edited_title).toBeUndefined();
		expect(record?.section_edits).toEqual({});
	});

	it('matches the live page on path, not on row id', () => {
		// `pageData.id` is the routable corpus id and `pages.path` holds it; the
		// row's own uuid is not something a caller has.
		expect(reviewRecordFor('row-1', [page({ status: 'approved' })], [])).toBeNull();
		expect(reviewRecordFor('about-hhvc', [page({ status: 'approved' })], [])).not.toBeNull();
	});
});

describe('reviewRecordFor with an edit in flight', () => {
	const inFlight = (field_id: string, created_at: string): Edit => ({
		...edit(field_id, 'Not confirmed.', created_at),
		id: 'temp-1795'
	});

	it('carries the confirmed edit under one in flight, never the unconfirmed wording', () => {
		const record = reviewRecordFor(
			'about-hhvc',
			[page({ status: 'approved' })],
			[
				edit('title', 'Confirmed title.', '2026-11-26T00:00:00Z'),
				inFlight('title', '2026-11-26T01:00:00Z'),
				edit('summary', 'Confirmed summary.', '2026-11-26T00:00:00Z')
			]
		);
		expect(record?.edited_title).toBe('Confirmed title.');
		expect(record?.edited_summary).toBe('Confirmed summary.');
	});

	it('carries nothing for a field whose only edit is in flight', () => {
		const record = reviewRecordFor(
			'about-hhvc',
			[page({ status: 'approved' })],
			[inFlight('title', '2026-11-26T01:00:00Z')]
		);
		expect(record?.edited_title).toBeUndefined();
	});

	it('does not flag a field in flight as expired', () => {
		const record = reviewRecordFor(
			'about-hhvc',
			[page()],
			[inFlight('title', '2026-11-26T01:00:00Z')],
			{ expired: { title: 'Base title' }, orphaned: [] }
		);
		expect(record?.expired).toBeUndefined();
	});
});

describe('reviewRecordFor stale edits', () => {
	it('carries the newest wording of expired and orphaned fields, with the base copy for expired', () => {
		const record = reviewRecordFor(
			'about-hhvc',
			[page()],
			[
				edit('sections.how.paragraphs.0', 'Older', '2026-11-26T00:00:00Z'),
				edit('sections.how.paragraphs.0', 'Newest', '2026-11-26T01:00:00Z'),
				edit('sections.gone.heading', 'Was a heading', '2026-11-26T00:00:00Z')
			],
			{ expired: { 'sections.how.paragraphs.0': 'Base now' }, orphaned: ['sections.gone.heading'] }
		);
		expect(record?.expired).toEqual({
			'sections.how.paragraphs.0': { accepted: 'Newest', base: 'Base now' }
		});
		expect(record?.orphaned).toEqual({ 'sections.gone.heading': 'Was a heading' });
	});

	it('adds neither key when nothing is stale', () => {
		const record = reviewRecordFor(
			'about-hhvc',
			[page()],
			[edit('title', 'T', '2026-11-26T00:00:00Z')],
			{
				expired: {},
				orphaned: []
			}
		);
		expect(record).not.toHaveProperty('expired');
		expect(record).not.toHaveProperty('orphaned');
	});
});
