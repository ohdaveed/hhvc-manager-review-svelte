/**
 * The review load for one mounted page, as a state machine: one load, a
 * teardown that runs once however the timing falls, and Try again only after
 * a failure.
 */
import { afterEach, describe, it, expect, vi } from 'vitest';
import { createReviewLoad, READER_THREW, type ReviewLoadState } from './reviewLoad';

/** A load whose outcome the test decides, one call at a time. */
function harness() {
	const calls: { resolve: (fn: () => void) => void; reject: (err: unknown) => void }[] = [];
	const states: ReviewLoadState[] = [];
	const errors: unknown[] = [];
	const lifecycle = createReviewLoad({
		load: () =>
			new Promise<() => void>((resolve, reject) => {
				calls.push({ resolve, reject });
			}),
		setState: (s) => states.push(s),
		onError: (e) => errors.push(e)
	});
	return { calls, states, errors, lifecycle };
}

const settle = () => new Promise((r) => setTimeout(r, 0));

/** A lifecycle whose `setState` throws the first time it is told `ready`. */
function throwingHarness() {
	const calls: { resolve: (fn: () => void) => void; reject: (err: unknown) => void }[] = [];
	const states: ReviewLoadState[] = [];
	const errors: unknown[] = [];
	const boom = new Error('subscriber threw');
	let thrown = false;
	const lifecycle = createReviewLoad({
		load: () =>
			new Promise<() => void>((resolve, reject) => {
				calls.push({ resolve, reject });
			}),
		setState: (s) => {
			states.push(s);
			if (s === 'ready' && !thrown) {
				thrown = true;
				throw boom;
			}
		},
		onError: (e) => errors.push(e)
	});
	return { calls, states, errors, boom, lifecycle };
}

afterEach(() => {
	vi.restoreAllMocks();
});

