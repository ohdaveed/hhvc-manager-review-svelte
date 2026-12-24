/**
 * What HHVC has confirmed, and what it has not.
 *
 * The AI guardrails say "ground every factual claim in the source material you
 * are given", but until this file the model was given no HHVC facts at all, so
 * the only safe move it had was to leave things out. Two lists fix that:
 *
 * - `VERIFIED_FACTS` — claims confirmed against an official source (what the
 *   corpus's audit notes call tier-1: the Health Code, the posted fee schedule,
 *   an SFDPH page or document). The model may state these.
 * - `OPEN_QUESTIONS` — every corpus field flagged `unverified`, grouped by the
 *   question that would settle it. The model is told not to state these.
 *
 * To answer a question: add a `VerifiedFact` with its source, fix the copy,
 * clear the field's `unverified` flag, and delete the question.
 * `registry.test.ts` fails until the question and the flag agree, so the two
 * cannot drift apart silently.
 *
 * Only add a fact you have checked against a source you can name. A fact here
 * is repeated by the model on every page it drafts.
 */

export type VerifiedFact = {
	/** Stable kebab-case id. */
	id: string;
	/** The claim, written as it may be published. */
	claim: string;
	source: {
		/** The document's own title. */
		title: string;
		/** URL, or path to the source file in the HHVC document set. */
		location: string;
	};
	/** YYYY-MM-DD the claim was last checked against the source. */
	checkedOn: string;
	/** Who checked it. */
	checkedBy: string;
};

export type OpenQuestion = {
	/** Stable kebab-case id. */
	id: string;
	/** What HHVC needs to confirm, in one neutral sentence. Sent to the model. */
	question: string;
	/**
	 * Context for the person answering: what the mockup says now, what the
	 * sources say. Never sent to the model, because it quotes the very values
	 * the model must not repeat.
	 */
	note?: string;
	/** Every corpus field this answer would settle (page slug + raw object path). */
	fields: { slug: string; path: string }[];
};

/**
 * Carried from the corpus's own notes, where the source-of-truth audit of
 * 2026-07-06 records each as tier-1 confirmed. Re-check and change `checkedBy`
 * to your name once you have.
 */
const AUDIT = 'Source-of-truth audit (carried from corpus notes)';
const FEE_SCHEDULE = {
	title: 'DPH-EHB fee schedule FY26-27',
	location: 'docs/source/hhvc-policy/2026-07-06-dph-ehb-fee-schedule-fy26-27.pdf'
};
const FEE_CERTIFICATION = {
	title: "Controller's Office Fee Certification FY 2026-27 (May 20, 2026)",
	location: 'https://media.api.sf.gov/documents/Fee_Certification_-_FY_2026-27_5.20.26.pdf'
};

export const VERIFIED_FACTS: VerifiedFact[] = [
	{
		id: 'reinspection-hourly-rates',
		claim:
			'FY26-27 hourly rates for reinspection work: $256 per hour for inspectors and $234 per hour for technicians.',
		source: FEE_SCHEDULE,
		checkedOn: '2026-07-06',
		checkedBy: AUDIT
	},
	{
		id: 'unpaid-invoice-interest',
		claim: 'Interest on an unpaid invoice accrues at 1.5% per month. It is not compounded.',
		source: FEE_SCHEDULE,
		checkedOn: '2026-07-06',
		checkedBy: AUDIT
	},
	{
		id: 'annual-fee-7-to-10-units',
		claim: 'The FY26-27 annual Healthy Housing fee for a building with 7 to 10 units is $175.',
		source: FEE_CERTIFICATION,
		checkedOn: '2026-12-24',
		checkedBy: 'Content review against the published certification'
	},
	{
		id: 'reinspection-half-hour-rates',
		claim:
			'When a reinspection takes more than one hour, the FY26-27 fee for each additional half hour is $128 for inspectors and $115 for technicians.',
		source: FEE_CERTIFICATION,
		checkedOn: '2026-12-24',
		checkedBy: 'Content review against the published certification'
	},
	{
		id: 'case-close-needs-fees-paid',
		claim:
			'A case does not close until the owner has paid any reinspection fees and late penalties.',
		source: {
			title: 'San Francisco Health Code Sec. 596(f)',
			location: 'https://codelibrary.amlegal.com/codes/san_francisco/latest/sf_health/0-0-0-1890'
		},
		checkedOn: '2026-12-24',
		checkedBy: 'Content review against the code; practice confirmed by the site owner'
	}
];

