/**
 * `saveInlineEdit` and the optimistic row it keeps in `editsStore` while the
 * insert is out.
 *
 * `edits` is append-only (INSERT own, no UPDATE or DELETE), so what the store
 * holds during a save decides what every reader of the review sees in that
 * window: the copy as recorded, the review record, the transcript. The Supabase
 * client is replaced by one whose answers the test releases by hand, because
 * each case here is about what the store holds BETWEEN the insert leaving and
 * its answer arriving.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { get } from 'svelte/store';

type Answer = { data: unknown; error: unknown };

const db = vi.hoisted(() => ({
	/** What `auth.getUser` answers; replace to make it throw. */
	getUser: (): Promise<unknown> => Promise.resolve({ data: { user: { id: 'u1' } } }),
	/** Every insert sent, with the handle that answers it. */
	inserts: [] as {
		row: Record<string, unknown>;
		answer: (a: Answer) => void;
		fail: (e: Error) => void;
	}[],
	/** The realtime handlers `loadReview` registered. */
	listeners: [] as {
		filter: { event: string; table: string };
		handle: (payload: { new: Record<string, unknown> }) => void;
	}[]
}));

vi.mock('$lib/supabase', () => {
	const rows: Record<string, unknown[]> = {
		reviews: [{ id: 'r1' }],
		pages: [{ id: 'live-1', review_id: 'r1', path: 'topic-x--about', status: 'needs-review' }]
	};
	const query = (table: string) => {
		const self: Record<string, unknown> = {
			then: (resolve: (v: unknown) => void) => resolve({ data: rows[table] ?? [], error: null }),
			insert: (row: Record<string, unknown>) => ({
				select: () => ({
					single: () =>
						new Promise<Answer>((answer, fail) => db.inserts.push({ row, answer, fail }))
				})
			})
		};
		for (const method of ['select', 'eq', 'in', 'order', 'limit']) self[method] = () => self;
		return self;
	};
	const channel = {
		on: (_type: string, filter: never, handle: never) => {
			db.listeners.push({ filter, handle });
			return channel;
		},
		subscribe: () => {}
	};
	return {
		ensureDevSession: async () => {},
		supabase: {
			auth: { getUser: () => db.getUser() },
			from: query,
			channel: () => channel,
			removeChannel: () => {}
		}
	};
});

const { saveInlineEdit, editsStore, isOwnEdit, loadReview } =
	await import('$lib/stores/reviewState');
const { isInFlight, overlayOn } = await import('$lib/corpus/overlay');

const LIVE = 'live-1';
const PAGE = 'topic-x--about';
const LIVE_PAGES = [{ id: LIVE, path: PAGE }];
const HASH = 'a'.repeat(64);

/** A confirmed row, as the database returns one. */
const confirmed = (id: string, fieldId: string, text: string, at: string) => ({
	id,
	page_id: LIVE,
	field_id: fieldId,
	new_content: text,
	base_hash: HASH,
	user_id: 'u1',
	created_at: at
});

/** Waits until `n` inserts have been sent, and returns the newest. */
async function sent(n: number) {
	await vi.waitFor(() => expect(db.inserts).toHaveLength(n));
	return db.inserts[n - 1];
}

/** The row the database would return for an insert: what was sent, stamped. */
const stored = (row: Record<string, unknown>) => ({
	...row,
	created_at: '2099-01-01T00:00:00.000Z'
});

const contents = () => get(editsStore).map((e) => `${e.field_id}=${e.new_content}`);

