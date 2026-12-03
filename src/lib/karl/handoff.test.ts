import { describe, expect, it } from 'vitest';
import { allPages, pagesByKey } from '#lib/data/index.ts';
import { deriveFieldKey } from '#lib/corpus/fieldKey.ts';
import { copyAsRecorded } from '#lib/corpus/overlay.ts';
import {
	buildTranscriptMarkdown,
	flagSeverityOf,
	karlFormUrl,
	karlNavPath,
	staleEditsMarkdown,
	staleEditsOf
} from './handoff';

describe('karlFormUrl and karlNavPath', () => {
	it('derives the add-page URL from the content type, never hardcoding one', () => {
		expect(karlFormUrl('Transaction')).toContain('/sf/transaction/');
		expect(karlFormUrl('About us')).toContain('/sf/aboutpage/');
		expect(karlFormUrl('Resource Collection')).toContain('/sf/resourcecollection/');

		for (const page of allPages) {
			expect(karlFormUrl(page.type), `${page.type}`).toMatch(/\/admin\/pages\/add\/sf\/\w+\/2\/$/);
			expect(karlNavPath(page.type), `${page.type}`).not.toBe('');
		}
	});

	it('falls back to the page list rather than a wrong form for an unknown type', () => {
		expect(karlFormUrl('Nonesuch')).toBe('https://api.sf.gov/admin/pages/');
		expect(karlNavPath('Nonesuch')).toBe('');
	});
});

describe('flagSeverityOf', () => {
	it('treats a genuinely required panel as blocking', () => {
		expect(flagSeverityOf('Transaction', 'primary_agency')).toBe('blocking');
		expect(flagSeverityOf('Agency', 'public_records')).toBe('blocking');
	});

	it('treats a conditional requirement inside an optional block as advisory', () => {
		expect(flagSeverityOf('Transaction', 'cost')).toBe('advisory');
	});
});

describe('stale edits in the transcript', () => {
	const page = allPages[0];
	const record = {
		section_edits: {},
		decision: 'Undecided',
		expired: { title: { accepted: 'Saved title', base: 'Base title now' } },
		orphaned: { 'sections.gone.heading': 'Was a heading' }
	};

	it('lists expired and orphaned edits above the first panel', () => {
		const stale = staleEditsOf(record, page, pagesByKey);
		expect(stale.map((e) => e.kind)).toEqual(['expired', 'orphaned']);
		const markdown = buildTranscriptMarkdown(page, pagesByKey, record);
		const section = markdown.indexOf('## Saved edits that need a decision');
		expect(section).toBeGreaterThan(0);
		expect(section).toBeLessThan(markdown.indexOf('\n### '));
		expect(markdown).toContain('Base copy now: Base title now');
		expect(markdown).toContain('**Orphaned** `sections.gone.heading`');
	});

	it('names the linked page when the orphaned edit was on an inherited card', () => {
		const agency = allPages.find(
			(p) => p.slug === 'sf.gov/departments--healthy-housing-and-vector-control'
		)!;
		type S = { heading?: string; cardClass?: string; cards?: { target?: string }[] };
		const sections = (agency as unknown as { sections: S[] }).sections;
		const index = sections.findIndex((s) => s.cardClass === 'inherits');
		const cardIndex = sections[index].cards!.findIndex((c) => c.target);
		const fieldId = `sections.${deriveFieldKey(sections[index], index)}.cards.${cardIndex}.title`;
		const target = sections[index].cards![cardIndex].target!;
		const rec = {
			section_edits: {},
			decision: 'Undecided',
			orphaned: { [fieldId]: 'A saved card title' }
		};
		const title = (pagesByKey as Record<string, { title: string }>)[target].title;
		expect(staleEditsOf(rec, agency, pagesByKey)).toEqual([
			{ kind: 'orphaned', fieldId, accepted: 'A saved card title', linkedPage: title }
		]);
		const markdown = buildTranscriptMarkdown(agency, pagesByKey, rec);
		expect(markdown).toContain(`this card's words come from the linked page "${title}"`);
	});

	it('renders nothing extra when no edit is stale', () => {
		expect(staleEditsMarkdown([])).toBe('');
		const markdown = buildTranscriptMarkdown(page, pagesByKey, null);
		expect(markdown).not.toContain('Saved edits that need a decision');
	});
});

describe('transcript markdown export', () => {
	it('transcribes saved edits and omits NOT APPROVED when approved', () => {
		const page = allPages.find((p) => p.type === 'About us')!;
		const recorded = copyAsRecorded(page, [
			{ field_id: 'title', new_content: 'A TITLE THE REVIEWER WROTE' }
		]);
		const approvedMd = buildTranscriptMarkdown(recorded, pagesByKey, {
			section_edits: {},
			decision: 'Approved'
		});
		expect(approvedMd).toContain('Karl transcript');
		expect(approvedMd).toContain('A TITLE THE REVIEWER WROTE');
		expect(approvedMd).not.toContain('NOT APPROVED');

		expect(buildTranscriptMarkdown(page, pagesByKey, null)).toContain('NOT APPROVED');
	});
});
