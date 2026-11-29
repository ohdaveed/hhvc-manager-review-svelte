/**
 * The walkthrough's deep link (`?view=walkthrough`), as a state machine. The
 * rules, pure; `walkthroughDeepLink.svelte.ts` holds the state in runes, and
 * the review layout feeds it the router's events and acts on its answers.
 *
 * Two directions:
 *
 * - **URL -> view.** A navigation that arrives with the parameter opens the
 *   walkthrough, once. It is held as `pending` until the page exists, because
 *   a draft route renders before its draft has loaded.
 * - **view -> URL.** Entering the walkthrough adds the parameter, so the
 *   address bar can be bookmarked or sent; leaving strips it. Only once the
 *   router is ready (`urlIsStale`).
 *
 * Opening also waits to be `armed`. `enterWalkthrough` captures the rail state
 * to restore on exit, so the layout arms the link in the same `onMount` that
 * reads that state from `localStorage`, after the read. That used to be an
 * ordering rule between two registrations in the layout's script (the router
 * hook had to be registered after the `onMount`); here a navigation that
 * arrives first simply waits, so the order no longer matters.
 */
export interface DeepLinkState {
	/** The layout has read the rail state `enterWalkthrough` will capture. */
	armed: boolean;
	/**
	 * SvelteKit has fired its first `afterNavigate`. Until then the client has
	 * not assigned its root component, and `replaceState` throws ("Cannot read
	 * properties of undefined (reading '$set')", measured on a deep-linked load).
	 */
	routerReady: boolean;
	/** The latest navigation asked for the walkthrough and it has not been opened yet. */
	pending: boolean;
}

export const initialDeepLink = (): DeepLinkState => ({
	armed: false,
	routerReady: false,
	pending: false
});

/** The rail state is read: opening may go ahead. */
export const arm = (s: DeepLinkState): DeepLinkState => ({ ...s, armed: true });

/**
 * A navigation finished. The router is ready from the first one on, and the
 * newest navigation decides: one without the parameter drops a request an
 * earlier one left pending.
 */
export const navigated = (s: DeepLinkState, wantsWalkthrough: boolean): DeepLinkState => ({
	...s,
	routerReady: true,
	pending: wantsWalkthrough
});

/** Whether to open the walkthrough now. */
export const shouldOpen = (s: DeepLinkState, pageExists: boolean): boolean =>
	s.armed && s.pending && pageExists;

/** The walkthrough was opened for this request: it is not opened twice. */
export const opened = (s: DeepLinkState): DeepLinkState => ({ ...s, pending: false });

/**
 * Whether the address bar disagrees with the view and may be corrected.
 * Never before the router is ready.
 */
export const urlIsStale = (s: DeepLinkState, viewOn: boolean, urlWants: boolean): boolean =>
	s.routerReady && urlWants !== viewOn;
