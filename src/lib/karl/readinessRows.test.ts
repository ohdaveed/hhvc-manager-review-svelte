import { describe, expect, it } from 'vitest';
import { pagesByKey } from '#lib/data/index.ts';
import { placementsFor } from './placement';
import {
	READINESS_BADGE_CLASS,
	READINESS_BADGE_LABEL,
	buildReadinessSummary
} from './readinessRows';

const sampleTransactionPage = {
	id: 'report-rats-or-mice',
	slug: 'sf.gov/report-rats-or-mice',
	type: 'Transaction',
	title: 'Report rats or mice',
	summary: 'Report rodents in your building or neighborhood.',
	whatToKnow: {
		cost: 'Free',
		thingsToKnow: ['You can report anonymously.']
	},
	sections: [
		{
			fieldKey: 'what-to-do',
			heading: 'What to do',
			component: 'what-to-do',
			steps: [
				{
					title: 'Report online',
					text: ['Use the 311 form.'],
					karl: 'Steps'
				}
			],
			karl: 'What to do'
		},
		{
			fieldKey: 'unknown-notes',
			heading: 'Editor scratch',
			component: 'body',
			kind: 'editor',
			paragraphs: ['Internal note only.'],
			karl: 'None — editor note'
		}
	]
};

describe('buildReadinessSummary', () => {
	const placements = placementsFor(sampleTransactionPage as never, null, pagesByKey);

	it('returns an empty summary when no page is given', () => {
		expect(buildReadinessSummary(null, null)).toEqual({
			inKarlCount: 0,
			totalCount: 0,
			unit: 'items',
			rows: []
		});
	});

	it('lists Title, Summary, What to know, and each section with Karl statuses', () => {
		const summary = buildReadinessSummary(sampleTransactionPage, placements);
		expect(summary.unit).toBe('items');
		// The count is of the rows listed, so "N of M" adds up to what is on screen.
		expect(summary.totalCount).toBe(summary.rows.length);
		expect(summary.rows.map((r) => r.label)).toEqual([
			'Title / H1',
			'Summary / Lead',
			'What to know',
			'What to do',
			'Editor scratch'
		]);
		expect(summary.rows[0].badge).toBe('populated');
		expect(summary.rows[1].badge).toBe('populated');
		expect(summary.rows[2].badge).toBe('mapped');
		expect(summary.rows[3].highlightKind).toBe('section');
		expect(summary.rows[3].highlightTarget).toBe('what-to-do');
	});

	it('puts every counted detail under a row, none dropped', () => {
		const withButton = {
			...sampleTransactionPage,
			sections: [
				{
					...sampleTransactionPage.sections[0],
					steps: [
						{
							title: 'Report online',
							text: ['Use the 311 form.'],
							karl: 'Steps',
							button: { label: 'Report a very long rodent problem now please', href: 'x' }
						}
					]
				}
			]
		};
		const p = placementsFor(withButton as never, null, pagesByKey);
		const counted = [...p.fields.entries()].filter(
			([id, f]) =>
				f.reasons.length > 0 && f.status !== 'unplaced' && id !== 'title' && id !== 'summary'
		).length;
		const summary = buildReadinessSummary(withButton, p);
		expect(summary.rows.flatMap((r) => r.details)).toHaveLength(counted);
	});

	it('marks Title and Summary as ai-drafted on draft pages', () => {
		const summary = buildReadinessSummary(sampleTransactionPage, placements, { isDraft: true });
		expect(summary.rows[0].badge).toBe('ai-drafted');
		expect(summary.rows[0].badgeLabel).toBe('AI-drafted');
		expect(summary.rows[1].badge).toBe('ai-drafted');
	});
});

// "Goes into Karl" was green on a field and blue on a section, so the only
// difference between two rows that said the same thing was colour.
describe('readiness badge styles', () => {
	it('gives every badge that shares a label the same style', () => {
		const byLabel = new Map<string, Set<string>>();
		for (const [badge, label] of Object.entries(READINESS_BADGE_LABEL)) {
			const styles = byLabel.get(label) ?? new Set<string>();
			styles.add(READINESS_BADGE_CLASS[badge as keyof typeof READINESS_BADGE_CLASS]);
			byLabel.set(label, styles);
		}
		for (const [label, styles] of byLabel) expect([label, styles.size]).toEqual([label, 1]);
	});
});
