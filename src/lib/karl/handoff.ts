/** Shared Karl handoff rules (URLs, nav paths, stale edits, severity, markdown export) used by UI and `placement.ts`. */
import { KARL_NAV, panelByRawName } from '#lib/legacy-core/karl-blocks.js';
import { afterPasteMarkdown, pagesToLink } from './afterPaste';
import { inheritedTargetOf } from './inheritedCards';
import type { ReviewRecord } from './reviewRecord';
import { requiredToSave } from './schema';
import { transcriptFor, transcriptMarkdown, type Corpus, type Transcript } from './transcript';

/* eslint-disable-next-line @typescript-eslint/no-explicit-any --
   the legacy Karl modules and corpus pages are untyped at this boundary. */
type AnyEntry = Record<string, any>;

type KarlPanel = { required?: unknown; requiredDoc?: unknown } | null;
const panelFor = (type: string, rawName: string): KarlPanel =>
	(panelByRawName as unknown as (t: string, r: string) => KarlPanel)(type, rawName);

/** One saved edit that no longer answers its base copy (ADR 0001). */
export type StaleEdit =
	| { kind: 'expired'; fieldId: string; accepted: string; base: string }
	| {
			kind: 'orphaned';
			fieldId: string;
			accepted: string;
			/** Title of the page an inherited card's words now come from (D2). */
			linkedPage?: string;
	  };

/**
 * Red blocks a Karl save, amber is advisory (`cost` has `required: true` on its inner radio,
 * but the optional block itself is not required to save).
 */
export type GapSeverity = 'blocking' | 'advisory';

export function flagSeverityOf(type: string, rawName: string): GapSeverity {
	return requiredToSave(panelFor(type, rawName)) ? 'blocking' : 'advisory';
}

/** e.g. `New: Transaction → Content` — the tab Karl opens on. */
export function karlNavPath(type: unknown): string {
	return (KARL_NAV as unknown as Record<string, string>)[String(type)] ?? '';
}

/** Karl add-page URL segment per content type (lookup required for non-slug names like `aboutpage` and `resourcecollection`). */
const FORM_SEGMENT: Record<string, string> = {
	Transaction: 'transaction',
	Information: 'information',
	'Resource Collection': 'resourcecollection',
	Campaign: 'campaign',
	Topic: 'topic',
	Agency: 'agency',
	'About us': 'aboutpage',
	Report: 'report',
	// Model names from docs/karl-export-field-map.md's "Types not yet in use"
	// table, which records the `<model>` for every captured type.
	'Step by step': 'stepbystep',
	Location: 'locationpage'
};

/** The add-page form for a content type, or the Wagtail page list if unknown. */
export function karlFormUrl(type: unknown): string {
	const segment = FORM_SEGMENT[String(type)];
	return segment
		? `https://api.sf.gov/admin/pages/add/sf/${segment}/2/`
		: 'https://api.sf.gov/admin/pages/';
}

/**
 * The record's expired and orphaned edits, expired first, each by field id. An
 * orphaned edit on an inherited card names the page its words now come from.
 */
export function staleEditsOf(
	record: ReviewRecord | null,
	page: AnyEntry = {},
	pages: Corpus = {}
): StaleEdit[] {
	if (!record) return [];
	const byId = (a: [string, unknown], b: [string, unknown]) => a[0].localeCompare(b[0]);
	return [
		...Object.entries(record.expired ?? {})
			.sort(byId)
			.map(([fieldId, e]): StaleEdit => ({ kind: 'expired', fieldId, ...e })),
		...Object.entries(record.orphaned ?? {})
			.sort(byId)
			.map(([fieldId, accepted]): StaleEdit => {
				const target = inheritedTargetOf(page, fieldId);
				const title = target ? (pages as Record<string, { title?: unknown }>)[target]?.title : null;
				return typeof title === 'string'
					? { kind: 'orphaned', fieldId, accepted, linkedPage: title }
					: { kind: 'orphaned', fieldId, accepted };
			})
	];
}

/** Stale edits section placed above panels so editors resolve conflicts before copying into Karl. */
export function staleEditsMarkdown(stale: StaleEdit[]): string {
	if (stale.length === 0) return '';
	const lines = ['## Saved edits that need a decision', ''];
	for (const e of stale) {
		if (e.kind === 'expired') {
			lines.push(`- **Expired** \`${e.fieldId}\`: the base copy changed after this was saved.`);
			lines.push(`  - Saved wording: ${e.accepted}`);
			lines.push(`  - Base copy now: ${e.base}`);
		} else if (e.linkedPage) {
			lines.push(
				`- **Orphaned** \`${e.fieldId}\`: this card's words come from the linked page "${e.linkedPage}". Change them there.`
			);
			lines.push(`  - Saved wording: ${e.accepted}`);
		} else {
			lines.push(`- **Orphaned** \`${e.fieldId}\`: this field is no longer on the page.`);
			lines.push(`  - Saved wording: ${e.accepted}`);
		}
	}
	lines.push('', '');
	return lines.join('\n');
}

/** Puts the stale-edits section above the first panel of a rendered transcript. */
export function withStale(markdown: string, stale: StaleEdit[]): string {
	const section = staleEditsMarkdown(stale);
	if (!section) return markdown;
	const at = markdown.indexOf('\n### ');
	return at === -1
		? markdown + '\n' + section
		: markdown.slice(0, at + 1) + section + markdown.slice(at + 1);
}

/** Build the portable Markdown transcript for `page` (as recorded). */
export function buildTranscriptMarkdown(
	page: AnyEntry,
	pages: Corpus,
	record: ReviewRecord | null = null
): string {
	const transcript = transcriptFor(page, record, pages);
	const stale = staleEditsOf(record, page, pages);
	return exportMarkdown(transcript, stale, pages, page);
}

/**
 * The export as an editor works through it: stale edits above the first panel,
 * the panels, then the pages to pick once the copy is pasted. That last part
 * is at the end because it is the last thing done; see `./afterPaste`.
 */
function exportMarkdown(
	transcript: Transcript,
	stale: StaleEdit[],
	pages: Corpus,
	page: AnyEntry
): string {
	const body = withStale(transcriptMarkdown(transcript), stale);
	const after = afterPasteMarkdown(pagesToLink(transcript, pages, page));
	return after ? `${body.trimEnd()}\n\n${after}` : body;
}

export type BlueprintHandoff = {
	stale: StaleEdit[];
	markdown: string;
};

/** Record-dependent handoff data for Build in Karl (stale edits + .md export). */
export function handoffFor(
	page: AnyEntry,
	pages: Corpus,
	record: ReviewRecord | null = null
): BlueprintHandoff {
	const transcript = transcriptFor(page, record, pages);
	const stale = staleEditsOf(record, page, pages);
	return {
		stale,
		markdown: exportMarkdown(transcript, stale, pages, page)
	};
}
