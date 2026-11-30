import { loadReview } from '#lib/stores/reviewState.ts';
import { createReviewLoad, type ReviewLoadLifecycle, type ReviewLoadState } from './reviewLoad';

/**
 * The review load for one mounted page, for components: the review layout and
 * the landing page each make one in their script and read `state`.
 *
 * The rules are `createReviewLoad` in `./reviewLoad`, tested there. This wires
 * them to `loadReview` and keeps the state in `$state`. One load per mount,
 * and Try again only after a failure -- see that module for why it must stay
 * that way.
 *
 * `state` starts at `loading`, before `start` is called, so a page that waits
 * (the landing page loads only once signed in) shows the same thing while it
 * waits. `retrying` is separate from `loading` because the two pages differ:
 * the queue goes back to its loading line, while the landing page keeps its
 * failed card up with the button reading "Trying…".
 *
 * `warning` prefixes the console line a failed load leaves. `warn`, not
 * `error`: it stays visible to a developer, and the e2e console gate fails on
 * `console.error` only.
 */
export class ReviewLoad {
	#state = $state<ReviewLoadState>('loading');
	readonly #lifecycle: ReviewLoadLifecycle;

	constructor(warning: string) {
		this.#lifecycle = createReviewLoad({
			load: loadReview,
			setState: (state) => (this.#state = state),
			onError: (err) => console.warn(warning, err)
		});
	}

	get state(): ReviewLoadState {
		return this.#state;
	}

	/** The first load. Returns the teardown, so it can end an `onMount`. */
	start = (): (() => void) => this.#lifecycle.start();

	/** Loads again after a failure; resolves when that load settles. */
	retry = (): Promise<void> => this.#lifecycle.retry();

	/** Lets go of the review's channels, whether or not the load has resolved. */
	teardown = (): void => this.#lifecycle.teardown();
}
