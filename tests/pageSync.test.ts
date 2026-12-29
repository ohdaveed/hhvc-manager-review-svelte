/**
 * Syncing with the live review: which saved edits have expired (ADR 0001),
 * through `fieldCopy`, and putting saved edits on the mockup, through the page
 * store. Both used to live in effects in the review layout, reachable only by
 * mounting it; they are tested here with plain rows.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { extractCopy } from '../src/lib/corpus/fields';
import type { Edit, ReviewPage } from '#lib/stores/reviewState.ts';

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

const page = pageStore.pages.find((p) => p.id === 'report-rats-or-mice')!;
const paragraph = Object.keys(extractCopy(page as never)).find((k) =>
	/\.(paragraphs|text)\.0$/.test(k)
)!;
const live = [{ id: 'row-1', path: page.id }] as ReviewPage[];
const edit = (over: Partial<Edit> = {}): Edit => ({
	id: 'e1',
	page_id: 'row-1',
	field_id: paragraph,
	new_content: 'Saved wording.',
	created_at: '2026-11-27T00:00:00Z',
	base_hash: 'a-hash-of-some-older-base-copy',
	...over
});

describe('fieldCopy.syncStatus', () => {
	afterEach(() => {
		fieldCopy.stale = {};
		pagesStore.set([]);
		editsStore.set([]);
	});

	it('marks an edit whose base copy has changed as expired', async () => {
		pagesStore.set(live);
		editsStore.set([edit()]);
		await fieldCopy.syncStatus(async () => 'the-base-copy-now');
		expect(fieldCopy.stale[pageFieldKey(page.id, paragraph)]).toBe('expired');
		expect(fieldCopy.statusOf(page.id, paragraph).status).toBe('expired');
	});

	it('drops a slow pass that a newer one has overtaken', async () => {
		// Pass 1 hashes slowly and would mark the field expired; pass 2 starts
		// after it with no edits and finishes first. Pass 1 landing last must not
		// put the stale answer back.
		let release!: () => void;
		const gate = new Promise<void>((r) => (release = r));
		pagesStore.set(live);
		editsStore.set([edit()]);
		const slow = fieldCopy.syncStatus(async () => {
			await gate;
			return 'the-base-copy-now';
		});
		editsStore.set([]);
		await fieldCopy.syncStatus(async () => 'unused');
		release();
		await slow;
		expect(fieldCopy.stale[pageFieldKey(page.id, paragraph)]).toBeUndefined();
	});
});

describe('pageStore.hydrate', () => {
	// Puts the base copy back, so later tests see the corpus text.
	afterEach(() => {
		const base = pageStore.baseCopyOf(page.id, paragraph)!;
		pageStore.hydrate({
			livePages: live,
			edits: [edit({ id: 'reset', new_content: base, created_at: '2099-01-01T00:00:00Z' })],
			editsLoaded: true,
			isOwnEdit: () => true
		});
	});

	it('puts a confirmed saved edit on the mockup', () => {
		const changed = pageStore.hydrate({
			livePages: live,
			edits: [edit()],
			editsLoaded: true,
			isOwnEdit: () => true
		});
		expect(changed).toBe(1);
		expect(extractCopy(page as never)[paragraph]).toBe('Saved wording.');
	});

	/**
	 * The route: save a change, type the field back to what it said, move the
	 * selection (the no-op change is dropped), then retype while the save is
	 * still out. The new change starts under the reviewer's own in-flight row.
	 * Stamped with that row's id it would compare unequal to the field's older
	 * confirmed edit, and be told someone else had saved the field.
	 */
	describe("a change started while the field's own save is out", () => {
		const theirs = edit({
			id: 'theirs',
			user_id: 'another-reviewer',
			new_content: 'Their wording.'
		});
		const saving = edit({
			id: 'temp-mine',
			new_content: 'My wording.',
			created_at: '2026-11-27T00:00:05Z'
		});
		const mine = { ...saving, id: 'mine', user_id: 'me' };
		const hydrate = (edits: Edit[]) =>
			pageStore.hydrate({
				livePages: live,
				edits,
				editsLoaded: true,
				isOwnEdit: (id) => id === 'mine'
			});

		const retypeDuringTheSave = () => {
			hydrate([theirs]);
			pageStore.enterPage(page.id);
			pageStore.select(paragraph);
			pageStore.setChange(page.id, paragraph, 'My wording.');
			hydrate([theirs]);
			// Save is pressed: the optimistic row joins the older confirmed one.
			hydrate([theirs, saving]);
			// Typed back, and the selection moves on: nothing left unsaved.
			pageStore.setChange(page.id, paragraph, 'Their wording.');
			pageStore.select('title');
			expect(pageStore.getChange(page.id, paragraph)).toBeUndefined();
			// Retyped while the insert is still out.
			pageStore.setChange(page.id, paragraph, 'My wording, again.');
			hydrate([theirs, saving]);
		};
		afterEach(() => {
			pageStore.cancelChange(page.id, paragraph);
			pageStore.enterPage(undefined);
		});

		it('is stamped with the newest confirmed edit, not the row in flight', () => {
			retypeDuringTheSave();
			expect(pageStore.getChange(page.id, paragraph)).toMatchObject({
				baseEditId: 'theirs',
				value: 'My wording, again.'
			});
			expect(pageStore.getChange(page.id, paragraph)?.savedElsewhere).toBeFalsy();
		});

		it('is not flagged when the save then lands', () => {
			retypeDuringTheSave();
			hydrate([theirs, mine]);
			expect(pageStore.getChange(page.id, paragraph)?.savedElsewhere).toBeFalsy();
			expect(extractCopy(page as never)[paragraph]).toBe('My wording, again.');
		});

		it('is not flagged when the save then fails', () => {
			retypeDuringTheSave();
			hydrate([theirs]);
			expect(pageStore.getChange(page.id, paragraph)?.savedElsewhere).toBeFalsy();
		});

		it('is still flagged when someone else really does save meanwhile', () => {
			retypeDuringTheSave();
			const later = edit({
				id: 'later',
				user_id: 'another-reviewer',
				new_content: 'Their second wording.',
				created_at: '2026-11-27T00:00:09Z'
			});
			hydrate([theirs, saving, later]);
			expect(pageStore.getChange(page.id, paragraph)?.savedElsewhere).toBe(true);
		});
	});
});
