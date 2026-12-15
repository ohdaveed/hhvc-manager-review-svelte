import { describe, expect, it } from 'vitest';
import { pagesByKey } from '#lib/data/index.ts';
import { transcriptFor, transcriptMarkdown } from './transcript';
import type { ReviewRecord } from './reviewRecord';

const rats = (pagesByKey as Record<string, { title: string }>).rodentsReport;
const record = (over: Partial<ReviewRecord> = {}): ReviewRecord => ({
	section_edits: {},
	decision: 'Approved',
	...over
});

describe('transcriptFor', () => {
	it('transcribes the copy the page carries, not copy in the record', () => {
		const md = transcriptMarkdown(
			transcriptFor({ ...rats, title: 'Title on the page' }, record({ edited_title: 'Stale' }))
		);
		expect(md).toContain('Title on the page');
		expect(md).not.toContain('Stale');
	});

	it('keeps the edited slug from the record: a page object never carries one', () => {
		const md = transcriptMarkdown(transcriptFor(rats, record({ url_slug: 'report-rats-new' })));
		expect(md).toContain('report-rats-new');
	});

	it('keeps "no review" apart from "reviewed"', () => {
		expect(transcriptFor(rats, null).reviewed).toBeFalsy();
		expect(transcriptFor(rats, record()).reviewed).toBeTruthy();
	});

	it('drops the routable id, which is not copy', () => {
		const t = transcriptFor({ ...rats, id: 'report-rats-or-mice' }, null);
		expect(JSON.stringify(t.unmapped)).not.toContain('"id"');
	});
});

describe('Resource Collection Body entries', () => {
	type Card = { title: string; url?: string; target?: string };
	type Section = { heading?: string; cards?: Card[] };
	const guides = (pagesByKey as Record<string, { sections: Section[] }>).languageGuides;
	const index = guides.sections.findIndex((s) => s.heading === 'Gujarati (ગુજરાતી)');
	const withCard = (card: Card) => ({
		...guides,
		sections: guides.sections.map((s, i) =>
			i === index ? { ...s, cards: [...(s.cards ?? []), card] } : s
		)
	});

	it('flags an entry with no file or link, which Karl cannot build', () => {
		const t = transcriptFor(withCard({ title: 'Untranslated guide' }), null);
		const flag = (t.flags ?? []).find((f) => f.path === `sections.${index}.cards.4`);
		expect(flag?.reason).toContain('“Untranslated guide” has no file to upload or link to enter');
		expect(transcriptMarkdown(t)).toContain('## Flags — resolve before saving');
	});

	it('does not flag entries that carry a file or a link', () => {
		const t = transcriptFor(guides, null);
		expect((t.flags ?? []).filter((f) => f.path.startsWith(`sections.${index}.cards.`))).toEqual(
			[]
		);
		const linked = transcriptFor(withCard({ title: 'Video', url: 'https://example.org/v' }), null);
		expect(
			(linked.flags ?? []).filter((f) => f.path.startsWith(`sections.${index}.cards.`))
		).toEqual([]);
	});
});

/* Synthetic pages, so the defects stay pinned while the corpus pages that
   showed them are rewritten. */
type Synthetic = { type: string; sections: object[] } & Record<string, unknown>;
const synthetic = (type: string, sections: object[]): Synthetic => ({
	type,
	title: `A ${type} page`,
	slug: 'sf.gov/synthetic',
	summary: 'A page made up for this test.',
	sections
});
const entriesOf = (t: ReturnType<typeof transcriptFor>, rawName: string) =>
	t.entries.filter((e) => e.rawName === rawName);
const labelsOf = (t: ReturnType<typeof transcriptFor>, rawName: string): string[] =>
	entriesOf(t, rawName).flatMap((e) => e.fields.map((f: { label: string }) => f.label));
const notesOf = (t: ReturnType<typeof transcriptFor>, rawName: string): string[] =>
	entriesOf(t, rawName).flatMap((e) => e.notes);
