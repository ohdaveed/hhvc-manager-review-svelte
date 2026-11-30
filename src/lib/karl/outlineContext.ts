/**
 * How the Karl outline reaches the mockup's components.
 *
 * Placements need the review record, which only the review layout has, while
 * the elements that carry them -- `EditTarget`, `Section` -- sit several
 * components down inside the route's `Page`. Context rather than props, so no
 * block component between them changes its signature.
 *
 * `placements` is `null` whenever the outline is off, on a draft route, or
 * outside the review layout (the design-system specimen page renders the same
 * components with no layout above it).
 */
import { getContext, setContext } from 'svelte';
import { pagesByKey } from '#lib/data/index.ts';
import { placementsFor, type PagePlacements } from './placement';

const KEY = Symbol('karl-outline');

export type OutlineContext = {
	readonly placements: PagePlacements | null;
	/**
	 * The same placements whether the outline is on or off (still `null` on a
	 * draft). Read only for the section pill beside Rethink, which flags a
	 * Karl-mapping gap without the reviewer opening the outline.
	 */
	readonly always?: PagePlacements | null;
	/**
	 * The placements of the page under review, for the readers that are not the
	 * outline: the Karl tab's Readiness list and the Analysis tab. Unlike the
	 * two above it is set on a draft route too -- both tabs show a draft -- and
	 * does not follow the outline's switch.
	 */
	readonly page?: PagePlacements | null;
};

export const setOutlineContext = (context: OutlineContext): OutlineContext =>
	setContext(KEY, context);

export const outlineContext = (): OutlineContext | undefined =>
	getContext<OutlineContext | undefined>(KEY);

/**
 * `page`'s placements for a reader that is not the outline.
 *
 * Inside the review layout these are the layout's: computed once, with the
 * page's review record, and shared by every Karl reader. Mounted with no
 * layout above it (a component test, the design-system specimen page) there is
 * nothing to share, so they are computed here without a record -- which moves
 * nothing in a placement; `placementRecord.test.ts` pins that.
 */
export function pagePlacements(
	context: OutlineContext | undefined,
	page: object | null | undefined
): PagePlacements | null {
	if (context?.page !== undefined) return context.page;
	return page ? placementsFor(page as never, null, pagesByKey) : null;
}
