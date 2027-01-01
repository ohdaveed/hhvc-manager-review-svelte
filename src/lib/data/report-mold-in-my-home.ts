export const moldInMyHome = {
	slug: 'sf.gov/report-mold-in-my-home',
	type: 'Transaction',
	title: 'Report mold in my home',
	summary:
		'Report mold problems in your rental unit and learn what your landlord must do to fix them.',
	primaryAgency: 'Healthy Housing and Vector Control',
	contact: {
		phone: ['415-252-3800 (Healthy Housing and Vector Control)']
	},
	reading: 'Grade 6',
	editorStatus: 'placeholder',
	editorNote:
		'EDITED HERE 2026-12-31, not yet in Karl: 72 hours changed to 3 business days, per David Arrizon. COPIED FROM KARL 2026-12-29. The copy on this page is the unpublished Karl draft, page 97578, revision 1078437 (api.sf.gov/admin/pages/97578/edit/, address there: report-mold-in-my-home). The slug here is unchanged so saved decisions and edits stay attached. NOTES FROM BEFORE THE COPY, which may describe wording no longer here: Duplicate of Report mold. HHVC decided on 2026-12-28 to merge this page into Report mold, so do not publish it. It is here because every Karl draft was copied.',
	whatToKnow: {
		cost: 'Free. If you have a large patch of mold on the walls or ceiling of your home, the city will inspect your unit free of charge.',
		thingsToKnow: [
			{
				label: 'Who fixes it?',
				text: 'If mold comes from a broken pipe or leak, your landlord must fix it.\nIf mold is caused by too much moisture in the air, you must fix it.'
			}
		]
	},
	sections: [
		{
			heading: 'What to do',
			karl: 'what_to_do StreamField. Each step below is one Section block (section_title + section_specifics).',
			kind: 'body',
			steps: [
				{
					title: 'Contact the City',
					karl: 'what_to_do -> Section. Section title: "Contact the City". Section specifics holds the text, callout and button below as separate blocks.',
					button: '311 placeholder',
					buttonUrl: 'https://sf.gov/report-request-or-complaint',
					after: [
						'Use 311 online form to submit a mold complaint if your landlord is not responsive.',
						'You can also call 311. Be sure to have:',
						'- Your address',
						'- Where the mold is.',
						'- Where you think the moisture is coming from.',
						'311'
					]
				},
				{
					title: 'Next steps:',
					karl: 'what_to_do -> Section. Section title: "Next steps:". Section specifics holds the text, callout and button below as separate blocks.'
				},
				{
					title: 'Find the source of the mold.',
					karl: 'what_to_do -> Section. Section title: "Find the source of the mold.". Section specifics holds the text, callout and button below as separate blocks.',
					bullets: [
						'Look for water leaks.',
						'Check pipes, windows, and the ceiling.',
						'Look for wet spots on walls.'
					],
					callout: {
						text: "Don't use a 3rd party mold test kit. We don't accept them."
					}
				},
				{
					title: 'If you find a leak, your land lord must fix.',
					karl: 'what_to_do -> Section. Section title: "If you find a leak, your land lord must fix.". Section specifics holds the text, callout and button below as separate blocks.',
					text: ['**Landlord Responsibilities:**'],
					bullets: [
						'Fixing plumbing leaks',
						'Fixing roof leaks',
						'Fixing failing windows',
						'Cleaning mold on the ceiling.',
						'1. Write a letter (text or email) about the mold.',
						'2. Tell your landlord the date you found it.',
						'3. Tell them where the mold is.',
						'4. Ask them to fix the mold and any leaks.',
						'5. Keep a copy of your letter.',
						'6. Wait 3 business days for them to answer.'
					],
					after: ['**Notify your landlord**']
				},
				{
					title: 'What happens after 311?',
					karl: 'what_to_do -> Section. Section title: "What happens after 311?". Section specifics holds the text, callout and button below as separate blocks.',
					text: [
						'A housing inspector will call you if you leave your information.',
						'A housing inspector may perform an inspection.',
						'You must be home for the visit.',
						'The inspector will look for mold, leaks, and air flow problems.',
						'A notice of violation may be issued.'
					]
				}
			]
		}
	],
	partnerAgencies: [
		{
			title: 'Department of Public Health',
			url: 'https://www.sf.gov/departments--department-public-health'
		}
	]
};
