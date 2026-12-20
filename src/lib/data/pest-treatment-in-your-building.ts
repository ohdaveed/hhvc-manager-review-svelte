export const pestTreatmentInfo = {
	slug: 'sf.gov/what-to-expect-when-your-building-is-treated-for-pests',
	type: 'Information',
	title: 'What to expect when your building is treated for pests',
	summary:
		'Learn what tenants and owners need to do before, during, and after a pest control visit so treatment works.',
	reading: 'Grade 4–6',
	editorStatus: 'needs-review',
	editorNote:
		"New community-education Information page connecting the tenant and owner sides of a treatment. Sources: Residential Building Owner/Operator Guidelines for Vector Control (Director's Rules excerpt: owner investigates within 72 hours, keeps a pest logbook for the PCO, hires a licensed PCO, gives advance notice naming the product and the Poison Control number; tenant housekeeping duty); SFDPH bed bug tenant guidelines (grant entry on notice, follow the PCO checklist, request help); UC IPM Pest Notes: Hiring a Pest Control Company and Understanding Pesticides; Pestec multifamily IPM guide (pesticides as a last resort). Poison Control number 1-800-222-1222 is the national line — confirm HHVC wants it printed. UC IPM and Structural Pest Control Board links verified 200 on 2026-11-26. On 2026-11-26 this page absorbed the retired Step by step “Prepare your unit for pest treatment” (stepPrepUnit), whose own note called its list generic and due for replacement: only the higher-risk clause on asking what product will be used and the bed bug pointer came across, and neither has a tier-1 source. Its “take everything off the floor” step was dropped because it contradicts the bed bug Tenant Guidelines (“do not remove items before treatment”).",
	topicTag: 'Agency: Healthy Housing and Vector Control',
	sections: [
		{
			heading: 'Who this information is for',
			karl: 'Maps to the first "Information section" → Title and text block: Title = this heading, Text = the bulleted list. The heading is the one sf.gov/manage-covid-19-schools-childcare-and-youth-programs gives an audience list (an H3 over bullets). This was the page-level `audience` field until 2026-11-26, when that field was retired; the transcript used to supply this block itself, so what goes into Karl is unchanged.',
			kind: 'body',
			bullets: [
				'This page is for tenants and residents whose building is being treated for pests, and the owners and managers who arrange treatment.'
			]
		},
		{
			heading: 'Treatment works best when everyone helps',
			karl: 'Maps to an "Information section" → Title and text block: Title = this heading, Text = the two paragraphs below.',
			kind: 'body',
			paragraphs: [
				'Pests move between units. If one unit is skipped or not ready, pests can come back to the whole building.',
				'Good pest control starts with finding where pests live and closing the ways they get in. Pesticides should be the last step, not the first.'
			]
		},
		{
			heading: 'What owners and managers must do',
			karl: 'Maps to a Title and text block: Title = this heading, Text = the bulleted list below. Paraphrases the Residential Building Owner/Operator Guidelines for Vector Control, items 2, 3, and 5.',
			kind: 'body',
			bullets: [
				{
					text: '**Look into pest reports within 72 hours**, and write each one in a log the pest control company can see.',
					unverified: true,
					unverifiedReason:
						"Owner/Operator Guidelines item 2 (Director's Rules excerpt). Confirm against the v4 Director's Rules draft before publication."
				},
				{
					text: '**Hire a licensed pest control company.** It must also be licensed to do business in San Francisco. Check a license with the California Structural Pest Control Board at 916-561-8704. If a company cannot show proof, call us at 415-252-3862.',
					unverified: true,
					unverifiedReason:
						'Both numbers are from the live sf.gov page Keeping your building free of vermin (read 2026-12-20). 415-252-3862 is not the main HHVC line (415-252-3800): confirm it still reaches HHVC.'
				},
				'**Give tenants notice before any pesticide is used.** The notice must name the product and give the phone number for Poison Control.',
				'**Help tenants who cannot prepare their unit** because of a disability or medical need.'
			]
		},
		{
			heading: 'What tenants need to do',
			karl: 'Maps to a Title and text block: Title = this heading, Text = the bulleted list below. Grant-entry and checklist duties paraphrase SFDPH bed bug tenant guidelines (Tenant 3.1); housekeeping duty is Owner/Operator Guidelines item 7.',
			kind: 'body',
			bullets: [
				'**Let the pest control company in** after you get notice of the visit.',
				'**Follow the checklist they give you.** Each pest and treatment can need different steps.',
				'**Tell them what you have seen**, like where and when you see pests.',
				'**Keep your home reasonably clean**, with food, garbage, and pet food stored away.',
				'**Ask your landlord for help** if there is a step you cannot do.'
			]
		},
		{
			heading: 'Before the visit',
			karl: 'Maps to a Title and text block: Title = this heading, Text = the two paragraphs plus the bulleted list below. The treatment-plan bullet is from the SF Environment / Pestec, Guidelines for IPM in San Francisco Multi-Family Housing Communities (2013; local copy docs/source/hhvc-policy/2026-07-07-pestec-ipm-multifamily-housing.pdf), Appendix I. On 2026-12-13 (consistency audit) the bed bug pointer left the list for a paragraph of its own, keeping its words and link, placed first so the checklist sentence still leads into the list. That leaves a list of 5 (SF.gov keeps a bulleted list to 3 to 5 items), as the cockroach guide did with its video.',
			kind: 'body',
			paragraphs: [
				'For bed bugs, there are extra laundry and bagging steps. [Bed bugs: prevent them, find them, and get ready for treatment](bedBugsInfo)',
				'Your checklist comes first. These steps are common for most treatments.'
			],
			bullets: [
				'**Clear the floor along walls** and under sinks so the technician can reach cracks and corners.',
				'**Put food and dishes away** in sealed containers or the fridge.',
				'**Plan for children and pets.** Ask if anyone needs to leave, and for how long.',
				'**Ask what product will be used** if the notice does not say, especially if anyone at home is pregnant, under two, or has asthma.',
				'**Ask for the treatment plan.** The pest control company should give you a plan that lists its methods and products. It should also say what the landlord and tenants need to do.'
			]
		},
		{
			heading: 'During and after the visit',
			karl: 'Maps to a Title and text block: Title = this heading, Text = the paragraph plus the bulleted list below. The Caution label rule is from SF Environment\'s 2024 "Pest management in your home" handout. The Callout below is its own Callout stream item. The "Caution" bullet joined the own-sprays bullet on 2026-11-26, leaving a list of 5: they are one piece of advice. The label rule is one sentence so the bullet stays within SF.gov\'s 3.',
			kind: 'body',
			paragraphs: [
				'Most treatments need more than one visit. Pests that were missed or hatched later may still show up for a few weeks.'
			],
			bullets: [
				'**Stay out until you are told it is safe** to come back.',
				'**Do not clean away baits or dusts** the technician left in cracks and corners.',
				'**Do not use your own sprays or bug bombs.** They can stop the treatment from working. If you buy a product yourself, choose a "Caution" label, not a "Warning" or "Danger" label.',
				'**Keep notes and photos** of pests you still see, and share them with your landlord in writing.'
			],
			callout: {
				karl: 'Maps to its own Callout stream item (a sibling of the Title and text item above). Single rich text field only, no separate title field — this callout has none, so no mismatch.',
				text: 'If you think someone was exposed to a pesticide, call Poison Control at 1-800-222-1222. Call 911 for an emergency.'
			}
		},
		{
			heading: 'If treatment is not working',
			karl: 'Maps to a Title and text block: Title = this heading, Text = the paragraph plus the bulleted list below.',
			kind: 'body',
			paragraphs: [
				'Tell your landlord in writing that pests are still there. If the problem continues and is not being fixed, you can report it to the City.'
			],
			bullets: [
				'[Report rats or mice](rodentsReport)',
				'[Report cockroaches or other insects](insectsReport)',
				'[Learn what happens after you report](afterReport)'
			]
		},
		{
			heading: 'Learn more about pest control',
			karl: "Maps to a Title and text block: Title = this heading, Text = the paragraph plus the bulleted list below. Each bullet carries a Link-tool External link folded into this block's rich text — the verified Information schema has no external-URL card, so links are kept inline rather than as cards.",
			kind: 'placement',
			paragraphs: [
				'These guides come from the University of California pest management program, the California Structural Pest Control Board, and SF Environment.'
			],
			bullets: [
				'[University of California: Hiring a pest control company](https://ipm.ucanr.edu/home-and-landscape/hiring-a-pest-control-company/). What to ask and what to expect.',
				'[University of California: Understanding pesticides](https://ipm.ucanr.edu/home-and-landscape/understanding-pesticides/). How to read a label and lower your risk.',
				'[University of California: Resources for multi-unit housing managers](https://ipm.ucanr.edu/home-and-landscape/resources-for-multi-unit-housing-managers/). For owners and building staff.',
				'[California Structural Pest Control Board](https://www.pestboard.ca.gov/). Check that a pest control company is licensed.',
				'[SF Environment: Choosing a pest control company](https://www.sfenvironment.org/choosing-pest-control-company). How to check a license and find a company certified in integrated pest management.'
			]
		},
		{
			heading: 'Related pages',
			component: 'related',
			karl: 'Maps to the Related field: a generic unrestricted page picker, repeatable.',
			kind: 'placement',
			cardClass: 'title-only',
			cards: [
				{
					title: 'Bed bugs: prevent them, find them, and get ready for treatment',
					target: 'bedBugsInfo'
				},
				{
					title: 'Get rid of cockroaches without heavy pesticides',
					target: 'cockroachesPrevention'
				},
				{
					title: 'Keep rats and mice out of your home',
					target: 'rodentsPrevention'
				},
				{
					title: 'Integrated pest management for property owners and managers',
					target: 'ownerGuidance'
				}
			]
		}
	],
	seoTitle: 'When your building is treated for pests | SF.gov',
	metaDescription:
		'What San Francisco tenants and owners each need to do before, during, and after a pest control treatment.'
};