const flagAt = (t: ReturnType<typeof transcriptFor>, path: string) =>
	(t.flags ?? []).find((f) => f.path === path);

describe('copy with no Karl field on a Campaign page', () => {
	const campaign = synthetic('Campaign', [
		{
			heading: 'Free workshops',
			component: 'spotlight',
			paragraphs: ['Book a free workshop.'],
			callout: { text: 'This is a free City service.' }
		},
		{
			heading: 'Questions before you request',
			component: 'top-facts',
			paragraphs: ['Call if you need help deciding.'],
			facts: [{ label: 'Cost', text: 'Free' }]
		},
		{
			heading: 'What students experience',
			component: 'supporting',
			paragraphs: ['Each workshop uses science stations.'],
			callout: { text: 'Teachers can ask for a standards summary.' }
		}
	]);
	const t = transcriptFor(campaign, null);

	it('does not tell the editor to type a callout into a Spotlight', () => {
		expect(labelsOf(t, 'spotlight_1').some((l) => /callout/i.test(l))).toBe(false);
		expect(flagAt(t, 'sections.0.callout.text')?.reason).toContain('Spotlight description');
		expect(t.claims['sections.0.callout.text']).toBe('spotlight_1');
	});

	it('does not tell the editor to type a callout into an Accordion section', () => {
		expect(labelsOf(t, 'additional_content').some((l) => /callout/i.test(l))).toBe(false);
		expect(flagAt(t, 'sections.2.callout.text')?.reason).toContain('Accordion sidebar');
	});

	it('keeps Top facts to its Facts title and Fact items, and flags the prose', () => {
		expect(labelsOf(t, 'facts_title + fact_items')).toEqual([
			'Facts title',
			'Fact 1 — title',
			'Fact 1 — text'
		]);
		expect(flagAt(t, 'sections.1.paragraphs')?.reason).toContain('Fact item');
		expect(t.unmapped.filter((u) => u.path.startsWith('sections.'))).toEqual([]);
	});
});

describe('authored cards in an Information Title and text block', () => {
	const info = synthetic('Information', [
		{
			heading: 'Where to get help',
			paragraphs: ['These groups can help.'],
			cardClass: 'authored',
			cards: [
				{ title: 'Property owner responsibilities', text: 'See fees.', target: 'ownerHub' },
				{ title: 'UC IPM guide', text: 'A guide.', url: 'https://ipm.ucanr.edu/' }
			]
		}
	]);
	const t = transcriptFor(info, null);

	it('emits each card as a link in the Text, not as invented Entry fields', () => {
		const labels = labelsOf(t, 'information_section');
		expect(labels.some((l) => /^Entry \d/.test(l))).toBe(false);
		expect(labels).toEqual(['Title', 'Text']);
		const links = entriesOf(t, 'information_section').flatMap((e) => e.links);
		expect(links.map((l: { label: string }) => l.label)).toEqual([
			'Property owner responsibilities',
			'UC IPM guide'
		]);
		expect(t.claims['sections.0.cards']).toBe('information_section');
	});
});

describe('a Button link with no destination', () => {
	it('is flagged inside a step', () => {
		const t = transcriptFor(
			synthetic('Transaction', [
				{
					heading: 'What to do',
					steps: [{ title: 'Report it', text: ['Call.'], button: 'Report' }]
				}
			]),
			null
		);
		expect(flagAt(t, 'sections.0.steps.0.button')?.reason).toContain('no destination');
	});

	it('is flagged inside a Spotlight', () => {
		const t = transcriptFor(
			synthetic('Campaign', [
				{ heading: 'Book', component: 'spotlight', paragraphs: ['Book one.'], button: 'Book now' }
			]),
			null
		);
		expect(flagAt(t, 'sections.0.button')?.reason).toContain('no destination');
	});

	it('is not flagged when it has one', () => {
		const t = transcriptFor(
			synthetic('Transaction', [
				{
					heading: 'What to do',
					steps: [{ title: 'Report it', button: 'Report', buttonUrl: 'https://sf311.org/' }]
				}
			]),
			null
		);
		expect(flagAt(t, 'sections.0.steps.0.button')).toBeUndefined();
	});
});

