export const pigeonReport = {
	slug: 'sf.gov/report-pigeon-droppings-nesting-or-feeding',
	type: 'Transaction',
	title: 'Report pigeon droppings, nesting, or feeding',
	summary: 'Report pigeon nests, droppings, or feeding at a home, building, or yard.',
	primaryAgency: 'Healthy Housing and Vector Control',
	contact: {
		phone: [
			'311 (Report pigeons)',
			'415-252-3800 (Healthy Housing and Vector Control: Questions about our program or an open case)'
		]
	},
	reading: 'Grade 6',
	editorNote:
		'EDITED HERE 2026-12-31, not yet in Karl: 72 hours changed to 3 business days, per David Arrizon. COPIED FROM KARL 2026-12-29. The copy on this page is the unpublished Karl draft, page 112264, revision 1080392 (api.sf.gov/admin/pages/112264/edit/, address there: report-pigeon-droppings-nesting-or-feeding). The slug here is unchanged so saved decisions and edits stay attached. NOTES FROM BEFORE THE COPY, which may describe wording no longer here: Report regroup (Decided, Nov 24, 2026), built 2026-11-25. New page, one of the 9 condition pages. Decided: HHVC cites roosting, nesting, feces, feathers, and people who feed pigeons; the description names roosting and feathers so those searches land here; pigeon droppings move off the animal waste page, which links here; mites are named here too, since they often come with pigeons. The feeding case means the person reported may be a neighbor, not the owner, and the Decided rule is to say what HHVC does then. That answer is STILL OPEN, so the step holds PLACEHOLDER text until HHVC answers. The Article 11 §596 line (a manager, or whoever created the condition) comes from the Questions and answers table. The old page linked a UC IPM pigeon Pest Note; UC IPM no longer publishes one (404 on 2026-11-25), so it is not carried.',
	whatToKnow: {
		thingsToKnow: [
			{
				label: 'What we inspect',
				text: 'Pigeons nesting or roosting on private property, and their droppings and feathers. The property owner must fix the problem.'
			},
			{
				label: 'Your privacy',
				text: 'You can report without giving your name. If you do, we cannot follow up with you. If you share your name, email, or phone number, we keep it private as much as the law allows.'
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
						'**Address:** Say if it is private property, or a street, sidewalk, or park.',
						'**Where you see it:** For example, a ledge, roof, balcony, or light well.',
						'**What you see:** Nests, droppings, feathers, or pigeons that keep coming back. Tell us if you see tiny biting mites indoors.',
						'**When:** When it started and how often you see it.',
						'**If someone is feeding pigeons:** Where, what days, and what time. You do not need to know who it is.',
						'**If you rent:** Whether you told the owner or manager, and when.'
					],
					callout: {
						text: '**If you rent,** tell your landlord in writing first when you can. Give them 3 business days to respond. This is not a legal requirement.'
					}
				},
				{
					title: 'Call 311',
					karl: 'what_to_do -> Section. Section title: "Call 311". Section specifics holds the text, callout and button below as separate blocks.',
					text: [
						'Call 311 any time, day or night. You can get help in over 160 languages. The online form does not list pigeons.',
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
			heading: 'If someone is feeding pigeons',
			karl: 'Maps to supporting_information (Accordions), one Accordion item: Title = this heading, Text = the copy below.',
			kind: 'body',
			component: 'supporting',
			paragraphs: [
				'It is against the law to feed birds on a street or sidewalk in San Francisco. Feeding brings more pigeons, droppings, and rats.'
			]
		},
		{
			heading: 'If you need to clean up droppings',
			karl: 'Maps to supporting_information (Accordions), one Accordion item: Title = this heading, Text = the copy below.',
			kind: 'body',
			component: 'supporting',
			bullets: [
				'Put on gloves.',
				'Wet the droppings with disinfectant.',
				'Wipe them up. Do not sweep them dry.'
			],
			ordered: true,
			after: [
				'For large amounts, hire a professional. If you have a weak immune system, ask someone else to clean.'
			]
		},
		{
			heading: 'Related pages',
			karl: 'Maps to the related panel: repeatable field "Page *" with a page chooser. Karl publishes only the linked page title.',
			kind: 'placement',
			cardClass: 'title-only',
			cards: [
				{
					title: 'What happens after you report a housing or pest problem',
					target: 'afterReport'
				},
				{
					title: 'Property owner responsibilities',
					target: 'ownerHub'
				},
				{
					title: 'Report animal waste on a property',
					target: 'animalWasteReport'
				},
				{
					title: 'Report flies, fleas, mites, wasps, or black widow spiders',
					target: 'otherPestsReport'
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
	seoTitle: 'Report pigeon droppings, nesting, or feeding | SF.gov',
	metaDescription:
		'Report pigeon droppings, nesting, roosting, or feeding at a San Francisco home or building.'
};
