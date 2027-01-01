export const moldReport = {
	slug: 'sf.gov/report-mold',
	type: 'Transaction',
	title: 'Report mold',
	summary: 'Report mold on a wall or ceiling from damp air or condensation.',
	primaryAgency: 'Healthy Housing and Vector Control',
	contact: {
		phone: [
			'311 (Report mold)',
			'415-252-3800 (Healthy Housing and Vector Control: Questions about our program or an open case)'
		]
	},
	reading: 'Grade 6',
	editorNote:
		'EDITED HERE 2026-12-31, not yet in Karl: 72 hours changed to 3 business days, per David Arrizon. COPIED FROM KARL 2026-12-30. The copy on this page is the unpublished Karl draft, page 112267, revision 1081206 (api.sf.gov/admin/pages/112267/edit/, address there: report-mold). The slug here is unchanged so saved decisions and edits stay attached. NOTES FROM BEFORE THE COPY, which may describe wording no longer here: Report regroup (Decided, Nov 24, 2026), built 2026-11-25. New page, one of the 9 condition pages. Scope is the Decided one: visible mold, the 10 sq ft threshold, the moisture source, and a referral to DBI for leaks. C8 (decided Nov 24, 2026): the Department of Building Inspection handles mold caused by a leak, so the leak referral names DBI. Text is carried from the mold half of "Report garbage, mold, and overgrown vegetation", which was retired once all 9 condition pages existed (2026-11-25). That page stated the 10 sq ft rule three times; here it is stated once, in Things to know. The third-party test-kit line stays flagged unverified, as it was there.',
	whatToKnow: {
		thingsToKnow: [
			{
				label: 'What we inspect',
				text: 'Mold on walls or ceilings from damp air. We can act when it covers at least 10 square feet in total. That is about 3 feet by 3 feet. The inspection is free.\nWe cannot help with mold on furniture, clothing, or other personal items.'
			},
			{
				label: 'Mold from a leak',
				text: 'The Department of Building Inspection handles mold from a leaking pipe, roof, or window. [Report a building concern to the Department of Building Inspection](https://www.sf.gov/report-residential-building-concern)'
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
						'**Where it is:** The room, and whether it is on a wall or ceiling.',
						'**How big it is:** Your best guess, and whether it is spreading.',
						'**What may cause it:** For example, a broken fan or a window that does not open.',
						'**When:** When you first saw it.',
						'**Access:** How an inspector can get in.',
						'**If you rent:** Whether you told the owner or manager, and when.',
						'**Your privacy:** You can report without giving your name. If you do, we cannot follow up with you. If you share your name, email, or phone number, we keep it private as much as the law allows.'
					],
					after: ['You do not need a mold test. We do not accept the results.'],
					callout: {
						text: '**If you rent,** tell your landlord in writing first when you can. Give them 3 business days to respond. This is not a legal requirement.'
					}
				},
				{
					title: 'Report to 311',
					karl: 'what_to_do -> Section. Section title: "Report to 311". Section specifics holds the text, callout and button below as separate blocks.',
					text: [
						'**Online:** Use the 311 form. When it asks what your request is about, choose "Mold and mildew."'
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
						'Use it to check on your report with 311. If we find a violation, we send a notice to the people responsible for fixing it. The notice says what to fix and by when.',
						'[What happens after you report a housing or pest problem](afterReport)'
					]
				}
			]
		},
		{
			heading: 'If the water came from sewage',
			karl: 'Maps to supporting_information (Accordions), one Accordion item: Title = this heading, Text = the copy below.',
			kind: 'body',
			component: 'supporting',
			paragraphs: [
				'Stay away from it. Do not wait 3 business days. [Report a sewage leak or backup](sewageReport)'
			]
		},
		{
			heading: 'What the inspector looks for',
			karl: 'Maps to supporting_information (Accordions), one Accordion item: Title = this heading, Text = the copy below.',
			kind: 'body',
			component: 'supporting',
			paragraphs: [
				'The inspector looks for mold, signs of leaks, and poor air flow. To check inside your home, we need someone to let us in.'
			]
		},
		{
			heading: 'While you wait',
			karl: 'Maps to supporting_information (Accordions), one Accordion item: Title = this heading, Text = the copy below.',
			kind: 'body',
			component: 'supporting',
			bullets: [
				'Open windows or run fans when you cook or shower.',
				'If a fan, vent, or window is broken, tell your landlord.'
			],
			after: ['[Reduce moisture and mold in your home](reduceMoisture)']
		},
		{
			heading: 'Related pages',
			karl: 'Maps to the related panel: repeatable field "Page *" with a page chooser. Karl publishes only the linked page title.',
			kind: 'placement',
			cardClass: 'title-only',
			cards: [
				{
					title: 'Reduce moisture and mold in your home',
					target: 'reduceMoisture'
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
	seoTitle: 'Report mold | SF.gov',
	metaDescription:
		'Report mold from humidity or condensation in a San Francisco home, and find where to report a leak.'
};
