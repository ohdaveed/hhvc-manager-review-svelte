/**
 * The pure join, with plain rows and an injected hash: no Svelte, no stores.
 * `tests/fieldCopyJoin.test.ts` runs the same cases through the reactive face
 * and the page store.
 */
import { describe, expect, it } from 'vitest';
import {
	classifyStale,
	fieldStatus,
	foldReview,
	liveRowFor,
	pageFieldKey,
	recordedPage,
	reviewRecord,
	staleEditsOn,
	type FieldCopySources,
	type StaleMap
} from './fieldCopy';
import type { Edit, ReviewPage } from '#lib/stores/reviewState.ts';

const PAGE = 'topic-x--about';
const base = {
	id: PAGE,
	title: 'Base title',
	summary: 'Base summary.',
	sections: [{ heading: 'How', paragraphs: ['First.'] }]
};
const copy: Record<string, string> = { title: base.title, summary: base.summary };

const livePages: ReviewPage[] = [
	{
		id: 'row-1',
		review_id: 'rev-1',
		path: PAGE,
		status: 'approved',
		manager_notes: null,
		page_checks: null
	}
];
const hash = async (text: string) => `h:${text}`;
const edit = (id: string, field_id: string, text: string, at: string, baseText?: string): Edit => ({
	id,
	page_id: 'row-1',
	field_id,
	new_content: text,
	created_at: `2026-11-27T00:00:${at}Z`,
	base_hash: `h:${baseText ?? copy[field_id]}`
});

const sources = (
	edits: Edit[],
	stale: StaleMap = {},
	unsaved: Record<string, string> = {}
): FieldCopySources<typeof base> => ({
	livePages,
	folded: foldReview(livePages, edits),
	basePageOf: (pageId) => (pageId === PAGE ? base : undefined),
	baseCopyOf: (pageId, fieldId) => (pageId === PAGE ? copy[fieldId] : undefined),
	unsavedValueOf: (_pageId, fieldId) => unsaved[fieldId],
	stale
});
/** Sources with the classification already run, as the face holds them. */
const classified = async (edits: Edit[], unsaved: Record<string, string> = {}) =>
	sources(edits, await classifyStale(sources(edits), hash), unsaved);

describe('liveRowFor', () => {
	it('finds the row whose path is the page id', () => {
		expect(liveRowFor(livePages, PAGE)?.id).toBe('row-1');
	});

	it('is undefined for a page with no row, and for no page id', () => {
		expect(liveRowFor(livePages, 'another-page')).toBeUndefined();
		expect(liveRowFor(livePages, undefined)).toBeUndefined();
	});
});

describe('recordedPage', () => {
	it('lays the newest saved edit per field on a copy of the base', () => {
		const recorded = recordedPage(
			sources([edit('e1', 'title', 'First.', '01'), edit('e2', 'title', 'Second.', '02')]),
			PAGE
		);
		expect(recorded?.title).toBe('Second.');
		expect(base.title).toBe('Base title');
	});

	it('leaves out edits hung off another page row', () => {
		const other = { ...edit('e1', 'title', 'Elsewhere.', '01'), page_id: 'row-2' };
		expect(recordedPage(sources([other]), PAGE)?.title).toBe('Base title');
	});

	it('reads the confirmed edit while a newer one is in flight, not the base copy', () => {
		const recorded = recordedPage(
			sources([edit('e1', 'title', 'Confirmed.', '01'), edit('temp-1', 'title', 'Saving.', '02')]),
			PAGE
		);
		expect(recorded?.title).toBe('Confirmed.');
	});

	it('reads the base copy for a field whose only edit is in flight', () => {
		expect(recordedPage(sources([edit('temp-1', 'title', 'Saving.', '01')]), PAGE)?.title).toBe(
			'Base title'
		);
	});

	it('is undefined for a page with no base', () => {
		expect(recordedPage(sources([]), 'no-such-page')).toBeUndefined();
	});
});