describe('wording that belongs to the page type', () => {
	it('gives a Step by step Intro no Title, and no Transaction wording', () => {
		const t = transcriptFor(
			synthetic('Step by step', [
				{
					heading: 'Who this information is for',
					component: 'intro',
					paragraphs: ['Follow one report.'],
					bullets: ['Tenants']
				},
				{ heading: 'What to do', steps: [{ title: 'Report', text: ['Call 311.'] }] }
			]),
			null
		);
		expect(labelsOf(t, 'intro')).not.toContain('Title');
		expect(labelsOf(t, 'intro')).toContain('Intro');
		expect(notesOf(t, 'intro').join(' ')).not.toMatch(/Transaction page has no general body/);
		expect(notesOf(t, 'intro').join(' ')).toContain('Who this information is for');
		expect(notesOf(t, 'steps').join(' ')).not.toMatch(/What to Do|Section block/);
	});

	it('does not tell a Location editor that a Transaction has no body', () => {
		const t = transcriptFor(
			synthetic('Location', [{ heading: 'Before you come in', paragraphs: ['Call first.'] }]),
			null
		);
		expect(notesOf(t, 'body').join(' ')).not.toMatch(/Transaction page has no general body/);
		expect(notesOf(t, 'body').join(' ')).toMatch(/Inferred mapping/);
	});

	it('keeps the Transaction wording on a Transaction', () => {
		const t = transcriptFor(
			synthetic('Transaction', [{ heading: 'Good to know', paragraphs: ['Some detail.'] }]),
			null
		);
		expect(notesOf(t, 'custom_section').join(' ')).toContain(
			'A Transaction page has no general body'
		);
	});
});

describe('Campaign Related entries', () => {
	const t = transcriptFor(
		synthetic('Campaign', [
			{
				heading: 'Related',
				component: 'related',
				cardClass: 'title-only',
				cards: [
					{ title: 'Report rats', target: 'rodentsReport' },
					{ title: 'CDC: Preventing bites', url: 'https://www.cdc.gov/' }
				]
			}
		]),
		null
	);

	it('types a Link text for every entry, which Karl requires', () => {
		const fields = entriesOf(t, 'related_links').flatMap((e) => e.fields);
		expect(fields).toContainEqual({ label: 'Entry 1 — Link text', value: 'Report rats' });
		expect(fields).toContainEqual({ label: 'Entry 2 — Link text', value: 'CDC: Preventing bites' });
		expect(fields).toContainEqual({
			label: 'Entry 2 — External URL',
			value: 'https://www.cdc.gov/'
		});
		expect(notesOf(t, 'related_links').join(' ')).not.toContain('type no description');
		expect(entriesOf(t, 'related_links')[0].choices).toHaveLength(1);
	});
});

describe('Transaction Cost', () => {
	const withCost = (cost: string) =>
		transcriptFor(
			{ ...rats, whatToKnow: { ...(rats as { whatToKnow?: object }).whatToKnow, cost } },
			null
		);

	it('treats a bare "Free" as the Free radio, not a description to type', () => {
		const fields = entriesOf(withCost('Free'), 'cost').flatMap((e) => e.fields);
		expect(fields).toEqual([{ label: 'Cost', value: 'Free (radio)' }]);
	});

	it('still types a real description', () => {
		const fields = entriesOf(withCost('Free for tenants.'), 'cost').flatMap((e) => e.fields);
		expect(fields).toContainEqual({ label: 'Cost description', value: 'Free for tenants.' });
	});
});
