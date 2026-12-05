/**
 * Resolves markdown link targets to slugs (`pagesByKey`), external `http(s)` URLs, or the inert `#` sentinel.
 * Returns slugs rather than built URLs so this module stays free of `$app` imports and node-testable.
 */

import { pagesByKey } from '#lib/data/index.ts';
import { routableId } from './pageId';

export type LinkDestination =
	/** An `http(s)` address. Opens away from the review tool. */
	| { kind: 'external'; href: string }
	/** Another page in this corpus. `slug` feeds `/review/[slug]`. */
	| { kind: 'internal'; slug: string; title: string }
	/** The `#` sentinel: a link with no destination chosen yet. */
	| { kind: 'inert' }
	/** Neither a corpus page key nor an http(s) URL. Rendered as plain text and flagged. */
	| { kind: 'unresolved'; target: string };

export function resolveLinkTarget(target: string): LinkDestination {
	if (target === '#') return { kind: 'inert' };
	if (/^https?:\/\//.test(target)) return { kind: 'external', href: target };

	const page = (pagesByKey as Record<string, { slug?: unknown; title?: unknown }>)[target];
	if (page) {
		return {
			kind: 'internal',
			slug: routableId(page),
			title: typeof page.title === 'string' ? page.title : target
		};
	}

	return { kind: 'unresolved', target };
}
