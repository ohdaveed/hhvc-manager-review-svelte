export const otherPestsReport = {
	slug: 'sf.gov/report-flies-fleas-mites-wasps-or-black-widow-spiders',
	type: 'Transaction',
	title: 'Report flies, fleas, mites, wasps, or black widow spiders',
	summary: 'Report these pests in a home, building, or yard. Get basic facts about ticks.',
	primaryAgency: 'Healthy Housing and Vector Control',
	contact: {
		phone: [
			'311 (Report these pests)',
			'415-252-3800 (Healthy Housing and Vector Control: Questions about our program or an open case)'
		]
	},
	reading: 'Grade 6',
	editorNote:
		'COPIED FROM KARL 2026-12-29. The copy on this page is the unpublished Karl draft, page 112678, revision 1080337 (api.sf.gov/admin/pages/112678/edit/, address there: report-flies-fleas-mites-wasps-or-black-widow-spiders). The slug here is unchanged so saved decisions and edits stay attached. CHECKED 2027-01-01 against University of California, MedlinePlus, CDC and California Department of Public Health pages. Added then: what to do after a wasp sting, and the drain fly and fruit fly tips decided on Nov 24, 2026. TO CONFIRM: what HHVC does after it confirms a wasp nest on private property.',
	whatToKnow: {
		thingsToKnow: [
			{
				label: 'What we inspect',
				text: 'Flies, fleas, mites, wasps, and black widow spiders. We do not inspect other kinds of spiders.'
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
					title: 'Find your pest',
					karl: 'what_to_do -> Section. Section title: "Find your pest". Section specifics holds the text, callout and button below as separate blocks.',
					text: [
						'Make one report. Name every pest and problem you see. This helps the inspector find the cause.'
					],
					bullets: [
						'**Flies:** They often breed in garbage or animal waste. Tell us if you see garbage, animal waste, or sewage nearby.',
						'**Fleas:** Tell us where people get bites, and if there are pets or wildlife nearby.',
						'**Mites:** They often come from rats, mice, or birds. Tell us if you see droppings or nests.',
						'**Wasps:** Tell us where the nest is. Do not touch it. Keep people and pets away.',
						'**Black widow spiders:** They are shiny and black, often with a red hourglass shape under the body. Tell us where you saw one. Do not touch it.'
					],
					after: [
						'To report other pests, see [Report cockroaches](insectsReport), [Report bed bugs](bedBugReport), or [Report mosquitoes or standing water](mosquitoReport).'
					]
				},
				{
					title: 'Gather your details',
					karl: 'what_to_do -> Section. Section title: "Gather your details". Section specifics holds the text, callout and button below as separate blocks.',
					text: ['Share what you can. You do not need every answer.'],
					bullets: [
						'**Address:** Include the unit number. Say if it is private property, or a street, sidewalk, or park.',
						'**Where you see them:** Inside, outside, or in a shared area.',
						'**When:** When it started and how often you see them.',
						'**Access:** How an inspector can get in.',
						'**If you rent:** Whether you told the owner or manager, and when.'
					],
					callout: {
						text: '**If you rent,** tell your landlord in writing first when you can. Give them 72 hours to respond. This is not a legal requirement.'
					}
				},
				{
					title: 'Report to 311',
					karl: 'what_to_do -> Section. Section title: "Report to 311". Section specifics holds the text, callout and button below as separate blocks.',
					text: [
						'**Online:** Use the 311 form. When it asks what your request is about, choose "Infestation - rodent or insect."'
					],
					button: 'Report online through 311',
					buttonUrl:
						'https://sanfrancisco.form.us.empro.verintcloudservices.com/form/auto/cs_residential_building',
					after: [
						'**By phone:** Call 311 any time, day or night. You can get help in over 160 languages. Outside San Francisco, call 415-701-2311. For TTY, dial 711.',
						'**Restaurants and food businesses:** Call 311. Our [Food Safety program](https://www.sf.gov/departments--food-safety) inspects places that sell food.'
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
			heading: 'If you find a wasp nest',
			karl: 'Maps to supporting_information (Accordions), one Accordion item: Title = this heading, Text = the copy below.',
			kind: 'body',
			component: 'supporting',
			paragraphs: [
				'We confirm the nest. If it is on public property, we send it to Public Works. If it is on private property, the property owner is responsible for dealing with it.',
				'Do not spray or move a nest yourself. It is safest to hire a licensed pest control company. If wasps start to sting, leave the area quickly.'
			],
			after: [
				'Source: [University of California: Yellowjackets and other social wasps](https://ipm.ucanr.edu/home-and-landscape/yellowjackets-and-other-social-wasps/)'
			]
		},
		{
			heading: 'If a wasp stings you',
			karl: 'Maps to supporting_information (Accordions), one Accordion item: Title = this heading, Text = the copy below.',
			kind: 'body',
			component: 'supporting',
			paragraphs: [
				'**Call 911 right away** if you have trouble breathing, feel dizzy, or pass out, or if your lips, tongue, or throat swell. These are signs of a serious allergic reaction.',
				'If you have epinephrine for a sting allergy, use it right away. Do not wait to see if you feel better.'
			],
			bullets: [
				'Get medical care right away for a sting on the neck or in the mouth. Swelling there can block your breathing.',
				'If you have many stings, talk to a doctor, even if you feel fine.',
				'For other stings, wash the area with soap and water. A cold pack can help with pain.'
			],
			after: [
				'Sources: [University of California: Bee and wasp stings](https://ipm.ucanr.edu/home-and-landscape/bee-and-wasp-stings/), [MedlinePlus: Wasp sting](https://medlineplus.gov/ency/article/002857.htm), and [MedlinePlus: Anaphylaxis](https://medlineplus.gov/anaphylaxis.html)'
			]
		},
		{
			heading: 'If a black widow bites you',
			karl: 'Maps to supporting_information (Accordions), one Accordion item: Title = this heading, Text = the copy below.',
			kind: 'body',
			component: 'supporting',
			bullets: [
				'Get medical care right away. In an emergency, call 911.',
				'Wash the bite with soap and water. A cold pack can help with pain.',
				'For advice, call Poison Control at 1-800-222-1222.'
			],
			after: [
				'Sources: [University of California: Widow spiders](https://ipm.ucanr.edu/home-and-landscape/widow-spiders-and-their-relatives/) and [MedlinePlus: Black widow spider](https://medlineplus.gov/ency/article/002858.htm)'
			]
		},
		{
			heading: 'If you have small flies inside',
			karl: 'Maps to supporting_information (Accordions), one Accordion item: Title = this heading, Text = the copy below.',
			kind: 'body',
			component: 'supporting',
			bullets: [
				'**Drain flies:** Small, dark flies that rest on walls near a drain. Scrub the slime out of the drain with a stiff brush. Boiling water and bleach do not solve the problem.',
				'**Fruit flies:** They lay eggs in old, rotting fruit. Throw the fruit out, and wash the area with soapy water.'
			],
			after: [
				'Sources: [University of California: Drain flies](https://ipm.ucanr.edu/home-and-landscape/moth-or-drain-flies/) and [University of California: Nuisance flies in the home](https://ucanr.edu/blog/pests-urban-landscape/article/nuisance-flies-home)'
			]
		},
		{
			heading: 'Ticks: for hikers and dog owners',
			karl: 'Maps to supporting_information (Accordions), one Accordion item: Title = this heading, Text = the copy below.',
			kind: 'body',
			component: 'supporting',
			paragraphs: [
				'We do not take tick reports, but some ticks in California can spread Lyme disease.'
			],
			bullets: [
				'**Where ticks live:** Grass, brush, fallen leaves, and wooded areas.',
				'**After you hike:** Check your skin, hair, and clothes. Take a shower within 2 hours if you can.',
				'**If you have a dog:** Check your dog every day. Feel for small bumps around the ears, under the collar, and between the toes. Ask your vet how to prevent ticks.'
			]
		},
		{
			heading: 'If a tick is attached',
			karl: 'Maps to supporting_information (Accordions), one Accordion item: Title = this heading, Text = the copy below. Karl holds this as a subheading inside the block above, not as a block of its own.',
			kind: 'body',
			component: 'supporting',
			paragraphs: ['Take it out right away. Do not wait to see a doctor.'],
			bullets: [
				'Hold the tick with tweezers, as close to the skin as you can. If you have no tweezers, use your fingers, but do not squeeze the tick.',
				'Pull it straight out, slowly and steadily. Do not twist.',
				'Flush the tick down the toilet, or wrap it tightly in tape and throw it out. Do not crush it with your fingers.',
				'Wash the bite and your hands with soap and water.'
			],
			ordered: true,
			after: [
				'Do not use heat, nail polish, or petroleum jelly.',
				'Get medical care right away if you get a fever, rash, or body aches within 30 days of a tick bite. Say a tick bit you.'
			]
		},
		{
			heading: 'Learn more',
			karl: 'Maps to supporting_information (Accordions), one Accordion item: Title = this heading, Text = the copy below. Karl holds this as a subheading inside the block above, not as a block of its own.',
			kind: 'body',
			component: 'supporting',
			bullets: [
				'[California Department of Public Health: Prevent tick bites](https://www.cdph.ca.gov/cid/dcdc/tickbornediseaseprevention/)',
				'[CDC: What to do after a tick bite](https://www.cdc.gov/ticks/after-a-tick-bite/)',
				'[CDC: Preventing ticks on pets](https://www.cdc.gov/ticks/prevention/preventing-ticks-on-pets.html)'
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
					title: 'Report pigeon droppings, nesting, or feeding',
					target: 'pigeonReport'
				},
				{
					title: 'Report garbage, clutter, or overgrown plants',
					target: 'garbageReport'
				},
				{
					title: 'Report animal waste on a property',
					target: 'animalWasteReport'
				},
				{
					title: 'What happens after you report a housing or pest problem',
					target: 'afterReport'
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
	seoTitle: 'Report flies, fleas, wasps, and other pests | SF.gov',
	metaDescription:
		'Report flies, fleas, mites, wasps, or black widow spiders in San Francisco, and learn what to do about ticks.'
};
