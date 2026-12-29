import { describe, expect, it } from 'vitest';
import { pagesByKey } from '#lib/data/index.ts';
import {
	PLACEMENT_LABELS,
	STATUS_TEXT,
	outlineSummary,
	placementsFor,
	plainReason,
	worstOf
} from './placement';
import type { ReviewRecord } from './reviewRecord';
import { toStorePage } from '#lib/stores/pageData.svelte.ts';
import { copyAsRecorded } from '#lib/corpus/overlay.ts';
import { gapPages, pagesByKeyWithGaps } from './gapFixtures';

const page = (key: string) =>
	(pagesByKey as Record<string, Parameters<typeof placementsFor>[0]>)[key];
/** The record's edits as `edits` rows, so the page can carry them as the app's does. */
const editsOf = (r: ReviewRecord | null) =>
	r
		? [
				...Object.entries(r.section_edits).map(([field_id, new_content]) => ({
					field_id,
					new_content
				})),
				...(r.edited_title ? [{ field_id: 'title', new_content: r.edited_title }] : []),
				...(r.edited_summary ? [{ field_id: 'summary', new_content: r.edited_summary }] : [])
			]
		: [];
/** Placements for a corpus page with `record`'s edits applied: the copy as recorded. */
const of = (key: string, record: ReviewRecord | null = null) =>
	placementsFor(copyAsRecorded(page(key), editsOf(record)), record, pagesByKey);
const record = (over: Partial<ReviewRecord>): ReviewRecord => ({
	section_edits: {},
	decision: 'Undecided',
	...over
});
const statusOf = (p: ReturnType<typeof of>, id: string) => p.fields.get(id)?.status;
// A page with the gap it carried before the 2026-11-26 audit put back -- see gapFixtures.ts.
const gap = (key: keyof typeof gapPages) =>
	placementsFor(gapPages[key] as never, null, pagesByKeyWithGaps);

describe('status precedence', () => {
	it('shows the worst: Unplaced > Needs a fix > Unconfirmed > Placed', () => {
		expect(worstOf(['placed', 'unconfirmed', 'needs-fix'])).toBe('needs-fix');
		expect(worstOf(['unconfirmed', 'unplaced'])).toBe('unplaced');
		expect(worstOf(['placed'])).toBe('placed');
		expect(worstOf([])).toBe('placed');
	});
});

describe('rats report (Transaction pilot)', () => {
	const p = of('rodentsReport');

	it('labels a field with its panel, section and sub-field', () => {
		expect(p.fields.get('sections.what-to-do.steps.1.title')?.label).toBe(
			'What to Do · Section 2 · Section title'
		);
		expect(p.fields.get('sections.what-to-do.steps.1.button')?.label).toBe(
			'What to Do · Section 2 · Button link'
		);
		expect(p.fields.get('whatToKnow.thingsToKnow.1.label')?.label).toBe(
			'Things to Know · Block 2 · Title'
		);
		// The live page has no Custom Section since 2026-11-26; the gap overlay keeps one.
		expect(
			gap('rodentsReport').fields.get('sections.what-the-health-code-requires.heading')?.label
		).toBe('Custom Section · Title');
	});

	it('places the agency the page names (U6, narrowed)', () => {
		expect(p.fields.get('primaryAgency')).toMatchObject({
			rawName: 'primary_agency',
			status: 'placed'
		});
	});

	it('has nothing left that will not carry over', () => {
		expect(p.unplaced).toEqual([]);
		expect([...p.sections.values()].map((s) => s.status)).not.toContain('unconfirmed');
	});

	it('reports a section-level button as unplaced', () => {
		const g = gap('rodentsReport');
		expect(statusOf(g, 'sections.what-the-health-code-requires.button')).toBe('unplaced');
		expect(g.unplaced.map((u) => u.subject)).toEqual([
			'“What the Health Code requires”: its button'
		]);
	});

	it('gives an unmapped page field one finding, not one per line', () => {
		// Information has no Contact us panel, so a contact block is unmapped as
		// a whole: three lines, one finding, one chip.
		const page = {
			...pagesByKey.afterReport,
			contact: { phone: ['311', '415-252-3800'], email: ['healthyhousing@sfdph.org'] }
		};
		const g = placementsFor(page as never, null, pagesByKey);
		const ids = ['contact.phone.0', 'contact.phone.1', 'contact.email.0'];
		for (const id of ids) expect(statusOf(g, id), id).toBe('unplaced');
		expect(ids.filter((id) => g.fields.get(id)!.reasons.length)).toEqual(['contact.phone.0']);
		expect(g.unplaced.map((u) => u.subject)).toEqual(['Contact us']);
	});

	it('calls the inferred Custom Section mapping unconfirmed, not settled', () => {
		// "What the Health Code requires" is mapped to custom_section by inference.
		// The live page folded it into What to know (2026-11-26); the overlay keeps it.
		const g = gap('rodentsReport');
		expect(g.sections.get('what-the-health-code-requires')?.status).toBe('unconfirmed');
		expect(statusOf(g, 'sections.what-the-health-code-requires.bullets.0')).toBe('unconfirmed');
	});

	it('places the rest', () => {
		for (const id of [
			'title',
			'summary',
			'sections.what-to-do.heading',
			'sections.what-to-do.steps.0.callout.text',
			'sections.if-you-need-to-clean-up-droppings.heading',
			'sections.related-pages.cards.0.title'
		])
			expect(statusOf(p, id), id).toBe('placed');
	});

	it('lists the empty panels the Blueprint draws as placeholders', () => {
		const empty = p.panels.filter((x) => !x.filled && !x.inert).map((x) => x.rawName);
		// Cost is optional in Karl (field map E3) and the report pages leave it out.
		expect(empty).toEqual([
			'cost',
			'special_cases',
			'custom_section',
			'good_for_community',
			'topics'
		]);
		expect(p.panels.find((x) => x.rawName === 'cost')?.required).toBe(false);
		expect(p.panels.find((x) => x.rawName === 'redirect_url')?.inert).toBe(true);
	});

	it('has a confirmed URL pattern', () => {
		expect(p.url?.status).toBe('placed');
	});
});

