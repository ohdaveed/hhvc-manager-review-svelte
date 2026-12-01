import { deriveFieldKey } from '#lib/corpus/fieldKey.ts';
import { sectionDisplayLabel } from '#lib/corpus/fieldResolver.ts';
import type { CorpusPage } from '#lib/corpus/fields.ts';
import { PLACEMENT_LABELS, type PagePlacements, type PlacementStatus } from './placement';

export type ReadinessBadge =
	'populated' | 'ai-drafted' | 'mapped' | 'needs-fix' | 'unconfirmed' | 'unmapped';

/** One string inside a row that Karl has something to say about. */
export type ReadinessDetail = {
	fieldId: string;
	label: string;
	badge: ReadinessBadge;
	badgeLabel: string;
	reasons: string[];
};

export type ReadinessRow = {
	id: string;
	label: string;
	badge: ReadinessBadge;
	badgeLabel: string;
	highlightKind: 'field' | 'section' | 'whatToKnow';
	highlightTarget: string;
	karlPanel: string | null;
	reasons: string[];
	/** The details inside it with reasons of their own: the set `outlineSummary` counts. */
	details: ReadinessDetail[];
};

export type ReadinessSummary = {
	/** Rows that map into Karl, out of the rows listed: the same rows, so the count adds up. */
	inKarlCount: number;
	totalCount: number;
	unit: 'items';
	rows: ReadinessRow[];
};

type SectionShape = {
	fieldKey?: unknown;
	heading?: unknown;
};

type PageShape = CorpusPage & {
	id?: string;
	title?: unknown;
	summary?: unknown;
	whatToKnow?: unknown;
	sections?: SectionShape[];
};

export const READINESS_BADGE_LABEL: Record<ReadinessBadge, string> = {
	// A field with copy that lands in a panel says what a placed section says:
	// "Populated" was a fifth name for the same state (critique, 2026-12-01).
	populated: PLACEMENT_LABELS.placed.readiness,
	'ai-drafted': 'AI-drafted',
	mapped: PLACEMENT_LABELS.placed.readiness,
	'needs-fix': PLACEMENT_LABELS['needs-fix'].readiness,
	unconfirmed: PLACEMENT_LABELS.unconfirmed.readiness,
	unmapped: PLACEMENT_LABELS.unplaced.readiness
};

/**
 * Each badge's tint, beside its label so the two are read together: a badge
 * that shares a label shares a style. `populated` and `mapped` both say "Goes
 * into Karl" and were green and blue, a difference carried by colour alone
 * (audit, 2026-12-01). Text on tint: green 5.4:1, amber 5.15:1, slate on grey
 * and blue on its tint above 4.5:1.
 */
export const READINESS_BADGE_CLASS: Record<ReadinessBadge, string> = {
	populated: 'bg-sfds-green-l1 text-sfds-green',
	'ai-drafted': 'bg-sfds-blue-l1 text-sfds-action',
	mapped: 'bg-sfds-green-l1 text-sfds-green',
	'needs-fix': 'bg-sfds-amber-l1 text-sfds-amber',
	unconfirmed: 'bg-muted text-sfds-slate-l3',
	unmapped: 'bg-muted text-sfds-slate-l3'
};

function mapFieldBadge(
	status: PlacementStatus | undefined,
	hasValue: boolean,
	isDraft: boolean
): ReadinessBadge {
	if (!hasValue) return 'unmapped';
	if (status === 'unplaced') return 'unmapped';
	if (status === 'needs-fix') return 'needs-fix';
	if (status === 'unconfirmed') return 'unconfirmed';
	return isDraft ? 'ai-drafted' : 'populated';
}

function mapSectionBadge(status: PlacementStatus | undefined): ReadinessBadge {
	if (status === 'unplaced' || !status) return 'unmapped';
	if (status === 'needs-fix') return 'needs-fix';
	if (status === 'unconfirmed') return 'unconfirmed';
	return 'mapped';
}

/**
 * Derives the ordered Karl Readiness rows shown in the Fields tab from the
 * page's live copy and its Karl placements.
 *
 * @param placements `page`'s placements (`placementsFor`), computed by the
 *   caller: the same ones the Karl outline draws, so a row here cannot say
 *   something the outline over the same copy does not.
 */
