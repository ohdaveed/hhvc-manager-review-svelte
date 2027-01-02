export const animalWasteReport = {
	slug: 'sf.gov/report-animal-waste-on-property',
	type: 'Transaction',
	title: 'Report animal waste on a property',
	summary: 'Report dog, cat, or raccoon waste in a yard, building, or shared area.',
	primaryAgency: 'Healthy Housing and Vector Control',
	contact: {
		phone: [
			'311 (Report animal waste)',
			'415-252-3800 (Healthy Housing and Vector Control: Questions about our program or an open case)'
		]
	},
	reading: 'Grade 6',
	editorNote:
		"COPIED FROM KARL 2026-12-30. The copy on this page is the unpublished Karl draft, page 112266, revision 1081248 (api.sf.gov/admin/pages/112266/edit/, address there: report-animal-waste-on-property). The slug here is unchanged so saved decisions and edits stay attached. NOTES FROM BEFORE THE COPY, which may describe wording no longer here: Report regroup (Decided, Nov 24, 2026), built 2026-11-25. New page, one of the 9 condition pages, and one of HHVC's largest complaint areas, so it is listed high in the Topic and Agency report groups (Decided). The description is the Decided search-words example. Private property only, said at the top (Decided): HHVC does not respond to dog waste on sidewalks or streets. Raccoon droppings are cited here because of the roundworm egg risk: What to know warns of the hazard, and a dedicated supporting section explains the dangers of raccoon feces and links CDC pages for safe cleanup. Pigeon droppings moved to their own page, which this one links. ANSWERED 2027-01-01: the SF.gov street and sidewalk cleaning service takes animal waste on public property, and What to know links it. DECIDED 2027-01-01: the raccoon cleanup steps stay, with a CDC link for more information. This replaces the Nov 24, 2026 decision to link CDC and give no steps. TO CONFIRM: whether HHVC cites the owner in every raccoon latrine case (§596 also allows a manager or whoever created the condition), so the page does not say who is cited.",
	whatToKnow: {
		thingsToKnow: [
			{
				label: 'What we inspect',
				text: 'Animal waste on private property, like yards, buildings, and shared areas. The property owner must keep it from building up.'
			},
			{
				label: 'Streets and sidewalks',
				text: 'We do not handle waste on streets or sidewalks. [Request street or sidewalk cleaning](https://www.sf.gov/request-street-or-sidewalk-cleaning)'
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
						'**Where it is:** For example, a yard, stairwell, roof, deck, or shared area.',
						'**What you see:** The kind of animal, if you know, and how much waste there is. Tell us if you see flies, rats, or mice.',
						'**When:** When it started and how often it happens.',
						'**Access:** How an inspector can get in.',
						'**If you rent:** Whether you told the owner or manager, and when.',
						'**Your privacy:** You can report without giving your name. If you do, we cannot follow up with you. If you share your name, email, or phone number, we keep it private as much as the law allows.'
					],
					callout: {
						text: '**If you rent,** tell your landlord in writing first when you can. Give them 72 hours to respond. This is not a legal requirement.'
					}
				},
				{
					title: 'Call 311',
					karl: 'what_to_do -> Section. Section title: "Call 311". Section specifics holds the text, callout and button below as separate blocks.',
					text: [
						'Call 311 any time, day or night. You can get help in over 160 languages. The online form does not list animal waste.',
						'Outside San Francisco, call 415-701-2311. For TTY, dial 711.'
					]
				},
				{
					title: 'Keep your service request number',
					karl: 'what_to_do -> Section. Section title: "Keep your service request number". Section specifics holds the text, callout and button below as separate blocks.',
					text: [
						'Use it to [track your report online](https://www.sf.gov/track-your-311-cases), or call 311.',
						'If we find a violation, we send a notice to the people who must fix it. The notice says what to fix and by when.',
						'[What happens after you report a housing or pest problem](afterReport)'
					]
				}
			]
		},
		{
			heading: 'If you have a pet',
			karl: 'Maps to supporting_information (Accordions), one Accordion item: Title = this heading, Text = the copy below.',
			kind: 'body',
			component: 'supporting',
			bullets: [
				'Pick up waste every day. It can attract rats and flies.',
				'Put it in a bag, then in your landfill bin. Keep the lid closed. Do not put it in the compost bin.'
			],
			after: [
				'Source: [Recology: What goes where](https://www.recology.com/recology-san-francisco/what-goes-where/)'
			]
		},
		{
			heading: 'If you find raccoon waste',
			karl: 'Maps to supporting_information (Accordions), one Accordion item: Title = this heading, Text = the copy below.',
			kind: 'body',
			component: 'supporting',
			paragraphs: [
				'Raccoon waste can carry roundworm eggs. Infection is rare, but it can badly harm the brain, eyes, and organs. Most infections are in children.',
				'**If you think someone swallowed raccoon waste, get medical care right away.** Say it was raccoon waste.'
			],
			bullets: [
				'**What it looks like:** Usually dark and shaped like a tube, often with seeds or bits of food in it.',
				'**Where to look:** Roofs, decks, attics, garages, and around trees.',
				'**How to stay safe:** Keep children and pets away. Cover sandboxes when no one is using them.'
			],
			after: [
				'Sources: [CDC: About raccoon roundworm](https://www.cdc.gov/baylisascaris/about/index.html) and [CDC: Preventing raccoon roundworm](https://www.cdc.gov/baylisascaris/prevention/index.html)'
			]
		},
		{
			heading: 'If you clean up raccoon waste outside',
			karl: 'Maps to supporting_information (Accordions), one Accordion item: Title = this heading, Text = the copy below.',
			kind: 'body',
			component: 'supporting',
			paragraphs: [
				'Clean it up as soon as you can. The eggs can start to cause infection after 2 to 4 weeks.'
			],
			bullets: [
				'Put on disposable gloves and rubber boots you can scrub. In a tight space, wear an N95 mask.',
				'Spray the waste lightly with water to keep dust down. Do not sweep it dry.',
				'Put the waste in a bag, then in your landfill bin.',
				'Carefully pour boiling water on the surface. Bleach and most cleaners do not kill the eggs.',
				'Wash your hands with soap and warm water. Wash your clothes in hot water.'
			],
			ordered: true,
			after: [
				'For more information, and for waste inside a building, see [CDC: Preventing raccoon roundworm](https://www.cdc.gov/baylisascaris/prevention/index.html)'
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
					title: 'Tenant rights when reporting housing conditions',
					target: 'tenantRights'
				},
				{
					title: 'Report rats or mice',
					target: 'rodentsReport'
				},
				{
					title: 'Report pigeon droppings, nesting, or feeding',
					target: 'pigeonReport'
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
	seoTitle: 'Report animal waste on a property | SF.gov',
	metaDescription:
		'Report dog poop, cat waste, or raccoon droppings in a San Francisco yard, building, or shared area.'
};
