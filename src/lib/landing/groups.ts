/**
 * The landing page's themed sections: which corpus page is listed under which
 * heading, and in what order.
 *
 * The strings in `pages` are ROUTABLE IDS, as produced by `routableId()` in
 * `$lib/corpus/pageId` -- the `pages.path` / `pageStore.pages[].id` form that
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
import { isDraftPath } from '$lib/corpus/draftPath';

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

/** Per-section custom page order, persisted per device (`devicePrefs`). */
export type QueueSectionOrder = Record<string, string[]>;

const SECTION_HEADINGS: Record<string, string> = {
	...Object.fromEntries(PAGE_GROUPS.map((g) => [g.id, g.heading])),
	ungrouped: 'Other pages',
	drafts: 'Proposed pages'
};

/**
 * Sorts `paths` under the landing page's headings, in its order: the themes of
 * `PAGE_GROUPS` (each in its authored order), then "Other pages" for a corpus
 * page no group claims, then "Proposed pages" for AI drafts, which carry no
 * theme. A path not in `paths` is left out, and every path in `paths` lands
 * somewhere -- an unclaimed page is listed rather than dropped.
 *
 * Shared by the landing page and the review queue so the two lists cannot
 * order the same pages differently. Empty sections are returned; callers
 * filter them when they render.
 */
export function groupPaths(paths: readonly string[]): PageSection[] {
	const present = new Set(paths);
	const grouped = new Set<string>(PAGE_GROUPS.flatMap((g) => g.pages as readonly string[]));
	const drafts = paths.filter(isDraftPath);
	const ungrouped = paths.filter((p) => !grouped.has(p) && !isDraftPath(p));
	return [
		...PAGE_GROUPS.map((g) => ({
			id: g.id,
			heading: g.heading,
			paths: (g.pages as readonly string[]).filter((p) => present.has(p))
		})),
		...(ungrouped.length > 0
			? [{ id: 'ungrouped', heading: 'Other pages', paths: ungrouped }]
			: []),
		...(drafts.length > 0 ? [{ id: 'drafts', heading: 'Proposed pages', paths: drafts }] : [])
	];
}

/**
 * Applies a device-persisted `QueueSectionOrder` on top of `groupPaths(paths)`.
 *
 * Every path in `paths` appears in at most one section: custom-placed paths
 * take their saved section and position first, and any path not named in
 * `customOrder` (e.g. a newly proposed draft or untouched section) falls back to
 * its default `groupPaths` section. Paths in `customOrder` that are absent from
 * `paths` (filtered out, retired, or signed out) are skipped without mutating
 * the saved order.
 */
export function orderGroupedSections(
	paths: readonly string[],
	customOrder?: QueueSectionOrder | null
): PageSection[] {
	const base = groupPaths(paths);
	if (!customOrder || Object.keys(customOrder).length === 0) return base;

	const present = new Set(paths);
	const placed = new Set<string>();
	const byId = new Map<string, PageSection>();

	// Seed every themed section (plus ungrouped/drafts if present in base or customOrder)
	const candidateIds: string[] = PAGE_GROUPS.map((g) => g.id);
	if (base.some((s) => s.id === 'ungrouped') || (customOrder.ungrouped?.length ?? 0) > 0) {
		candidateIds.push('ungrouped');
	}
	if (base.some((s) => s.id === 'drafts') || (customOrder.drafts?.length ?? 0) > 0) {
		candidateIds.push('drafts');
	}

	for (const id of candidateIds) {
		const ordered: string[] = [];
		for (const p of customOrder[id] ?? []) {
			if (!present.has(p) || placed.has(p)) continue;
			placed.add(p);
			ordered.push(p);
		}
		byId.set(id, { id, heading: SECTION_HEADINGS[id] ?? id, paths: ordered });
	}

	// Place any remaining paths (untouched sections or newly added pages) in their default section.
	for (const section of base) {
		let target = byId.get(section.id);
		if (!target) {
			target = { id: section.id, heading: section.heading, paths: [] };
			byId.set(section.id, target);
		}
		for (const p of section.paths) {
			if (!placed.has(p)) {
				placed.add(p);
				target.paths.push(p);
			}
		}
	}

	// Drop empty dynamic buckets (ungrouped/drafts) while keeping themed sections
	// so callers can choose whether to render empty themed drop zones.
	const themedIds = new Set<string>(PAGE_GROUPS.map((g) => g.id));
	return [...byId.values()].filter((s) => themedIds.has(s.id) || s.paths.length > 0);
}

/**
 * Computes the updated `QueueSectionOrder` after dragging `path` into
 * `targetSectionId` (either relative to `targetPath` or at the end/start of
 * the section container). Returns `null` when the drop is a no-op.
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
	if (!path || !targetSectionId) return null;
	if (targetPath === path) return null;

	const sourceExists = sections.some((s) => s.paths.includes(path));
	if (!sourceExists) return null;

	const nextSections = sections.map((s) => ({
		id: s.id,
		paths: s.paths.filter((p) => p !== path)
	}));

	let target = nextSections.find((s) => s.id === targetSectionId);
	if (!target) {
		target = { id: targetSectionId, paths: [] };
		nextSections.push(target);
	}

	let insertAt: number;
	if (targetPath !== undefined) {
		const idx = target.paths.indexOf(targetPath);
		if (idx === -1) insertAt = target.paths.length;
		else insertAt = dropPosition === 'after' ? idx + 1 : idx;
	} else {
		insertAt = dropPosition === 'before' ? 0 : target.paths.length;
	}

	target.paths.splice(insertAt, 0, path);

	const out: QueueSectionOrder = {};
	for (const s of nextSections) {
		if (s.paths.length > 0 || s.id in SECTION_HEADINGS) {
			out[s.id] = s.paths;
		}
	}
	return out;
}
