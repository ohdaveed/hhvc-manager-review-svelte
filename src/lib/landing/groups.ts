/**
 * The landing page's themed sections: which corpus page is listed under which
 * heading, and in what order.
 *
 * The strings in `pages` are ROUTABLE IDS, as produced by `routableId()` in
 * `#lib/corpus/pageId` -- the `pages.path` / `pageStore.pages[].id` form that
 * `/review/[slug]` matches. They are NOT module filenames:
 * `src/lib/data/hhvc-inspection-scope.ts` has the slug
 * `sf.gov/information/learn-what-hhvc-can-inspect` and so appears here as
 * `information-learn-what-hhvc-can-inspect`.
 *
 * The mapping is hand-authored because nothing in the corpus can derive it. A
 * page's `type` is the Karl CMS template (Information, Step-by-step, Report,
 * ...), which describes how a page is built rather than what it is about. So
 * it cannot produce themes.
 *
 * Hand-authored means it can fall behind the corpus. `groups.spec.ts` is what
 * stops a new corpus module silently vanishing from the landing page: it fails,
 * naming the id, when a corpus page is in no group, in two groups, or when a
 * group names an id the corpus does not have.
 */
import { isDraftPath } from '#lib/corpus/draftPath.ts';

export const PAGE_GROUPS = [
	{
		id: 'report',
		heading: 'Report a problem',
		pages: [
			'report-rats-or-mice',
			'report-animal-waste-on-property',
			'report-bed-bugs',
			'report-cockroaches-or-other-insects',
			'report-mosquitoes-or-standing-water',
			'report-pigeon-droppings-nesting-or-feeding',
			'report-sewage-leak-or-backup',
			'report-mold',
			'report-garbage-clutter-or-overgrown-plants',
			'step-by-step-report-a-pest-problem',
			'information-what-happens-after-you-report-housing-pest-problem',
			'information-tenant-rights-and-reporting-housing-conditions'
		]
	},
	{
		id: 'inspections',
		heading: 'Inspections and violations',
		pages: [
			'information-learn-what-hhvc-can-inspect',
			'find-healthy-housing-inspector-by-neighborhood',
			'step-by-step-correct-a-violation-and-close-your-case',
			'question-notice-of-violation',
			'information-tenant-steps-after-notice-of-violation',
			'report-health-code-article-11-plain-language'
		]
	},
	{
		id: 'records',
		heading: 'Records, fees and payments',
		pages: [
			'find-complaints-and-inspection-records',
			'find-residential-hotel-and-shelter-records',
			'make-public-records-request-environmental-health',
			'pay-healthy-housing-citation',
			'pay-your-annual-healthy-housing-fee-apartment-buildings',
			'report-healthy-housing-inspections-annual-summary'
		]
	},
	{
		id: 'prevention',
		heading: 'Pests and prevention',
		pages: [
			'rat-free-blocks',
			'integrated-pest-management-education',
			'mosquito-control-program',
			'mosquito-education-workshop',
			'information-bed-bugs-prevent-find-and-prepare-for-treatment',
			'information-keep-rats-and-mice-out-of-your-home',
			'information-get-rid-of-cockroaches-without-heavy-pesticides',
			'information-reduce-moisture-and-mold-in-your-home',
			'information-what-to-expect-when-your-building-is-treated-for-pests'
		]
	},
	{
		id: 'owners',
		heading: 'Property owners and managers',
		pages: [
			'property-owner-responsibilities-hhvc',
			'information--article-11-compliance-for-property-owners',
			'information-integrated-pest-management-for-property-owners-and-managers'
		]
	},
	{
		id: 'about',
		heading: 'About HHVC',
		pages: [
			'departments--healthy-housing-and-vector-control',
			'departments--healthy-housing-and-vector-control--about',
			'topics--healthy-housing-conditions',
			'location-environmental-health-office',
			'resource-guides-in-other-languages'
		]
	}
] as const satisfies readonly { id: string; heading: string; pages: readonly string[] }[];

/** One heading's worth of pages, as the landing page and the review queue list them. */
export type PageSection = { id: string; heading: string; paths: string[] };

/**
 * A reviewer's own page order, saved by dragging rows in the review queue:
 * section id to the paths in that section, in order. Per device, in
 * `localStorage` (`pageStore.queueSectionOrder`), for the same reason as the
 * walkthrough's copied steps: `pages` is shared over realtime, so storing it
 * there would reorder everyone's queue.
 *
 * A preference over the default, never a replacement for it: a path it does not
 * name falls back to its default section, and a path it names that is no
 * longer listed is skipped. So a page added after the order was saved still
 * appears, and a retired one does not come back.
 */
