export const article11Guide = {
	slug: 'sf.gov/health-code-article-11-plain-language',
	type: 'Report',
	title: 'Health Code rules for housing in plain language',
	reading: 'Grade 7',
	editorStatus: 'needs-review',
	reportDate: 'December 28, 2026',
	editorNote:
		'EDITED HERE 2026-12-31, not yet in Karl: 72 hours changed to 3 business days, per David Arrizon. COPIED FROM KARL 2026-12-29. The copy on this page is the unpublished Karl draft, page 112272, revision 1080378 (api.sf.gov/admin/pages/112272/edit/, address there: san-francisco-health-code-housing-rules-in-plain-language). The slug here is unchanged so saved decisions and edits stay attached. NOTES FROM BEFORE THE COPY, which may describe wording no longer here: Draft Report content for the Article 11 sections and violation types HHVC cites most often. It deliberately separates the legal citation from the plain-language translation, links each condition to the existing reporting route, and does not invent deadlines, fines, or case outcomes. Citations are based on the repository’s Article 11 interpretation guide and violation-content source; confirm every excerpt against the official municipal code and obtain legal review before publishing. Report panels, recorded the same way on inspectionsAnnual so the two Reports can be compared (audit 2026-12-13): Date = reportDate; Spotlight = the municipal-code link; Content = every section, with links to other pages as internal links in the Body rich text (the cards are mockup presentation, and Karl publishes only their titles as link text). Left empty: Print version (no print document exists) and Partner agencies (none tagged; inspectionsAnnual tags Environmental Health, and whether this page should too is open). Primary agency is supplied by hand (U6).',
	spotlight: {
		title: 'Read the full Health Code',
		paragraphs: [
			'This guide is a summary, not the law. It covers the sections we use most. To cite a rule, use the Health Code.'
		],
		button: 'View Article 11',
		buttonUrl: 'https://codelibrary.amlegal.com/codes/san_francisco/latest/sf_health/0-0-0-1890',
		karl: 'Report Spotlight -> external Button link.'
	},
	sections: [
		{
			heading: 'How to use this guide',
			karl: 'Report Content -> Body rich text: Heading 2 = this heading, then the copy below.',
			kind: 'body',
			paragraphs: [
				'Healthy Housing and Vector Control enforces Health Code Article 11. Article 11 lists conditions the City calls public health nuisances.',
				'Section 581(a) says you must not allow a public health nuisance on property you own, live in, or control.',
				'**This is not legal advice.** If this guide and the code differ, the code is right. If you get a Notice of Violation, it names the sections that apply and what you must fix.'
			],
			fieldKey: 'how-to-use-this-guide'
		},
		{
			heading: 'Garbage and waste',
			karl: 'Report Content -> Table block. The heading is the table caption. Text under the table is the next Body block.',
			kind: 'body',
			table: [
				['Section', 'In plain language'],
				[
					'**581(b)(1):** Garbage and filth',
					'Do not let trash, rotting food, or filth build up inside or outside a building. Put waste out properly for collection and keep shared garbage areas clean.'
				],
				[
					'**581(b)(3):** Litter and paper',
					'Do not let litter, paper, or flammable trash pile up. Remove it or set it out correctly for collection.'
				],
				[
					'**581(b)(5):** Animal and human waste',
					'Remove animal or human waste and clean what it touched.'
				]
			],
			after: [
				'[Report garbage, clutter, or overgrown plants](garbageReport)',
				'[Report animal waste on a property](animalWasteReport)'
			]
		},
		{
			heading: 'Overgrown and poisonous plants',
			karl: 'Report Content -> Table block. The heading is the table caption. Text under the table is the next Body block.',
			kind: 'body',
			table: [
				['Section', 'In plain language'],
				['**581(b)(2):** Overgrown plants', 'Do not let weeds, grass, or plants overgrow.'],
				[
					'**581(b)(11):** Poison oak and ivy',
					'Do not let poison oak or poison ivy grow on a vacant lot, open space, or other property.'
				],
				[
					'**605:** Order to remove them',
					'If the City orders removal, the owner must remove the poisonous plants as directed.'
				]
			]
		},
		{
			heading: 'Mold and lead',
			karl: 'Report Content -> Table block. The heading is the table caption. Text under the table is the next Body block.',
			kind: 'body',
			table: [
				['Section', 'In plain language'],
				[
					'**581(b)(6):** Mold',
					'Mold you can see inside a building is a nuisance. Fix the water problem, not just the mold.'
				],
				[
					'**581(b)(10):** Lead',
					'Owners must fix lead hazards they control. In buildings built before 1979, paint is treated as lead paint unless there is proof it is not. Another City program may handle lead.'
				]
			],
			after: [
				'[Report mold](moldReport)',
				'[Get help with pests, mold, or trash](healthyHousingTopic)'
			]
		},
		{
			heading: 'Pests',
			karl: 'Report Content -> Table block. The heading is the table caption. Text under the table is the next Body block.',
			kind: 'body',
			table: [
				['Section', 'In plain language'],
				[
					'**581(b)(7):** Pests and wildlife',
					'Do not let pigeons, raccoons, or other wildlife nest or live on the property.'
				],
				[
					'**581(b)(8):** Insects',
					'Do not let insects live or breed on the property. Remove their food, water, and hiding places.'
				],
				[
					'**581(b)(13):** Rats and mice',
					'Breaking the rodent control rule, Section 92, is a nuisance. Buildings must be kept clean and free of rodents.'
				],
				[
					'**92(c):** Keep rodents out',
					'Maintain walls, basements, storage, and food areas so rats and mice cannot get inside, nest, or reach food.'
				]
			],
			after: [
				'[Report rats or mice](rodentsReport)',
				'[Report cockroaches](insectsReport)',
				'[Report flies, fleas, mites, wasps, or black widow spiders](otherPestsReport)'
			]
		},
		{
			heading: 'Buildings, animals, and other hazards',
			karl: 'Report Content -> Table block. The heading is the table caption. Text under the table is the next Body block.',
			kind: 'body',
			table: [
				['Section', 'In plain language'],
				[
					'**581(b)(4):** Unsanitary buildings',
					'Keep every part of a building clean and sanitary.'
				],
				[
					'**581(b)(12):** Keeping animals',
					'Keeping more animals than the code allows, or keeping them in an unapproved enclosure, can be a nuisance. This rule is in Section 37.'
				],
				[
					'**581(b)(17):** Director’s Rules',
					'Breaking the Health Department’s pest and bed bug rules is also a violation. For example, owners must look into pest reports within 3 business days.'
				],
				[
					'**581(b)(18):** Other threats',
					'The Director can call other conditions a nuisance if they threaten public health and safety. We use this for clutter that blocks an inspection, creates a hazard, or shelters pests.'
				]
			],
			after: ['[Pest and housing problems we inspect](scopeInfo)']
		},
		{
			heading: 'Notices and penalties',
			karl: 'Report Content -> Table block. The heading is the table caption. Text under the table is the next Body block.',
			kind: 'body',
			table: [
				['Section', 'In plain language'],
				[
					'**596:** Notices and hearings',
					'If we find a nuisance, we send a notice that says what to fix and by when. If it is not fixed, we may hold a Director’s Hearing.'
				],
				[
					'**600:** Penalties',
					'Civil or administrative penalties can be up to $1,000 for each violation, for each day. A violation can also be a misdemeanor (a crime).'
				]
			],
			after: [
				'A Notice of Violation says what is wrong, who must fix it, what to do, and the deadline.',
				'[Correct a violation and close your case](stepCorrectViolation)',
				'[Fees and penalties for property owners](article11Compliance)',
				'[What happens after you report a housing or pest problem](afterReport)'
			]
		},
		{
			heading: 'Annual fee',
			karl: 'Report Content -> Body rich text: Heading 2 = this heading, then the copy below.',
			kind: 'body',
			paragraphs: [
				'**Section 609:** Owners of apartment buildings and hotels pay a yearly fee. For apartments, this means 3 or more rental units.',
				'[Pay your annual healthy housing fee for apartment buildings](payFee)'
			]
		},
		{
			heading: 'What this guide leaves out',
			karl: 'Report Content -> Body rich text: Heading 2 = this heading, then the copy below.',
			kind: 'body',
			paragraphs: ['This guide does not cover sections 581(b)(9), (14), (15), or (16).']
		}
	],
	seoTitle: 'Health Code rules for housing in plain language | SF.gov',
	metaDescription:
		'What the San Francisco Health Code says about garbage, pests, mold, and rodents in housing, in plain words.'
};
