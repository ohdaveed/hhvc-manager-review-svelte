/**
 * The pages an editor has to pick in Karl after pasting a page's copy, and the
 * order the corpus can be built in at all.
 *
 * A clipboard cannot carry an internal link: Karl's Link tool asks for
 * "Internal link if the page you are linking to is on SF.gov" and finds it by
 * searching the page tree (Karl help centre, "Body, Main body, Text and
 * title"), so `clipboardHtmlOf` writes an internal link as its words only. The
 * transcript already says so link by link, under each panel. What it did not
 * say is the whole of it in one place -- measured 2026-12-19, 112 internal
 * links and 91 page choosers across the 41 pages -- or that the page being
 * picked has to EXIST in Karl first, and most of these are new pages.
 *
 * That second point decides the build order, and there is no order that
 * avoids it: the Agency page lists every service and every page picks the
 * Agency as its required Primary agency, so all 41 pages sit in one link
 * loop. `linkLoop` measures that rather than this comment asserting it. The
 * way through a loop is two passes: create every page's shell first, then
 * paste and pick.
 */
import { panelsFor } from '#lib/legacy-core/karl-blocks.js';
import { requiredToSave } from './schema';
import type { Corpus, Transcript } from './transcript';
import { transcriptFor } from './transcript';

/** One page to pick in Karl, with every place on this page that picks it. */
export type PageToLink = {
	title: string;
	/**
	 * `mockup`: one of the pages in this corpus, so its shell must exist in
	 * Karl before it can be picked. `live`: already on sf.gov. `unknown`: named
	 * by title only; find it in Karl by searching for that title.
	 */
	source: 'mockup' | 'live' | 'unknown';
	/** Corpus key, for a `mockup` page. */
	pageKey?: string;
	/** The sf.gov address: the corpus slug, or the live URL. */
	address?: string;
	/** Where on this page the pick is made, in reading order, without repeats. */
	where: string[];
};

type CorpusPage = { title?: unknown; slug?: unknown; type?: unknown };

const pagesOf = (corpus: Corpus) => corpus as Record<string, CorpusPage>;

/** The corpus key whose page carries this exact title, if exactly one does. */
function keyByTitle(corpus: Corpus, title: string): string | undefined {
	const hits = Object.entries(pagesOf(corpus)).filter(([, page]) => page.title === title);
	return hits.length === 1 ? hits[0][0] : undefined;
}

/**
 * Every page `transcript` asks the editor to pick: the Link tool's internal
 * links and every page chooser, the Primary agency included. Deduplicated by
 * destination, so a page linked from four panels is one line naming four.
 */