describe('classifyStale and staleEditsOn', () => {
	it('lists an expired field with its base copy now, and an orphaned field id', async () => {
		const s = await classified([
			edit('e1', 'title', 'Kept.', '01'),
			edit('e2', 'summary', 'Saved against older copy.', '01', 'An older summary.'),
			edit('e3', 'sections.gone.heading', 'Gone.', '01', 'A heading')
		]);
		expect(staleEditsOn(s, PAGE)).toEqual({
			expired: { summary: 'Base summary.' },
			orphaned: ['sections.gone.heading']
		});
	});

	it('classifies the confirmed edit under one in flight, and never the row in flight', async () => {
		const s = await classified([
			edit('e1', 'title', 'Saved against older copy.', '01', 'An older title'),
			edit('temp-1', 'title', 'Saving.', '02')
		]);
		expect(staleEditsOn(s, PAGE)).toEqual({ expired: { title: 'Base title' }, orphaned: [] });

		const onlyInFlight = await classified([
			edit('temp-1', 'title', 'Saving.', '01', 'An older title')
		]);
		expect(staleEditsOn(onlyInFlight, PAGE)).toEqual({ expired: {}, orphaned: [] });
	});

	it('answers only for the page asked about', async () => {
		const s = sources([], { [pageFieldKey('another-page', 'title')]: 'expired' });
		expect(staleEditsOn(s, PAGE)).toEqual({ expired: {}, orphaned: [] });
	});
});

describe('fieldStatus', () => {
	it('is unedited for a field with no saved edit, with its base copy', async () => {
		expect(fieldStatus(await classified([]), PAGE, 'title')).toEqual({
			status: 'unedited',
			edit: undefined,
			base: 'Base title',
			unsaved: undefined
		});
	});

	it('is current for an edit that answers the base copy now, and names the edit', async () => {
		const got = fieldStatus(await classified([edit('e1', 'title', 'Saved.', '01')]), PAGE, 'title');
		expect(got.status).toBe('current');
		expect(got.edit?.id).toBe('e1');
	});

	it('is expired when the base copy has changed since the save', async () => {
		const s = await classified([edit('e1', 'title', 'Saved.', '01', 'An older title')]);
		expect(fieldStatus(s, PAGE, 'title')).toMatchObject({ status: 'expired', base: 'Base title' });
	});

	it('is orphaned, with no base copy, when the field is gone', async () => {
		const s = await classified([edit('e1', 'sections.gone.heading', 'Gone.', '01', 'A heading')]);
		const got = fieldStatus(s, PAGE, 'sections.gone.heading');
		expect(got.status).toBe('orphaned');
		expect(got.base).toBeUndefined();
	});

	it('is in flight for a field whose only edit is unconfirmed', async () => {
		const s = await classified([edit('temp-1', 'title', 'Saving.', '01')]);
		expect(fieldStatus(s, PAGE, 'title')).toMatchObject({
			status: 'in-flight',
			edit: { id: 'temp-1' }
		});
	});

	it('describes the confirmed edit under one in flight', async () => {
		const current = await classified([
			edit('e1', 'title', 'Saved.', '01'),
			edit('temp-1', 'title', 'Saving.', '02')
		]);
		expect(fieldStatus(current, PAGE, 'title')).toMatchObject({
			status: 'current',
			edit: { id: 'e1' }
		});

		const expired = await classified([
			edit('e1', 'title', 'Saved against older copy.', '01', 'An older title'),
			edit('temp-1', 'title', 'Saving.', '02')
		]);
		expect(fieldStatus(expired, PAGE, 'title')).toMatchObject({
			status: 'expired',
			edit: { id: 'e1' }
		});
	});

	it('carries the unsaved wording beside whatever the status is', async () => {
		const s = await classified([edit('e1', 'title', 'Saved.', '01')], { title: 'Typed.' });
		expect(fieldStatus(s, PAGE, 'title')).toMatchObject({ status: 'current', unsaved: 'Typed.' });
	});
});

describe('reviewRecord', () => {
	it('is null with no page id', () => {
		expect(reviewRecord(sources([]), undefined)).toBeNull();
	});

	it('carries the decision, the saved wording and the stale flags', async () => {
		const s = await classified([
			edit('e1', 'title', 'Saved title.', '01'),
			edit('e2', 'summary', 'Saved against older copy.', '01', 'An older summary.')
		]);
		expect(reviewRecord(s, PAGE)).toMatchObject({
			decision: 'Approved',
			edited_title: 'Saved title.',
			edited_summary: 'Saved against older copy.',
			expired: { summary: { accepted: 'Saved against older copy.', base: 'Base summary.' } }
		});
	});

	it('carries the confirmed edit under one in flight, and nothing for an edit only in flight', async () => {
		const s = await classified([
			edit('e1', 'title', 'Confirmed.', '01'),
			edit('temp-1', 'title', 'Saving.', '02'),
			edit('temp-2', 'summary', 'Saving.', '02')
		]);
		expect(reviewRecord(s, PAGE)?.edited_title).toBe('Confirmed.');
		expect(reviewRecord(s, PAGE)?.edited_summary).toBeUndefined();
	});
});
