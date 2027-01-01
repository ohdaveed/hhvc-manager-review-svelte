export const garbageReport = {
	slug: 'sf.gov/report-garbage-clutter-or-overgrown-plants',
	type: 'Transaction',
	title: 'Report garbage, clutter, or overgrown plants',
	summary: 'Report garbage, clutter, or overgrown plants in a home, building, yard, or vacant lot.',
	primaryAgency: 'Healthy Housing and Vector Control',
	contact: {
		phone: [
			'311 (Report garbage, clutter, or plants)',
			'415-252-3800 (Healthy Housing and Vector Control: Questions about our program or an open case)'
		]
	},
	reading: 'Grade 6',
	editorNote:
		'EDITED HERE 2026-12-31, not yet in Karl: 72 hours changed to 3 business days, per David Arrizon. COPIED FROM KARL 2026-12-30. The copy on this page is the unpublished Karl draft, page 112262, revision 1081207 (api.sf.gov/admin/pages/112262/edit/, address there: report-garbage-clutter-or-overgrown-plants). The slug here is unchanged so saved decisions and edits stay attached. NOTES FROM BEFORE THE COPY, which may describe wording no longer here: Report regroup (Decided, Nov 24, 2026), built 2026-11-25. New page, one of the 9 condition pages. Scope is the Decided one: garbage, excessive materials and overgrown vegetation, with links to Adult Protective Services and the Fire Marshal, phrased as offers of help rather than threats of enforcement. Both link targets were checked live on 2026-11-25: the APS page answers 200, and the fire safety page redirects to the Fire Department\'s own report form. Text is carried from "Report garbage, mold, and overgrown vegetation", which was retired once pigeons and animal waste got their own pages (2026-11-25). Shared report text lives on What happens after you report and Tenant rights.',
	whatToKnow: {
		thingsToKnow: [
			{
				label: 'What we inspect',
				text: 'Garbage, clutter, stored items, overgrown plants, and poison oak on private property. These can give rats and other pests food and places to hide.'
			},
			{
				label: 'Streets and sidewalks',
				text: 'Public Works handles garbage on streets and sidewalks. [Request street or sidewalk cleaning](https://www.sf.gov/request-street-or-sidewalk-cleaning)'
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
						'**Address:** Include the unit number. For a vacant lot, give the closest address or cross streets.',
						'**Where it is:** For example, a yard, garbage room, hallway, or inside a home.',
						'**What you see:** Garbage, stored items, overgrown plants, or poison oak. Tell us if you see rats, mice, or other pests.',
						'**When:** When it started, and whether it is getting worse.',
						'**Access:** How an inspector can get in.',
						'**If you rent:** Whether you told the owner or manager, and when.',
						'**Your privacy:** You can report without giving your name. If you do, we cannot follow up with you. If you share your name, email, or phone number, we keep it private as much as the law allows.'
					],
					callout: {
						text: '**If you rent,** tell your landlord in writing first when you can. Give them 3 business days to respond. This is not a legal requirement.'
					}
				},
				{
					title: 'Call 311',
					karl: 'what_to_do -> Section. Section title: "Call 311". Section specifics holds the text, callout and button below as separate blocks.',
					text: [
						'Call 311 any time, day or night. You can get help in over 160 languages. The online form does not list loose garbage, overgrown plants, or poison oak.',
						'Outside San Francisco, call 415-701-2311. For TTY, dial 711.'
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
			heading: 'If someone needs help with clutter',
			karl: 'Maps to supporting_information (Accordions), one Accordion item: Title = this heading, Text = the copy below.',
			kind: 'body',
			component: 'supporting',
			bullets: [
				'**Hoarding:** [Find hoarding and cluttering support](https://www.sf.gov/information--information-hoarding-and-cluttering)',
				'**An older or dependent adult:** [Get help from Adult Protective Services](https://www.sf.gov/recognize-and-get-help-for-elder-abuse-in-san-francisco)',
				'**Blocked exits or a fire risk:** [Report a fire safety concern](https://www.sf.gov/report-fire-life-safety-issue)'
			]
		},
		{
			heading: 'If you see poison oak',
			karl: 'Maps to supporting_information (Accordions), one Accordion item: Title = this heading, Text = the copy below.',
			kind: 'body',
			component: 'supporting',
			paragraphs: [
				'Do not touch it. On private property, the owner must remove it. On public property, call 311 and ask for Public Works.'
			]
		},
		{
			heading: 'While you wait',
			karl: 'Maps to supporting_information (Accordions), one Accordion item: Title = this heading, Text = the copy below.',
			kind: 'body',
			component: 'supporting',
			bullets: [
				'**Everyone:** Bag your garbage and close the bin lid.',
				'**Property owners:** Cut back overgrown plants. Store outdoor items at least 6 inches off the ground, and 6 inches from outside walls and fences.'
			]
		},
		{
			heading: 'Related pages',
			karl: 'Maps to the related panel: repeatable field "Page *" with a page chooser. Karl publishes only the linked page title.',
			kind: 'placement',
			cardClass: 'title-only',
			cards: [
				{
					title: 'Report rats or mice',
					target: 'rodentsReport'
				},
				{
					title: 'What happens after you report a housing or pest problem',
					target: 'afterReport'
				},
				{
					title: 'Property owner responsibilities',
					target: 'ownerHub'
				},
				{
					title: 'Tenant rights when reporting housing conditions',
					target: 'tenantRights'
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
	seoTitle: 'Report garbage, clutter, or overgrown plants | SF.gov',
	metaDescription:
		'Report garbage, clutter, stored materials, or overgrown plants that draw pests to a San Francisco property.'
};
