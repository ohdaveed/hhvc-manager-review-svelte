import {
	arm,
	initialDeepLink,
	navigated,
	opened,
	shouldOpen,
	urlIsStale,
	type DeepLinkState
} from './walkthroughDeepLink';

/**
 * The walkthrough's deep link, for the review layout: the state of
 * `./walkthroughDeepLink` held in `$state`, so the layout's effects re-run
 * when it moves.
 *
 * The layout owns the router: it calls `navigated` from `afterNavigate`,
 * `arm` at the end of the `onMount` that reads the rail state, opens the
 * walkthrough when `takeOpen` says so, and calls a shallow `goto` when
 * `urlIsStale` does. One per mounted layout.
 */
export class WalkthroughDeepLink {
	#state = $state.raw<DeepLinkState>(initialDeepLink());

	/** The rail state is read: opening may go ahead. */
	arm = (): void => {
		this.#state = arm(this.#state);
	};

	/** A navigation finished; `wantsWalkthrough` is whether its URL asks for the view. */
	navigated = (wantsWalkthrough: boolean): void => {
		this.#state = navigated(this.#state, wantsWalkthrough);
	};

	/**
	 * Whether to open the walkthrough now. True at most once per navigation
	 * that asks: answering yes spends the request.
	 */
	takeOpen(pageExists: boolean): boolean {
		if (!shouldOpen(this.#state, pageExists)) return false;
		this.#state = opened(this.#state);
		return true;
	}

	/** Whether the address bar disagrees with the view and may be corrected. */
	urlIsStale(viewOn: boolean, urlWants: boolean): boolean {
		return urlIsStale(this.#state, viewOn, urlWants);
	}
}