describe('what happens after you report (Information pilot)', () => {
	const p = of('afterReport');

	it('places the report sequence as one Information section block', () => {
		expect(p.sections.get('how-your-report-moves-through-the-city')).toMatchObject({
			rawName: 'information_section',
			status: 'placed'
		});
		expect(p.unplaced).toEqual([]);
	});

	it('reports a steps section as unplaced (U3), heading included', () => {
		const g = gap('afterReport');
		const s = g.sections.get('how-your-report-moves-through-the-city');
		expect(s?.status).toBe('unplaced');
		expect(s?.reasons[0]).toBe(
			'Steps on an Information page have no place in Karl: Information has no What to do container.'
		);
		expect(statusOf(g, 'sections.how-your-report-moves-through-the-city.heading')).toBe('unplaced');
		const tray = g.unplaced.find((u) => u.subject.includes('How your report moves'));
		expect(tray?.fieldIds[0]).toBe('sections.how-your-report-moves-through-the-city.heading');
	});

	// "Who this information is for" is an ordinary first section since the
	// audience field was retired, so Information blocks number as the mockup's
	// sections do.
	it('places “Who this information is for” as Information section 1 and numbers the rest after it', () => {
		expect(p.fields.get('sections.who-this-information-is-for.paragraphs.0')).toMatchObject({
			rawName: 'information_section',
			label: 'Information section 1 · Text',
			status: 'placed'
		});
		expect(p.fields.get('sections.check-on-your-report.heading')?.label).toBe(
			'Information section 6 · Title'
		);
		expect(p.sections.get('what-this-page-does-not-promise')?.label).toBe('Information section 5');
		expect(p.unplaced).toEqual([]);
	});

	it('places Related, which Information has', () => {
		// No Information draft in Karl uses Related since 2026-12-29, so add one.
		const withRelated = {
			...pagesByKey.afterReport,
			sections: [
				...pagesByKey.afterReport.sections,
				{
					heading: 'Related pages',
					kind: 'placement',
					cardClass: 'title-only',
					cards: [{ title: 'Report mold', target: 'moldReport' }]
				}
			]
		};
		const q = placementsFor(withRelated as never, null, pagesByKey);
		expect(q.sections.get('related-pages')).toMatchObject({ rawName: 'related', status: 'placed' });
	});

	it('marks the URL unconfirmed: Karl gives two patterns', () => {
		expect(p.url?.status).toBe('unconfirmed');
	});

	it('flags the required Primary agency as empty', () => {
		expect(p.panels.find((x) => x.rawName === 'primary_agency')).toMatchObject({
			required: true,
			filled: false
		});
	});
});

// Look up building records was the Resource Collection pilot until it folded
// into the Topic (2026-11-25). Property owner responsibilities places the same
// way: four sections, one of them a Related list that lands in Body.
describe('property owner responsibilities (Resource Collection pilot)', () => {
	const p = of('ownerHub');

	it('says a Related list here needs a fix: it lands as Resource tiles (decision 5)', () => {
		const s = p.sections.get('related-pages');
		expect(s).toMatchObject({ rawName: 'body', status: 'needs-fix' });
		expect(s?.reasons.join(' ')).toMatch(/no Related panel/);
		expect(statusOf(p, 'sections.related-pages.cards.0.title')).toBe('needs-fix');
	});

	it('places the other sections', () => {
		expect(p.sections.get('owner-obligations')?.status).toBe('placed');
		expect(p.sections.get('about-this-collection')?.status).toBe('placed');
	});
});

describe('rules judge the copy on screen (decision 7)', () => {
	it('fails a button an accepted edit pushed past 25 characters', () => {
		const id = 'sections.what-to-do.steps.1.button';
		expect(statusOf(of('rodentsReport'), id)).toBe('placed');
		const edited = of(
			'rodentsReport',
			record({ section_edits: { [id]: 'Report this problem through 311 now' } })
		);
		expect(edited.fields.get(id)).toMatchObject({ status: 'needs-fix' });
		expect(edited.fields.get(id)?.reasons[0]).toMatch(/35 characters/);
	});

	it('fails an edited title of 65 characters: Karl wants fewer than 65', () => {
		const p = of('rodentsReport', record({ edited_title: 'x'.repeat(65) }));
		expect(p.fields.get('title')?.status).toBe('needs-fix');
		expect(
			of('rodentsReport', record({ edited_title: 'x'.repeat(64) })).fields.get('title')?.status
		).toBe('placed');
	});

	it('fails a Description over 110 characters', () => {
		const p = of('afterReport', record({ edited_summary: 'x'.repeat(111) }));
		expect(p.fields.get('summary')?.status).toBe('needs-fix');
	});

	it('fails PLACEHOLDER text, uppercase only', () => {
		const id = 'sections.what-to-do.steps.0.title';
		expect(
			statusOf(of('rodentsReport', record({ section_edits: { [id]: 'PLACEHOLDER step' } })), id)
		).toBe('needs-fix');
		expect(
			statusOf(of('rodentsReport', record({ section_edits: { [id]: 'a placeholder step' } })), id)
		).toBe('placed');
	});
});