describe('saveInlineEdit', () => {
	let logged: ReturnType<typeof vi.spyOn>;

	beforeEach(() => {
		db.getUser = () => Promise.resolve({ data: { user: { id: 'u1' } } });
		db.inserts.length = 0;
		db.listeners.length = 0;
		editsStore.set([]);
		logged = vi.spyOn(console, 'error').mockImplementation(() => {});
	});
	afterEach(() => logged.mockRestore());

	it('holds an in-flight row until the insert answers, then the confirmed row', async () => {
		const saving = saveInlineEdit(LIVE, 'title', 'New title', HASH);

		const insert = await sent(1);
		expect(get(editsStore)).toHaveLength(1);
		expect(isInFlight(get(editsStore)[0])).toBe(true);
		expect(get(editsStore)[0]).toMatchObject({
			page_id: LIVE,
			field_id: 'title',
			new_content: 'New title',
			base_hash: HASH
		});
		// The id is chosen here, not by the database, and recorded as this tab's.
		expect(insert.row).toEqual({
			id: expect.stringMatching(/^[0-9a-f-]{36}$/),
			page_id: LIVE,
			field_id: 'title',
			new_content: 'New title',
			base_hash: HASH,
			user_id: 'u1'
		});
		expect(isOwnEdit(insert.row.id as string)).toBe(true);

		insert.answer({ data: stored(insert.row), error: null });
		expect(await saving).toBe(true);
		expect(get(editsStore)).toEqual([stored(insert.row)]);
	});

	it('answers false and takes the in-flight row back when the insert is refused', async () => {
		const saving = saveInlineEdit(LIVE, 'title', 'New title', HASH);
		(await sent(1)).answer({ data: null, error: { message: 'row-level security' } });

		expect(await saving).toBe(false);
		expect(get(editsStore)).toEqual([]);
		expect(logged).toHaveBeenCalledWith('Failed to save edit:', { message: 'row-level security' });
	});

	it('answers false signed out, sends nothing and takes the in-flight row back', async () => {
		db.getUser = () => Promise.resolve({ data: { user: null } });

		expect(await saveInlineEdit(LIVE, 'title', 'New title', HASH)).toBe(false);
		expect(db.inserts).toHaveLength(0);
		expect(get(editsStore)).toEqual([]);
		expect(logged).toHaveBeenCalledWith('Cannot save edit: no authenticated user.');
	});

	it('leaves the same field on another page alone', async () => {
		const elsewhere = {
			...confirmed('e-other', 'title', 'Other page', '2026-01-01'),
			page_id: 'x'
		};
		editsStore.set([elsewhere]);

		const saving = saveInlineEdit(LIVE, 'title', 'New title', HASH);
		const insert = await sent(1);
		expect(get(editsStore)).toContainEqual(elsewhere);
		insert.answer({ data: stored(insert.row), error: null });
		await saving;
		expect(get(editsStore)).toContainEqual(elsewhere);
	});

	describe('the optimistic row beside other rows', () => {
		it('keeps the older confirmed edit in the store while a newer save is in flight', async () => {
			const b = confirmed('e-b', 'title', 'B', '2026-01-01T00:00:00.000Z');
			editsStore.set([b]);

			const saving = saveInlineEdit(LIVE, 'title', 'C', HASH);
			const insert = await sent(1);

			// The database still says B, and so does the store: C is beside it, in flight.
			expect(contents()).toEqual(['title=B', 'title=C']);
			// And B is what the review has recorded, until C is confirmed.
			expect(overlayOn(PAGE, LIVE_PAGES, get(editsStore)).get('title')).toEqual({
				...b,
				path: PAGE
			});

			insert.answer({ data: stored(insert.row), error: null });
			expect(await saving).toBe(true);
			// Both confirmed rows stay; the newest is what readers fold to.
			expect(contents()).toEqual(['title=B', 'title=C']);
			expect(overlayOn(PAGE, LIVE_PAGES, get(editsStore)).get('title')?.new_content).toBe('C');
		});

		it('a refused save leaves the older confirmed edit as it was', async () => {
			const b = confirmed('e-b', 'title', 'B', '2026-01-01T00:00:00.000Z');
			editsStore.set([b]);

			const saving = saveInlineEdit(LIVE, 'title', 'C', HASH);
			(await sent(1)).answer({ data: null, error: { message: 'refused' } });

			expect(await saving).toBe(false);
			expect(get(editsStore)).toEqual([b]);
		});

		it("a failed save takes back its own row and leaves another field's confirmed save", async () => {
			const olderSummary = confirmed('e-s0', 'summary', 'Summary, old', '2026-01-01T00:00:00.000Z');
			editsStore.set([olderSummary]);

			const first = saveInlineEdit(LIVE, 'title', 'Title, new', HASH);
			const titleInsert = await sent(1);
			const second = saveInlineEdit(LIVE, 'summary', 'Summary, new', HASH);
			const summaryInsert = await sent(2);
			summaryInsert.answer({ data: stored(summaryInsert.row), error: null });
			expect(await second).toBe(true);

			titleInsert.answer({ data: null, error: { message: 'timeout' } });
			expect(await first).toBe(false);

			// Only the title's in-flight row is gone. The summary saved meanwhile stays.
			expect(contents()).toEqual(['summary=Summary, old', 'summary=Summary, new']);
			expect(overlayOn(PAGE, LIVE_PAGES, get(editsStore)).get('summary')?.id).toBe(
				summaryInsert.row.id
			);
		});

		it('gives two saves started in the same millisecond rows of their own', async () => {
			const first = saveInlineEdit(LIVE, 'title', 'T', HASH);
			const second = saveInlineEdit(LIVE, 'summary', 'S', HASH);
			await sent(2);
			expect(new Set(get(editsStore).map((e) => e.id)).size).toBe(2);

			db.inserts[0].answer({ data: null, error: { message: 'refused' } });
			db.inserts[1].answer({ data: stored(db.inserts[1].row), error: null });
			await Promise.all([first, second]);
			expect(contents()).toEqual(['summary=S']);
		});

		it('a throw while saving answers false and takes the in-flight row back', async () => {
			const b = confirmed('e-b', 'title', 'B', '2026-01-01T00:00:00.000Z');
			editsStore.set([b]);
			db.getUser = () => Promise.reject(new Error('network down'));

			expect(await saveInlineEdit(LIVE, 'title', 'C', HASH)).toBe(false);
			expect(get(editsStore)).toEqual([b]);
			expect(logged).toHaveBeenCalledWith('Failed to save edit:', expect.any(Error));
		});

		it('a throw from the insert answers false and takes the in-flight row back too', async () => {
			const saving = saveInlineEdit(LIVE, 'title', 'C', HASH);
			(await sent(1)).fail(new Error('fetch failed'));

			expect(await saving).toBe(false);
			expect(get(editsStore)).toEqual([]);
		});

		it('a subscriber that throws on the confirmed row cannot turn a saved edit into a failed one', async () => {
			const b = confirmed('e-b', 'title', 'B', '2026-01-01T00:00:00.000Z');
			editsStore.set([b]);
			const stop = editsStore.subscribe((edits) => {
				if (edits.some((e) => e.new_content === 'C' && !isInFlight(e))) {
					throw new Error('a reader of the store broke');
				}
			});

			const saving = saveInlineEdit(LIVE, 'title', 'C', HASH);
			const insert = await sent(1);
			insert.answer({ data: stored(insert.row), error: null });

			// The database holds the row, so the save is reported as one...
			expect(await saving).toBe(true);
			stop();
			// ...and the store holds it too, confirmed, with nothing taken back.
			expect(get(editsStore)).toEqual([b, stored(insert.row)]);
			expect(logged).toHaveBeenCalledWith(
				'Edit saved; a store subscriber threw:',
				expect.any(Error)
			);
		});

		it("holds the row once when this tab's own realtime echo arrives before the insert answers", async () => {
			const stop = await loadReview();
			const onEditInsert = db.listeners.find(
				(l) => l.filter.table === 'edits' && l.filter.event === 'INSERT'
			);
			expect(onEditInsert).toBeDefined();
			editsStore.set([]);

			const saving = saveInlineEdit(LIVE, 'title', 'C', HASH);
			const insert = await sent(1);
			const row = stored(insert.row);
			onEditInsert?.handle({ new: row });
			insert.answer({ data: row, error: null });
			expect(await saving).toBe(true);

			expect(get(editsStore)).toEqual([row]);

			// And an echo arriving after the answer is still recognised by its id.
			onEditInsert?.handle({ new: row });
			expect(get(editsStore)).toEqual([row]);
			stop();
		});
	});
});
