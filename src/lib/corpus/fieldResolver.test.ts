import { describe, it, expect } from 'vitest';
import { resolveField, resolveFields } from './fieldResolver';
import { deriveFieldKey } from './fieldKey';
import { extractCopy } from './fields';
import { allPages } from '#lib/data/index.ts';

/**
 * The resolver is what multi-field editing reads and writes through, so its
 * failure mode is a rewrite landing on the wrong field — or silently on
 * nothing. These tests run against the REAL corpus rather than a fixture, so a
 * shape added to `Section.svelte` later fails here first instead of in a panel.
 */

/** Mirrors what `pageData.svelte.ts` does when it builds `pageStore.pages`. */
/**
 * Same boundary as `fieldResolver.ts`'s `AnyPage`: these helpers walk the real
 * corpus modules, which carry no shared type.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type CorpusShape = Record<string, any>;

function withKeys(page: CorpusShape): CorpusShape {
	return {
		...page,
		sections: (page.sections ?? []).map((s: CorpusShape, i: number) => ({
			...s,
			fieldKey: deriveFieldKey(s, i)
		}))
	};
}

/** Every id `Page.svelte` and `Section.svelte` emit, for one page. */
function expectedIds(page: CorpusShape): string[] {
	const ids: string[] = ['title'];
	if (page.summary) ids.push('summary');
	for (const s of page.sections ?? []) {
		const k = s.fieldKey;
		if (s.heading) ids.push(`sections.${k}.heading`);
		(s.paragraphs ?? []).forEach((_: unknown, i: number) =>
			ids.push(`sections.${k}.paragraphs.${i}`)
		);
		(s.bullets ?? []).forEach((_: unknown, i: number) => ids.push(`sections.${k}.bullets.${i}`));
		if (s.callout?.title) ids.push(`sections.${k}.callout.title`);
		if (s.callout?.text) ids.push(`sections.${k}.callout.text`);
	}
	return ids;
}

describe('resolveField', () => {
	const pages = allPages.map(withKeys);

	it('resolves every field id the corpus can emit', () => {
		const unresolved: string[] = [];
		let checked = 0;

		for (const page of pages) {
			for (const id of expectedIds(page)) {
				checked++;
				const raw = resolveField(page, id);
				if (!raw) unresolved.push(`${page.slug} :: ${id}`);
			}
		}

		expect(checked).toBeGreaterThan(500);
		expect(unresolved).toEqual([]);
	});

	it('never resolves a value to the string "[object Object]"', () => {
		// The bug this guards is not hypothetical. Ten paragraph/bullet entries
		// are `{text, unverified, unverifiedReason}` — copy with no tier-1
		// source — and Section.svelte rendered them straight into the DOM, so
		// seven pages of a copy-review tool displayed the literal text
		// "[object Object]" where SF.gov copy belongs.
		const bad: string[] = [];
		for (const page of pages) {
			for (const id of expectedIds(page)) {
				const f = resolveField(page, id);
				if (f && (f.value.includes('[object Object]') || typeof f.value !== 'string')) {
					bad.push(`${page.slug} :: ${id}`);
				}
			}
		}
		expect(bad).toEqual([]);
	});

	it('unwraps object entries and surfaces their unverified flag', () => {
		const page = pages.find((p) => p.slug.includes('find-healthy-housing-inspector'))!;
		const key = page.sections.find(
			(s: CorpusShape) => s.heading === 'What this tool covers'
		)!.fieldKey;

		const f = resolveField(page, `sections.${key}.paragraphs.0`)!;
		expect(f.value).toMatch(/assigns inspectors by neighborhood/);
		expect(f.unverified).toBe(true);
		expect(f.unverifiedReason).toMatch(/Confirm with HHVC/);
	});

	it('a rewrite keeps the unverified flag — editing is not verifying', () => {
		const page = pages.find((p) => p.slug.includes('find-healthy-housing-inspector'))!;
		const section = page.sections.find((s: CorpusShape) => s.heading === 'What this tool covers')!;
		const id = `sections.${section.fieldKey}.paragraphs.0`;

		resolveField(page, id)!.set('Plainer wording.');

		const after = resolveField(page, id)!;
		expect(after.value).toBe('Plainer wording.');
		// Still an object, still flagged: a reviewer rewriting copy has not
		// thereby confirmed it with HHVC.
		expect(after.unverified).toBe(true);
		expect(after.unverifiedReason).toMatch(/Confirm with HHVC/);
	});

	it('round-trips a write back into the page object', () => {
		const page = withKeys(allPages[0]);
		const id = expectedIds(page).find((x) => /\.(paragraphs|bullets)\.0$/.test(x))!;

		const before = resolveField(page, id)!;
		expect(typeof before.value).toBe('string');

		before.set('Rewritten by the resolver.');

		// Re-resolved, not re-read from the closure — this is the property the
		// registry approach could not offer, since a captured value goes stale.
		expect(resolveField(page, id)!.value).toBe('Rewritten by the resolver.');
	});

	it('carries the same display label the components show', () => {
		const page = withKeys(allPages.find((p) => (p.sections ?? []).length > 1)!);
		const secondKey = page.sections[1].fieldKey;

		expect(resolveField(page, 'title')!.name).toBe('Title');
		// Named by heading, as Section.svelte names it, not by position.
		expect(resolveField(page, `sections.${secondKey}.heading`)!.name).toBe(
			`${page.sections[1].heading} · Heading`
		);
	});

	describe('returns null rather than guessing', () => {
		const page = withKeys(allPages[0]);

		it.each([
			['an unknown top-level key', 'nonsense'],
			['a section key that does not exist', 'sections.no-such-section.heading'],
			['an index past the end', 'sections.' + page.sections[0].fieldKey + '.paragraphs.9999'],
			['a malformed path', 'sections.'],
			['an empty id', '']
		])('%s', (_label, id) => {
			expect(resolveField(page, id)).toBeNull();
		});

		it('a null page', () => {
			expect(resolveField(null, 'title')).toBeNull();
		});
	});

	it('resolveFields drops stale ids instead of returning holes', () => {
		const page = withKeys(allPages[0]);
		const good = 'title';
		const out = resolveFields(page, [good, 'sections.gone.heading', 'summary']);

		// Two of three resolve, and the caller gets no nulls to guard against.
		expect(out.map((o) => o.fieldId)).not.toContain('sections.gone.heading');
		expect(out.every((o) => o.field !== null)).toBe(true);
		expect(out[0].fieldId).toBe(good);
	});
});

