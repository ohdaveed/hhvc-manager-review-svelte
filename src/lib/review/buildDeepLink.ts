/**
 * Build in Karl's deep link (`?view=build`), as a state machine. The rules,
 * pure; `buildDeepLink.svelte.ts` holds the state in runes, and the review
 * layout feeds it the router's events and acts on its answers.
 */
export interface DeepLinkState {
	/** The layout has read the rail state `showBlueprint` will capture. */
	armed: boolean;
	/**
	 * SvelteKit has fired its first `afterNavigate`. Until then the client has
	 * not assigned its root component, and `replaceState` / shallow `goto` throws.
	 */
	routerReady: boolean;
	/** The latest navigation asked for Build in Karl and it has not been opened yet. */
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
export const navigated = (s: DeepLinkState, wantsBuild: boolean): DeepLinkState => ({
	...s,
	routerReady: true,
	pending: wantsBuild
});

/** Whether to open Build in Karl now. */
export const shouldOpen = (s: DeepLinkState, pageExists: boolean): boolean =>
	s.armed && s.pending && pageExists;

/** Build in Karl was opened for this request: it is not opened twice. */
export const opened = (s: DeepLinkState): DeepLinkState => ({ ...s, pending: false });

/**
 * Whether the address bar disagrees with the view and may be corrected.
 * Never before the router is ready.
 */
export const urlIsStale = (s: DeepLinkState, viewOn: boolean, urlWants: boolean): boolean =>
	s.routerReady && urlWants !== viewOn;
