import { describe, expect, it } from 'vitest';
import { BUILD_QUERY, isCanonicalBuildUrl, wantsBuild, withBuild } from './buildLink';

const at = (s: string) => new URL(s, 'https://example.test');

describe('wantsBuild', () => {
	it('matches ?view=build and legacy ?view=walkthrough, and ignores other values', () => {
		expect(wantsBuild(at('/review/a?view=build'))).toBe(true);
		expect(wantsBuild(at('/review/a?view=walkthrough'))).toBe(true);
		expect(wantsBuild(at('/review/a'))).toBe(false);
		expect(wantsBuild(at('/review/a?view=Build'))).toBe(false);
		expect(wantsBuild(at('/review/a?view=sitemap'))).toBe(false);
	});

	it('matches the query string the home page links with', () => {
		expect(wantsBuild(at(`/review/a${BUILD_QUERY}`))).toBe(true);
		expect(isCanonicalBuildUrl(at(`/review/a${BUILD_QUERY}`))).toBe(true);
		expect(isCanonicalBuildUrl(at('/review/a?view=walkthrough'))).toBe(false);
	});
});

describe('withBuild', () => {
	it('adds ?view=build, keeping other params and the hash', () => {
		const next = withBuild(at('/review/a?x=1#top'), true);
		expect(next.pathname + next.search + next.hash).toBe('/review/a?x=1&view=build#top');
	});

	it('normalizes legacy ?view=walkthrough to ?view=build when on', () => {
		const next = withBuild(at('/review/a?view=walkthrough'), true);
		expect(next.search).toBe('?view=build');
	});

	it('removes ?view=build and legacy ?view=walkthrough when off, keeping other params', () => {
		expect(withBuild(at('/review/a?x=1&view=build'), false).search).toBe('?x=1');
		expect(withBuild(at('/review/a?x=1&view=walkthrough'), false).search).toBe('?x=1');
	});

	it('leaves a different `view` value alone when removing', () => {
		expect(withBuild(at('/review/a?view=other'), false).search).toBe('?view=other');
	});

	it('returns a new URL rather than mutating its input', () => {
		const url = at('/review/a');
		withBuild(url, true);
		expect(url.search).toBe('');
	});
});
