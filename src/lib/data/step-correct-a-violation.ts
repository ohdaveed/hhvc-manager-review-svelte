export const stepCorrectViolation = {
	slug: 'sf.gov/correct-a-violation-and-close-your-case',
	type: 'Step by step',
	title: 'Correct a violation and close your case',
	summary:
		'The steps from a Notice of Violation to a passed re-inspection, and who is responsible at each one.',
	reading: 'Grade 7',
	proposed: true,
	editorStatus: 'needs-review',
	editorNote:
		'PROPOSED PAGE — COPIED FROM KARL 2026-12-29. The copy on this page is the unpublished Karl draft, page 112286, revision 1080374 (api.sf.gov/admin/pages/112286/edit/, address there: correct-a-violation-and-close-your-case). The slug here is unchanged so saved decisions and edits stay attached. NOTES FROM BEFORE THE COPY, which may describe wording no longer here: not in the current 29. This is the sequence `design/HHVC Page Ideas.dc.html` says is "scattered across four Transaction pages" today, with the reader left to assemble it. It is the page the four proposed post-inspection Transactions attach to: "Ask for more time" and "Tell us your violation is fixed" are steps here rather than sibling pages, which is how Karl documents Step by step working — an overview whose Step blocks carry a Transaction link to the detail. NO DEADLINE OR INTERVAL IS STATED. Every correction period comes from the individual notice, and the corpus has no confirmed default; steps say what governs the date instead of naming one. Party responsibility is split per step rather than pooled into one list, because this is the page an owner reads under deadline pressure and a mixed list is where someone reads past the line that was theirs. MERGED 2026-11-25 (C1, decided Nov 24, 2026): Fix your Healthy Housing and Vector Control violation merged into this page, and Get ready for a follow-up inspection folded into Steps 5 and 6. Both pages are removed. Their facts this page lacked are carried with their unverified flags; the rest it already said. DROP-OFF ADDED 2026-12-22 (David Arrizon, HHVC): the Environmental Health Branch staffs the public counter on the 2nd floor of the Permit Center, 49 South Van Ness Ave; counter staff can take paperwork and contact HHVC but cannot take samples; paperwork counts as received the day it is dropped off. Step 5 now says proof can be dropped off there and links the Environmental Health office page. These facts come from HHVC staff, not a document, so they are recorded here and not in VERIFIED_FACTS.',
	sections: [
		{
			heading: 'Who this information is for',
			karl: 'Maps to Intro, one rich-text field with no Title. The heading only labels the block in the mockup.',
			kind: 'body',
			component: 'intro',
			paragraphs: [
				'These steps follow one case, from the day the notice arrives to the day the case closes. Each step says who is responsible for it.'
			],
			bullets: [
				'Property owners and managers named on a notice',
				'Tenants with actions listed on a notice',
				'Anyone coordinating the work on a building'
			]
		},
		{
			heading: 'What to do',
			karl: 'Maps to the repeatable Steps panel, step_type "number". The panel has no title field.',
			kind: 'body',
			steps: [
				{
					title: 'Read the notice and find your deadline',
					karl: 'Step 1. Title and Step description.',
					text: [
						'The notice lists the conditions to correct and the date they are due. Use that date for every step below.',
						'Sewage problems must be fixed within 48 hours after the notice is issued.'
					],
					bullets: [
						'Check which actions are assigned to the owner, to the manager, and to a tenant.',
						'A notice can list actions for the building, shared areas, or a specific unit.',
						'[Health Code rules for housing in plain language](article11Guide)'
					]
				},
				{
					title: 'Owners and managers: arrange the work',
					karl: 'Step 2. Title and Step description.',
					text: [
						'Work in shared areas, structural repairs, professional pest treatment, and garbage removal are the owner or manager’s to arrange.'
					],
					bullets: [
						'Use a licensed pest control operator when professional treatment is needed.',
						'Do not wait on a tenant’s task before starting work you control.',
						'[Property owner responsibilities](ownerHub)',
						'[Prevent pests in your building: a guide for owners and managers](ownerGuidance)',
						'[Fees and penalties for property owners](article11Compliance)'
					]
				},
				{
					title: 'Tenants: prepare the unit and allow access',
					karl: 'Step 3. Title and Step description.',
					text: [
						'Unit preparation and access are the tenant’s part. Treatment that cannot reach the unit does not close the violation.'
					],
					bullets: [
						'Follow the preparation instructions you were given before a treatment visit.',
						'Allow properly noticed access for inspection or work.',
						'A Notice of Violation does not change a tenant’s right to safe and habitable housing.',
						'[What to expect when your building is treated for pests](pestTreatmentInfo)',
						'[Tenants: what to do after a Notice of Violation](tenantNoticeSteps)',
						'[Tenant rights when reporting housing conditions](tenantRights)'
					]
				},
				{
					title: 'Ask for more time before the deadline, not after',
					karl: 'Step 4. Title and Step description.',
					text: [
						'If the work cannot be finished in time, contact the investigator named on the notice before the date passes.',
						'They can explain the cited conditions, the deadline, and what proof of correction is needed.'
					],
					bullets: [
						'Ask early. A request made after the deadline is a different conversation.',
						'The investigator decides whether to grant an extension.'
					]
				},
				{
					title: 'Keep proof of the work',
					karl: 'Step 5. Title and Step description.',
					text: [
						'Receipts and pest treatment reports are what show the conditions were corrected.'
					],
					bullets: [
						'Keep records for every cited condition, not just the largest one.',
						{
							text: 'Confirm every condition listed on the notice has been addressed, not only the ones that were easiest to fix.',
							unverified: true,
							unverifiedReason:
								'No tier-1 source confirms whether a partial correction can close part of a multi-condition notice. Confirm with HHVC before publication.'
						},
						'You can drop off paperwork at the [Environmental Health counter at the Permit Center](ehOffice). It counts as received the day you drop it off.'
					]
				},
				{
					title: 'Pass the re-inspection',
					karl: 'Step 6. Title and Step description.',
					text: [
						'A follow-up inspection checks whether the cited conditions were corrected. The case closes when they have been.'
					],
					bullets: [
						{
							text: 'An inspector reviews the specific conditions listed on your Notice of Violation to confirm whether they were corrected.',
							unverified: true,
							unverifiedReason:
								"What exactly a follow-up inspection checks beyond the notice's cited conditions has no tier-1 source. Confirm with HHVC before publication."
						},
						'One party finishing does not close the case while other cited conditions remain.'
					]
				},
				{
					title: 'If it is not corrected',
					karl: 'Step 7. Title and Step description.',
					text: [
						'Further enforcement can follow an uncorrected notice. This can include a reinspection fee where one applies, or a Director’s Hearing.',
						'Follow the instructions and deadlines in any later notice you receive.'
					],
					bullets: ['[What happens after you report a housing or pest problem](afterReport)']
				}
			]
		}
	],
	seoTitle: 'Correct a violation and close your case | SF.gov',
	metaDescription:
		'Follow the steps from a Notice of Violation to a passed reinspection, and see who is responsible at each one.'
};