describe('as-shown copy (the outline over the mockup)', () => {
	const id = 'sections.what-to-do.steps.1.button';
	const shown = (button: string) => {
		const page = toStorePage(pagesByKey.rodentsReport as never) as never as Record<string, unknown>;
		const p = structuredClone(page) as { sections: { steps?: { button?: string }[] }[] };
		const at = p.sections.findIndex((s) => Array.isArray(s.steps) && s.steps[1]?.button);
		p.sections[at].steps![1].button = button;
		return p;
	};

	it('judges the wording on the page, not a saved edit beneath an unsaved change', () => {
		// Saved: too long. On screen: an unsaved change back under the limit.
		const saved = record({ section_edits: { [id]: 'Report this problem through 311 now' } });
		const page = shown('Report now');
		expect(statusOf(placementsFor(page as never, saved, pagesByKey), id)).toBe('placed');
	});

	it('judges an unsaved change that breaks a rule', () => {
		const page = shown('Report this problem through 311 now');
		expect(statusOf(placementsFor(page as never, null, pagesByKey), id)).toBe('needs-fix');
	});
});

describe('section keys', () => {
	it('joins a section with a pinned fieldKey by its key, not its heading', () => {
		const p = of('afterReport');
		expect(p.sections.has('what-this-page-does-not-promise')).toBe(true);
		expect(p.sections.has('what-we-cannot-promise')).toBe(false);
		expect(p.fields.get('sections.what-this-page-does-not-promise.heading')?.rawName).toBe(
			'information_section'
		);
	});

	it('gives every rendered field of every corpus page a status or leaves it out, never a bad label', () => {
		for (const key of Object.keys(pagesByKey)) {
			for (const f of of(key).fields.values()) {
				if (f.status === 'unplaced') expect(f.rawName, `${key} ${f.fieldId}`).toBeNull();
				else expect(f.label, `${key} ${f.fieldId}`).not.toBe('');
			}
		}
	});
});

describe('the page object the app renders', () => {
	// The layout hands over `pageStore.pages[n]`, built by `toStorePage`, which
	// adds `id` and stamps `fieldKey` on every section. Neither is copy, so
	// neither may surface as unplaced.
	it.each(['rodentsReport', 'afterReport', 'ownerHub'])(
		'%s: same placements as the corpus module',
		(key) => {
			const fromCorpus = of(key);
			const fromStore = placementsFor(toStorePage(page(key)) as never, null, pagesByKey);
			expect(fromStore.unplaced).toEqual(fromCorpus.unplaced);
			expect([...fromStore.fields.entries()]).toEqual([...fromCorpus.fields.entries()]);
			expect([...fromStore.sections.keys()]).toEqual([...fromCorpus.sections.keys()]);
		}
	);
});

describe('outline summary', () => {
	it('counts sections and things that will not carry over, not strings', () => {
		expect(outlineSummary(gap('rodentsReport'))).toBe(
			'5 sections: 4 go into Karl, 1 unconfirmed. 1 thing won’t carry over to Karl.'
		);
		expect(outlineSummary(of('rodentsReport'))).toBe('4 sections go into Karl.');
		expect(outlineSummary(gap('afterReport'))).toBe(
			'6 sections go into Karl. 1 thing won’t carry over to Karl.'
		);
		expect(outlineSummary(of('ownerHub'))).toBe('4 sections: 3 go into Karl, 1 needs a fix.');
	});
});

describe('what a chip shows', () => {
	it('turns an editor-facing reason into one plain sentence', () => {
		expect(plainReason('U1 — a section-level button outside any step. Transaction’s only…')).toBe(
			'A section-level button outside any step.'
		);
		expect(plainReason('The page carries `audience`, and **Karl** has a home. More.')).toBe(
			'The page carries audience, and Karl has a home.'
		);
	});

	it('chips page-level blocks and own reasons, not every string', () => {
		const p = gap('rodentsReport');
		expect(p.fields.get('title')).toMatchObject({ chip: true, label: 'Page title' });
		expect(p.fields.get('summary')).toMatchObject({ chip: true, label: 'Description' });
		expect(p.fields.get('primaryAgency')).toMatchObject({ chip: true, label: 'Primary agency' });
		expect(p.fields.get('sections.what-the-health-code-requires.button')?.chip).toBe(true);
		expect(p.fields.get('sections.what-to-do.steps.0.title')?.chip).toBe(false);
	});

	it('chips the What to know box once, as its two panels', () => {
		expect(of('publicRecords').whatToKnow).toMatchObject({
			label: 'Cost · Things to Know',
			status: 'placed'
		});
		expect(of('ownerHub').whatToKnow).toBeNull();
	});
});

describe('Blueprint slot reasons', () => {
	it('says which section makes a repeatable panel need a fix, and why', () => {
		const body = of('ownerHub').panels.find((x) => x.rawName === 'body');
		expect(body?.status).toBe('needs-fix');
		expect(body?.reasons).toEqual([
			'“Related pages”: This page type has no Related panel, so these links go into Body instead.'
		]);
		expect(of('ownerHub').panels.find((x) => x.rawName === 'title')?.reasons).toEqual([]);
	});
});

