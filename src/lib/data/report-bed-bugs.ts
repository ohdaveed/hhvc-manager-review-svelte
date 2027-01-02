export const bedBugReport = {
	slug: 'sf.gov/report-bed-bugs',
	type: 'Transaction',
	title: 'Report bed bugs',
	summary: 'Report bed bugs, or signs of them, in a home, building, or shared area.',
	primaryAgency: 'Healthy Housing and Vector Control',
	contact: {
		phone: [
			'311 (Report bed bugs)',
			'415-252-3800 (Healthy Housing and Vector Control: Questions about our program or an open case)'
		]
	},
	reading: 'Grade 6',
	editorNote:
		'COPIED FROM KARL 2026-12-30. The copy on this page is the unpublished Karl draft, page 112261, revision 1081205 (api.sf.gov/admin/pages/112261/edit/, address there: report-bed-bugs). The slug here is unchanged so saved decisions and edits stay attached. NOTES FROM BEFORE THE COPY, which may describe wording no longer here: Report regroup (Decided, Nov 24, 2026), built 2026-11-25. New page, one of the 9 condition pages. Scope is the Decided one: bed bugs in a unit or building, including owner duties, unit prep and adjacent units. Text is carried from the bed bug lines of "Report cockroaches, mosquitoes, and other insects". The 2-working-day treatment rule comes from the drafts (writing audit row 132) and is still on the To confirm list, so it is flagged unverified. Unit prep links the existing Step by step rather than repeating it; that page cannot go in Related, which takes only Transaction, Information, Campaign and Topic pages. 2026-11-26 (page review): What to know now holds only the confidentiality sentence, placed before the 311 step because fear of retaliation stops people filing; Cost is left blank (optional in Karl, and the live SF.gov 311 report pages omit it); Nearby units moved into Tell the owner as its second bullet and Get your unit ready into While you wait; the UC IPM and EPA links moved to the Information page. 2026-12-13 (consistency audit): the confidentiality sentence moved back into the shared Callout in Gather your details, as on the other 8 report pages, What to know now holds the response time (moved out of the While you wait accordion), and the Health Code line moved to Start your report.',
	whatToKnow: {
		thingsToKnow: [
			{
				label: 'What we inspect',
				text: 'Bed bugs and signs of them in homes, buildings, and shared areas.'
			},
			{
				label: 'What the owner must do',
				text: "Within 2 working days of a tenant's report, the owner or manager must hire a licensed pest control company to check for bed bugs.\nIf the company finds them, the owner must hire a licensed company to treat them within 2 working days."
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
					title: 'Gather your details',
					karl: 'what_to_do -> Section. Section title: "Gather your details". Section specifics holds the text, callout and button below as separate blocks.',
					text: ['Share what you can. You do not need every answer.'],
					bullets: [
						'**Address:** Include the unit number.',
						'**Where you see them:** For example, a mattress, bed frame, couch, or shared laundry room.',
						'**What you see:** Live bugs, pale shed skins, or small dark spots on bedding. Tell us if people have bites.',
						'**When:** When it started.',
						'**Other homes:** Whether your neighbors have them too.',
						'**Access:** How an inspector can get in.',
						'**If you rent:** When you told the owner or manager, and whether a pest control company has come.',
						'**Your privacy:** You can report without giving your name. If you do, we cannot follow up with you. If you share your name, email, or phone number, we keep it private as much as the law allows.'
					],
					callout: {
						text: '**If you rent,** tell your landlord in writing today. You can report to 311 at any time. If your landlord does not respond within 2 working days, report it.'
					}
				},
				{
					title: 'Report to 311',
					karl: 'what_to_do -> Section. Section title: "Report to 311". Section specifics holds the text, callout and button below as separate blocks.',
					text: [
						'**Online:** Use the 311 form. When it asks what your request is about, choose "Infestation - bed bugs."'
					],
					button: 'Report online through 311',
					buttonUrl:
						'https://sanfrancisco.form.us.empro.verintcloudservices.com/form/auto/cs_residential_building',
					after: [
						'**By phone:** Call 311 any time, day or night. You can get help in over 160 languages. Outside San Francisco, call 415-701-2311. For TTY, dial 711.'
					]
				},
				{
					title: 'Keep your service request number',
					karl: 'what_to_do -> Section. Section title: "Keep your service request number". Section specifics holds the text, callout and button below as separate blocks.',
					text: [
						'Use it to [track your report online](https://www.sf.gov/track-your-311-cases), or call 311.',
						'If we find a violation, we send a notice to the people who must fix it. The notice says what to fix and by when. [What happens after you report a housing or pest problem](afterReport)'
					]
				}
			]
		},
		{
			heading: 'While you wait',
			karl: 'Maps to supporting_information (Accordions), one Accordion item: Title = this heading, Text = the copy below.',
			kind: 'body',
			component: 'supporting',
			bullets: [
				'Do not move furniture or throw it away. You could spread bed bugs to other homes.',
				'Do not use sprays, foggers (bug bombs), or rubbing alcohol. Foggers and alcohol can start a fire.',
				'Dry clothes and bedding on the hottest setting for at least 30 minutes. Seal them in a bag before you carry them to the dryer.'
			],
			after: ['[Bed bugs: prevent them, find them, and get ready for treatment](bedBugsInfo)']
		},
		{
			heading: 'Related pages',
			karl: 'Maps to the related panel: repeatable field "Page *" with a page chooser. Karl publishes only the linked page title.',
			kind: 'placement',
			cardClass: 'title-only',
			cards: [
				{
					title: 'Bed bugs: prevent them, find them, and get ready for treatment',
					target: 'bedBugsInfo'
				},
				{
					title: 'What happens after you report a housing or pest problem',
					target: 'afterReport'
				},
				{
					title: 'Tenant rights when reporting housing conditions',
					target: 'tenantRights'
				},
				{
					title: 'Property owner responsibilities',
					target: 'ownerHub'
				}
			]
		}
	],
	partnerAgencies: [
		{
			title: '311 Customer Service Center',
			url: 'https://www.sf.gov/departments--311-customer-service-center'
		}
	],
	seoTitle: 'Report bed bugs | SF.gov',
	metaDescription:
		'Report bed bugs in a San Francisco apartment or building, and learn what the property owner must do.'
};
