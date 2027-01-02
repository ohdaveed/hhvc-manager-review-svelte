/** What each store is holding that the database does not have yet. */
const counters: (() => number)[] = [];

/**
 * Called once by each store that holds unsaved work. The stores register here,
 * rather than the root layout importing them, so the sign-in page does not load
 * the whole corpus to ask a question it always answers with no.
 */
export function guardUnsaved(count: () => number): void {
	counters.push(count);
}

/**
 * Asks before the tab closes or reloads while anything is unsaved.
 *
 * Unsaved wording, accepted suggestions and notes that failed to save live only
 * in memory, so a reload or a closed tab drops them with nothing said. Moving
 * between routes keeps them, so only leaving the app asks. Browsers show their
 * own wording; `returnValue` is set for the ones that still require it rather
 * than honouring `preventDefault` alone.
 */
export function warnBeforeLeaving(event: BeforeUnloadEvent): void {
	if (!counters.some((count) => count() > 0)) return;
	event.preventDefault();
	event.returnValue = '';
}