export function buildReadinessSummary(
	page: PageShape | null | undefined,
	placements: PagePlacements | null | undefined,
	options: { isDraft?: boolean } = {}
): ReadinessSummary {
	if (!page || !placements) {
		return { inKarlCount: 0, totalCount: 0, unit: 'items', rows: [] };
	}

	const isDraft = options.isDraft === true;
	const rows: ReadinessRow[] = [];

	const titleText = typeof page.title === 'string' ? page.title.trim() : '';
	const titlePlacement = placements.fields.get('title');
	const titleBadge = mapFieldBadge(titlePlacement?.status, titleText.length > 0, isDraft);
	rows.push({
		id: 'title',
		label: 'Title / H1',
		badge: titleBadge,
		badgeLabel: READINESS_BADGE_LABEL[titleBadge],
		highlightKind: 'field',
		highlightTarget: 'title',
		karlPanel: titlePlacement?.rawName ?? null,
		reasons: titlePlacement?.reasons ?? [],
		details: []
	});

	const summaryText = typeof page.summary === 'string' ? page.summary.trim() : '';
	const summaryPlacement = placements.fields.get('summary');
	const summaryBadge = mapFieldBadge(summaryPlacement?.status, summaryText.length > 0, isDraft);
	rows.push({
		id: 'summary',
		label: 'Summary / Lead',
		badge: summaryBadge,
		badgeLabel: READINESS_BADGE_LABEL[summaryBadge],
		highlightKind: 'field',
		highlightTarget: 'summary',
		karlPanel: summaryPlacement?.rawName ?? null,
		reasons: summaryPlacement?.reasons ?? [],
		details: []
	});

	if (page.whatToKnow) {
		const wtkBadge = mapSectionBadge(placements.whatToKnow?.status);
		rows.push({
			id: 'whatToKnow',
			label: 'What to know',
			badge: wtkBadge,
			badgeLabel: READINESS_BADGE_LABEL[wtkBadge],
			highlightKind: 'whatToKnow',
			highlightTarget: 'whatToKnow',
			karlPanel: placements.whatToKnow?.rawName ?? null,
			reasons: placements.whatToKnow?.reasons ?? [],
			details: []
		});
	}

	const sections = Array.isArray(page.sections) ? page.sections : [];

	sections.forEach((section, index) => {
		const key =
			typeof section.fieldKey === 'string' && section.fieldKey
				? section.fieldKey
				: deriveFieldKey(section, index);
		const placement = placements.sections.get(key);
		const badge = mapSectionBadge(placement?.status);

		rows.push({
			id: `section:${key}`,
			label: sectionDisplayLabel(section.heading, index),
			badge,
			badgeLabel: READINESS_BADGE_LABEL[badge],
			highlightKind: 'section',
			highlightTarget: key,
			karlPanel: placement?.rawName ?? null,
			reasons: placement?.reasons ?? [],
			details: []
		});
	});

	// The details `outlineSummary` counts: a field with reasons of its own that
	// is not unplaced. Each goes under the row it belongs to; one that belongs
	// to none (a page-level field) gets a row of its own, so none goes uncounted.
	const byId = new Map(rows.map((r) => [r.id, r]));
	for (const [fieldId, f] of placements.fields) {
		if (f.reasons.length === 0 || f.status === 'unplaced') continue;
		if (fieldId === 'title' || fieldId === 'summary') continue; // their own rows say it
		const sec = fieldId.match(/^sections\.([^.]+)\./)?.[1];
		const home =
			(sec && byId.get(`section:${sec}`)) ||
			(fieldId.startsWith('whatToKnow') ? byId.get('whatToKnow') : undefined);
		let target = home;
		if (!target) {
			target = byId.get('other');
			if (!target) {
				target = {
					id: 'other',
					label: 'Other details',
					badge: 'mapped',
					badgeLabel: READINESS_BADGE_LABEL.mapped,
					highlightKind: 'field',
					highlightTarget: fieldId,
					karlPanel: null,
					reasons: [],
					details: []
				};
				byId.set('other', target);
				rows.push(target);
			}
		}
		const badge = f.status === 'needs-fix' ? 'needs-fix' : 'unconfirmed';
		target.details.push({
			fieldId,
			label: f.label || fieldId,
			badge,
			badgeLabel: READINESS_BADGE_LABEL[badge],
			reasons: f.reasons
		});
	}

	return {
		inKarlCount: rows.filter((row) => row.badge !== 'unmapped').length,
		totalCount: rows.length,
		unit: 'items',
		rows
	};
}
