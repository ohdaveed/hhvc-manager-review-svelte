/**
 * Syncing with the live review: which saved edits have expired (ADR 0001),
 * through `fieldCopy`, and putting saved edits on the mockup, through the page
 * store. Both used to live in effects in the review layout, reachable only by
 * mounting it; they are tested here with plain rows.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { extractCopy } from '../src/lib/corpus/fields';
import type { Edit, ReviewPage } from '$lib/stores/reviewState';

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
const { pageFieldKey } = await import('$lib/review/fieldCopy');

const page = pageStore.pages.find((p) => p.id === 'report-rats-or-mice')!;
const paragraph = Object.keys(extractCopy(page as never)).find((k) => /\.paragraphs\.0$/.test(k))!;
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
});