/**
 * Group D: `resolveField` used to know only the seven path shapes
 * `extractFields` advertises as edit targets. `extractCopy` -- the canonical
 * vocabulary every reader-visible string in the corpus, which `corpus.lock`
 * hashes -- emits many more, and every one of those silently vanished from the
 * Fields panel (`resolveFields` drops nulls with no error). These tests cover
 * the path families added to close that gap.
 */
describe('resolveField — extractCopy parity (Group D)', () => {
	const pages = allPages.map(withKeys);
	const findPage = (slug: string) => pages.find((p) => p.slug === slug)!;

	it('resolves every path extractCopy emits, not just the original seven', () => {
		const unresolved: string[] = [];
		let checked = 0;
		for (const raw of allPages) {
			const stamped = withKeys(raw);
			for (const id of Object.keys(extractCopy(raw))) {
				checked++;
				if (!resolveField(stamped, id)) unresolved.push(`${raw.slug} :: ${id}`);
			}
		}
		expect(checked).toBeGreaterThan(500);
		expect(unresolved).toEqual([]);
	});

	it('whatToKnow.cost', () => {
		const page = findPage('sf.gov/find-complaints-and-inspection-records');
		const f = resolveField(page, 'whatToKnow.cost')!;
		expect(f.value).toBe('Free');
		f.set('Free with a valid 311 report');
		expect(resolveField(page, 'whatToKnow.cost')!.value).toBe('Free with a valid 311 report');
	});

	it('whatToKnow.thingsToKnow.N (plain-string form)', () => {
		// No corpus page uses the plain-string form since 2026-12-13 (the
		// inspector lookup's item gained a label), but the shape is still
		// valid data, so it is exercised on a copy that has it.
		const page = structuredClone(findPage('sf.gov/find-healthy-housing-inspector-by-neighborhood'));
		page.whatToKnow.thingsToKnow[0] = 'The lookup tool has not been confirmed yet.';
		const id = 'whatToKnow.thingsToKnow.0';
		expect(resolveField(page, id)!.value).toMatch(/has not been confirmed/);
		resolveField(page, id)!.set('Rewritten thing to know.');
		expect(resolveField(page, id)!.value).toBe('Rewritten thing to know.');
	});

	it('whatToKnow.thingsToKnow.N.{label,text} (labelled form)', () => {
		const page = findPage('sf.gov/find-complaints-and-inspection-records');
		const labelId = 'whatToKnow.thingsToKnow.0.label';
		const textId = 'whatToKnow.thingsToKnow.0.text';
		expect(resolveField(page, labelId)!.value).toBe('Complaint privacy');
		expect(resolveField(page, textId)!.value).toMatch(/Complaint records are public/);
		resolveField(page, labelId)!.set('New label');
		resolveField(page, textId)!.set('New text');
		expect(resolveField(page, labelId)!.value).toBe('New label');
		expect(resolveField(page, textId)!.value).toBe('New text');
	});

	it('sections.<key>.cards.N.{title,text,url}, and leaves cards.N.target null', () => {
		const page = findPage('sf.gov/departments--healthy-housing-and-vector-control');
		const base = 'sections.need-another-city-housing-service.cards.0';
		expect(resolveField(page, `${base}.title`)!.value).toBe('Report a health nuisance or hazards');
		expect(resolveField(page, `${base}.url`)!.value).toMatch(/^https:\/\/www\.sf\.gov/);
		resolveField(page, `${base}.url`)!.set('https://example.com/updated');
		expect(resolveField(page, `${base}.url`)!.value).toBe('https://example.com/updated');
		// Structural routing id, deliberately unread by extractCopy.
		expect(resolveField(page, 'sections.if-you-rent.cards.0.target')).toBeNull();
	});

	it('sections.<key>.facts.N.{label,text}', () => {
		const page = findPage('sf.gov/mosquito-education-workshop');
		const base = 'sections.before-you-request-a-workshop.facts.0';
		expect(resolveField(page, `${base}.label`)!.value).toBe('Service area');
		expect(resolveField(page, `${base}.text`)!.value).toMatch(/schools, camps, museums/);
		resolveField(page, `${base}.text`)!.set('Updated service area.');
		expect(resolveField(page, `${base}.text`)!.value).toBe('Updated service area.');
	});

	it('sections.<key>.table.R.C', () => {
		const page = findPage('sf.gov/health-code-article-11-plain-language');
		const id = 'sections.garbage-and-waste.table.1.0';
		expect(resolveField(page, id)!.value).toBe('**581(b)(1):** Garbage and filth');
		resolveField(page, id)!.set('581(b)(1)');
		expect(resolveField(page, id)!.value).toBe('581(b)(1)');
	});

	it('sections.<key>.{button,buttonUrl}, and leaves the sibling buttonStyle null', () => {
		const page = findPage('sf.gov/integrated-pest-management-education');
		const buttonId = 'sections.request-a-session.button';
		const urlId = 'sections.request-a-session.buttonUrl';
		expect(resolveField(page, buttonId)!.value).toBe('Request through 311');
		expect(resolveField(page, urlId)!.value).toMatch(/sf311\.org/);
		resolveField(page, buttonId)!.set('Request now');
		expect(resolveField(page, buttonId)!.value).toBe('Request now');

		// Structural presentation flag, sibling of a real button/buttonUrl pair.
		const rodents = findPage('sf.gov/report-rats-or-mice');
		expect(resolveField(rodents, 'sections.what-the-health-code-requires.buttonStyle')).toBeNull();
	});

	it('sections.<key>.steps.N.{title,button,buttonUrl}', () => {
		const page = findPage('sf.gov/find-complaints-and-inspection-records');
		const base = 'sections.open-the-lookup-tool.steps.0';
		expect(resolveField(page, `${base}.title`)!.value).toBe('Open the lookup tool');
		resolveField(page, `${base}.title`)!.set('Search the records.');
		expect(resolveField(page, `${base}.title`)!.value).toBe('Search the records.');

		// C2 put this page's button inside a What to do step, so real data now
		// covers the button half too.
		expect(resolveField(page, `${base}.button`)!.value).toBe('Open lookup tool');
		expect(resolveField(page, `${base}.buttonUrl`)!.value).toMatch(/^https:\/\/xnet\.sfdph\.org/);
	});

	it('sections.<key>.steps.N.text.J keeps the unverified flag through a write', () => {
		// The corpus has no flagged step text since 2026-12-29, so this is synthetic.
		const page = {
			slug: 'sf.gov/synthetic',
			sections: [
				{
					fieldKey: 'what-to-do',
					heading: 'What to do',
					steps: [
						{ text: [{ text: 'A claim.', unverified: true, unverifiedReason: 'No source.' }] }
					]
				}
			]
		};
		const id = 'sections.what-to-do.steps.0.text.0';

		const before = resolveField(page, id)!;
		expect(before.unverified).toBe(true);
		expect(before.unverifiedReason).toBeTruthy();

		before.set('Rewritten step text.');

		const after = resolveField(page, id)!;
		expect(after.value).toBe('Rewritten step text.');
		expect(after.unverified).toBe(true);
		expect(after.unverifiedReason).toBe(before.unverifiedReason);
	});

	it('sections.<key>.steps.N.bullets.J', () => {
		const page = findPage('sf.gov/report-a-pest-problem');
		const id = 'sections.what-to-do.steps.2.bullets.2';
		expect(resolveField(page, id)!.value).toMatch(/nearby areas that could be related/);
		resolveField(page, id)!.set('Rewritten bullet.');
		expect(resolveField(page, id)!.value).toBe('Rewritten bullet.');
	});

	it('sections.<key>.steps.N.callout.text', () => {
		const page = findPage('sf.gov/pay-your-annual-healthy-housing-fee-apartment-buildings');
		const textId = 'sections.what-to-do.steps.1.callout.text';
		expect(resolveField(page, textId)!.value).toMatch(/reinspection fees are different/);
		resolveField(page, textId)!.set('Rewritten callout text.');
		expect(resolveField(page, textId)!.value).toBe('Rewritten callout text.');
	});

	// The corpus can no longer supply a fixture for this branch: the 1:1 rule
	// forbids a callout title on any host, and `findOneToOneViolations` now
	// asserts zero of them. The resolver still ADDRESSES `callout.title`, and
	// that is deliberate -- it is what lets the validator report one by field id
	// if a title ever comes back. Capability and content are separate claims, so
	// this uses a synthetic page rather than pinning a corpus page the rule
	// requires to be clean.
	it('sections.<key>.steps.N.callout.title still resolves, though the corpus has none', () => {
		const synthetic = {
			slug: 'sf.gov/synthetic',
			sections: [
				{
					// `fieldKey` is stamped onto sections by `pageData.svelte.ts`, and the
					// resolver matches on it rather than re-deriving from the heading --
					// a synthetic page has to carry it or nothing under the section
					// resolves at all.
					fieldKey: 'what-to-do',
					heading: 'What to do',
					steps: [{}, { callout: { title: 'A title the 1:1 rule forbids', text: 'body' } }]
				}
			]
		};
		const id = 'sections.what-to-do.steps.1.callout.title';

		expect(resolveField(synthetic, id)!.value).toBe('A title the 1:1 rule forbids');
		resolveField(synthetic, id)!.set('Retitled.');
		expect(resolveField(synthetic, id)!.value).toBe('Retitled.');
	});

	it('spotlight.{title,paragraphs.N,button,buttonUrl}', () => {
		const page = findPage('sf.gov/health-code-article-11-plain-language');
		expect(resolveField(page, 'spotlight.title')!.value).toBe('Read the full Health Code');
		expect(resolveField(page, 'spotlight.paragraphs.0')!.value).toMatch(/This guide is a summary/);
		// Compared against the corpus's own value, not a literal: this test is
		// about the RESOLVER, and pinning copy here means an editorial change
		// breaks a resolver test. It just did -- this button was shortened to fit
		// Karl's 25-character cap and took this assertion down with it.
		expect(resolveField(page, 'spotlight.button')!.value).toBe(page.spotlight.button);
		expect(resolveField(page, 'spotlight.buttonUrl')!.value).toMatch(/amlegal\.com/);
		resolveField(page, 'spotlight.button')!.set('Read Article 11');
		expect(resolveField(page, 'spotlight.button')!.value).toBe('Read Article 11');
	});

	it('contact.{phone,email,other}.N', () => {
		const page = findPage('sf.gov/question-notice-of-violation');
		expect(resolveField(page, 'contact.phone.0')!.value).toBe('311 (call or text)');
		expect(resolveField(page, 'contact.email.0')!.value).toBe('healthyhousing@sfdph.org');
		expect(resolveField(page, 'contact.other.0')!.value).toMatch(/Environmental Health/);
		resolveField(page, 'contact.phone.1')!.set('415-000-0000');
		expect(resolveField(page, 'contact.phone.1')!.value).toBe('415-000-0000');
	});

	it('partnerAgencies.N.{title,url}', () => {
		const page = findPage('sf.gov/report-rats-or-mice');
		expect(resolveField(page, 'partnerAgencies.0.title')!.value).toBe(
			'311 Customer Service Center'
		);
		resolveField(page, 'partnerAgencies.0.url')!.set('https://example.com/dph');
		expect(resolveField(page, 'partnerAgencies.0.url')!.value).toBe('https://example.com/dph');
	});

	it('page-level metaDescription, reportDate, seoTitle, topicTag', () => {
		const article11 = findPage('sf.gov/health-code-article-11-plain-language');
		expect(resolveField(article11, 'reportDate')!.value).toBe('December 28, 2026');
		expect(resolveField(article11, 'seoTitle')!.value).toBe(
			'Health Code rules for housing in plain language | SF.gov'
		);
		resolveField(article11, 'metaDescription')!.set('Updated description.');
		expect(resolveField(article11, 'metaDescription')!.value).toBe('Updated description.');

		const compliance = findPage('sf.gov/article-11-compliance-for-property-owners');
		expect(resolveField(compliance, 'topicTag')!.value).toBe(
			'Agency: Healthy Housing and Vector Control'
		);
	});

	it('returns null for structural/annotation paths extractCopy also excludes', () => {
		const page = findPage('sf.gov/health-code-article-11-plain-language');
		expect(resolveField(page, 'slug')).toBeNull();
		expect(resolveField(page, 'type')).toBeNull();
		expect(resolveField(page, 'reading')).toBeNull();
		expect(resolveField(page, 'sections.how-to-use-this-guide.callout.variant')).toBeNull();
		expect(resolveField(page, 'sections.mold-and-lead-hazards.cards.0.target')).toBeNull();
	});
});

