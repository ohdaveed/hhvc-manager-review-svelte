/**
 * The join behind "what does this field show right now, and why?" -- pinned
 * case by case on ONE field, with the rows in the review stores as a
 * reviewer's tab holds them:
 *
 * - copy as shown: the page object after `pageStore.hydrate`
 * - copy as recorded: `fieldCopy.recordedPage`
 * - field status: `fieldCopy.syncStatus`, then the flag the mockup reads
 * - the review record: `fieldCopy.reviewRecord`
 *
 * The four answers treat a row still in flight (`saveInlineEdit`'s optimistic
 * `temp-` row) differently. The cases named DISAGREEMENT pin where they part.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { extractCopy } from '../src/lib/corpus/fields';
import type { Edit, ReviewPage } from '$lib/stores/reviewState';
import type { DraftPage } from '$lib/stores/draftPages';

vi.mock('$lib/supabase', () => ({
	ensureDevSession: async () => {},
	supabase: {
		auth: {
			getSession: async () => ({ data: { session: null } }),
			onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } })
		},
		from: () => ({}),
		channel: () => ({ on: () => ({ subscribe: () => ({}) }) })
	}
}));

const { pageStore } = await import('$lib/stores/pageData.svelte');
const { editsStore, pagesStore } = await import('$lib/stores/reviewState');
const { fieldCopy } = await import('$lib/review/fieldCopy.svelte');

const PAGE = 'draft:field-copy-join';
const FIELD = 'summary';
const GONE = 'sections.no-such-section.heading';
const BASE = 'The base summary.';

const content = {
	title: 'A page for the join',
	type: 'Information',
	summary: BASE,
	sections: [{ heading: 'One section', paragraphs: ['A paragraph.'] }]
};
const livePages: ReviewPage[] = [
	{
		id: 'row-1',
		review_id: 'rev-1',
		path: PAGE,
		status: 'needs-review',
		manager_notes: null,
		page_checks: null
	}
];

/** A fresh page object and base copy, as a re-merged draft gives. */
const resetPage = () => {
	pagesStore.set(livePages);
	pageStore.mergeDraftPages([
		{ path: PAGE, state: 'ready', content: structuredClone(content) } as unknown as DraftPage
	]);
};
const clearReview = () => {
	pageStore.unsavedChanges = {};
	pageStore.editStatus = {};
	pagesStore.set([]);
	editsStore.set([]);
};

/** A stand-in for SHA-256: equal text, equal hash. */
const hash = async (text: string) => `h:${text}`;
const CURRENT = `h:${BASE}`;
const MOVED = 'h:what the base copy said when this was saved';

const row = (
	id: string,
	text: string,
	at: string,
	over: Partial<Edit> = {}
): Edit & { id: string } => ({
	id,
	page_id: 'row-1',
	field_id: FIELD,
	new_content: text,
	created_at: `2026-11-27T00:00:${at}Z`,
	base_hash: CURRENT,
	...over
});

/** Every answer about FIELD, from the rows a reviewer's tab would hold. */
async function answers(edits: Edit[], typed?: string) {
	if (typed !== undefined) pageStore.setChange(PAGE, FIELD, typed);
	editsStore.set(edits);
	pageStore.hydrate({ livePages, edits, editsLoaded: true, isOwnEdit: () => true });
	await fieldCopy.syncStatus(hash);
	const record = fieldCopy.reviewRecord(PAGE);
	const shownPage = pageStore.pages.find((p) => p.id === PAGE);
	const recordedPage = fieldCopy.recordedPage(PAGE);
	return {
		shown: extractCopy(shownPage as never)[FIELD],
		recorded: extractCopy(recordedPage as never)[FIELD],
		status: pageStore.editStatusOf(PAGE, FIELD),
		recordSays: record?.edited_summary,
		expired: record?.expired,
		orphaned: record?.orphaned
	};
}

