/**
 * The join behind "what does this field show right now, and why?" -- pinned
 * case by case on ONE field, with the rows in the review stores as a
 * reviewer's tab holds them:
 *
 * - copy as shown: the page object after `pageStore.hydrate`
 * - copy as recorded: `fieldCopy.recordedPage`
 * - field status: `fieldCopy.syncStatus`, then `fieldCopy.statusOf` and the
 *   flag the mockup reads
 * - the review record: `fieldCopy.reviewRecord`
 *
 * An edit still in flight (`saveInlineEdit`'s optimistic `temp-` row) is, for
 * all four, not a saved edit yet: see "an edit in flight".
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { extractCopy } from '../src/lib/corpus/fields';
import type { Edit, ReviewPage } from '#lib/stores/reviewState.ts';
import type { DraftPage } from '#lib/stores/draftPages.ts';

vi.mock('#lib/supabase.ts', () => ({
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

const { pageStore } = await import('#lib/stores/pageData.svelte.ts');
const { editsStore, pagesStore } = await import('#lib/stores/reviewState.ts');
const { fieldCopy } = await import('#lib/review/fieldCopy.svelte.ts');
const { pageFieldKey } = await import('#lib/review/fieldCopy.ts');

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
	fieldCopy.stale = {};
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
		status: fieldCopy.statusOf(PAGE, FIELD).status,
		flag: fieldCopy.stale[pageFieldKey(PAGE, FIELD)],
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
			status: 'unedited',
			flag: undefined,
			recordSays: undefined,
			expired: undefined,
			orphaned: undefined
		});
	});

	it('one confirmed edit: its wording everywhere', async () => {
		expect(await answers([row('e1', 'First saved.', '01')])).toEqual({
			shown: 'First saved.',
			recorded: 'First saved.',
			status: 'current',
			flag: undefined,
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
			status: 'current',
			recordSays: 'Second saved.'
		});
	});

	it('an expired edit: its wording stays, flagged with the base copy now', async () => {
		const edits = [row('e1', 'Saved against older copy.', '01', { base_hash: MOVED })];
		expect(await answers(edits)).toEqual({
			shown: 'Saved against older copy.',
			recorded: 'Saved against older copy.',
			status: 'expired',
			flag: 'expired',
			recordSays: 'Saved against older copy.',
			expired: { [FIELD]: { accepted: 'Saved against older copy.', base: BASE } },
			orphaned: undefined
		});
	});

	it('an orphaned edit: on neither page, listed in the record', async () => {
		const edits = [row('e1', 'Saved on a field that is gone.', '01', { field_id: GONE })];
		const got = await answers(edits);
		expect(got).toMatchObject({ shown: BASE, recorded: BASE, status: 'unedited' });
		expect(fieldCopy.statusOf(PAGE, GONE)).toMatchObject({ status: 'orphaned', base: undefined });
		expect(fieldCopy.stale[pageFieldKey(PAGE, GONE)]).toBe('orphaned');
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

/**
 * The in-flight rule, one for every reader of the record: an edit in flight is
 * not a saved edit. Not its wording, which may yet be rolled back -- and the
 * field's older confirmed edit is not dropped for it either, because that is
 * still what the database says. So during a save the copy as recorded, the
 * status and the review record all describe the older confirmed edit (or the
 * base copy, for a field with none), and change when the save lands.
 *
 * The mockup shows the reviewer's wording throughout, as the unsaved change it
 * remains until the save settles: hydration holds back a field that has one, so
 * the older edit is never put back on screen under the reviewer.
 */
describe('the join on one field: an edit in flight', () => {
	beforeEach(resetPage);
	afterEach(clearReview);

	const SAVING = 'Still in flight.';

	it('only an edit in flight: the base copy recorded, and nothing in the record', async () => {
		expect(await answers([row('temp-1', SAVING, '01')], SAVING)).toEqual({
			shown: SAVING,
			recorded: BASE,
			status: 'in-flight',
			flag: undefined,
			recordSays: undefined,
			expired: undefined,
			orphaned: undefined
		});
	});

	it('in flight over a confirmed edit: the record still says the confirmed edit', async () => {
		const edits = [row('e1', 'First saved.', '01'), row('temp-1', SAVING, '02')];
		expect(await answers(edits, SAVING)).toEqual({
			shown: SAVING,
			recorded: 'First saved.',
			status: 'current',
			flag: undefined,
			recordSays: 'First saved.',
			expired: undefined,
			orphaned: undefined
		});
	});

	it('the mockup never shows the older edit while the newer one is saving', async () => {
		// The reviewer saw "First saved.", typed over it and pressed Save.
		await answers([row('e1', 'First saved.', '01')]);
		const during = await answers(
			[row('e1', 'First saved.', '01'), row('temp-1', SAVING, '02')],
			SAVING
		);
		expect(during.shown).toBe(SAVING);
		// A second pass, as any store update causes, still leaves it alone.
		pageStore.hydrate({
			livePages,
			edits: [row('e1', 'First saved.', '01'), row('temp-1', SAVING, '02')],
			editsLoaded: true,
			isOwnEdit: () => true
		});
		expect(extractCopy(pageStore.pages.find((p) => p.id === PAGE) as never)[FIELD]).toBe(SAVING);
	});

	it('a row in flight is not classified, whatever its anchor says', async () => {
		const edits = [
			row('e1', 'First saved.', '01'),
			row('temp-1', SAVING, '02', { base_hash: MOVED })
		];
		expect(await answers(edits, SAVING)).toMatchObject({ status: 'current', expired: undefined });
	});

	it('an expired edit under a row in flight stays flagged until the save lands', async () => {
		const edits = [
			row('e1', 'Saved against older copy.', '01', { base_hash: MOVED }),
			row('temp-1', SAVING, '02')
		];
		expect(await answers(edits, SAVING)).toEqual({
			shown: SAVING,
			recorded: 'Saved against older copy.',
			status: 'expired',
			flag: 'expired',
			recordSays: 'Saved against older copy.',
			expired: { [FIELD]: { accepted: 'Saved against older copy.', base: BASE } },
			orphaned: undefined
		});
	});

	it('a save that is refused leaves the confirmed edit recorded, as it was all along', async () => {
		const before = await answers([row('e1', 'First saved.', '01')]);
		resetPage();
		const during = await answers(
			[row('e1', 'First saved.', '01'), row('temp-1', SAVING, '02')],
			SAVING
		);
		expect({ ...during, shown: before.shown }).toEqual(before);
	});

	it('once confirmed, the same wording is everywhere', async () => {
		const edits = [row('e1', 'First saved.', '01'), row('e2', SAVING, '02')];
		expect(await answers(edits)).toMatchObject({
			shown: SAVING,
			recorded: SAVING,
			status: 'current',
			recordSays: SAVING
		});
	});
});
