export const rodentsReport = {
	slug: 'sf.gov/report-rats-or-mice',
	type: 'Transaction',
	title: 'Report rats or mice',
	summary:
		'Tell the City about rats, mice, or signs of them in a home, building, yard, or vacant lot.',
	primaryAgency: 'Healthy Housing and Vector Control',
	contact: {
		phone: [
			'311 (Report rats or mice)',
			'415-252-3800 (Healthy Housing and Vector Control: Questions about our program or an open case)'
		]
	},
	reading: 'Grade 6',
	editorNote:
		'EDITED HERE 2027-01-01, AI-assisted; not yet in Karl. Health advice checked against CDC pages on rat-bite fever, hantavirus, and cleaning up after rodents. Added then: the owner duty, the mites that come with rats (Nov 24, 2026 scope), and the 8-week window for hantavirus. TO CONFIRM: the 72-hour wait, because the 2026 owner guidelines (api.sf.gov/documents/52936, item 3) say 48 hours. COPIED FROM KARL 2026-12-29. The copy on this page is the unpublished Karl draft, page 102818, revision 1080254 (api.sf.gov/admin/pages/102818/edit/, address there: report-rats-or-mice). The slug here is unchanged so saved decisions and edits stay attached. NOTES FROM BEFORE THE COPY, which may describe wording no longer here: Report regroup (Decided, Nov 24, 2026), built 2026-11-25. Replaces "Report rats, mice, and other four-legged problems" in place, so its review status, notes and edits carry over: this page is one of the 9 condition pages. Scope is the Decided one: rats and mice, their droppings and burrows, and the mites that come with them. Live raccoons are named only in a one-line scope note in What to know (we inspect for rats and mice, not live wildlife). Raccoon droppings belong to the animal waste page, which is not built yet. Bats are left out on purpose (owner, Nov 25, 2026): the old page covered them, but bat reports are rare. Shared report text (reporting anonymously, the landlord notice, reporting for someone else, language help) now lives on What happens after you report and Tenant rights, per the Decided shared-content rule. The "While you wait" section is the Supporting information block requested by the manager. Restructured 2026-11-26 from a reading-flow review: What to know now leads with If you rent and holds who can report and when to report now (Karl allows 2 Things to know items), the standalone Health Code section folded into that item, and While you wait is collapsed and cut to immediate tips. 2026-12-13 (consistency audit): the landlord-notice and report-for-someone-else lines left What to know, matching the other 8 report pages (Tenant rights and What happens after you report carry them), the Health Code line moved to Start your report, and the response time moved out of While you wait into What to know.',
	whatToKnow: {
		thingsToKnow: [
			{
				label: 'What we inspect',
				text: 'Rats, mice, and signs of them, like droppings, holes, and gnaw marks. We also check for the biting mites that can come with them. We do not handle live wildlife, like raccoons.'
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
						'**Address:** Include the unit number. For a vacant lot, give the closest address or cross streets.',
						'**Where you saw it:** For example, the kitchen, hallway, garbage area, or yard.',
						'**What you saw:** Live or dead rats or mice, droppings, gnaw marks, holes, or burrows. Tell us if people also have itchy bites.',
						'**When:** When it started and how often you see it.',
						'**Access:** How an inspector can get in.',
						'**If you rent:** Whether you told the owner or manager, and when.'
					],
					callout: {
						text: '**If you rent,** the property owner must keep the building free of rats and mice. Tell your landlord in writing first when you can. Give them 72 hours to respond. This is not a legal requirement.\nReport right away if:\n- Someone was bitten\n- Rats or mice are near a baby or a person with a serious health condition'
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
			heading: 'If someone was bitten or feels sick',
			karl: 'Maps to supporting_information (Accordions), one Accordion item: Title = this heading, Text = the copy below.',
			kind: 'body',
			component: 'supporting',
			bullets: [
				'Wash bites and scratches with soap and water.',
				'For the next 3 weeks, get medical care right away if you get a fever, rash, or joint pain.',
				'For 8 weeks after you were near rats or mice, or their droppings, get medical care right away if you get a fever, muscle aches, or a cough.',
				'If you have trouble breathing, call 911.'
			],
			after: [
				'Tell the doctor you were near rats or mice. The signs can look like the flu.',
				'Sources: [CDC: About rat-bite fever](https://www.cdc.gov/rat-bite-fever/about/index.html) and [CDC: About hantavirus](https://www.cdc.gov/hantavirus/about/index.html)'
			]
		},
		{
			heading: 'If you need to clean up droppings',
			karl: 'Maps to supporting_information (Accordions), one Accordion item: Title = this heading, Text = the copy below.',
			kind: 'body',
			component: 'supporting',
			bullets: [
				'Open doors and windows. Leave the area for 30 minutes.',
				'Put on rubber or plastic gloves.',
				'Spray the droppings and urine with disinfectant until they are very wet. Wait 5 minutes, or as long as the label says.',
				'Wipe them up with paper towels. Put the towels in a covered garbage can.',
				'Clean the area with disinfectant. Wash your gloves before you take them off. Then wash your hands with soap and warm water.'
			],
			ordered: true,
			after: [
				'Do not sweep or vacuum droppings. That puts germs into the air you breathe. If you are pregnant or have a weak immune system, ask someone else to clean.',
				'For a dead rat or mouse, follow the steps in [Keep rats and mice out of your home](rodentsPrevention). Source: [CDC: How to clean up after rodents](https://www.cdc.gov/healthy-pets/rodent-control/clean-up.html)'
			]
		},
		{
			heading: 'Related pages',
			karl: 'Maps to the related panel: repeatable field "Page *" with a page chooser. Karl publishes only the linked page title.',
			kind: 'placement',
			cardClass: 'title-only',
			cards: [
				{
					title: 'Keep rats and mice out of your home',
					target: 'rodentsPrevention'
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
	]
};