export type QueueSectionOrder = Record<string, string[]>;

const UNGROUPED = { id: 'ungrouped', heading: 'Other pages' } as const;
const DRAFTS = { id: 'drafts', heading: 'AI-drafted pages' } as const;

/** Every section a path can be listed under. */
const SECTION_IDS: readonly string[] = [...PAGE_GROUPS.map((g) => g.id), UNGROUPED.id, DRAFTS.id];

/**
 * Sorts `paths` under the landing page's headings, in its order: the themes of
 * `PAGE_GROUPS` (each in its authored order), then "Other pages" for a corpus
 * page no group claims, then "AI-drafted pages" for AI drafts, which carry no
 * theme. A path not in `paths` is left out, and every path in `paths` lands
 * somewhere -- an unclaimed page is listed rather than dropped.
 *
 * `saved` is the reviewer's own order (`QueueSectionOrder`), applied over that
 * default: a saved path takes its saved section and place, ahead of any path
 * the order does not name.
 *
 * Shared by the landing page, the review queue and `queueOrder` -- and so the
 * toolbar's previous/next, the next undecided page and the resume point -- so
 * none of them can order the same pages differently. Empty themed sections are
 * returned; callers filter them when they render.
 */
export function groupPaths(
	paths: readonly string[],
	saved: QueueSectionOrder | null = null
): PageSection[] {
	const present = new Set(paths);
	const grouped = new Set<string>(PAGE_GROUPS.flatMap((g) => g.pages as readonly string[]));
	const drafts = paths.filter(isDraftPath);
	const ungrouped = paths.filter((p) => !grouped.has(p) && !isDraftPath(p));
	const base: PageSection[] = [
		...PAGE_GROUPS.map((g) => ({
			id: g.id,
			heading: g.heading,
			paths: (g.pages as readonly string[]).filter((p) => present.has(p))
		})),
		{ ...UNGROUPED, paths: ungrouped },
		{ ...DRAFTS, paths: drafts }
	];
	const sections = saved ? applySavedOrder(base, saved, present) : base;
	// "Other pages" and "AI-drafted pages" exist only while they hold a page.
	return sections.filter(
		(s) => s.paths.length > 0 || (s.id !== UNGROUPED.id && s.id !== DRAFTS.id)
	);
}

function applySavedOrder(
	base: PageSection[],
	saved: QueueSectionOrder,
	present: ReadonlySet<string>
): PageSection[] {
	const placed = new Set<string>();
	const ordered = base.map((section) => {
		const paths: string[] = [];
		for (const p of saved[section.id] ?? []) {
			if (present.has(p) && !placed.has(p)) {
				placed.add(p);
				paths.push(p);
			}
		}
		return { ...section, paths };
	});
	// Then every path the saved order does not place, in its default section.
	base.forEach((section, i) => {
		for (const p of section.paths) if (!placed.has(p)) ordered[i].paths.push(p);
	});
	return ordered;
}

/**
 * The saved order after a drag: `path` moved into `targetSectionId`, before or
 * after `targetPath`, or to the end of the section when dropped on the section
 * itself. `sections` is what the queue is showing (`groupPaths`). `null` when
 * the drop changes nothing, so a stray drop does not save an order that is the
 * default in all but name.
 */
export function movePageInSections(
	sections: readonly PageSection[],
	move: {
		path: string;
		targetSectionId: string;
		targetPath?: string;
		dropPosition?: 'before' | 'after' | null;
	}
): QueueSectionOrder | null {
	const { path, targetSectionId, targetPath, dropPosition } = move;
	if (targetPath === path || !SECTION_IDS.includes(targetSectionId)) return null;
	if (!sections.some((s) => s.paths.includes(path))) return null;

	const next = sections.map((s) => ({ id: s.id, paths: s.paths.filter((p) => p !== path) }));
	let target = next.find((s) => s.id === targetSectionId);
	if (!target) {
		target = { id: targetSectionId, paths: [] };
		next.push(target);
	}
	const at = targetPath === undefined ? -1 : target.paths.indexOf(targetPath);
	const insertAt = at === -1 ? target.paths.length : dropPosition === 'after' ? at + 1 : at;
	target.paths.splice(insertAt, 0, path);

	const same = (a: readonly string[], b: readonly string[]) =>
		a.length === b.length && a.every((p, i) => p === b[i]);
	if (next.every((n) => same(n.paths, sections.find((s) => s.id === n.id)?.paths ?? [])))
		return null;

	return Object.fromEntries(next.filter((s) => s.paths.length > 0).map((s) => [s.id, s.paths]));
}
