/**
 * Wagtail's Content Checker, run on the copy before it reaches Karl.
 *
 * Wagtail checks a page as it is edited and flags, among others, a bold
 * paragraph standing in for a heading (`p-as-heading`), an empty heading
 * (`empty-heading`), a link whose text does not say where it goes
 * (`link-name`) and a missing meta description (`empty-meta-description`).
 * Copy pasted from this tool should arrive passing them, so the same patterns
 * are read here from the transcript -- the values Build in Karl copies -- and
 * `contentChecks.test.ts` holds the corpus to them.
 *
 * Two project rules ride along because they fail the same reader: a PDF link
 * must say "(PDF, <size>)" so nobody downloads a file blind, and two different
 * documents on one page must not share a title, because Karl uses a document's
 * title as its link text and a screen reader's link list could not tell them
 * apart.
 *
 * These are patterns, not Wagtail's own implementation; the real checker is
 * the last word, which is why the first paste into Karl is still a test.
 */
import type { Transcript } from './transcript';

export type CheckRule =
	| 'p-as-heading'
	| 'markdown-heading'
	| 'empty-heading'
	| 'link-name-raw-url'
	| 'link-name-generic'
	| 'link-name-duplicate'
	| 'pdf-link-unlabelled'
	| 'duplicate-document-title'
	| 'empty-meta-description';

export type CheckFinding = { rule: CheckRule; field: string; detail: string };

const LINK = /\[([^\]]+)\]\(([^)]+)\)/g;
const GENERIC =
	/^(click here|here|learn more|more|read more|this page|this link|link|more info(rmation)?|details|website)$/i;
const URL_LIKE = /^(https?:\/\/|www\.)|^[\w-]+(\.[\w-]+)*\.(gov|org|com|net)(\/\S*)?$/i;
const PDF_LABEL = /\(PDF,\s*[\d.,]+\s*(KB|MB)\)/i;
/** Labels of fields that are headings, not text: a block title or a section title. */
const HEADING_FIELD =
	/(^|— )(Title|Section title|Heading 2|Custom section heading|Accordion title)$/;

export function contentCheckFindings(transcript: Transcript): CheckFinding[] {
	const findings: CheckFinding[] = [];
	const linkTargets = new Map<string, string>();
	const documentTitles = new Map<string, string>();

	for (const entry of transcript.entries) {
		const fields: { label: string; value: string }[] = entry.fields ?? [];
		for (const field of fields) {
			const name = `${String(entry.uiLabel)} › ${field.label}`;
			const value = String(field.value ?? '');
			const add = (rule: CheckRule, detail: string) => findings.push({ rule, field: name, detail });

			if (field.label.startsWith('Meta description') && !value.trim())
				add('empty-meta-description', '');
			if (HEADING_FIELD.test(field.label) && !value.trim()) add('empty-heading', '');

			// A document entry is `Entry N — Title`, `— Text`, `— Document to upload`.
			// The same file listed twice under one title is fine (one form in
			// several languages); one title on two files is what a link list
			// cannot tell apart.
			const documentEntry = /^(Entry \d+) — Title$/.exec(field.label)?.[1];
			const file =
				documentEntry === undefined
					? undefined
					: fields.find((f) => f.label.startsWith(`${documentEntry} — Document to upload`))?.value;
			if (file !== undefined && value.trim()) {
				const seen = documentTitles.get(value);
				if (seen !== undefined && seen !== file) add('duplicate-document-title', value);
				if (seen === undefined) documentTitles.set(value, file);
			}

			for (const line of value.split('\n')) {
				const text = line.trim();
				if (/^\*\*[^*]+\*\*:?$/.test(text)) add('p-as-heading', text);
				if (/^#{1,6}\s/.test(text)) add('markdown-heading', text);
			}
			for (const [, label, target] of value.matchAll(LINK)) {
				const words = label.trim();
				if (URL_LIKE.test(words)) add('link-name-raw-url', words);
				if (GENERIC.test(words)) add('link-name-generic', words);
				if (/\.pdf($|[?#])/i.test(target) && !PDF_LABEL.test(words))
					add('pdf-link-unlabelled', words);
				const seen = linkTargets.get(words);
				if (seen !== undefined && seen !== target) add('link-name-duplicate', words);
				if (seen === undefined) linkTargets.set(words, target);
			}
		}
	}
	return findings;
}
