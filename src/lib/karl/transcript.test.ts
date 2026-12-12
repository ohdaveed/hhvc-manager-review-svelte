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