describe('Step by step', () => {
	const p = of('stepPestReport');

	it('labels steps in Step by step’s own fields', () => {
		expect(p.fields.get('sections.what-to-do.steps.1.title')?.label).toBe('Steps · Step 2 · Title');
		expect(p.fields.get('sections.what-to-do.steps.0.text.0')?.label).toBe(
			'Steps · Step 1 · Step description'
		);
	});

	it('notes six steps against Karl’s aim of five, without calling it a fix', () => {
		const s = p.sections.get('what-to-do');
		expect(s?.status).toBe('placed');
		expect(s?.reasons).toEqual(['This page has 6 steps; Karl suggests aiming for no more than 5.']);
	});

	it('reports a step with no title as needing a fix', () => {
		const id = 'sections.what-to-do.steps.2.title';
		const q = of('stepPestReport', record({ section_edits: { [id]: '  ' } }));
		expect(q.sections.get('what-to-do')?.status).toBe('needs-fix');
		expect(q.sections.get('what-to-do')?.reasons).toContain(
			'Step 3 has no title; Karl requires one on every step.'
		);
	});

	it('reports Related pages as unplaced: Step by step has no Related panel', () => {
		for (const key of ['stepPestReport', 'stepCorrectViolation'] as const) {
			expect(of(key).sections.get('related-pages'), key).toBeUndefined();
			expect(gap(key).sections.get('related-pages')?.status, key).toBe('unplaced');
		}
	});

	it('shows the Topics caveat on the Blueprint slot, and an unconfirmed URL', () => {
		expect(p.panels.find((x) => x.rawName === 'topics')?.caveats).toEqual([
			'Karl’s own pages disagree on whether this page then shows up on that Topic page automatically.'
		]);
		expect(p.url?.status).toBe('unconfirmed');
	});

	it('summarises the page', () => {
		expect(outlineSummary(p)).toBe('2 sections: 1 goes into Karl, 1 unconfirmed.');
		expect(outlineSummary(gap('stepPestReport'))).toBe(
			'2 sections: 1 goes into Karl, 1 unconfirmed. 1 thing won’t carry over to Karl.'
		);
	});
});

describe('step count', () => {
	const steps = (n: number) => Array.from({ length: n }, (_, i) => ({ title: `Step ${i + 1}` }));
	const stepPage = (...counts: number[]) =>
		placementsFor(
			{
				type: 'Step by step',
				title: 'Do the thing',
				sections: counts.map((n, i) => ({ heading: `Part ${i + 1}`, steps: steps(n) }))
			} as never,
			null,
			pagesByKey
		);

	it('is judged once, and the section reason reads that judgement', () => {
		const p = of('stepPestReport');
		expect(p.stepCount).toEqual({ count: 6, limit: 15, target: 5, verdict: 'over-target' });
		expect(stepPage(5).stepCount?.verdict).toBe('within');
		expect(stepPage(16).stepCount?.verdict).toBe('over-limit');
	});

	it('says both that the limit is broken and that the aim is missed, in that order', () => {
		const s = stepPage(16).sections.get('part-1');
		expect(s?.status).toBe('needs-fix');
		expect(s?.reasons).toEqual([
			'This page has 16 steps; Karl allows up to 15.',
			'This page has 16 steps; Karl suggests aiming for no more than 5.'
		]);
	});

	// Karl's limit is on the page. Counting each section alone let two sections
	// of eight steps pass here while the Analysis tab, which counted the page,
	// called the same page over the limit.
	it('counts the page, not the section: two sections of eight are sixteen steps', () => {
		const p = stepPage(8, 8);
		expect(p.stepCount).toEqual({ count: 16, limit: 15, target: 5, verdict: 'over-limit' });
		for (const key of ['part-1', 'part-2']) {
			expect(p.sections.get(key)?.status, key).toBe('needs-fix');
			expect(p.sections.get(key)?.reasons, key).toContain(
				'This page has 16 steps; Karl allows up to 15.'
			);
		}
	});

	it('is null where Karl limits no steps: a Transaction’s What to do', () => {
		expect(of('rodentsReport').stepCount).toBeNull();
	});
});

describe('status labels', () => {
	// The visible wording on each surface, pinned. The chip and the readiness
	// badge were three different words apart until the 2026-11-29 copy review
	// settled them (F079, F080); this keeps them agreed.
	it('keeps every surface’s wording', () => {
		expect(PLACEMENT_LABELS).toEqual({
			placed: {
				chip: 'Goes into Karl',
				counted: ['goes into Karl', 'go into Karl'],
				readiness: 'Goes into Karl',
				spoken: 'goes into Karl'
			},
			'needs-fix': {
				chip: 'Needs a fix',
				counted: ['needs a fix', 'need a fix'],
				readiness: 'Needs a fix',
				spoken: 'needs a fix'
			},
			unconfirmed: {
				chip: 'Karl’s rule unconfirmed',
				counted: ['unconfirmed', 'unconfirmed'],
				readiness: 'Karl’s rule unconfirmed',
				spoken: 'unconfirmed'
			},
			unplaced: {
				chip: 'Won’t carry over to Karl',
				counted: ['thing won’t carry over to Karl', 'things won’t carry over to Karl'],
				readiness: 'Won’t carry over to Karl',
				spoken: 'will not carry over'
			}
		});
	});

	it('gives the chip its wording from the same table', () => {
		for (const status of ['placed', 'needs-fix', 'unconfirmed', 'unplaced'] as const) {
			expect(STATUS_TEXT[status]).toBe(PLACEMENT_LABELS[status].chip);
		}
	});
});

