/**
 * The review layout starts a `fieldCopy.syncStatus` pass from an effect and
 * hands it nothing: the pass has to read both review stores itself, before its
 * first `await`, for the effect to re-run when a save or a decision arrives.
 * No e2e test covers expiry, so the tracking is pinned here.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { flushSync } from 'svelte';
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

const page = pageStore.pages.find((p) => p.id === 'report-rats-or-mice')!;
const paragraph = Object.keys(extractCopy(page as never)).find((k) =>
	/\.(paragraphs|text)\.0$/.test(k)
)!;
const live = [{ id: 'row-1', path: page.id }] as ReviewPage[];
const expiredEdit: Edit = {
	id: 'e1',
	page_id: 'row-1',
	field_id: paragraph,
	new_content: 'Saved wording.',
	created_at: '2026-11-27T00:00:00Z',
	base_hash: 'a-hash-of-some-older-base-copy'
};

describe('an effect that starts a syncStatus pass', () => {
	afterEach(() => {
		fieldCopy.stale = {};
		pagesStore.set([]);
		editsStore.set([]);
	});

	it('re-runs when either review store changes, and not when its own answer lands', async () => {
		const passes: Promise<void>[] = [];
		const stop = $effect.root(() => {
			$effect(() => {
				passes.push(fieldCopy.syncStatus(async () => 'the-base-copy-now'));
			});
		});
		flushSync();
		expect(passes).toHaveLength(1);

		pagesStore.set(live);
		flushSync();
		expect(passes).toHaveLength(2);

		editsStore.set([expiredEdit]);
		flushSync();
		expect(passes).toHaveLength(3);

		await Promise.all(passes);
		expect(fieldCopy.statusOf(page.id, paragraph).status).toBe('expired');

		// The pass wrote the flags it is the source of; that must not start another.
		flushSync();
		expect(passes).toHaveLength(3);
		stop();
	});
});
