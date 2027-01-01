export const scopeInfo = {
	slug: 'sf.gov/learn-what-hhvc-can-inspect',
	type: 'Information',
	title: 'Pest and housing problems we inspect',
	summary: 'For renters, neighbors, and owners. Find your problem, then report it to 311.',
	reading: 'Grade 7',
	editorNote:
		'EDITED HERE 2026-12-31, not yet in Karl: 72 hours changed to 3 business days, per David Arrizon. COPIED FROM KARL 2026-12-29. The copy on this page is the unpublished Karl draft, page 112285, revision 1080468 (api.sf.gov/admin/pages/112285/edit/, address there: pest-and-housing-problems-we-inspect). The slug here is unchanged so saved decisions and edits stay attached.',
	sections: [
		{
			fieldKey: 'opening-callout',
			karl: 'Maps to information_section -> Callout, the first block on the page.',
			kind: 'body',
			callout: {
				text: '**In danger right now? Call 911.** If you smell gas, leave first. Do not use your phone or a light switch until you are a safe distance away.\nSource: [PG&E: Gas leak safety](https://www.pge.com/en/newsroom/safety-action-center/safety-resources/keep-yourself-safe-from-a-gas-leak.html)'
			}
		},
		{
			heading: 'Find your problem',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			paragraphs: ['Call 311 to report any of these. Open a page to learn what to tell them.'],
			fieldKey: 'how-to-choose-the-right-page'
		},
		{
			heading: 'Pests',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block. Karl holds this as a subheading inside the block above, not as a block of its own.',
			kind: 'body',
			bullets: [
				'Rats or mice: [Report rats or mice](rodentsReport)',
				'Bed bugs: [Report bed bugs](bedBugReport)',
				'Cockroaches: [Report cockroaches](insectsReport)',
				'Flies, fleas, mites, wasps, or black widow spiders: [Report flies, fleas, mites, wasps, or black widow spiders](otherPestsReport)',
				'Mosquitoes or standing water: [Report mosquitoes or standing water](mosquitoReport)',
				'Pigeon droppings, nests, or feeding: [Report pigeon droppings, nesting, or feeding](pigeonReport)'
			]
		},
		{
			heading: 'Trash, waste, and mold',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block. Karl holds this as a subheading inside the block above, not as a block of its own.',
			kind: 'body',
			bullets: [
				'Garbage, clutter, overgrown plants, or poison oak: [Report garbage, clutter, or overgrown plants](garbageReport)',
				'Dog, cat, or raccoon waste on private property: [Report animal waste on a property](animalWasteReport)',
				'Sewage from a toilet, drain, or pipe: [Report a sewage leak or backup](sewageReport)',
				'Mold from damp air, 10 square feet or more in total: [Report mold](moldReport)'
			]
		},
		{
			heading: 'Residential hotels and shelters',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block. Karl holds this as a subheading inside the block above, not as a block of its own.',
			kind: 'body',
			bullets: ['Dirty shared kitchens, bathrooms, or garbage areas']
		},
		{
			heading: 'Problems we do not inspect',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			bullets: [
				'**Building Inspection:** no heat or hot water, broken plumbing, clean water leaks, mold from a leak, bad wiring, or structural repairs. [Report a residential building concern](https://www.sf.gov/report-residential-building-concern)',
				'**Rent Board:** rent increases, evictions, or lease disputes',
				'**Fire Department:** fire hazards or blocked exits',
				'**Other health problems:** lead, pesticides, unsafe food, water quality, or business hygiene. [Report a health nuisance or hazard](https://www.sf.gov/report-health-nuisance-or-hazards)'
			],
			after: ['Not sure? Call 311.']
		},
		{
			heading: 'Before you report',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			paragraphs: [
				'If you rent, tell your landlord in writing first when you can. Give them 3 business days to respond. This is not a legal requirement.',
				'Report right away if:'
			],
			bullets: [
				'there is sewage',
				'someone was bitten by a rat or mouse',
				'rats or mice are near a baby or a person with a serious health condition'
			]
		},
		{
			heading: 'What to tell 311',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			bullets: [
				'The address and unit number',
				'What you saw, where, and for how long',
				'Your phone number or email, if you want to hear what we find'
			]
		},
		{
			heading: 'What happens next',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			paragraphs: ['We review your report. An inspector may visit.'],
			bullets: [
				'**If we find a violation,** we tell the person responsible what to fix. Then we check that it is fixed.',
				'**If we find no violation,** the owner gets a report that says so.'
			],
			after: [
				'If you left your contact information, we tell you what we found.',
				'[What happens after you report a housing or pest problem](afterReport)'
			]
		}
	],
	seoTitle: 'Pest and housing problems we inspect | SF.gov',
	metaDescription:
		'Check whether Healthy Housing and Vector Control inspects your pest, mold, garbage, or sewage problem.'
};
