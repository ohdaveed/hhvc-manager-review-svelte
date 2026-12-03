/**
 * The Build in Karl deep link: `?view=build` on a review URL opens that
 * page directly in Build in Karl.
 *
 * Legacy `?view=walkthrough` links are also recognized on arrival and
 * normalized to `?view=build` so older bookmarks keep working.
 *
 * The URL is kept in step with the view both ways (the review layout does
 * that): entering Build in Karl adds `?view=build`, and returning to Review
 * strips it so a reload lands on the mockup.
 */

const BUILD_PARAM = 'view';
const BUILD_VALUE = 'build';
const LEGACY_WALKTHROUGH_VALUE = 'walkthrough';

/** Whether `url` asks for Build in Karl (including legacy `?view=walkthrough`). */
export function wantsBuild(url: URL): boolean {
	const value = url.searchParams.get(BUILD_PARAM);
	return value === BUILD_VALUE || value === LEGACY_WALKTHROUGH_VALUE;
}

/** Whether `url` already has the canonical `?view=build` parameter. */
export function isCanonicalBuildUrl(url: URL): boolean {
	return url.searchParams.get(BUILD_PARAM) === BUILD_VALUE;
}

/**
 * `url` with `?view=build` set (`on`) or removed, as a new URL. Every other
 * parameter and the hash are kept. Removing it when it holds some other value
 * is left alone: that value is not this module's to clear.
 */
export function withBuild(url: URL, on: boolean): URL {
	const next = new URL(url);
	if (on) next.searchParams.set(BUILD_PARAM, BUILD_VALUE);
	else if (wantsBuild(next)) next.searchParams.delete(BUILD_PARAM);
	return next;
}

/** The query string that opens a review link in Build in Karl. */
export const BUILD_QUERY = `?${BUILD_PARAM}=${BUILD_VALUE}`;