describe('the join on one field', () => {
	beforeEach(resetPage);
	afterEach(clearReview);

	it('no edits: the base copy everywhere, and nothing flagged', async () => {
		expect(await answers([])).toEqual({
			shown: BASE,
			recorded: BASE,
			status: undefined,
			recordSays: undefined,
			expired: undefined,
			orphaned: undefined
		});
	});

	it('one confirmed edit: its wording everywhere', async () => {
		expect(await answers([row('e1', 'First saved.', '01')])).toEqual({
			shown: 'First saved.',
			recorded: 'First saved.',
			status: undefined,
			recordSays: 'First saved.',
			expired: undefined,
			orphaned: undefined
		});
	});

	it('two confirmed edits: the latest wins everywhere, whatever order they arrive in', async () => {
		const edits = [row('e2', 'Second saved.', '02'), row('e1', 'First saved.', '01')];
		expect(await answers(edits)).toMatchObject({
			shown: 'Second saved.',
			recorded: 'Second saved.',
			status: undefined,
			recordSays: 'Second saved.'
		});
	});

	it('an expired edit: its wording stays, flagged with the base copy now', async () => {
		const edits = [row('e1', 'Saved against older copy.', '01', { base_hash: MOVED })];
		expect(await answers(edits)).toEqual({
			shown: 'Saved against older copy.',
			recorded: 'Saved against older copy.',
			status: 'expired',
			recordSays: 'Saved against older copy.',
			expired: { [FIELD]: { accepted: 'Saved against older copy.', base: BASE } },
			orphaned: undefined
		});
	});

	it('an orphaned edit: on neither page, listed in the record', async () => {
		const edits = [row('e1', 'Saved on a field that is gone.', '01', { field_id: GONE })];
		const got = await answers(edits);
		expect(got).toMatchObject({ shown: BASE, recorded: BASE, status: undefined });
		expect(pageStore.editStatusOf(PAGE, GONE)).toBe('orphaned');
		expect(got.orphaned).toEqual({ [GONE]: 'Saved on a field that is gone.' });
		expect(got.expired).toBeUndefined();
	});

	describe('an unsaved change on top', () => {
		const typed = 'Typed, not saved.';
		const cases: [string, Edit[]][] = [
			['no edits', []],
			['one confirmed edit', [row('e1', 'First saved.', '01')]],
			['two confirmed edits', [row('e1', 'First saved.', '01'), row('e2', 'Second saved.', '02')]],
			['an expired edit', [row('e1', 'Saved against older copy.', '01', { base_hash: MOVED })]],
			['an orphaned edit', [row('e1', 'Gone.', '01', { field_id: GONE })]],
			['an edit in flight', [row('temp-1', 'Still in flight.', '01')]]
		];

		it.each(cases)('%s: shows the typing and changes nothing recorded', async (_name, edits) => {
			const without = await answers(edits);
			resetPage();
			const withTyping = await answers(edits, typed);
			expect(withTyping).toEqual({ ...without, shown: typed });
		});
	});
});

describe('the join on one field: an edit in flight', () => {
	beforeEach(resetPage);
	afterEach(clearReview);

	it('DISAGREEMENT only an edit in flight: the pages say the base copy, the record says the unconfirmed wording', async () => {
		const got = await answers([row('temp-1', 'Still in flight.', '01')]);
		expect(got.shown).toBe(BASE);
		expect(got.recorded).toBe(BASE);
		expect(got.recordSays).toBe('Still in flight.');
	});

	it('DISAGREEMENT newest in flight over a confirmed edit: three answers for one field', async () => {
		const edits = [row('e1', 'First saved.', '01'), row('temp-1', 'Still in flight.', '02')];
		const got = await answers(edits);
		// The mockup skips the field rather than fall back to the older row.
		expect(got.shown).toBe(BASE);
		// The copy as recorded does fall back to it.
		expect(got.recorded).toBe('First saved.');
		// The record carries the unconfirmed wording.
		expect(got.recordSays).toBe('Still in flight.');
	});

	it('DISAGREEMENT a row in flight is classified, so the record flags wording the recorded page does not carry', async () => {
		const edits = [
			row('e1', 'First saved.', '01'),
			row('temp-1', 'Still in flight.', '02', { base_hash: MOVED })
		];
		const got = await answers(edits);
		expect(got.status).toBe('expired');
		expect(got.expired).toEqual({ [FIELD]: { accepted: 'Still in flight.', base: BASE } });
		expect(got.recorded).toBe('First saved.');
	});

	it('DISAGREEMENT an expired edit under a row in flight reads as current, while the recorded page still carries it', async () => {
		const edits = [
			row('e1', 'Saved against older copy.', '01', { base_hash: MOVED }),
			row('temp-1', 'Still in flight.', '02')
		];
		const got = await answers(edits);
		expect(got.status).toBeUndefined();
		expect(got.expired).toBeUndefined();
		expect(got.recorded).toBe('Saved against older copy.');
	});
});
