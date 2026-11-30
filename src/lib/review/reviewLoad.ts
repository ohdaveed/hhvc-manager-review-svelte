/**
 * Loading the review for one mounted page, and letting go of it again. The
 * rules, pure; `reviewLoad.svelte.ts` wires them to `loadReview`.
 *
 * Not the auth session (`#lib/stores/session.svelte.ts`): this is the fetch of
 * the review's rows and edits plus the realtime channels `loadReview` opens,
 * which have to be closed when the page that asked for them goes away.
 *
 * **One load per mount.** `start` runs the load once and is a no-op after
 * that. `loadReview` REPLACES the edits store wholesale, so a second load
 * while a save is in flight can drop the row that save is about to confirm.
 * The only way to load again is `retry`, and only from `failed`: a failed load
 * returned no teardown and left nothing subscribed, and Try again is the
 * reviewer asking. It is not re-entrant -- a `retry` while one is out returns
 * the load already running -- and nothing here retries on its own. Do not add
 * a way to reload a review that is `ready`.
 *
 * The guard is PER MOUNT, not per session. `pagesStore` and `editsStore` are
 * module singletons and every mount (the review layout, the landing page)
 * still calls `loadReview`, so navigating between the two while a save is in
 * flight can still drop the confirmed row until the realtime echo or a reload
 * restores it.
 *
 * An empty review means three different things -- still loading, the load
 * failed, or a review with no pages -- so the state is kept apart from the
 * rows: `loading` -> `ready` | `failed`, and `failed` -> `retrying` -> `ready`
 * | `failed`. `retrying` is its own state because the two pages that load a
 * review show it differently (see `ReviewLoad`).
 */
export type ReviewLoadState = 'loading' | 'ready' | 'failed' | 'retrying';

export interface ReviewLoadDeps {
	/** Resolves with the teardown; rejects when the load failed and left nothing to tear down. */
	load: () => Promise<() => void>;
	/** Told every state change. Never called after `teardown`. */
	setState: (state: ReviewLoadState) => void;
	/** Told why a load failed. */
	onError: (err: unknown) => void;
}

export interface ReviewLoadLifecycle {
	/** The first load. Returns `teardown`, so it can be an `onMount` body. */
	start: () => () => void;
	/** Loads again after a failure; a no-op in any other state. */
	retry: () => Promise<void>;
	/**
	 * Lets go: runs the load's teardown, once. If the load has not resolved yet
	 * -- a slow round trip plus quick navigation -- the teardown runs the moment
	 * it does, or the channel would install after the page is gone with nothing
	 * left to remove it, and a remount would stack a second one.
	 */
	teardown: () => void;
}

/** Prefixes the console line left when the load worked and something reading its state threw. */
export const READER_THREW = 'Review loaded; a reader of its state threw:';

export function createReviewLoad(deps: ReviewLoadDeps): ReviewLoadLifecycle {
	let state: ReviewLoadState = 'loading';
	let started = false;
	let disposed = false;
	let cleanup: (() => void) | undefined;
	let pending: Promise<void> | undefined;

	const set = (next: ReviewLoadState) => {
		state = next;
		if (!disposed) deps.setState(next);
	};

	const run = () => {
		// Two arguments to one `then`, not `then().catch()`: only a rejected LOAD is
		// a failed load. A throw from the success handler -- after the teardown is
		// stored and the channel is live -- must not reach the failure handler,
		// which would report `failed` over a live channel and let Try again load a
		// second time. It is caught and logged instead, so the promise still
		// resolves: `start` discards it, and a rejection there would be unhandled.
		// `console.error`, not `onError`: the load did not fail, and this is a bug
		// the e2e console gate should stop on.
		const settled = deps
			.load()
			.then(
				(fn) => {
					try {
						if (disposed) fn();
						else cleanup = fn;
						set('ready');
					} catch (err) {
						console.error(READER_THREW, err);
					}
				},
				(err: unknown) => {
					// A rejection means the load returned no teardown, so there is none to
					// store and nothing believed subscribed.
					deps.onError(err);
					set('failed');
				}
			)
			.finally(() => {
				pending = undefined;
			});
		pending = settled;
		return settled;
	};

	const teardown = () => {
		if (disposed) return;
		disposed = true;
		cleanup?.();
		cleanup = undefined;
	};

	return {
		start() {
			if (!started && !disposed) {
				started = true;
				run();
			}
			return teardown;
		},
		retry() {
			if (pending) return pending;
			if (state !== 'failed' || disposed) return Promise.resolve();
			set('retrying');
			return run();
		},
		teardown
	};
}
