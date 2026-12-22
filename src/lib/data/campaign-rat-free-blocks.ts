export const ratFreeBlocks = {
	slug: 'sf.gov/rat-free-blocks',
	type: 'Campaign',
	title: 'Rat-free blocks',
	reading: 'Grade 6',
	proposed: true,
	editorNote:
		'PROPOSED PAGE — not in the current 29. `design/HHVC Page Ideas.dc.html` makes a pointed observation: both existing Campaigns offer a free workshop, "which makes the type read as a booking page". Campaign is meant for a message-led push, and this page uses it that way — there is no form and no session to request. The IPM framing is deliberate and matches the enforcement model: rats leave when food, water, harborage and entry go, so the asks below are root-cause actions a block can verify on itself rather than a request to report more. NO SIGHTING STATISTICS, TARGET, OR DATE RANGE APPEARS. A campaign normally carries a number and a season; none is confirmed here, and inventing a "40% fewer sightings" figure would be exactly the fabricated statistic the content standard forbids. Campaign has no things_to_know and no intro panel, so the audience list was folded into the body (2026-11-26): neighborhood and merchant associations into "Start with your own block"; owners and managers already have their own Spotlight.',
	editorStatus: 'needs-review',
	sections: [
		{
			heading: 'Take away what rats live on',
			karl: 'Maps to Spotlight 1: Spotlight title = this heading, Spotlight description = the paragraph. Spotlight requires an image of at least 1080x350 with no mockup equivalent — flag for Digital Services.',
			kind: 'body',
			component: 'spotlight',
			paragraphs: [
				'Rats do not respond to one clean yard. They respond to a block that removes food, water, and shelter at the same time.'
			],
			button: 'Report rats and mice',
			buttonTarget: 'rodentsReport'
		},
		{
			heading: 'What a block can do together',
			karl: 'Maps to Top facts: Facts title = this heading, and each entry below is one Fact item (Fact title = the short label, Fact text = the detail). Organised by IPM root cause rather than by symptom, so each item is something a neighbour can check on their own property.',
			kind: 'body',
			component: 'top-facts',
			facts: [
				{
					label: 'Food',
					text: 'Close bins fully. Keep pet food and bird seed indoors. Pick fruit up off the ground.'
				},
				{
					label: 'Water',
					text: 'Fix outdoor leaks and drips. Empty anything holding standing water after rain.'
				},
				{
					label: 'Harborage',
					text: 'Clear dense ground cover, woodpiles, and clutter along fences and foundations.'
				},
				{
					label: 'Entry',
					text: 'Seal gaps around pipes, vents, and doors. A rat fits through a gap the size of a quarter.'
				}
			]
		},
		{
			heading: 'Start with your own block',
			karl: 'Maps to Additional content → Accordion section: Title = this heading, Accordion sidebar (rich text) = the paragraph and the bulleted list, with the Link tool carrying the internal links. Additional content offers Image with text, Video, Accordion section, Embed and Resources — there is no Title and text block, which is what this note used to name. Uses the mockup-only open flag so the copy shows without a click; the real accordion renders collapsed. The three report links were bullets of their own until 2026-11-26; they are inline links in the "Report what you find" bullet now, which also lost its dash (SF.gov avoids dashes), leaving a list of 4.',
			kind: 'body',
			component: 'supporting',
			open: true,
			paragraphs: [
				'A week when the whole block cleans up together does more than properties acting one at a time. Neighbors, and neighborhood or merchant associations, do not need permission from the City to organize one.'
			],
			bullets: [
				'Agree on a week when everyone clears clutter and checks their bins.',
				'Walk the block together afterwards and look for the gaps that remain.',
				'Report what you find. Focus first on properties no one is caring for. You can report [rats or mice](rodentsReport), [animal waste](animalWasteReport), or [garbage, clutter, or overgrown plants](garbageReport).',
				'Pick up pet waste daily. It feeds rats.'
			]
		},
		{
			heading: 'For owners and managers',
			karl: 'Maps to Spotlight 2. Spotlight 1 and Spotlight 2 are two separate fields, not one repeatable field — this is the second and last; a third would need a different block.',
			kind: 'body',
			component: 'spotlight',
			paragraphs: [
				'Under Article 11, rodent conditions on a property you own or manage are yours to correct. This applies whether or not anyone has reported them.'
			],
			button: 'See what owners must do',
			buttonTarget: 'ownerHub'
		},
		{
			heading: 'About this campaign',
			// Campaign's single "About" rich-text panel (`about_campaign`). A tag, not
			// prose, so the inventory can match it structurally (U27).
			component: 'about',
			karl: 'Maps to About the campaign. The first paragraph is the line the mockup used to show as a page summary: Campaign has no Description panel, so it moved here (2026-11-26). PLACEHOLDER — this campaign has no confirmed start date, area, or partner list. A Campaign page normally carries all three.',
			kind: 'body',
			paragraphs: [
				'Rat-free blocks is a neighborhood push to cut rat sightings through coordinated cleanup and prevention.',
				'PLACEHOLDER: which neighborhoods, over what period, and with which partners. None is confirmed.'
			]
		},
		{
			heading: 'Related pages',
			karl: "Maps to the Related field (`related_links`). Campaign is not linked automatically from anything, so every route into this page has to be placed by hand — on the Agency page, a Topic, or an Information page. Tagged `kind: 'placement'` with no `component` on 2026-12-13, the convention most Related sections in the corpus use and now the same on all three Campaigns (it was `kind: 'body'` here).",
			kind: 'placement',
			cardClass: 'title-only',
			cards: [
				{
					title: 'Integrated pest management for property owners and managers',
					target: 'ownerGuidance'
				},
				{
					title: 'Free integrated pest management workshop for residents',
					target: 'ipmEducation'
				},
				{ title: 'Healthy housing conditions', target: 'healthyHousingTopic' }
			]
		}
	],
	partnerAgencies: [
		{
			title: 'Environmental Health',
			url: 'https://www.sf.gov/departments--department-public-health--environmental-health'
		},
		{
			title: '311 Customer Service Center',
			url: 'https://www.sf.gov/departments--311-customer-service-center'
		}
	],
	seoTitle: 'Rat-free blocks | SF.gov',
	metaDescription:
		'Join a neighborhood push to cut rat sightings through coordinated cleanup and prevention.'
};
