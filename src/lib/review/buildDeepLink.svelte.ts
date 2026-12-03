import {
	arm,
	initialDeepLink,
	navigated,
	opened,
	shouldOpen,
	urlIsStale,
	type DeepLinkState
} from './buildDeepLink';

/**
 * Build in Karl's deep link, for the review layout: the state of
 * `./buildDeepLink` held in `$state`, so the layout's effects re-run when it moves.
 */
export class BuildDeepLink {
	#state = $state.raw<DeepLinkState>(initialDeepLink());

	/** The rail state is read: opening may go ahead. */
	arm = (): void => {
		this.#state = arm(this.#state);
	};

	/** A navigation finished; `wantsBuild` is whether its URL asks for the view. */
	navigated = (wantsBuild: boolean): void => {
		this.#state = navigated(this.#state, wantsBuild);
	};

	/**
	 * Whether to open Build in Karl now. True at most once per navigation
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