describe('createReviewLoad', () => {
	it('goes from the first load to ready and keeps the teardown', async () => {
		const { calls, states, lifecycle } = harness();
		const cleanup = vi.fn();
		const teardown = lifecycle.start();
		expect(calls).toHaveLength(1);
		expect(states).toEqual([]);

		calls[0].resolve(cleanup);
		await settle();
		expect(states).toEqual(['ready']);
		expect(cleanup).not.toHaveBeenCalled();

		teardown();
		expect(cleanup).toHaveBeenCalledTimes(1);
	});

	it('goes to failed when the load rejects, with nothing to tear down', async () => {
		const { calls, states, errors, lifecycle } = harness();
		const teardown = lifecycle.start();
		const boom = new Error('query failed');
		calls[0].reject(boom);
		await settle();
		expect(states).toEqual(['failed']);
		expect(errors).toEqual([boom]);
		expect(() => teardown()).not.toThrow();
	});

	it('runs the teardown the moment a load resolves after the page is gone', async () => {
		const { calls, states, lifecycle } = harness();
		const cleanup = vi.fn();
		const teardown = lifecycle.start();
		teardown();
		expect(cleanup).not.toHaveBeenCalled();

		calls[0].resolve(cleanup);
		await settle();
		expect(cleanup).toHaveBeenCalledTimes(1);
		// Nothing is set on a page that is gone.
		expect(states).toEqual([]);
	});

	it('reports nothing when a load fails after the page is gone', async () => {
		const { calls, states, errors, lifecycle } = harness();
		lifecycle.start()();
		calls[0].reject(new Error('late'));
		await settle();
		expect(states).toEqual([]);
		// Still told why: the warning is for a developer, not for the page.
		expect(errors).toHaveLength(1);
	});

	it('runs the teardown once, however often it is asked', async () => {
		const { calls, lifecycle } = harness();
		const cleanup = vi.fn();
		const teardown = lifecycle.start();
		calls[0].resolve(cleanup);
		await settle();
		teardown();
		teardown();
		lifecycle.teardown();
		expect(cleanup).toHaveBeenCalledTimes(1);
	});

	it('loads once per mount: a second start does not load again', async () => {
		const { calls, lifecycle } = harness();
		const teardown = lifecycle.start();
		expect(lifecycle.start()).toBe(teardown);
		calls[0].resolve(() => {});
		await settle();
		lifecycle.start();
		expect(calls).toHaveLength(1);
	});

	it('does not start a load on a page that is already gone', () => {
		const { calls, lifecycle } = harness();
		lifecycle.teardown();
		lifecycle.start();
		expect(calls).toHaveLength(0);
	});

	it('does not load again once ready, or while the first load is out', async () => {
		const { calls, states, lifecycle } = harness();
		lifecycle.start();
		void lifecycle.retry();
		expect(calls).toHaveLength(1);

		calls[0].resolve(() => {});
		await settle();
		await lifecycle.retry();
		expect(calls).toHaveLength(1);
		expect(states).toEqual(['ready']);
	});

	it('tries again after a failure, and keeps the teardown of the load that worked', async () => {
		const { calls, states, lifecycle } = harness();
		const cleanup = vi.fn();
		const teardown = lifecycle.start();
		calls[0].reject(new Error('first'));
		await settle();

		const retried = lifecycle.retry();
		expect(states).toEqual(['failed', 'retrying']);
		calls[1].resolve(cleanup);
		await retried;
		expect(states).toEqual(['failed', 'retrying', 'ready']);

		teardown();
		expect(cleanup).toHaveBeenCalledTimes(1);
	});

	it('goes back to failed when the retry fails too', async () => {
		const { calls, states, errors, lifecycle } = harness();
		lifecycle.start();
		calls[0].reject(new Error('first'));
		await settle();
		const retried = lifecycle.retry();
		calls[1].reject(new Error('second'));
		await retried;
		expect(states).toEqual(['failed', 'retrying', 'failed']);
		expect(errors).toHaveLength(2);
	});

	it('logs a throw from the ready handler on the first load, and rejects nothing', async () => {
		const logged = vi.spyOn(console, 'error').mockImplementation(() => {});
		const unhandled = vi.fn();
		process.on('unhandledRejection', unhandled);
		try {
			const { calls, states, errors, boom, lifecycle } = throwingHarness();
			const cleanup = vi.fn();
			const teardown = lifecycle.start();
			calls[0].resolve(cleanup);
			await settle();
			await settle();

			expect(unhandled).not.toHaveBeenCalled();
			expect(logged).toHaveBeenCalledTimes(1);
			expect(logged).toHaveBeenCalledWith(READER_THREW, boom);
			// The load worked: its channel is live, so it is not a failed load.
			expect(states).toEqual(['ready']);
			expect(errors).toEqual([]);
			await lifecycle.retry();
			expect(calls).toHaveLength(1);

			expect(cleanup).not.toHaveBeenCalled();
			teardown();
			expect(cleanup).toHaveBeenCalledTimes(1);
		} finally {
			process.off('unhandledRejection', unhandled);
		}
	});

	it('does not call a retry failed because the ready handler threw', async () => {
		const logged = vi.spyOn(console, 'error').mockImplementation(() => {});
		const { calls, states, errors, boom, lifecycle } = throwingHarness();
		const cleanup = vi.fn();
		const teardown = lifecycle.start();
		calls[0].reject(new Error('first'));
		await settle();

		const retried = lifecycle.retry();
		calls[1].resolve(cleanup);
		await expect(retried).resolves.toBeUndefined();

		expect(logged).toHaveBeenCalledTimes(1);
		expect(logged).toHaveBeenCalledWith(READER_THREW, boom);
		expect(states).toEqual(['failed', 'retrying', 'ready']);
		expect(errors).toHaveLength(1);
		await lifecycle.retry();
		expect(calls).toHaveLength(2);

		expect(cleanup).not.toHaveBeenCalled();
		teardown();
		expect(cleanup).toHaveBeenCalledTimes(1);
	});

	it('is not re-entrant: a second Try again joins the retry already out', async () => {
		const { calls, lifecycle } = harness();
		lifecycle.start();
		calls[0].reject(new Error('first'));
		await settle();

		const one = lifecycle.retry();
		const two = lifecycle.retry();
		expect(calls).toHaveLength(2);
		expect(two).toBe(one);
		calls[1].resolve(() => {});
		await one;
	});
});
