export const mosquitoReport = {
	slug: 'sf.gov/report-mosquitoes-or-standing-water',
	type: 'Transaction',
	title: 'Report mosquitoes or standing water',
	summary:
		'Report mosquitoes, or still water where they breed, at a home, building, yard, or street.',
	primaryAgency: 'Healthy Housing and Vector Control',
	contact: {
		phone: [
			'311 (Report mosquitoes)',
			'415-252-3800 (Healthy Housing and Vector Control: Questions about our program or an open case)'
		]
	},
	reading: 'Grade 6',
	editorNote:
		'EDITED HERE 2026-12-31, not yet in Karl: 72 hours changed to 3 business days, per David Arrizon. COPIED FROM KARL 2026-12-30. The copy on this page is the unpublished Karl draft, page 112263, revision 1081249 (api.sf.gov/admin/pages/112263/edit/, address there: report-mosquitoes-or-standing-water). The slug here is unchanged so saved decisions and edits stay attached. NOTES FROM BEFORE THE COPY, which may describe wording no longer here: Report regroup (Decided, Nov 24, 2026), built 2026-11-25. New page, one of the 9 condition pages: HHVC finds water sources and treats them, so mosquitoes get their own Transaction. The dead-bird West Nile referral moves here from the insects page, and Mosquito Control Program now links here instead of holding its own report section. Things to know follows the Decided order: item 1 is what HHVC checks, item 2 is access. The old insects page was rebuilt as "Report cockroaches or other insects" without its mosquito content (2026-11-25). Decided: move this page up in the Topic and Agency lists during mosquito season. Shared report text lives on What happens after you report and Tenant rights.',
	whatToKnow: {
		thingsToKnow: [
			{
				label: 'What we inspect',
				text: 'Mosquitoes and still water where they breed, on private property and in public places. We look for the water and treat it. Property owners must remove standing water.'
			},
			{
				label: 'Mosquito traps',
				text: 'We may ask to put a mosquito trap on your property. Traps help us find where mosquitoes breed.'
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
						'**Address:** Include the unit number. Say if it is private property, or a street, sidewalk, or park.',
						'**Where the water is:** For example, a bucket, plant saucer, gutter, pool, basement, or storm drain.',
						'**What you see:** Mosquitoes, or tiny worms wiggling in the water.',
						'**When and where you get bitten:** Day or night, and indoors or outdoors.',
						'**Access:** How an inspector can get in.',
						'**If you rent:** Whether you told the owner or manager, and when.',
						'**Your privacy:** You can report without giving your name. If you do, we cannot follow up with you. If you share your name, email, or phone number, we keep it private as much as the law allows.'
					],
					callout: {
						text: '**If you rent,** tell your landlord in writing first when you can. Give them 3 business days to respond. This is not a legal requirement.'
					}
				},
				{
					title: 'Report to 311',
					karl: 'what_to_do -> Section. Section title: "Report to 311". Section specifics holds the text, callout and button below as separate blocks.',
					text: [
						'**Online, for a home or building:** Use the 311 form. When it asks what your request is about, choose "Infestation - rodent or insect."'
					],
					button: 'Report online through 311',
					buttonUrl:
						'https://sanfrancisco.form.us.empro.verintcloudservices.com/form/auto/cs_residential_building',
					after: [
						'**By phone:** Call 311 any time, day or night. You can get help in over 160 languages. Call if the problem is on a street, in a park, or in a storm drain. Outside San Francisco, call 415-701-2311. For TTY, dial 711.'
					]
				},
				{
					title: 'Keep your service request number',
					karl: 'what_to_do -> Section. Section title: "Keep your service request number". Section specifics holds the text, callout and button below as separate blocks.',
					text: [
						'Use it to check on your report with 311. If we find a violation, we send a notice to the people responsible for fixing it. The notice says what to fix and by when.',
						'[What happens after you report a housing or pest problem](afterReport)'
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
				'**Everyone:** Once a week, empty anything that holds water, like buckets, plant saucers, and toys.',
				'**Property owners:** Clear gutters and fix torn window screens.'
			],
			after: ['[Stop mosquitoes around your home](mosquitoControl)']
		},
		{
			heading: 'If you find a dead bird',
			karl: 'Maps to supporting_information (Accordions), one Accordion item: Title = this heading, Text = the copy below.',
			kind: 'body',
			component: 'supporting',
			paragraphs: [
				'Report it to the State, not 311. Dead birds help track West Nile virus.',
				'[Report a dead bird](https://westnile.ca.gov/report)'
			]
		},
		{
			heading: 'Related pages',
			karl: 'Maps to the related panel: repeatable field "Page *" with a page chooser. Karl publishes only the linked page title.',
			kind: 'placement',
			cardClass: 'title-only',
			cards: [
				{
					title: 'Stop mosquitoes around your home',
					target: 'mosquitoControl'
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
	seoTitle: 'Report mosquitoes or standing water | SF.gov',
	metaDescription:
		'Report biting mosquitoes or standing water where they breed in San Francisco. Report dead birds to the State.'
};
