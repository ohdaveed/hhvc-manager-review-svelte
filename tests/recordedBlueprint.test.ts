/**
 * Build in Karl and its Markdown transcript are written from the copy as
 * recorded (`CONTEXT.md`): the base with the saved edits, and none of the
 * reviewer's unsaved typing.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { extractCopy } from '../src/lib/corpus/fields';
import { buildTranscriptMarkdown, handoffFor } from '../src/lib/karl/handoff';
import { placementsFor } from '../src/lib/karl/placement';
import { pagesByKey } from '../src/lib/data';
import type { Edit, ReviewPage } from '#lib/stores/reviewState.ts';

vi.mock('#lib/supabase.ts', () => ({
	ensureDevSession: async () => {},
	supabase: {
		auth: {
			getSession: async () => ({ data: { session: null } }),
			onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } })
		},
		from: () => ({}),
		channel: () => ({ on: () => ({ subscribe: () => ({}) }) })
	}
}));

const { pageStore } = await import('#lib/stores/pageData.svelte.ts');
const { editsStore, pagesStore } = await import('#lib/stores/reviewState.ts');
const { fieldCopy } = await import('#lib/review/fieldCopy.svelte.ts');

const page = pageStore.pages.find((p) => p.id === 'report-rats-or-mice')!;
const paragraph = Object.keys(extractCopy(page as never)).find((k) =>
	/\.(paragraphs|text)\.0$/.test(k)
)!;
pagesStore.set([{ id: 'row-1', path: page.id }] as ReviewPage[]);
const saved = (id: string, text: string): Edit => ({
	id,
	page_id: 'row-1',
	field_id: paragraph,
	new_content: text,
	created_at: '2026-11-27T00:00:00Z'
});

/** The copy as recorded for the page, with `edits` as the review's saved edits. */
const recordedWith = (edits: Edit[]) => {
	editsStore.set(edits);
	return fieldCopy.recordedPage(page.id);
};

describe('fieldCopy.recordedPage', () => {
	afterEach(() => pageStore.cancelChange(page.id, paragraph));

	it('carries the saved edit and leaves the unsaved typing out', () => {
		pageStore.setChange(page.id, paragraph, 'Typed but never saved.');
		const recorded = recordedWith([saved('e1', 'The saved wording.')]);
		expect(extractCopy(recorded as never)[paragraph]).toBe('The saved wording.');
		// The page on screen still shows the typing.
		expect(extractCopy(page as never)[paragraph]).toBe('Typed but never saved.');
	});

	it('leaves out a save still in flight', () => {
		const base = extractCopy(page as never)[paragraph];
		const recorded = recordedWith([saved('temp-1', 'Not confirmed.')]);
		expect(extractCopy(recorded as never)[paragraph]).toBe(base);
	});

	it('is undefined for a page it never built', () => {
		expect(fieldCopy.recordedPage('no-such-page')).toBeUndefined();
	});
});

describe('the recorded page and its review record', () => {
	afterEach(() => {
		fieldCopy.stale = {};
		editsStore.set([]);
	});
	const base = pageStore.baseCopyOf(page.id, paragraph)!;
	const hash = async (text: string) => `h:${text}`;
	const expired = { ...saved('e1', 'Saved against older copy.'), base_hash: 'h:an older base' };

	it('take an expired edit from the same row: the page body carries the wording the record flags', async () => {
		editsStore.set([expired]);
		await fieldCopy.syncStatus(hash);
		const body = extractCopy(fieldCopy.recordedPage(page.id) as never)[paragraph];
		const record = fieldCopy.reviewRecord(page.id);
		expect(body).toBe('Saved against older copy.');
		expect(record?.expired?.[paragraph]).toEqual({ accepted: body, base });
	});

	it('agree while a newer save is in flight: both still carry the confirmed edit, flagged, and neither the unconfirmed one', async () => {
		const inFlight = {
			...saved('temp-1', 'Not confirmed.'),
			created_at: '2026-11-27T00:00:01Z',
			base_hash: `h:${base}`
		};
		editsStore.set([expired, inFlight]);
		await fieldCopy.syncStatus(hash);
		const record = fieldCopy.reviewRecord(page.id);
		const body = extractCopy(fieldCopy.recordedPage(page.id) as never)[paragraph];
		expect(body).toBe('Saved against older copy.');
		expect(record?.section_edits[paragraph]).toBe(body);
		expect(record?.expired?.[paragraph]).toEqual({ accepted: body, base });
	});
});

describe('Build in Karl on the recorded page', () => {
	afterEach(() => pageStore.cancelChange(page.id, paragraph));

	it('transcribes the saved edit, not the unsaved typing', () => {
		pageStore.setChange(page.id, paragraph, 'Typed but never saved.');
		const recorded = recordedWith([saved('e1', 'The saved wording.')])!;
		const markdown = buildTranscriptMarkdown(recorded, pagesByKey as never, null);
		const placements = placementsFor(recorded as never, null, pagesByKey);
		const handoff = handoffFor(recorded, pagesByKey as never, null);
		expect(markdown).toContain('The saved wording.');
		expect(markdown).not.toContain('Typed but never saved.');
		expect(handoff.markdown).toContain('The saved wording.');
		expect(handoff.markdown).not.toContain('Typed but never saved.');
		expect(
			placements.panels.some((p) => p.values.some((v) => v.value.includes('The saved wording.')))
		).toBe(true);
		expect(
			placements.panels.some((p) =>
				p.values.some((v) => v.value.includes('Typed but never saved.'))
			)
		).toBe(false);
	});
});
