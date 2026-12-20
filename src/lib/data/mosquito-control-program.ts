export const mosquitoControl = {
	slug: 'sf.gov/mosquito-control-program',
	type: 'Information',
	title: 'Mosquito Control Program',
	summary:
		'Learn about mosquito surveillance, catch-basin treatment, and where to report standing water.',
	reading: 'Grade 7',
	editorNote:
		'SF.gov landing page for Vector Control / Mosquito Control Program resources. SFMosquito.org is linked from "More mosquito resources"; an Information page has no button, so there is no primary CTA (corrected 2026-12-13). Verify phone numbers and external URLs before publication. 2026-11-25 (report regroup, Decided Nov 24, 2026): the "Report mosquitoes or standing water" task section is removed, and the page links to the new Report mosquitoes or standing water Transaction instead. That section carried the unverified 415-252-3806 program number, which goes with it; confirm the program line with HHVC if the number is wanted back.',
	sections: [
		{
			heading: 'Who this information is for',
			karl: 'Maps to the first "Information section" → Title and text block: Title = this heading, Text = the bulleted list. The heading is the one sf.gov/manage-covid-19-schools-childcare-and-youth-programs gives an audience list (an H3 over bullets). This was the page-level `audience` field until 2026-11-26, when that field was retired; the transcript used to supply this block itself, so what goes into Karl is unchanged.',
			kind: 'body',
			bullets: [
				'Residents and property owners or managers dealing with standing water or mosquitoes.'
			]
		},
		{
			heading: 'What the program does',
			karl: 'Maps to an "Information section" → Title and text block: Title = this heading, Text = the three paragraphs below. The third (traps) is from the live sf.gov page Keeping your building free of vermin, read 2026-12-20.',
			kind: 'body',
			paragraphs: [
				'The San Francisco Mosquito Control Program is part of Healthy Housing and Vector Control. The program monitors mosquito activity and treats catch basins and standing water when needed. It also responds to reports that may affect public health.',
				'Mosquitoes can spread diseases such as West Nile virus. Reducing standing water around homes and buildings is the most effective way to prevent breeding.',
				'We may put mosquito traps on a property for a few days to find where mosquitoes breed. Then we work with the owner to fix the problem.'
			]
		},
		{
			heading: 'Stop mosquitoes from breeding',
			karl: 'Maps to an "Information section" → Title and text block: Title = this heading, Text = the paragraph plus the bulleted list below. Converted on 2026-12-12 from the SFDPH "Mosquito Prevention: Fight the Bite" flyer (EHB 5/15), whose HTML version sf.gov published on 2026-03-25 as api.sf.gov/documents/52928 (linked under More mosquito resources). The flyer lists about 25 breeding sources; they are grouped here into 5 bullets because SF.gov keeps a list to 3 to 5 items. Its "Self-treat fixed water sources, such as ponds, with approved products or mosquito fish" is kept without naming a product; confirm with HHVC whether to name Bti dunks, as the live Keeping your building free of vermin page does.',
			kind: 'body',
			paragraphs: [
				'Mosquitoes need only a few inches of still water to grow. They can go from egg to adult in as little as 4 days. Check your home and yard once a week.'
			],
			bullets: [
				'**Empty containers:** Dump water from buckets, plant saucers, pet dishes, bird baths, toys, and wheelbarrows.',
				'**Cover or store items outside:** Cover trash cans, dumpsters, boats, and tires. Turn over tarps that hold water.',
				'**Keep water moving or treated:** Clean pools and spas. Treat ponds with approved products or mosquito fish.',
				'**Fix places that flood:** Clear roof gutters. Dry out flooded crawl spaces, light wells, and basements. Cap open fence posts.',
				'**Keep water out of storm drains:** Do not let water run off your property into the street.'
			]
		},
		{
			heading: 'Avoid mosquito bites',
			karl: 'Maps to an "Information section" → Title and text block: Title = this heading, Text = the paragraph plus the bulleted list below. Converted on 2026-12-12 from the same flyer ("How to Avoid Bites" and "Know the Facts").',
			kind: 'body',
			paragraphs: [
				'Only female mosquitoes bite. They find you by your breath and body heat, and they bite most at dawn and dusk.'
			],
			bullets: [
				'Use a mosquito repellent, such as one with DEET.',
				'Stay indoors at dawn and dusk, or wear long sleeves and pants outside.',
				'Keep screens on windows and doors, and seal gaps under doors.'
			]
		},
		{
			heading: 'More mosquito resources',
			karl: 'Maps to an "Information section" → Title and text block: Title = this heading, Text = the bulleted list of links in rich text (resolves D3 Finding B — Information has no external-link Related chooser). The flyer (api.sf.gov/documents/52928) is a Document link (Choose a document): pick it with the Document icon in the rich text toolbar rather than typing the file URL, which changes when the document is replaced (Help Center › Body, Main body, Text and title › Document); the transcript lists it as an External link by URL. The other four are External links.',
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
			heading: 'Related pages',
			// Pinned: the section was headed "Prevent mosquitoes on your property"
			// until 2026-12-13, so edits and comments saved against its cards keep
			// resolving.
			fieldKey: 'prevent-mosquitoes-on-your-property',
			component: 'related',
			karl: 'Maps to the Related field: a page picker, repeatable, which Karl publishes under the heading "Related". It takes only Transaction, Information, Campaign and Topic pages (Help Center › Components › Related); these two are a Campaign and a Transaction. Related has no custom title or text per item. Headed "Prevent mosquitoes on your property" in the mockup until 2026-12-13, which is not what Karl publishes.',
			kind: 'placement',
			cardClass: 'title-only',
			cards: [
				{
					title: 'Free mosquito education workshop for youth',
					target: 'mosquitoWorkshop'
				},
				{
					title: 'Report mosquitoes or standing water',
					target: 'mosquitoReport'
				}
			]
		}
	],
	seoTitle: 'Mosquito Control Program | SF.gov',
	metaDescription:
		'San Francisco mosquito control, catch-basin treatment, and how to report standing water or mosquito activity.'
};
