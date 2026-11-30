/**
 * `saveInlineEdit` when a store subscriber throws on the CONFIRMED row: the
 * edit is in the database, so the save answers true and the row stays.
 *
 * THIS FILE HOLDS ONE TEST, AND MUST. A Svelte store subscriber that throws
 * leaves `svelte/store`'s module-wide subscriber queue non-empty, and `set`
 * only drains that queue when it starts empty -- so from the throw onwards
 * every `set` on EVERY store in this module instance updates its value and
 * notifies nobody. A second test here would run against stores that have gone
 * silent, and pass or fail for that reason alone. Vitest gives each spec file
 * its own module instance, which is the only isolation there is.
 */
import { it, expect, vi, afterEach } from 'vitest';
import { get } from 'svelte/store';

type Answer = { data: unknown; error: unknown };
const db = vi.hoisted(() => ({
	inserts: [] as { row: Record<string, unknown>; answer: (a: Answer) => void }[]
}));

vi.mock('#lib/supabase.ts', () => ({
	ensureDevSession: async () => {},
	supabase: {
		auth: { getUser: async () => ({ data: { user: { id: 'u1' } } }) },
		from: () => ({
			insert: (row: Record<string, unknown>) => ({
				select: () => ({
					single: () => new Promise<Answer>((answer) => db.inserts.push({ row, answer }))
				})
			})
		})
	}
}));

const { saveInlineEdit, editsStore } = await import('#lib/stores/reviewState.ts');
const { isInFlight } = await import('#lib/corpus/overlay.ts');

const older = {
	id: 'e-b',
	page_id: 'live-1',
	field_id: 'title',
	new_content: 'B',
	created_at: '2026-01-01T00:00:00.000Z'
};

const logged = vi.spyOn(console, 'error').mockImplementation(() => {});
afterEach(() => logged.mockRestore());

it('a subscriber that throws on the confirmed row cannot turn a saved edit into a failed one', async () => {
	editsStore.set([older]);
	const stop = editsStore.subscribe((edits) => {
		if (edits.some((e) => e.new_content === 'C' && !isInFlight(e))) {
			throw new Error('a reader of the store broke');
		}
	});

	const saving = saveInlineEdit('live-1', 'title', 'C', 'a'.repeat(64));
	await vi.waitFor(() => expect(db.inserts).toHaveLength(1));
	const row = { ...db.inserts[0].row, created_at: '2099-01-01T00:00:00.000Z' };
	db.inserts[0].answer({ data: row, error: null });

	// The database holds the row, so the save is reported as one...
	expect(await saving).toBe(true);
	stop();
	// ...and the store's value holds it too, confirmed, with nothing taken back.
	expect(get(editsStore)).toEqual([older, row]);
	expect(logged).toHaveBeenCalledWith('Edit saved; a store subscriber threw:', expect.any(Error));
});
