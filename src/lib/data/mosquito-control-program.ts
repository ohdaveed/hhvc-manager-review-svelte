export const mosquitoControl = {
	slug: 'sf.gov/mosquito-control-program',
	type: 'Information',
	title: 'Stop mosquitoes around your home',
	summary:
		'For residents, owners, and managers. Empty standing water, avoid bites, and report mosquitoes to 311.',
	reading: 'Grade 7',
	editorNote:
		'COPIED FROM KARL 2026-12-29. The copy on this page is the unpublished Karl draft, page 112282, revision 1080502 (api.sf.gov/admin/pages/112282/edit/, address there: stop-mosquitoes-around-your-home). The slug here is unchanged so saved decisions and edits stay attached. NOTES FROM BEFORE THE COPY, which may describe wording no longer here: SF.gov landing page for Vector Control / Mosquito Control Program resources. SFMosquito.org is linked from "More mosquito resources"; an Information page has no button, so there is no primary CTA (corrected 2026-12-13). Verify phone numbers and external URLs before publication. 2026-11-25 (report regroup, Decided Nov 24, 2026): the "Report mosquitoes or standing water" task section is removed, and the page links to the new Report mosquitoes or standing water Transaction instead. That section carried the unverified 415-252-3806 program number, which goes with it; confirm the program line with HHVC if the number is wanted back.',
	sections: [
		{
			heading: 'Empty standing water once a week',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			paragraphs: [
				'Mosquitoes grow in still water. Once a week, empty and scrub anything that holds water.',
				'If you cannot clear the water, report it. [Report mosquitoes or standing water](mosquitoReport)'
			]
		},
		{
			heading: 'Stop mosquitoes from breeding',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			paragraphs: [
				'Mosquitoes can grow in a small amount of still water, even in a plant saucer. The kind that spreads West Nile virus takes about 7 to 10 days to grow from egg to adult.'
			]
		},
		{
			heading: 'Everyone',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block. Karl holds this as a subheading inside the block above, not as a block of its own.',
			kind: 'body',
			bullets: [
				'**Empty containers:** Buckets, plant saucers, pet dishes, bird baths, toys, and wheelbarrows.',
				'**Cover or store items:** Trash cans, boats, and tires. Turn over tarps that hold water.'
			]
		},
		{
			heading: 'Property owners',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block. Karl holds this as a subheading inside the block above, not as a block of its own.',
			kind: 'body',
			paragraphs: ['Property owners must remove all standing water. These steps help:'],
			bullets: [
				'**Pools, spas, and ponds:** Keep pools and spas clean. Treat ponds with approved products or mosquito fish.',
				'**Places that flood:** Clear roof gutters. Dry out crawl spaces, light wells, and basements. Cap open fence posts.',
				'**Storm drains:** Do not let water run off your property into the street.'
			]
		},
		{
			heading: 'Avoid mosquito bites',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			bullets: [
				'Use a repellent registered with the EPA, such as one with DEET or picaridin. When you follow the label, it is safe if you are pregnant or breastfeeding.',
				'Do not use oil of lemon eucalyptus or PMD on children under 3.',
				"Do not put repellent on a child's hands, eyes, mouth, or cuts.",
				'Cover strollers with mosquito netting.',
				'Wear long sleeves and pants, especially from dusk to dawn.',
				'Keep screens on windows and doors.'
			],
			after: [
				'Source: [CDC: Preventing mosquito bites](https://www.cdc.gov/mosquitoes/prevention/index.html)'
			]
		},
		{
			heading: 'West Nile virus',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			paragraphs: [
				'Most people with West Nile virus do not feel sick. Some get a fever, headache, body aches, or a rash.',
				'Get medical care right away if you have **any** of these: high fever, stiff neck, confusion, shaking, or weak muscles. People 65 and older are more likely to get very sick.',
				'Source: [CDC: Symptoms of West Nile](https://www.cdc.gov/west-nile-virus/signs-symptoms/index.html)'
			]
		},
		{
			heading: 'More mosquito resources',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			bullets: [
				'[Mosquito prevention flyer](https://api.sf.gov/documents/52928/Mosquito_Flyer-_English.html). The "Fight the Bite" flyer our inspectors hand out.',
				'[Mosquito news, trap data, and West Nile tips at SFMosquito.org](https://www.sfmosquito.org/).',
				'[California West Nile virus info](https://www.westnile.ca.gov/) — State guide on West Nile risk and control.',
				'[Report a dead bird to the State](https://westnile.ca.gov/report) — dead birds help track West Nile. Report them to the State.',
				'[University of California: Mosquitoes](https://ipm.ucanr.edu/home-and-landscape/mosquitoes/) — a guide to cutting down mosquitoes at home.'
			]
		},
		{
			heading: 'What the program does',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			paragraphs: [
				'The Mosquito Control Program is part of Healthy Housing and Vector Control. We check for mosquitoes, treat street storm drains and standing water, and respond to reports.'
			]
		}
	],
	seoTitle: 'Stop mosquitoes around your home | SF.gov',
	metaDescription:
		'San Francisco mosquito control, catch-basin treatment, and how to report standing water or mosquito activity.'
};
