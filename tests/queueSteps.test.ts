/**
 * `queueSteps` -- stepping through the review's queue, through its own
 * interface. The rules have their own tests (`src/lib/review/queueSteps.test.ts`);
 * these pin what the toolbar and the Build in Karl stepper get from the module
 * as the review's stores emit.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PAGE_GROUPS } from '#lib/landing/groups.ts';
import type { ReviewPage } from '#lib/stores/reviewState.ts';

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

const { pagesStore } = await import('#lib/stores/reviewState.ts');
const { pageStore } = await import('#lib/stores/pageData.svelte.ts');
const { review } = await import('#lib/review/review.svelte.ts');
const { queueSteps } = await import('#lib/review/queueSteps.svelte.ts');

const [a, b, c] = PAGE_GROUPS[0].pages as readonly string[];
const DRAFT = 'draft:9f1c';

const row = (path: string, status: ReviewPage['status'] = 'needs-review'): ReviewPage => ({
	id: `id-${path}`,
	review_id: 'r1',
	path,
	status,
	manager_notes: null,
	page_checks: null
});
const corpus = (...ids: string[]) =>
	ids.map((id) => ({ id, title: `Title of ${id}`, type: 'Information', sections: [] })) as never;

describe('queueSteps', () => {
	beforeEach(() => {
		pageStore.pages = corpus(a, b, c);
		pagesStore.set([]);
	});

	it('steps through corpus order when no review is loaded', () => {
		expect(queueSteps.order).toEqual([a, b, c]);
		expect(queueSteps.around(a)).toEqual({ at: 0, prev: undefined, next: b });
		expect(queueSteps.around(c)).toEqual({ at: 2, prev: b, next: undefined });
	});

	it('steps through the queue order: the rows, then the pages with no row', () => {
		pagesStore.set([row(b), row(a), row(DRAFT)]);
		expect(queueSteps.order).toEqual(review.order);
		expect(queueSteps.order).toEqual([a, b, DRAFT, c]);
		expect(queueSteps.around(b)).toEqual({ at: 1, prev: a, next: DRAFT });
		expect(queueSteps.around(DRAFT)).toEqual({ at: 2, prev: b, next: c });
	});

	it('gives a page outside the queue, or no page, no neighbours', () => {
		pagesStore.set([row(a)]);
		expect(queueSteps.around('retired-page')).toEqual({
			at: -1,
			prev: undefined,
			next: undefined
		});
		expect(queueSteps.around(undefined).at).toBe(-1);
	});

	it('answers with the same order while the store emits and no page joins or leaves', () => {
		pagesStore.set([row(a), row(b)]);
		const order = queueSteps.order;
		const pages = queueSteps.blueprintPages;

		// A decision, a note and a check: each a new store value, as the store
		// writes them. `review.order` is a fresh array every time.
		const emissions: ReviewPage[][] = [
			[row(a, 'approved'), row(b)],
			[{ ...row(a, 'approved'), manager_notes: 'Check the phone number.' }, row(b)],
			[row(a, 'approved'), { ...row(b), page_checks: { links: true } as never }],
			[row(a, 'revise'), row(b, 'blocked')]
		];
		for (const emitted of emissions) {
			const fresh = review.order;
			pagesStore.set(emitted);
			expect(review.order).not.toBe(fresh);
			expect(queueSteps.order).toBe(order);
			expect(queueSteps.blueprintPages).toBe(pages);
		}
	});

	it('takes a new order when a page joins or leaves the queue', () => {
		pagesStore.set([row(a), row(b)]);
		const order = queueSteps.order;
		const pages = queueSteps.blueprintPages;

		pagesStore.set([row(a), row(b), row(DRAFT)]);
		expect(queueSteps.order).not.toBe(order);
		expect(queueSteps.order).toEqual([a, b, DRAFT, c]);

		pageStore.pages = corpus(a, b);
		expect(queueSteps.order).toEqual([a, b, DRAFT]);
		expect(queueSteps.blueprintPages).not.toBe(pages);
		expect(queueSteps.blueprintPages.map((p) => p.path)).toEqual([a, b]);
	});

	it('does not move previous / next when a decision is recorded', () => {
		pagesStore.set([row(a), row(b), row(c)]);
		const before = queueSteps.around(a);
		pagesStore.set([row(a, 'approved'), row(b), row(c)]);
		expect(queueSteps.around(a)).toEqual(before);
		expect(queueSteps.around(a).next).toBe(b);
	});

	it('leaves drafts out of the Build in Karl stepper', () => {
		pagesStore.set([row(a), row(DRAFT), row(b)]);
		expect(queueSteps.blueprintPages).toEqual([
			{ path: a, title: `Title of ${a}`, section: PAGE_GROUPS[0].heading, n: 1, of: 3 },
			{ path: b, title: `Title of ${b}`, section: PAGE_GROUPS[0].heading, n: 2, of: 3 },
			{ path: c, title: `Title of ${c}`, section: PAGE_GROUPS[0].heading, n: 3, of: 3 }
		]);
		expect(queueSteps.aroundInBlueprint(DRAFT)).toEqual({
			at: -1,
			prev: undefined,
			next: undefined
		});
		const step = queueSteps.aroundInBlueprint(b);
		expect(step.prev?.path).toBe(a);
		expect(step.next?.path).toBe(c);
	});
});
