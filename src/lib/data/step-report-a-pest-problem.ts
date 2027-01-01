export const stepPestReport = {
	slug: 'sf.gov/report-a-pest-problem',
	type: 'Step by step',
	title: 'Report a pest problem, start to finish',
	summary: 'Follow a 311 report from filing through inspection, notice, and re-inspection.',
	reading: 'Grade 7',
	proposed: true,
	editorStatus: 'needs-review',
	editorNote:
		'PROPOSED PAGE — EDITED HERE 2026-12-31, not yet in Karl: 72 hours changed to 3 business days, per David Arrizon. COPIED FROM KARL 2026-12-29. The copy on this page is the unpublished Karl draft, page 112270, revision 1078484 (api.sf.gov/admin/pages/112270/edit/, address there: report-a-pest-problem). The slug here is unchanged so saved decisions and edits stay attached. NOTES FROM BEFORE THE COPY, which may describe wording no longer here: not in the current 29. Drafted from `design/HHVC Page Ideas.dc.html`, which argues this is one of the four that change the most for a reader. Step by step is the type Karl documents for "a process that unfolds over weeks with a deadline at each stage", and it is the only type whose Step block carries a Transaction link chooser — which is what lets this page stay an overview and send the detail to the existing Transaction pages rather than restating them. Nothing here states a timeline the corpus has not already established: the 72-hour landlord wait is linked to Tenant rights rather than restated, and no inspection, correction or re-inspection interval is given a number, because none is confirmed. Every step that names a duration says what governs it instead. Step by step has no page-level cost and no things_to_know, so the audience sits in Intro rather than in a What-to-know entry.',
	sections: [
		{
			heading: 'Who this information is for',
			karl: 'Maps to Intro, one rich-text field with no Title. The heading only labels the block in the mockup.',
			kind: 'body',
			component: 'intro',
			paragraphs: [
				'Follow one pest report from the day you file it until the case closes. Each stage links to its own page for the details.',
				'**Who this guide is for:**'
			],
			bullets: [
				'Tenants and residents who have reported a problem',
				'Property owners and managers responding to a report',
				'Advocates, family members, and helpers following a case'
			]
		},
		{
			heading: 'What to do',
			karl: 'Maps to the repeatable Steps panel, step_type "number". The panel has no title field.',
			kind: 'body',
			steps: [
				{
					title: 'Report the problem to 311',
					karl: 'Step 1. Title and Step description.',
					text: [
						'Start with 311. Pick the report that matches what you have seen. The condition decides which team responds, not the building.'
					],
					bullets: [
						'[Find the 311 report that matches your pest or housing problem](scopeInfo)',
						'You can report a building you do not live in, and you can report on behalf of someone else.',
						'If you rent, tell your landlord first and give them 3 business days to start fixing it, unless the problem is urgent, like a sewage leak or backup. [Tenant rights when reporting housing conditions](tenantRights) explains more.'
					]
				},
				{
					title: 'Check what Healthy Housing can inspect',
					karl: 'Step 2. Title and Step description.',
					text: [
						'Not every housing problem belongs to this team. Checking first is faster than being routed twice.'
					],
					bullets: [
						'The page linked in Step 1 also covers this: [Pest and housing problems we inspect](scopeInfo)',
						'Heat, water service, wiring, and structural repairs belong to other departments.'
					]
				},
				{
					title: 'Get ready for the inspection',
					karl: 'Step 3. Title and Step description.',
					text: [
						'An inspector will look at the conditions you reported. Being ready shortens the visit and avoids a second one.'
					],
					bullets: [
						{
							text: 'Clear a path to the area you reported so an inspector can see the condition.',
							unverified: true,
							unverifiedReason:
								'What specifically an inspector needs access to has no tier-1 source. Confirm with HHVC before publication.'
						},
						{
							text: 'Keep any messages with a property owner or manager about the problem.',
							unverified: true,
							unverifiedReason:
								'Whether HHVC uses prior tenant-to-owner communication during an inspection has no tier-1 source. Confirm with HHVC before publication.'
						},
						{
							text: 'An inspector may look at the condition you reported and nearby areas that could be related.',
							unverified: true,
							unverifiedReason:
								'The scope of what an inspector checks beyond the reported condition has no tier-1 source. Confirm with HHVC before publication.'
						},
						'If you gave contact information, an inspector may contact you to ask questions or schedule a visit.',
						'If you did not give contact information, an inspection may still happen without notice.'
					]
				},
				{
					title: 'Read what the inspection found',
					karl: 'Step 4. Title and Step description.',
					text: [
						'After the visit you find out whether a violation was written. You also learn what it covers and who must correct it.'
					],
					bullets: [
						'[What happens after you report a housing or pest problem](afterReport)',
						'A notice can name an owner, a manager, a tenant, or more than one party.',
						'[Health Code rules for housing in plain language](article11Guide)'
					]
				},
				{
					title: 'Follow the correction work',
					karl: 'Step 5. Title and Step description.',
					text: ['The notice sets what must be corrected and by when.'],
					bullets: [
						'[Correct a violation and close your case](stepCorrectViolation)',
						'[Tenants: what to do after a Notice of Violation](tenantNoticeSteps)'
					]
				},
				{
					title: 'Confirm the work is done',
					karl: 'Step 6. Title and Step description.',
					text: [
						'A case closes when the cited conditions are corrected and that has been confirmed. A follow-up inspection may be needed first.'
					],
					bullets: [
						'Steps 5 and 6 of [Correct a violation and close your case](stepCorrectViolation) cover proof of the work and the re-inspection.'
					]
				}
			]
		}
	],
	seoTitle: 'Report a pest problem, start to finish | SF.gov',
	metaDescription:
		'Follow a 311 pest report through inspection, notice, and re-inspection, with the page for each stage.'
};
