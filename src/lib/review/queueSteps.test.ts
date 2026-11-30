/**
 * Queue stepping, as rules: where a page sits, what is either side of it,
 * the held order, and the Build in Karl page list.
 */
import { describe, it, expect } from 'vitest';
import { PAGE_GROUPS } from '#lib/landing/groups.ts';
import { blueprintSteps, heldOrder, queueMembership, stepAround } from './queueSteps';

const id = (s: string) => s;

describe('stepAround', () => {
	const order = ['a', 'b', 'c'];

	it('gives the row above and the row below', () => {
		expect(stepAround(order, 'b', id)).toEqual({ at: 1, prev: 'a', next: 'c' });
	});

	it('has nothing before the first page', () => {
		expect(stepAround(order, 'a', id)).toEqual({ at: 0, prev: undefined, next: 'b' });
	});

	it('has nothing after the last page', () => {
		expect(stepAround(order, 'c', id)).toEqual({ at: 2, prev: 'b', next: undefined });
	});

	it('gives a page that is not in the order no neighbours', () => {
		expect(stepAround(order, 'retired', id)).toEqual({ at: -1, prev: undefined, next: undefined });
	});

	it('gives no page at all no neighbours', () => {
		expect(stepAround(order, undefined, id)).toEqual({ at: -1, prev: undefined, next: undefined });
	});

	it('steps onto and off a draft page in the queue order', () => {
		const withDraft = ['a', 'draft:9f1c', 'b'];
		expect(stepAround(withDraft, 'draft:9f1c', id)).toEqual({ at: 1, prev: 'a', next: 'b' });
		expect(stepAround(withDraft, 'a', id).next).toBe('draft:9f1c');
	});

	it('has no neighbours in an empty order', () => {
		expect(stepAround([], 'a', id)).toEqual({ at: -1, prev: undefined, next: undefined });
	});

	it('steps a list of records by the id it is told to read', () => {
		const pages = [{ path: 'a' }, { path: 'b' }];
		expect(stepAround(pages, 'b', (p) => p.path)).toEqual({
			at: 1,
			prev: pages[0],
			next: undefined
		});
	});
});

describe('heldOrder', () => {
	const rows = ['a', 'b'];
	const unreviewed = ['c'];

	it('answers with the same array while the membership is unchanged', () => {
		const hold = heldOrder();
		const first = hold(queueMembership(rows, unreviewed), ['a', 'b', 'c']);
		// What `review.order` does on every store emission: equal contents, new array.
		for (let i = 0; i < 5; i++) {
			expect(hold(queueMembership([...rows], [...unreviewed]), ['a', 'b', 'c'])).toBe(first);
		}
	});

	it('takes the new order when a page joins or leaves', () => {
		const hold = heldOrder();
		const first = hold(queueMembership(rows, unreviewed), ['a', 'b', 'c']);
		const grown = hold(queueMembership([...rows, 'c'], []), ['a', 'b', 'c']);
		expect(grown).not.toBe(first);
		const shrunk = hold(queueMembership(['a'], []), ['a']);
		expect(shrunk).toEqual(['a']);
	});

	it('does not move previous / next when a decision would reorder the queue', () => {
		// An order that follows status, as the queue's once did: decided rows sink.
		const statusOrder = (status: Record<string, string>) =>
			['a', 'b', 'c'].sort(
				(x, y) =>
					Number(status[x] !== 'needs-review') - Number(status[y] !== 'needs-review') ||
					x.localeCompare(y)
			);
		const hold = heldOrder();
		const membership = queueMembership(['a', 'b', 'c'], []);
		const before = hold(
			membership,
			statusOrder({ a: 'needs-review', b: 'needs-review', c: 'needs-review' })
		);
		expect(stepAround(before, 'a', id).next).toBe('b');

		// The reviewer approves `a`. Computed fresh, `a` is now last, with no Next.
		const fresh = statusOrder({ a: 'approved', b: 'needs-review', c: 'needs-review' });
		expect(stepAround(fresh, 'a', id).next).toBeUndefined();

		const after = hold(membership, fresh);
		expect(after).toBe(before);
		expect(stepAround(after, 'a', id)).toEqual({ at: 0, prev: undefined, next: 'b' });
	});

	it('keeps rows apart from unreviewed pages in the membership', () => {
		expect(queueMembership(['a', 'b'], [])).not.toBe(queueMembership(['a'], ['b']));
	});

	it('lets a drag move Previous / Next: a new saved order is a new membership', () => {
		// Found in the browser: with the order held on rows alone, dragging a row
		// redrew the sidebar while Previous / Next kept the old order.
		const hold = heldOrder();
		const rows = ['a', 'b'];
		const first = hold(queueMembership(rows, [], null), ['a', 'b']);
		const dragged = hold(queueMembership(rows, [], { report: ['b', 'a'] }), ['b', 'a']);
		expect(dragged).not.toBe(first);
		expect(stepAround(dragged, 'a', id)).toEqual({ at: 1, prev: 'b', next: undefined });
		// The same saved order again (a decision, a note) still holds it.
		expect(hold(queueMembership(rows, [], { report: ['b', 'a'] }), ['b', 'a'])).toBe(dragged);
	});
});

describe('blueprintSteps', () => {
	const [first] = PAGE_GROUPS;
	const [p1, p2] = first.pages as readonly string[];
	const titleOf = (path: string) => `Title of ${path}`;

	it('names each page by its section and its place in it', () => {
		expect(blueprintSteps([p1, p2], titleOf)).toEqual([
			{ path: p1, title: `Title of ${p1}`, section: first.heading, n: 1, of: 2 },
			{ path: p2, title: `Title of ${p2}`, section: first.heading, n: 2, of: 2 }
		]);
	});

	it('leaves draft pages out, so the stepper cannot land on one', () => {
		const steps = blueprintSteps([p1, 'draft:9f1c', p2], titleOf);
		expect(steps.map((s) => s.path)).toEqual([p1, p2]);
		expect(stepAround(steps, 'draft:9f1c', (s) => s.path).at).toBe(-1);
		expect(stepAround(steps, p1, (s) => s.path).next?.path).toBe(p2);
	});

	it('lists a page no group claims under Other pages', () => {
		expect(blueprintSteps(['not-in-any-group'], titleOf)).toEqual([
			{
				path: 'not-in-any-group',
				title: 'Title of not-in-any-group',
				section: 'Other pages',
				n: 1,
				of: 1
			}
		]);
	});

	it('is empty for an empty order', () => {
		expect(blueprintSteps([], titleOf)).toEqual([]);
	});
});
