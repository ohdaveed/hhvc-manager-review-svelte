/**
 * Legal approved "private as much as the law allows" on 2026-12-28. It replaces
 * the "We never share" promise from the Nov 24 Decisions tab. Every page that
 * makes the claim uses one sentence, once.
 */
import { describe, expect, it } from 'vitest';
import { allPages } from '#lib/data/index.ts';
import { extractCopy, type CorpusPage } from '#lib/corpus/fields.ts';

const SENTENCE =
	'If you share your name, email, or phone number, we keep it private as much as the law allows.';
/** The same claim, for a page whose reader is not the reporter (the records lookup). */
const THIRD_PERSON =
	'We keep the name and contact information of the person who reported private as much as the law allows.';
/** Copy that makes a claim about sharing who reported. */
const IDENTITY_CLAIM =
	/\b(share|shared)\b[^.]*\b(name|identit\w*)\b|\bidentit\w*\b[^.]*\bshared\b|\bname\b[^.]*\bprivate\b/i;

const pages = allPages as unknown as (CorpusPage & { slug: string })[];

describe('confidentiality wording', () => {
	it('no longer promises that a name is never shared', () => {
		for (const page of pages)
			for (const text of Object.values(extractCopy(page)))
				expect(text, page.slug).not.toMatch(/We never share/);
	});

	it('drops the City Attorney line', () => {
		for (const page of pages)
			for (const text of Object.values(extractCopy(page)))
				expect(text, page.slug).not.toMatch(/Reporter identities are only shared/);
	});

	it('says the decided sentence once on every page that makes the claim, and nothing else', () => {
		for (const page of pages) {
			const claims = Object.values(extractCopy(page)).flatMap((text) =>
				text.split(/(?<=\.)\s+/).filter((s) => IDENTITY_CLAIM.test(s))
			);
			if (claims.length === 0) continue;
			expect(claims.length, page.slug).toBe(1);
			expect([SENTENCE, THIRD_PERSON], page.slug).toContain(claims[0]);
		}
	});
});