describe('Topic', () => {
	const p = of('healthyHousingTopic');
	// The Karl draft has no Spotlight since 2026-12-29, so the rules run on one put back.
	const spotlight = {
		heading: 'Report a housing health issue',
		kind: 'body',
		component: 'spotlight',
		paragraphs: ['Contact 311.'],
		button: 'Start a report',
		buttonTarget: 'rodentsReport'
	};
	const withSpotlight = {
		...pagesByKey.healthyHousingTopic,
		sections: [spotlight, ...pagesByKey.healthyHousingTopic.sections]
	};
	const lit = placementsFor(withSpotlight as never, null, pagesByKey);

	it('names the stream and the block, never the stream alone', () => {
		expect([...p.sections.values()].map((s) => s.label)).toEqual([
			// The page opens with Karl's Content top block (2026-12-29).
			'Child topics · Content block',
			'Child topics · Services block 1',
			'Child topics · Services block 2',
			'Child topics · Services block 3',
			'Child topics · Services block 4',
			'Child topics · Services block 5',
			'Child topics · Services block 6',
			'Child topics · Resources block 1',
			'Child topics · Resources block 2',
			'Child topics · Resources block 3',
			'Child topics · Resources block 4',
			'Child topics · Resources block 5',
			'Child topics · Resources block 6',
			'Child topics · Resources block 7'
		]);
	});

	it('doubts the spotlight button: Karl’s pages disagree on it', () => {
		const button = lit.fields.get('sections.report-a-housing-health-issue.button');
		expect(button?.status).toBe('unconfirmed');
		expect(button?.reasons).toEqual([
			'Karl’s own pages disagree on whether a Topic page’s spotlight can have a button.'
		]);
		expect(lit.sections.get('report-a-housing-health-issue')?.status).toBe('placed');
	});

	it('needs a fix when a second spotlight appears', () => {
		const page = withSpotlight as unknown as { sections: { component?: string }[] };
		const twice = {
			...page,
			sections: page.sections.map((s, i) => (i === 1 ? { ...s, component: 'spotlight' } : s))
		};
		const q = placementsFor(twice as never, null, pagesByKey);
		expect(q.sections.get('report-a-housing-health-issue')?.status).toBe('needs-fix');
		expect(q.sections.get('report-a-housing-health-issue')?.reasons).toContain(
			'This page has 2 spotlight blocks; Karl allows 1 on a Topic page.'
		);
	});

	it('keeps a Related section unplaced (U5) and the URL unconfirmed', () => {
		expect(p.sections.get('related')).toBeUndefined();
		expect(gap('healthyHousingTopic').sections.get('related')?.status).toBe('unplaced');
		expect(p.url?.status).toBe('unconfirmed');
	});

	it('says, before anything else, that only Digital Services can create it', () => {
		expect(p.pageCaveats).toEqual([
			'Only SF.gov Digital Services can create a new Topic page. HHVC can draft this one, but not publish it.'
		]);
		expect(of('rodentsReport').pageCaveats).toEqual([]);
	});

	it('shows both stream caveats on the Blueprint slot', () => {
		expect(p.panels.find((x) => x.rawName === 'content_fields')?.caveats).toHaveLength(2);
	});
});

describe('Campaign', () => {
	it('says a callout needs a fix: Karl has no callout on a Campaign page', () => {
		// The corpus Campaigns have carried no callout since 2026-12-13 (their
		// text moved into the Spotlight or Accordion), so the check runs against
		// the workshop with one put back.
		const real = page('mosquitoWorkshop') as unknown as { sections: { heading?: string }[] };
		const overlay = {
			...real,
			sections: real.sections.map((s) =>
				s.heading === 'Bring mosquito science to your students'
					? { ...s, callout: { text: 'This is a free City service.' } }
					: s
			)
		};
		const f = placementsFor(overlay as never, null, pagesByKey).fields.get(
			'sections.bring-mosquito-science-to-your-students.callout.text'
		);
		expect(f?.status).toBe('needs-fix');
		expect(f?.reasons).toEqual([
			'Karl has no callout on a Campaign page. Put this text in the section’s body copy instead.'
		]);
	});

	it('keeps callouts placed where Karl offers them', () => {
		expect(of('rodentsReport').fields.get('sections.what-to-do.steps.0.callout.text')?.status).toBe(
			'placed'
		);
	});

	it('fails a spotlight button over 25 characters', () => {
		// The corpus button was shortened to fit on 2026-11-27, so the check runs
		// against the page with its old 26-character text put back.
		const real = page('ratFreeBlocks') as unknown as { sections: { heading?: string }[] };
		const overlay = {
			...real,
			sections: real.sections.map((s) =>
				s.heading === 'For owners and managers' ? { ...s, button: 'See owner responsibilities' } : s
			)
		};
		const p = placementsFor(overlay as never, null, pagesByKey);
		expect(p.fields.get('sections.for-owners-and-managers.button')?.reasons).toEqual([
			'Button text is 26 characters; Karl wants 25 or fewer.'
		]);
		expect(p.fields.get('sections.take-away-what-rats-live-on.button')?.status).toBe('placed');
		expect(
			of('ratFreeBlocks').fields.get('sections.for-owners-and-managers.button')?.reasons
		).toEqual([]);
	});

	it('places the About section, and flags the About placeholder', () => {
		const p = of('ratFreeBlocks');
		expect(p.sections.get('about-this-campaign')).toMatchObject({
			rawName: 'about_campaign',
			status: 'placed'
		});
		expect(p.sections.get('related-pages')).toMatchObject({
			rawName: 'related_links',
			status: 'placed'
		});
		expect(of('ratFreeBlocks').fields.has('partnerAgencies.0.title')).toBe(false);
		expect(p.fields.get('sections.about-this-campaign.paragraphs.0')?.reasons).toEqual([]);
		expect(p.fields.get('sections.about-this-campaign.paragraphs.1')?.reasons).toEqual([
			'Still holds PLACEHOLDER text.'
		]);
	});

	it('places “Start with your own block” as an Additional content accordion', () => {
		const p = of('ratFreeBlocks');
		expect(p.sections.get('start-with-your-own-block')).toMatchObject({
			rawName: 'additional_content',
			status: 'placed'
		});
		expect(p.unplaced).toEqual([]);
	});

	it('keeps a body section with no component unplaced, listed once', () => {
		const p = gap('ratFreeBlocks');
		expect(p.sections.get('start-with-your-own-block')?.status).toBe('unplaced');
		expect(p.unplaced.map((u) => u.subject)).toEqual([
			'The summary under the title',
			'“Start with your own block”'
		]);
	});

	it('marks Contact us unconfirmed with one chip', () => {
		const p = of('ipmEducation');
		const contact = [...p.fields.values()].filter((f) => f.fieldId.startsWith('contact.'));
		expect(contact.length).toBeGreaterThan(0);
		expect(contact.every((f) => f.status === 'unconfirmed')).toBe(true);
		expect(contact.filter((f) => f.chip)).toHaveLength(1);
	});

	it('counts findings inside placed sections in the summary', () => {
		// The two Campaigns' callout findings went on 2026-12-13, when their
		// callout text moved into the Spotlight or Accordion it belonged to.
		expect(outlineSummary(gap('mosquitoWorkshop'))).toBe(
			'7 sections go into Karl. 1 detail is unconfirmed. 1 thing won’t carry over to Karl.'
		);
		expect(outlineSummary(gap('ipmEducation'))).toBe(
			'6 sections go into Karl. 1 detail is unconfirmed. 1 thing won’t carry over to Karl.'
		);
		expect(outlineSummary(gap('ratFreeBlocks'))).toBe(
			'5 sections go into Karl. 1 detail needs a fix. 2 things won’t carry over to Karl.'
		);
	});
});

