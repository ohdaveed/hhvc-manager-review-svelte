export const ratFreeBlocks = {
	slug: 'sf.gov/rat-free-blocks',
	type: 'Campaign',
	title: 'Rat-free blocks',
	reading: 'Grade 6',
	proposed: true,
	editorStatus: 'needs-review',
	editorNote:
		'PROPOSED PAGE — COPIED FROM KARL 2026-12-29. The copy on this page is the unpublished Karl draft, page 112291, revision 1078407 (api.sf.gov/admin/pages/112291/edit/, address there: rat-free-blocks). The slug here is unchanged so saved decisions and edits stay attached. NOTES FROM BEFORE THE COPY, which may describe wording no longer here: not in the current 29. `design/HHVC Page Ideas.dc.html` makes a pointed observation: both existing Campaigns offer a free workshop, "which makes the type read as a booking page". Campaign is meant for a message-led push, and this page uses it that way — there is no form and no session to request. The IPM framing is deliberate and matches the enforcement model: rats leave when food, water, harborage and entry go, so the asks below are root-cause actions a block can verify on itself rather than a request to report more. NO SIGHTING STATISTICS, TARGET, OR DATE RANGE APPEARS. A campaign normally carries a number and a season; none is confirmed here, and inventing a "40% fewer sightings" figure would be exactly the fabricated statistic the content standard forbids. Campaign has no things_to_know and no intro panel, so the audience list was folded into the body (2026-11-26): neighborhood and merchant associations into "Start with your own block"; owners and managers already have their own Spotlight.',
	sections: [
		{
			heading: 'About this campaign',
			karl: 'Maps to About campaign, one rich-text field with no Title. The heading only labels the block in the mockup.',
			kind: 'body',
			component: 'about',
			paragraphs: [
				'Rat-free blocks is a neighborhood push to cut rat sightings through coordinated cleanup and prevention.',
				'PLACEHOLDER: which neighborhoods, over what period, and with which partners. None is confirmed.'
			]
		},
		{
			heading: 'Take away what rats live on',
			karl: 'Maps to Spotlight 1: Spotlight title = this heading, Spotlight description = the paragraphs, nested Button link = the button if there is one.',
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
			karl: 'Maps to Top facts: Facts title = this heading, and each fact is one Fact item.',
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
			karl: 'Maps to Additional content -> Image with text: Title = this heading, Description = the copy below.',
			kind: 'body',
			component: 'supporting',
			paragraphs: [
				'A week when the whole block cleans up together does more than properties acting one at a time. Neighbors, and neighborhood or merchant associations, do not need permission from the City to organize one.'
			],
			bullets: [
				'Agree on a week when everyone clears clutter and checks their bins.',
				'Walk the block together afterwards and look for the gaps that remain.',
				'Report what is left. Start with any property no one is looking after: [rats or mice](rodentsReport), [animal waste](animalWasteReport), or [garbage, clutter, or overgrown plants](garbageReport).',
				'Pick up pet waste daily. It feeds rats.'
			]
		},
		{
			heading: 'For owners and managers',
			karl: 'Maps to Spotlight 2: Spotlight title = this heading, Spotlight description = the paragraphs, nested Button link = the button if there is one.',
			kind: 'body',
			component: 'spotlight',
			paragraphs: [
				'Under Article 11, rodent conditions on a property you own or manage are yours to correct. This applies whether or not anyone has reported them.'
			],
			button: 'See what owners must do',
			buttonTarget: 'ownerHub'
		},
		{
			heading: 'Related pages',
			karl: "Maps to Campaign's related_links: each card is one entry with a Link text.",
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
				{
					title: 'Healthy housing conditions',
					url: 'https://www.sf.gov/topics--healthy-housing-conditions'
				}
			]
		}
	],
	seoTitle: 'Rat-free blocks | SF.gov',
	metaDescription:
		'Join a neighborhood push to cut rat sightings through coordinated cleanup and prevention.'
};