const HAPPENS = 'sf.gov/what-happens-after-you-report-housing-pest-problem';
// C1 (decided Nov 24, 2026): the two get-ready pages folded into step-by-step
// steps and tenant steps became an Information page, so their unverified lines
// are tracked where they now live.
const FIRST = 'sf.gov/report-a-pest-problem';
const FOLLOWUP = 'sf.gov/correct-a-violation-and-close-your-case';
const TENANT = 'sf.gov/tenant-steps-after-notice-of-violation';
const MOSQUITO_WS = 'sf.gov/mosquito-education-workshop';
const IPM_ED = 'sf.gov/integrated-pest-management-education';
// The missed-deadline paragraphs moved from HAPPENS to the owner page on
// 2026-11-26: they are what an owner must act on, not what a reporter waits for.
const OWNER_COMPLIANCE = 'sf.gov/article-11-compliance-for-property-owners';

export const OPEN_QUESTIONS: OpenQuestion[] = [
	// --- Reporting and routing
	{
		id: 'mold-test-kits',
		question:
			'Should residents be told not to rely on third-party mold test kits when they report?',
		fields: [{ slug: 'sf.gov/report-mold', path: 'sections.0.steps.2.bullets.6' }]
	},
	// The SRO intake question was answered (Decided, Nov 24, 2026: one clerk
	// takes every report), and the SRO report page it was flagged on is removed.
	{
		id: 'bed-bug-treatment-deadline',
		question:
			'Must an owner or manager start professional bed bug treatment within a set time after bed bugs are confirmed, and if so, how long?',
		note: 'The drafts say 2 working days (writing audit row 132); the Nov 24 decisions record lists it under To confirm.',
		fields: [
			{ slug: 'sf.gov/report-bed-bugs', path: 'sections.0.steps.0.bullets.0' },
			{ slug: HAPPENS, path: 'sections.6.bullets.2' }
		]
	},
	{
		id: 'public-dog-waste-311',
		question:
			'Which 311 service takes reports of dog waste on public sidewalks and streets, which HHVC does not handle?',
		note: 'Decided Nov 24, 2026: likely Public Works street cleaning; the agency is still to confirm.',
		fields: [{ slug: 'sf.gov/report-animal-waste-on-property', path: 'sections.0.steps.1.text.1' }]
	},
	{
		id: 'dbi-routing-citation',
		question:
			'What is the correct legal citation, if any, for routing structural water intrusion to DBI?',
		note: '"San Francisco Housing Code (2025)" has no tier-1 source. If there is no citation, the copy should say it "may be routed to DBI".',
		fields: [
			{ slug: HAPPENS, path: 'sections.2.bullets.2' },
			{ slug: 'sf.gov/learn-what-hhvc-can-inspect', path: 'sections.7.bullets.0' }
		]
	},
	{
		id: 'inspector-territories',
		question: 'Are inspectors assigned by neighborhood, or by another kind of territory?',
		fields: [
			{
				slug: 'sf.gov/find-healthy-housing-inspector-by-neighborhood',
				path: 'sections.1.paragraphs.0'
			}
		]
	},

	// --- The first inspection
	{
		id: 'inspection-access',
		question: 'What does an inspector need access to at a first inspection?',
		fields: [{ slug: FIRST, path: 'sections.1.steps.2.bullets.0' }]
	},
	{
		id: 'inspection-photos',
		question: 'Do photos help an inspection, and does HHVC prefer any format?',
		fields: [{ slug: FIRST, path: 'sections.1.steps.2.bullets.2' }]
	},
	{
		id: 'prior-communication',
		question:
			'Does HHVC use earlier tenant-to-owner communication about the problem during an inspection?',
		fields: [{ slug: FIRST, path: 'sections.1.steps.2.bullets.3' }]
	},
	{
		id: 'inspection-scope',
		question:
			'Does an inspector look at areas near the reported condition, or only the condition reported?',
		fields: [{ slug: FIRST, path: 'sections.1.steps.2.bullets.4' }]
	},

	// --- After a Notice of Violation
	{
		id: 'standard-correction-window',
		question: 'Is there a standard correction window for violations, and how long is it?',
		note: 'Mockup says 30 days. The only tier-1 "30 days" is the fee late-payment period.',
		fields: [{ slug: HAPPENS, path: 'sections.6.bullets.1' }]
	},
	{
		id: 'sewage-correction-window',
		question: 'Is there a shorter correction window for sewage backups, and how long is it?',
		note: 'Mockup says 48 to 72 hours; no tier-1 source mentions sewage backups.',
		fields: [{ slug: HAPPENS, path: 'sections.6.bullets.0' }]
	},
	{
		id: 'enforcement-chain',
		question:
			"Can persistent violations lead to citations, civil liability, or a Director's Hearing that recovers attorneys' fees and abatement costs?",
		fields: [{ slug: OWNER_COMPLIANCE, path: 'sections.3.paragraphs.3' }]
	},
	{
		id: 'partial-correction',
		question:
			'Can a partial correction close part of a multi-condition notice, or must every listed condition be corrected?',
		fields: [{ slug: FOLLOWUP, path: 'sections.1.steps.4.bullets.1' }]
	},
	{
		id: 'follow-up-scope',
		question:
			'Does a follow-up inspection check anything beyond the conditions cited on the notice?',
		fields: [{ slug: FOLLOWUP, path: 'sections.1.steps.5.bullets.0' }]
	},
	{
		id: 'unit-prep-requirements',
		question:
			'What must a tenant do to have a unit ready for treatment or repair (move furniture, bag belongings)?',
		fields: [{ slug: TENANT, path: 'sections.1.bullets.1' }]
	},
	{
		id: 'unit-prep-instructions',
		question: 'Who issues unit-preparation instructions: the owner or manager, HHVC, or either?',
		fields: [{ slug: TENANT, path: 'sections.1.bullets.2' }]
	},
	{
		id: 'entry-notice-period',
		question:
			'How much notice must an owner give a tenant before entering for treatment, repair or a follow-up inspection?',
		fields: [{ slug: TENANT, path: 'sections.1.bullets.3' }]
	},

	// --- Fees
	{
		id: 'citation-appeal-route',
		question:
			'How does someone appeal a Healthy Housing citation: who receives the appeal, by when, and with what form and deposit?',
		note: 'The mockup follows the code: appeal to the Controller within 30 days of service, with the full fine as a deposit or a hardship waiver (Health Code Sec. 596.5(b); Administrative Code Secs. 100.8 and 100.9). HHVC has not confirmed that its citations use this route or include a form.',
		fields: [
			{ slug: 'sf.gov/pay-healthy-housing-citation', path: 'sections.0.steps.3.text.0' },
			{ slug: 'sf.gov/pay-healthy-housing-citation', path: 'sections.0.steps.3.bullets.0' },
			{ slug: 'sf.gov/pay-healthy-housing-citation', path: 'sections.0.steps.3.bullets.1' }
		]
	},
	{
		id: 'reinspection-late-penalty',
		question: 'What late penalty does HHVC charge on an unpaid reinspection invoice?',
		note: 'Health Code Sec. 609.1(b) says $40 after 30 days. The FY26-27 certification lists only the annual fee penalty ($10 after 30 days, $30 after 60 days, Sec. 609(d)). No page states a reinspection late penalty, so this question names no field.',
		fields: []
	},

	// --- Mosquito Control and IPM education
	{
		id: 'mosquito-program-phone',
		question: 'What is the Mosquito Control Program phone number?',
		note: "Mockup uses 415-252-3806, which appears in no source; the audit found 415-252-3800 as a tier-1 SFDPH number and suspects a digit swap. Since 2026-12-13 the number is in the workshop page's `contact.phone` (Karl Contact us), not a Top facts item. A contact entry is a plain string with no `unverified` flag, so no corpus field is flagged and this question names none; the page's editorNote carries the warning.",
		fields: []
	},
	{
		id: 'mosquito-workshop-request',
		question: 'How does a group request a mosquito education workshop?',
		note: 'No request form exists yet; the button is a placeholder.',
		fields: [{ slug: MOSQUITO_WS, path: 'sections.5.paragraphs.0' }]
	},
	{
		id: 'mosquito-workshop-capacity',
		question: 'How many students fit in one mosquito workshop session?',
		note: 'Mockup placeholder: about 60.',
		fields: [{ slug: MOSQUITO_WS, path: 'sections.1.facts.1' }]
	},
	{
		id: 'mosquito-workshop-lead-time',
		question: 'How far ahead must a mosquito workshop be requested?',
		note: 'Mockup placeholder: 3 weeks.',
		fields: [{ slug: MOSQUITO_WS, path: 'sections.1.facts.2' }]
	},
	{
		id: 'ipm-session-request',
		question: 'How does a group request an IPM education session?',
		note: 'Mockup placeholder: through 311.',
		fields: [{ slug: IPM_ED, path: 'sections.5.paragraphs.0' }]
	},
	{
		id: 'ipm-session-capacity',
		question: 'How many residents fit in one IPM education session?',
		note: 'Mockup placeholder: about 40.',
		fields: [{ slug: IPM_ED, path: 'sections.1.facts.1' }]
	},
	{
		id: 'ipm-session-lead-time',
		question: 'How far ahead must an IPM education session be requested?',
		note: 'Mockup placeholder: 2 weeks.',
		fields: [{ slug: IPM_ED, path: 'sections.1.facts.2' }]
	},
	// --- Community-education pages ported from HHVC_manager_review_current_tool_package
	{
		id: 'bed-bug-inspection-deadline',
		question:
			'Must an owner have a licensed pest control company inspect the unit and the units next to it within a set time after a bed bug report, and if so, how long?',
		note: "The bed bug education page says 2 working days, from Director's Rules Owner 2.4-2.6. Distinct from bed-bug-treatment-deadline, which is about starting treatment. Confirm against the v4 Director's Rules draft.",
		fields: [
			{
				slug: 'sf.gov/bed-bugs-prevent-find-and-prepare-for-treatment',
				path: 'sections.9.bullets.0'
			}
		]
	},
	{
		id: 'bed-bug-disability-accommodation',
		question:
			'What reasonable-accommodation duty does an owner have toward tenants with a documented disability during bed bug treatment?',
		note: 'The bed bug education page says owners must arrange accommodations such as help preparing the room or a different treatment method, citing Director\'s Rules Owner 3.5 ("to the extent required by applicable ... law"). Confirm scope with HHVC and the City Attorney.',
		fields: [
			{
				slug: 'sf.gov/bed-bugs-prevent-find-and-prepare-for-treatment',
				path: 'sections.8.bullets.2'
			}
		]
	},
	{
		id: 'bed-bug-history-disclosure',
		question:
			"Must an owner give a prospective tenant the unit's bed bug history for the last 2 years, in writing, if they ask, and is SFDPH's disclosure form still the one to use?",
		note: 'The bed bug education page says so, quoting the SFDPH disclosure form (api.sf.gov/documents/23711), which cites Health Code §§620-623 in force from December 14, 2012. Confirm against the current Health Code.',
		fields: [
			{
				slug: 'sf.gov/bed-bugs-prevent-find-and-prepare-for-treatment',
				path: 'sections.8.bullets.4'
			}
		]
	},
	{
		id: 'mold-action-threshold',
		question:
			'Should a minimum mold area at which the City can act be published, and if so, what is it?',
		note: 'The moisture and mold page says 10 square feet of walls or ceilings, from internal SFDPH program guidance rather than a cited Health Code section.',
		fields: [
			{
				slug: 'sf.gov/reduce-moisture-and-mold-in-your-home',
				path: 'sections.7.bullets.0'
			}
		]
	},
	{
		id: 'owner-pest-investigation-window',
		question:
			'Within what time must an owner look into a tenant pest report, and must a licensed pest control company be used?',
		note: "The rodent and pest-treatment education pages say 72 hours, from the Owner/Operator Guidelines for Vector Control (Director's Rules excerpt, items 2-3). Confirm against the v4 Director's Rules draft.",
		fields: [
			{
				slug: 'sf.gov/keep-rats-and-mice-out-of-your-home',
				path: 'sections.9.bullets.1'
			},
			{
				slug: 'sf.gov/what-to-expect-when-your-building-is-treated-for-pests',
				path: 'sections.2.bullets.0'
			}
		]
	},
	{
		id: 'hhvc-mailing-address',
		question: 'Is the mailing address for Healthy Housing and Vector Control current?',
		note: 'The live sf.gov fee page (read 2026-12-20) gives a Department of Public Health address on South Van Ness Ave for letters. The visit address was confirmed by HHVC staff on 2026-12-22, so only the mailing address is open.',
		fields: [{ slug: 'sf.gov/environmental-health-office', path: 'sections.2.bullets.2' }]
	},
	{
		id: 'environmental-health-counter-hours',
		question:
			'Does the Environmental Health counter at the Permit Center keep all posted Permit Center hours?',
		note: 'The office page links to the posted Permit Center hours. HHVC confirmed the counter location on 2026-12-22, but not its hours.',
		fields: [{ slug: 'sf.gov/environmental-health-office', path: 'sections.2.bullets.1' }]
	},
	{
		id: 'pest-control-license-check-numbers',
		question:
			'Which phone numbers should owners use to check a pest control license and to report a company that cannot show proof?',
		note: 'The live sf.gov page Keeping your building free of vermin (read 2026-12-20) gives a Structural Pest Control Board number and an HHVC number that is not the main line.',
		fields: [
			{
				slug: 'sf.gov/what-to-expect-when-your-building-is-treated-for-pests',
				path: 'sections.2.bullets.1'
			}
		]
	},
	{
		id: 'pigeon-control-limits',
		question:
			'Which pigeon control methods are not allowed, and must owners ask the Fire Department before installing netting?',
		note: 'From the live sf.gov page Keeping your building free of vermin (read 2026-12-20).',
		fields: [
			{ slug: 'sf.gov/report-pigeon-droppings-nesting-or-feeding', path: 'sections.1.bullets.2' }
		]
	},
	{
		id: 'fee-exemption-proof',
		question:
			'What proof must condominium, commercial, and tenancy-in-common buildings send to be exempt from the annual fee?',
		note: 'The live sf.gov fee page (read 2026-12-20) lists examples for each building type; the mockup names three of them.',
		fields: [
			{
				slug: 'sf.gov/pay-your-annual-healthy-housing-fee-apartment-buildings',
				path: 'sections.0.steps.0.bullets.3'
			}
		]
	},
	{
		id: 'hotel-and-shelter-types-inspected',
		question: 'Which types of hotels and shelters does Healthy Housing and Vector Control inspect?',
		note: 'From the live sf.gov page Healthy housing inspection programs (read 2026-12-20).',
		fields: [{ slug: 'sf.gov/learn-what-hhvc-can-inspect', path: 'sections.5.bullets.0' }]
	}
];