describe('Report', () => {
	const guide = of('article11Guide');
	const annual = of('inspectionsAnnual');

	it('names Report’s Content blocks: Body and Table', () => {
		expect(guide.fields.get('sections.garbage-and-waste.table.1.0')?.label).toBe(
			'Content 2 · Table'
		);
		expect(annual.fields.get('sections.about-these-figures.heading')?.label).toBe(
			'Content 1 · Body · Heading'
		);
	});

	it('tells a manager that table text is not machine translated, as a confirmed note', () => {
		const content = guide.panels.find((x) => x.rawName === 'content');
		expect(content?.notes).toEqual([
			'Text in tables is not machine translated into SF.gov’s other languages.'
		]);
		expect(content?.caveats).toEqual([]);
	});

	it('advises when a table is wider than 3 columns, without calling it a fix', () => {
		const page = pagesByKey.inspectionsAnnual as unknown as { sections: { table?: string[][] }[] };
		const wide = {
			...page,
			sections: page.sections.map((s) =>
				s.table ? { ...s, table: s.table.map((row) => [...row, 'x']) } : s
			)
		};
		const q = placementsFor(wide as never, null, pagesByKey);
		const s = q.sections.get('inspections-by-outcome');
		expect(s?.status).toBe('placed');
		expect(s?.reasons).toEqual([
			'This table has 4 columns; Karl says tables work best with 3 or fewer.'
		]);
	});

	it('keeps the body resource links and the PLACEHOLDER cells as placed/fixes', () => {
		// The disclaimer was a callout until 2026-12-20. Report content offers only
		// Body and Table, so it is now the last paragraph of the section's Body.
		expect(guide.fields.has('sections.how-to-use-this-guide.callout.text')).toBe(false);
		expect(annual.sections.get('more-healthy-housing-resources')?.status).toBe('placed');
		expect(outlineSummary(gap('inspectionsAnnual'))).toBe(
			'6 sections go into Karl. 18 details need a fix. 1 thing won’t carry over to Karl.'
		);
	});

	it('has no Related panel and an unconfirmed URL', () => {
		expect(guide.url?.status).toBe('unconfirmed');
		expect(guide.panels.map((x) => x.rawName)).not.toContain('related');
	});
});

describe('Agency', () => {
	const p = of('hhvcAgency');

	it('tells the two Subsection panels apart by the section they sit under', () => {
		expect(p.sections.get('if-you-got-a-notice-of-violation')?.label).toBe(
			'Services · Subsection 2'
		);
		expect(p.sections.get('if-you-rent')?.label).toBe('Services · Subsection 3');
		expect(p.fields.get('sections.more-records-and-guides.heading')?.label).toBe(
			'Resources · Subsection 4 · Title'
		);
		expect(p.panels.filter((x) => x.label.endsWith('Subsection')).map((x) => x.label)).toEqual([
			'Services · Subsection',
			'Resources · Subsection'
		]);
	});

	it('reports Subsection intro paragraphs as unplaced (U20), not placed', () => {
		expect(p.unplaced).toEqual([]);
		const g = gap('hhvcAgency');
		const f = g.fields.get('sections.if-you-rent.paragraphs.0');
		expect(f?.status).toBe('unplaced');
		expect(f?.reasons[0]).toMatch(/Title and a list of links/);
		expect(g.sections.get('if-you-rent')?.status).toBe('placed');
		expect(g.unplaced.map((u) => u.subject)).toEqual([
			'“If you got a Notice of Violation”',
			'“If you rent”',
			'“If you own or manage a building”',
			'“Problems other City teams handle”'
		]);
	});

	it('keeps Section title 1 and 2 at their pre-filled values', () => {
		const titles = p.panels.filter((x) => /^Section title [12]$/.test(x.label));
		expect(titles.map((x) => x.values.map((v) => v.value))).toEqual([['Services'], ['Resources']]);
	});

	it('fills the required Public records panel from its tagged section', () => {
		// Empty until 2026-12-13, when the Agency gained a `public-records`
		// section that maps here.
		expect(p.panels.find((x) => x.rawName === 'public_records')).toMatchObject({
			required: true,
			filled: true
		});
	});

	it('fills Quick links from its tagged section, at the top of the page', () => {
		expect(p.panels.find((x) => x.rawName === 'quicklinks')).toMatchObject({ filled: true });
		expect(p.sections.get('quick-links')).toMatchObject({
			label: 'Quick links',
			status: 'placed'
		});
		expect(p.fields.get('sections.quick-links.cards.0.text')?.label).toBe('Quick links · Item 1');
	});

	it('doubts resource tiles on Agency, and the URL', () => {
		expect(p.panels.find((x) => x.rawName === 'resources')?.caveats).toHaveLength(1);
		expect(p.url?.status).toBe('unconfirmed');
	});
});

