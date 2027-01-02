/**
 * Every write to `pagesStore` and `editsStore` REPLACES the array.
 *
 * `fieldCopy` folds the review once and keeps the fold for as long as the two
 * store values are the same objects (`#lib/review/fieldCopy.svelte.ts`). A writer
 * that pushed onto the array, or changed a row in place, would leave the
 * identity as it was and every reader answering from a stale fold, with no
 * error anywhere. Each writer that can be driven from here is walked: the value
 * it leaves must be a new array, and the one before must be untouched -- it is
 * frozen first, rows included, so a mutation throws rather than passing.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { get, type Writable } from 'svelte/store';

type Answer = { data: unknown; error: unknown };
const db = vi.hoisted(() => ({
	/** What the next `pages` update answers. */
	updatePage: vi.fn<() => Promise<{ error: unknown }>>(),
	inserts: [] as { row: Record<string, unknown>; answer: (a: Answer) => void }[],
	listeners: [] as {
		filter: { event: string; table: string };
		handle: (payload: { new: Record<string, unknown> }) => void;
	}[]
}));

vi.mock('#lib/supabase.ts', () => {
	const rows: Record<string, unknown[]> = {
		reviews: [{ id: 'r1' }],
		pages: [
			{ id: 'live-1', review_id: 'r1', path: 'page-a', status: 'needs-review', manager_notes: null }
		],
		latest_edits: [
			{
				id: 'e0',
				page_id: 'live-1',
				field_id: 'title',
				new_content: 'Loaded',
				created_at: '2026-01-01'
			}
		]
	};
	const query = (table: string) => {
		const self: Record<string, unknown> = {
			then: (resolve: (v: unknown) => void) =>
				// A fresh array per query, as a real response is.
				resolve({ data: structuredClone(rows[table] ?? []), error: null }),
			update: () => ({ eq: db.updatePage }),
			insert: (row: Record<string, unknown>) => ({
				select: () => ({
					single: () => new Promise<Answer>((answer) => db.inserts.push({ row, answer }))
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
			auth: { getUser: async () => ({ data: { user: { id: 'u1' } } }) },
			from: query,
			channel: () => channel,
			removeChannel: () => {}
		}
	};
});

const { pagesStore, editsStore, loadReview, saveInlineEdit, updatePageStatus, updatePageNotes } =
	await import('#lib/stores/reviewState.ts');

/**
 * Freezes the store's value, rows and all, runs `write`, and checks the store
 * now holds a different array. Resolves with whatever `write` did.
 */
async function replaces<T extends object, R>(store: Writable<T[]>, write: () => R): Promise<R> {
	const before = get(store);
	before.forEach((row) => Object.freeze(row));
	Object.freeze(before);
	const result = await write();
	expect(get(store)).not.toBe(before);
	return result;
}

const realtime = (table: string, event: string) => {
	const listener = db.listeners.find((l) => l.filter.table === table && l.filter.event === event);
	if (!listener) throw new Error(`no ${event} listener on ${table}`);
	return listener.handle;
};

describe('every writer replaces the store value', () => {
	let stop: () => void;
	let logged: ReturnType<typeof vi.spyOn>;
	beforeEach(async () => {
		db.updatePage.mockReset().mockResolvedValue({ error: null });
		db.inserts.length = 0;
		db.listeners.length = 0;
		logged = vi.spyOn(console, 'error').mockImplementation(() => {});
		pagesStore.set([]);
		editsStore.set([]);
		stop = await loadReview();
	});
	afterEach(() => {
		stop();
		logged.mockRestore();
	});

	it('loading the review', async () => {
		stop();
		await replaces(pagesStore, () => replaces(editsStore, async () => (stop = await loadReview())));
	});

	it('a decision, and its rollback', async () => {
		expect(await replaces(pagesStore, () => updatePageStatus('live-1', 'approved'))).toBe(true);
		expect(get(pagesStore)[0].status).toBe('approved');

		db.updatePage.mockResolvedValueOnce({ error: { message: 'refused' } });
		// Two writes: the optimistic one, then the rollback to the array before it.
		const before = get(pagesStore);
		const seen: unknown[] = [];
		const unsubscribe = pagesStore.subscribe((value) => seen.push(value));
		expect(await updatePageStatus('live-1', 'blocked')).toBe(false);
		unsubscribe();
		expect(seen).toHaveLength(3);
		expect(seen[1]).not.toBe(before);
		// Rolled back by putting the earlier array back, not by editing the new one.
		expect(seen[2]).toBe(before);
		expect(get(pagesStore)[0].status).toBe('approved');
	});

	it('notes, and their rollback', async () => {
		expect(
			await replaces(pagesStore, () => updatePageNotes('live-1', 'Check the phone number.'))
		).toBe(true);
		db.updatePage.mockResolvedValueOnce({ error: { message: 'refused' } });
		const seen: unknown[] = [];
		const unsubscribe = pagesStore.subscribe((value) => seen.push(value));
		expect(await updatePageNotes('live-1', 'Not saved.')).toBe(false);
		unsubscribe();
		expect(seen).toHaveLength(3);
		expect(seen[1]).not.toBe(seen[0]);
		expect(seen[2]).not.toBe(seen[1]);
		expect(seen[2]).toEqual(seen[0]);
	});

	it('keeps an accepted approval when a pending note save is refused', async () => {
		await updatePageNotes('live-1', 'Saved note');
		const refusal = Promise.withResolvers<{ status: number; error: unknown }>();
		db.updatePage.mockReturnValueOnce(refusal.promise);
		const save = updatePageNotes('live-1', 'Unsaved note');
		expect(get(pagesStore)[0].manager_notes).toBe('Unsaved note');
		expect(await updatePageStatus('live-1', 'approved')).toBe(true);
		expect(get(pagesStore)[0].status).toBe('approved');

		refusal.resolve({ status: 403, error: { code: '42501', message: 'permission denied' } });
		expect(await save).toBe(false);
		expect(get(pagesStore)[0]).toMatchObject({ status: 'approved', manager_notes: 'Saved note' });
	});

	it('keeps newer realtime notes when an earlier save fails', async () => {
		db.updatePage.mockResolvedValueOnce({ error: { message: 'refused' } });
		const save = updatePageNotes('live-1', 'Rejected');
		realtime('pages', 'UPDATE')({ new: { id: 'live-1', manager_notes: 'Newer' } });
		expect(await save).toBe(false);
		expect(get(pagesStore)[0].manager_notes).toBe('Newer');
	});

	it('sends one note save at a time, so an older one cannot land last', async () => {
		const first = Promise.withResolvers<{ error: unknown }>();
		db.updatePage.mockReturnValueOnce(first.promise);
		const older = updatePageNotes('live-1', 'Older');
		const newer = updatePageNotes('live-1', 'Newer');
		expect(get(pagesStore)[0].manager_notes).toBe('Newer');
		await new Promise((r) => setTimeout(r));
		expect(db.updatePage).toHaveBeenCalledTimes(1);

		first.resolve({ error: null });
		expect(await older).toBe(true);
		expect(await newer).toBe(true);
		expect(db.updatePage).toHaveBeenCalledTimes(2);
		expect(get(pagesStore)[0].manager_notes).toBe('Newer');
	});

	it('goes back to the last saved note when two overlapping saves both fail', async () => {
		await updatePageNotes('live-1', 'Saved note');
		db.updatePage.mockResolvedValue({ error: { message: 'refused' } });
		const results = await Promise.all([
			updatePageNotes('live-1', 'First try'),
			updatePageNotes('live-1', 'Second try')
		]);
		expect(results).toEqual([false, false]);
		expect(get(pagesStore)[0].manager_notes).toBe('Saved note');
	});

	it('a realtime page update and a realtime page insert', async () => {
		await replaces(pagesStore, () =>
			realtime('pages', 'UPDATE')({ new: { id: 'live-1', status: 'revise' } })
		);
		expect(get(pagesStore)[0].status).toBe('revise');
		await replaces(pagesStore, () =>
			realtime('pages', 'INSERT')({ new: { id: 'live-2', review_id: 'r1', path: 'page-b' } })
		);
		expect(get(pagesStore)).toHaveLength(2);
	});

	it('a realtime edit insert', async () => {
		await replaces(editsStore, () =>
			realtime(
				'edits',
				'INSERT'
			)({
				new: { id: 'e1', page_id: 'live-1', field_id: 'title', new_content: 'Theirs' }
			})
		);
		expect(get(editsStore)).toHaveLength(2);
	});

	it('a save: the optimistic row, then the confirmed one', async () => {
		const saving = await replaces(editsStore, () => {
			const pending = saveInlineEdit('live-1', 'title', 'Mine', 'a'.repeat(64));
			return { pending };
		});
		await vi.waitFor(() => expect(db.inserts).toHaveLength(1));
		const insert = db.inserts[0];
		await replaces(editsStore, async () => {
			insert.answer({ data: { ...insert.row, created_at: '2099-01-01' }, error: null });
			expect(await saving.pending).toBe(true);
		});
	});

	it('a save that is refused: the optimistic row, then its removal', async () => {
		const saving = await replaces(editsStore, () => ({
			pending: saveInlineEdit('live-1', 'title', 'Mine', 'a'.repeat(64))
		}));
		await vi.waitFor(() => expect(db.inserts).toHaveLength(1));
		await replaces(editsStore, async () => {
			db.inserts[0].answer({ data: null, error: { message: 'refused' } });
			expect(await saving.pending).toBe(false);
		});
		expect(get(editsStore)).toHaveLength(1);
	});
});
