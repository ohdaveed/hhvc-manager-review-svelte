/**
 * `fieldCopy` folds the review's edits once per change to a review store, and
 * every answer is a lookup in that fold.
 *
 * The mockup asks about every edit target on the page. When each answer sorted
 * the edits itself, and read the unsaved changes on the way, one keystroke in
 * one field re-sorted the whole store once per target: 150 folds for 150
 * targets, measured on 400 edits before the fold was kept. These pin the count.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { flushSync } from 'svelte';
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

const folds = vi.hoisted(() => ({ count: 0 }));
vi.mock('../src/lib/review/fieldCopy', async (original) => {
	const actual = await original<typeof import('../src/lib/review/fieldCopy')>();
	return {
		...actual,
		foldReview: (...args: Parameters<typeof actual.foldReview>) => {
			folds.count++;
			return actual.foldReview(...args);
		}
	};
});

const { pageStore } = await import('#lib/stores/pageData.svelte.ts');
const { editsStore, pagesStore } = await import('#lib/stores/reviewState.ts');
const { fieldCopy } = await import('#lib/review/fieldCopy.svelte.ts');

const TARGETS = 150;
const page = pageStore.pages.find((p) => p.id === 'report-rats-or-mice')!;
const live = [{ id: 'row-1', path: page.id }] as ReviewPage[];
const fieldOf = (i: number) => `sections.s${i}.heading`;
const edits = (n: number): Edit[] =>
	Array.from({ length: n }, (_, i) => ({
		id: `e${String(i).padStart(4, '0')}`,
		page_id: 'row-1',
		field_id: fieldOf(i % TARGETS),
		new_content: `Saved ${i}`,
		created_at: `2026-11-27T00:00:00.${String(i).padStart(3, '0')}Z`
	}));

describe('fieldCopy folds once per store change', () => {
	beforeEach(() => {
		pagesStore.set(live);
		editsStore.set(edits(400));
		folds.count = 0;
	});
	afterEach(() => {
		pageStore.cancelChange(page.id, 'title');
		fieldCopy.stale = {};
		pagesStore.set([]);
		editsStore.set([]);
	});

	it('answers any number of questions from one fold', () => {
		for (let i = 0; i < TARGETS; i++) {
			expect(fieldCopy.statusOf(page.id, fieldOf(i)).status).toBe('current');
			expect(fieldCopy.staleStatusOf(page.id, fieldOf(i))).toBeUndefined();
		}
		expect(fieldCopy.savedEditsOn(page.id).size).toBe(TARGETS);
		fieldCopy.recordedPage(page.id);
		fieldCopy.reviewRecord(page.id);
		fieldCopy.staleEditsOn(page.id);

		expect(folds.count).toBe(1);
	});

	it('folds again when a review store changes, once', () => {
		fieldCopy.savedEditsOn(page.id);
		editsStore.set(edits(401));
		for (let i = 0; i < TARGETS; i++) fieldCopy.statusOf(page.id, fieldOf(i));
		expect(folds.count).toBe(2);
		expect(fieldCopy.statusOf(page.id, fieldOf(400 % TARGETS)).edit?.new_content).toBe('Saved 400');
	});

	it('a keystroke in one field folds nothing and leaves every edit target standing', () => {
		let reads = 0;
		const stop = $effect.root(() => {
			for (let i = 0; i < TARGETS; i++) {
				$effect(() => {
					reads++;
					fieldCopy.staleStatusOf(page.id, fieldOf(i));
				});
			}
		});
		flushSync();
		expect(reads).toBe(TARGETS);
		expect(folds.count).toBe(1);

		pageStore.setChange(page.id, 'title', 'Typed');
		flushSync();
		pageStore.setChange(page.id, 'title', 'Typed more');
		flushSync();

		expect(folds.count).toBe(1);
		expect(reads).toBe(TARGETS);
		stop();
	});

	it('a save arriving re-reads every edit target from one new fold', () => {
		let reads = 0;
		const stop = $effect.root(() => {
			for (let i = 0; i < TARGETS; i++) {
				$effect(() => {
					reads++;
					fieldCopy.staleStatusOf(page.id, fieldOf(i));
				});
			}
		});
		flushSync();
		editsStore.set(edits(401));
		flushSync();

		expect(reads).toBe(TARGETS * 2);
		expect(folds.count).toBe(2);
		stop();
	});

	it('marks an edit target from the flags, and only where a saved edit still stands', async () => {
		editsStore.set([{ ...edits(1)[0], base_hash: 'h:an older base' }]);
		await fieldCopy.syncStatus(async (text) => `h:${text}`);
		// `sections.s0.heading` is not a field of this page, so its edit is orphaned.
		expect(fieldCopy.staleStatusOf(page.id, fieldOf(0))).toBe('orphaned');
		expect(fieldCopy.staleStatusOf(undefined, fieldOf(0))).toBeUndefined();

		// The flags are from the last pass; with the edit gone they describe nothing.
		editsStore.set([]);
		expect(fieldCopy.staleStatusOf(page.id, fieldOf(0))).toBeUndefined();
	});
});