describe('Location', () => {
	const p = of('ehOffice');

	it('labels fields with the groups Karl’s guide puts them in', () => {
		expect(p.sections.get('getting-here')?.label).toBe('Getting here · Intro 1');
		expect(p.sections.get('before-you-come-in')?.label).toBe('Essential information · Body 1');
		expect(p.panels.map((x) => x.label)).toContain('Essential information · Image');
	});

	it('questions an audience section in Getting here, which Karl describes as transport text', () => {
		const real = pagesByKey.ehOffice;
		const audience = {
			heading: 'Who this information is for',
			kind: 'body',
			component: 'intro',
			paragraphs: ['Anyone with a notice.']
		};
		const q = placementsFor(
			{ ...real, sections: [audience, ...real.sections] } as never,
			null,
			pagesByKey
		);
		const s = q.sections.get('who-this-information-is-for');
		expect(s?.status).toBe('unconfirmed');
		expect(s?.reasons).toContain(
			'Karl puts Intro under “Getting here”, which is for transportation and getting to the location; check this text belongs there.'
		);
	});

	it('says why the Related list lands in Body: Related locations takes Location pages only', () => {
		const real = pagesByKey.ehOffice;
		const related = {
			heading: 'Related pages',
			kind: 'body',
			cardClass: 'title-only',
			cards: [{ title: 'About Healthy Housing and Vector Control', target: 'aboutHhvcTeam' }]
		};
		const q = placementsFor(
			{ ...real, sections: [...real.sections, related] } as never,
			null,
			pagesByKey
		);
		const s = q.sections.get('related-pages');
		expect(s?.status).toBe('needs-fix');
		expect(s?.reasons.join(' ')).toMatch(/only related field takes Location pages/);
	});

	it('holds no PLACEHOLDER text since the Karl copy filled the entrance and transit', () => {
		const reasons = [...p.fields.values()].flatMap((f) => f.reasons);
		expect(reasons).not.toContain('Still holds PLACEHOLDER text.');
	});

	it('says, before anything else, where address and hours really come from, and what was never captured', () => {
		expect(p.pageCaveats).toHaveLength(2);
		expect(p.pageCaveats[0]).toMatch(
			/^A Location’s address and opening hours come from its Address snippet/
		);
		expect(p.pageCaveats[1]).toMatch(
			/Parking, Accessibility, Public transportation, Accordions and Additional location info/
		);
	});

	it('keeps Contact us placed (Karl lists it for Location) and the URL unconfirmed', () => {
		const contact = [...p.fields.values()].filter((f) => f.fieldId.startsWith('contact.'));
		expect(contact.length).toBeGreaterThan(0);
		expect(contact.every((f) => f.status === 'placed')).toBe(true);
		expect(p.url?.status).toBe('unconfirmed');
	});
});

describe('About us', () => {
	const p = of('aboutHhvcTeam');

	it('places the Information sections', () => {
		expect([...p.sections.values()].map((s) => [s.label, s.status])).toEqual([
			['Information 1', 'placed'],
			['Information 2', 'placed'],
			['Information 3', 'placed']
		]);
	});

	it('says how readers reach it: Karl links it from the Agency page', () => {
		expect(p.pageCaveats).toEqual([
			'Karl adds a button to this department’s Agency page that links here automatically, once this page is tagged with that Agency.'
		]);
	});

	it('notes that About pages take no images, as Good to know', () => {
		const info = p.panels.find((x) => x.rawName === 'about_info');
		expect(info?.notes).toEqual([
			'About pages don’t take images. Put an organization chart on a separate Information page and link to it.'
		]);
		expect(info?.caveats).toEqual([]);
	});

	it('keeps a summary unplaced (no Description, U21) and the URL unconfirmed', () => {
		expect(outlineSummary(p)).toBe('3 sections go into Karl.');
		const g = gap('aboutHhvcTeam');
		expect(g.unplaced.map((u) => u.subject)).toContain('The summary under the title');
		expect(p.url?.status).toBe('unconfirmed');
		expect(outlineSummary(g)).toBe('3 sections go into Karl. 1 thing won’t carry over to Karl.');
	});
});