describe('unverified metadata survives resolution', () => {
	// FieldsPanel derives its "no confirmed source" callout from
	// `field.unverified` on the RESOLVED field, while the mockup gets it from
	// FactsBlock's own prop. When the resolver dropped it, the page warned and
	// the panel did not -- so a reviewer could rewrite and approve an explicitly
	// unconfirmed phone number without ever seeing the flag.
	const factsPage = () =>
		withKeys({
			title: 'T',
			summary: 'S',
			sections: [
				{
					heading: 'Top facts',
					facts: [
						{
							label: 'Contact',
							text: 'Call 415-252-3806',
							unverified: true,
							unverifiedReason: 'No tier-1 source; tier-1 cites 415-252-3800.'
						},
						{ label: 'Cost', text: 'Free' }
					]
				}
			]
		});

	it("surfaces a fact's sibling unverified flag and its reason", () => {
		const page = factsPage();
		const key = page.sections[0].fieldKey;
		const field = resolveField(page, `sections.${key}.facts.0.text`);

		expect(field?.unverified).toBe(true);
		expect(field?.unverifiedReason).toContain('415-252-3800');
	});

	it('leaves a confirmed fact unflagged', () => {
		const page = factsPage();
		const key = page.sections[0].fieldKey;

		expect(resolveField(page, `sections.${key}.facts.1.text`)?.unverified).toBeFalsy();
	});

	it('does not flag the label, which FactsBlock does not flag either', () => {
		const page = factsPage();
		const key = page.sections[0].fieldKey;

		expect(resolveField(page, `sections.${key}.facts.0.label`)?.unverified).toBeFalsy();
	});

	it('matches only own properties, so an inherited key is not a field', () => {
		const page = factsPage();

		// `'__proto__' in TOP_LEVEL_STRINGS` is true, which used to match and
		// return a field whose `name` was undefined.
		expect(resolveField(page, '__proto__')).toBeNull();
		expect(resolveField(page, 'constructor')).toBeNull();
	});
});