export function pagesToLink(
	transcript: Transcript,
	corpus: Corpus,
	self: { slug?: unknown } = {}
): PageToLink[] {
	const byId = new Map<string, PageToLink>();
	const agencies = Object.keys(pagesOf(corpus)).filter((k) => pagesOf(corpus)[k].type === 'Agency');
	const add = (id: string, make: () => Omit<PageToLink, 'where'>, where: string) => {
		// A page never picks itself: the Agency page's own Primary agency is itself.
		if (id.startsWith('key:') && pagesOf(corpus)[id.slice(4)]?.slug === self.slug && self.slug)
			return;
		const found = byId.get(id) ?? { ...make(), where: [] };
		if (!found.where.includes(where)) found.where.push(where);
		byId.set(id, found);
	};
	const fromKey = (key: string) => () => {
		const page = pagesOf(corpus)[key];
		return {
			title: String(page.title ?? key),
			source: 'mockup' as const,
			pageKey: key,
			address: String(page.slug ?? '')
		};
	};

	for (const entry of transcript.entries) {
		const panel = String(entry.uiLabel ?? entry.rawName ?? '');
		// Most pages carry no Primary agency at all, and the transcript flags it
		// for hand entry rather than naming a page. Karl requires it, and the
		// corpus has one Agency page, so that is the page to pick.
		if (entry.rawName === 'primary_agency' && !entry.choices?.length && agencies.length === 1)
			add(`key:${agencies[0]}`, fromKey(agencies[0]), panel);
		for (const choice of entry.choices ?? []) {
			const label = String(choice.label ?? '');
			const slug = String(choice.slug ?? '');
			// A chooser names its page by key when the corpus holds it; the
			// Primary agency names it by title only, so the title is matched
			// back to a key before it is treated as a page off-corpus.
			const key =
				typeof choice.pageKey === 'string' && choice.pageKey in pagesOf(corpus)
					? choice.pageKey
					: keyByTitle(corpus, label);
			if (key) add(`key:${key}`, fromKey(key), panel);
			else if (/^https?:\/\//.test(slug))
				add(`url:${slug}`, () => ({ title: label, source: 'live', address: slug }), panel);
			else if (label) add(`title:${label}`, () => ({ title: label, source: 'unknown' }), panel);
		}
		for (const link of entry.links ?? []) {
			const target = String(link.target ?? '');
			if (!(target in pagesOf(corpus))) continue; // external: the clipboard carries it
			add(`key:${target}`, fromKey(target), `${panel}: link “${String(link.label ?? '')}”`);
		}
	}
	return [...byId.values()];
}

/**
 * The "After you paste" section of a page's Markdown export: a checklist an
 * editor works down once the copy is in, with the pages that have to exist
 * first marked as such.
 */
export function afterPasteMarkdown(pages: readonly PageToLink[]): string {
	if (pages.length === 0) return '';
	const mockups = pages.filter((p) => p.source === 'mockup').length;
	const lines = ['## After you paste — pages to pick in Karl', ''];
	lines.push(
		`The copy above carries no internal links: Karl links to an SF.gov page by searching for it. Pick these ${pages.length} pages once the copy is in.` +
			(mockups
				? ` ${mockups} of them are new pages in this set, so each must already exist in Karl as at least a saved draft (see docs/karl-build-order.md).`
				: '')
	);
	lines.push('');
	for (const page of pages) {
		const tag =
			page.source === 'mockup'
				? 'new page in this set'
				: page.source === 'live'
					? 'live on sf.gov'
					: 'search Karl for this title';
		const address = page.address ? ` · \`${page.address}\`` : '';
		lines.push(`- [ ] **${page.title}** (${tag})${address}`);
		for (const where of page.where) lines.push(`  - ${where}`);
	}
	lines.push('');
	return lines.join('\n');
}

/** Every corpus page another page picks, keyed by corpus key: the edges of the build graph. */
export function pickGraph(corpus: Corpus): Map<string, Set<string>> {
	const graph = new Map<string, Set<string>>();
	for (const [key, page] of Object.entries(pagesOf(corpus))) {
		// No routable id: corpus pages are never drafts, which is all the id decides here.
		const transcript = transcriptFor(page as object, null, corpus);
		const targets = new Set(
			pagesToLink(transcript, corpus, page as CorpusPage).flatMap((p) =>
				p.pageKey ? [p.pageKey] : []
			)
		);
		targets.delete(key);
		graph.set(key, targets);
	}
	return graph;
}

/**
 * The largest set of pages that all reach one another through picks (the
 * largest strongly connected component, Tarjan's algorithm). No build order
 * can create these one at a time with every pick already available, which is
 * the whole argument for two passes, so it is measured rather than assumed.
 */
export function linkLoop(graph: Map<string, Set<string>>): string[] {
	let next = 0;
	const index = new Map<string, number>();
	const low = new Map<string, number>();
	const stack: string[] = [];
	const onStack = new Set<string>();
	let largest: string[] = [];

	const visit = (v: string) => {
		index.set(v, next);
		low.set(v, next);
		next += 1;
		stack.push(v);
		onStack.add(v);
		for (const w of graph.get(v) ?? []) {
			if (!graph.has(w)) continue;
			if (!index.has(w)) {
				visit(w);
				low.set(v, Math.min(low.get(v)!, low.get(w)!));
			} else if (onStack.has(w)) {
				low.set(v, Math.min(low.get(v)!, index.get(w)!));
			}
		}
		if (low.get(v) === index.get(v)) {
			const component: string[] = [];
			let w: string;
			do {
				w = stack.pop()!;
				onStack.delete(w);
				component.push(w);
			} while (w !== v);
			if (component.length > largest.length) largest = component;
		}
	};
	for (const v of graph.keys()) if (!index.has(v)) visit(v);
	return largest.length > 1 ? largest.sort() : [];
}

/**
 * The build order as a Markdown document: why it takes two passes, the shell
 * every page needs in pass 1, and what pass 2 does. `docs/karl-build-order.md`
 * is this output, pinned by a test so it cannot drift from the corpus.
 */
export function buildOrderMarkdown(corpus: Corpus): string {
	const graph = pickGraph(corpus);
	const loop = linkLoop(graph);
	const pages = Object.entries(pagesOf(corpus));
	const agencies = pages.filter(([, p]) => p.type === 'Agency');
	const rest = pages
		.filter(([, p]) => p.type !== 'Agency')
		.sort(
			([a], [b]) => (graph.get(b)?.size ?? 0) - (graph.get(a)?.size ?? 0) || a.localeCompare(b)
		);
	const incoming = new Map<string, number>();
	for (const targets of graph.values())
		for (const t of targets) incoming.set(t, (incoming.get(t) ?? 0) + 1);

	// What a shell must hold to save: every panel Karl requires to save, read
	// from the same schema predicate the placement gaps use, plus the slug.
	const toSave = (type: unknown) =>
		[
			...(panelsFor as unknown as (t: string) => { uiLabel: string }[])(String(type))
				.filter((panel) => requiredToSave(panel as never))
				.map((panel) => panel.uiLabel),
			'Slug'
		].join(', ');
	const row = ([key, p]: [string, CorpusPage]) =>
		`| ${String(p.title)} | ${String(p.type)} | \`${String(p.slug)}\` | ${toSave(p.type)} | ${incoming.get(key) ?? 0} | ${graph.get(key)?.size ?? 0} |`;

	return [
		'# Karl build order',
		'',
		'_Generated from the corpus by `src/lib/karl/afterPaste.ts`; `src/lib/karl/afterPaste.test.ts` fails when it is out of date. Do not edit by hand._',
		'',
		'## Why it takes two passes',
		'',
		`Karl links to an SF.gov page by picking it, so a page has to exist in Karl before anything can link to it. ${loop.length} of the ${pages.length} pages reach each other through those picks in one loop: the Agency page lists the services, and every page picks the Agency as its required Primary agency. No order builds them one at a time with every link ready.`,
		'',
		'So: create every page as a shell first, then paste.',
		'',
		'A shell has to save, and Karl checks required fields when you save a draft, not only when you publish: its help centre says an empty required field gives "an error message on saving" ([What’s new in 2026](https://sfdigitalservices.gitbook.io/karl-sf.gov-editor-help-center/welcome/whats-new-in-2026)). So each shell fills every field Karl requires to save, listed per page below, and nothing else.',
		'',
		'Picking a page that is still a draft works: Karl’s page search lists drafts and lets you choose them (checked in Karl on 2026-12-19), so pass 2 does not have to wait for anything to be published.',
		'',
		'## Pass 1: create the shells',
		'',
		'The Agency page comes first because every other page picks it as Primary agency, and Primary agency is required to save. Digital Services creates Agency pages.',
		'',
		'| Page | Type | Slug | Fill to save | Picked by | Picks |',
		'| --- | --- | --- | --- | --- | --- |',
		...agencies.map(row),
		...rest.map(row),
		'',
		'Pages are listed by how many pages they pick, most first, so the pages with the most linking to do in pass 2 are at the top.',
		'',
		'## Pass 2: paste and pick',
		'',
		'For each page, paste its copy from Build in Karl, then work down the "After you paste" list at the end of its Markdown export. Every page on that list exists by now.',
		'',
		'Three things the paste tests on 2026-12-19 showed (a Transaction, an Information and a Step by step page):',
		'',
		'- **Links to other SF.gov pages paste as plain text.** Select the words and add the link with the Link tool, choosing the page. The "After you paste" list names each one.',
		'- **A field that is only one bullet pastes as a plain paragraph.** Turn on the bulleted list in the empty field first, then paste. A field with a paragraph and a list, or a list of two or more, pastes as it should.',
		"- **Karl numbers the steps on a Step by step page itself.** Paste each step's title and description into its own Step block; do not type the number.",
		''
	].join('\n');
}