// The component checks the Analysis panel used to run itself, now owned by
// placements. One case each.
describe('component checks the placements took over', () => {
	const at = (page: object) => placementsFor(page as never, null, pagesByKey);

	it('a table on a type that has none does not carry over', () => {
		const p = at({
			type: 'Information',
			title: 'T',
			sections: [{ heading: 'Data', table: [['a', 'b']] }]
		});
		expect(p.fields.get('sections.data.table.0.0')?.status).toBe('unplaced');
	});

	it('steps, step callouts and step buttons on a Campaign do not carry over', () => {
		const p = at({
			type: 'Campaign',
			title: 'T',
			sections: [
				{ heading: 'Do it', steps: [{ title: 'Go', callout: { text: 'Note' }, button: 'Go' }] }
			]
		});
		expect(p.sections.get('do-it')?.status).toBe('unplaced');
	});

	it('an accordion title over 65 characters needs a fix, on Campaign as on Transaction', () => {
		const heading = 'x'.repeat(66);
		const p = at({
			type: 'Campaign',
			title: 'T',
			sections: [{ heading, component: 'supporting', paragraphs: ['p'] }]
		});
		const key = [...p.sections.keys()][0];
		expect(p.fields.get(`sections.${key}.heading`)?.reasons[0]).toMatch(
			/66 characters; Karl wants 65 or fewer/
		);
	});

	it('resource tiles on an Information page need a fix', () => {
		// ownerGuidance's tiles became inline links on 2026-12-13, so the check
		// runs against a page that still has them.
		const p = at({
			type: 'Information',
			title: 'T',
			sections: [
				{
					heading: 'Primary source: UC IPM guide for property managers',
					component: 'resources',
					kind: 'placement',
					cardClass: 'authored',
					paragraphs: ['p'],
					cards: [{ title: 'UC IPM', text: 't', url: 'https://ipm.ucanr.edu/' }]
				}
			]
		});
		const s = p.sections.get('primary-source-uc-ipm-guide-for-property-managers');
		expect(s?.status).toBe('needs-fix');
		expect(s?.reasons).toContain(
			'Karl has no resource tile on an Information page. List these links in the body copy instead.'
		);
	});

	it('a second spotlight on a Topic needs a fix', () => {
		const spot = { heading: 'S', component: 'spotlight', paragraphs: ['p'] };
		const p = at({ type: 'Topic', title: 'T', sections: [spot, { ...spot, heading: 'S2' }] });
		expect(p.sections.get('s')?.status).toBe('needs-fix');
	});
});

describe('Blueprint handoff enrichment', () => {
	it('keeps chooser options in panel.choices rather than flattening into text values', () => {
		const p = of('rodentsReport');
		const agency = p.panels.find((x) => x.rawName === 'primary_agency')!;
		expect(agency.filled).toBe(true);
		expect(agency.values).toEqual([]);
		expect(agency.choices.length).toBeGreaterThan(0);
		expect(agency.choices[0].label).not.toBe('');
		expect(agency.choices[0].label).not.toBe('[object Object]');
	});

	it('marks blocking vs advisory panel flags without marking empty panels filled', () => {
		const p = of('afterReport');
		const agency = p.panels.find((x) => x.rawName === 'primary_agency')!;
		expect(agency.filled).toBe(false);
		expect(agency.flag?.severity).toBe('blocking');

		// No corpus page has an advisory flag since 2026-12-13 (the fee page's
		// Cost description was cut to fit), so the long one is put back on a copy.
		const real = page('payFee') as unknown as { whatToKnow: Record<string, unknown> };
		const long = { ...real, whatToKnow: { ...real.whatToKnow, cost: 'x '.repeat(70).trim() } };
		const cost = placementsFor(long as never, null, pagesByKey).panels.find(
			(x) => x.rawName === 'cost'
		)!;
		expect(cost.filled).toBe(true);
		expect(cost.flag?.severity).toBe('advisory');
	});

	it('carries formUrl, navPath, and page flags on PagePlacements', () => {
		const p = of('aboutHhvcTeam');
		expect(p.formUrl).toContain('/admin/pages/add/sf/aboutpage/2/');
		expect(p.navPath).not.toBe('');

		const g = gap('afterReport');
		expect(Array.isArray(g.flags)).toBe(true);
	});
});

describe('a required panel the page has nothing for', () => {
	it('marks the Agency’s empty Public records panel as needing a fix', () => {
		// The corpus Agency fills it since 2026-12-13; drop that section to test
		// the empty case.
		const real = page('hhvcAgency') as unknown as { sections: { component?: string }[] };
		const empty = {
			...real,
			sections: real.sections.filter((s) => s.component !== 'public-records')
		};
		const p = placementsFor(empty as never, null, pagesByKey);
		const panel = p.panels.find((x) => x.rawName === 'public_records');
		expect(panel).toMatchObject({ required: true, filled: false, status: 'needs-fix' });
		expect(panel?.reasons.join(' ')).toMatch(/requires this panel/);
	});

	it('leaves Primary agency alone: it is chosen by hand on every page (U6)', () => {
		const p = of('hhvcAgency');
		expect(p.panels.find((x) => x.rawName === 'primary_agency')?.status).not.toBe('needs-fix');
		const info = of('tenantRights');
		expect(info.panels.find((x) => x.rawName === 'primary_agency')?.status).toBe('placed');
	});
});

describe('Step by step Intro', () => {
	it('labels the Intro as one rich-text field, with no Title', () => {
		const p = placementsFor(
			{
				type: 'Step by step',
				title: 'Steps',
				slug: 'sf.gov/steps',
				summary: 'Steps.',
				sections: [
					{ heading: 'Who this is for', component: 'intro', paragraphs: ['Follow one report.'] }
				]
			} as never,
			null,
			pagesByKey
		);
		const labels = [...p.fields.values()].filter((f) => f.rawName === 'intro').map((f) => f.label);
		expect(labels).not.toContain('Intro · Title');
		expect(labels).toContain('Intro');
	});
});
