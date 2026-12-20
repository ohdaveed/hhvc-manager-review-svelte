export const rodentsPrevention = {
	slug: 'sf.gov/keep-rats-and-mice-out-of-your-home',
	type: 'Information',
	title: 'Keep rats and mice out of your home',
	summary:
		'Learn the signs of rats and mice, how to cut off food and hiding places, and what your landlord must fix.',
	reading: 'Grade 4–6',
	editorStatus: 'needs-review',
	editorNote:
		'New community-education Information page: the renter-facing companion to ownerGuidance. Sources: UC IPM Pest Notes: Rats (rev. June 2024) and House Mouse (rev. July 2025); the Residential Building Owner/Operator Guidelines for Vector Control (owner 72-hour investigation, licensed PCO, rodent-proof garbage containers; tenant housekeeping duty); and the renter rodent playbook notes, using only the items those notes mark "safe to adopt" (written notice, 72-hour wait). The playbook\'s repair-and-deduct and retaliation-window items are deliberately left out per those notes. Cleanup and trapping wording matches rodentsReport\'s "While you wait" tips. UC IPM links verified 200 on 2026-11-26.',
	topicTag: 'Agency: Healthy Housing and Vector Control',
	sections: [
		{
			heading: 'Who this information is for',
			karl: 'Maps to the first "Information section" → Title and text block: Title = this heading, Text = the bulleted list. The heading is the one sf.gov/manage-covid-19-schools-childcare-and-youth-programs gives an audience list (an H3 over bullets). This was the page-level `audience` field until 2026-11-26, when that field was retired; the transcript used to supply this block itself, so what goes into Karl is unchanged.',
			kind: 'body',
			bullets: [
				'This page is for tenants and residents who want to prevent rats and mice, or are dealing with them now.'
			]
		},
		{
			heading: 'Why rats and mice are a health risk',
			karl: 'Maps to an "Information section" → Title and text block: Title = this heading, Text = the two paragraphs below.',
			kind: 'body',
			paragraphs: [
				'Rats and mice can spread germs through their droppings, urine, and nests. Mouse urine is also a common cause of allergies and can trigger asthma in children.',
				'They chew through food containers and electrical wires. A small problem grows fast, so act at the first sign.'
			]
		},
		{
			heading: 'Signs of rats and mice',
			image: {
				src: '/images/mockup/brown-rat-sidewalk.webp',
				alt: 'A brown rat eats crumbs on a brick sidewalk next to a building wall.',
				width: 1024,
				height: 768,
				credit: {
					title: 'Brown Rat',
					creator: 'oatsy40',
					sourceUrl: 'https://www.flickr.com/photos/68089229@N06/7832536462',
					license: 'CC BY 2.0'
				}
			},
			karl: 'Maps to a Title and text block: Title = this heading, Text = the bulleted list below, then one more line at the end of the Text: the photo attribution. The photo is CC BY 2.0, so Karl requires an attribution, and its Image block has no caption field, so the attribution goes in this Text. Type it from the image\'s `credit` in Karl\'s format: “Brown Rat” by oatsy40, CC BY 2.0, with the title linked to the source (https://www.flickr.com/photos/68089229@N06/7832536462) and "CC BY 2.0" linked to creativecommons.org/licenses/by/2.0. It is not a separate field: the mockup draws that line once, as the credit under the photo, so it is not repeated in the copy above. Then an Information section → Image block right after this block, holding the rat photo: it shows the brown (Norway) rat that lives along building walls, the travel route the "greasy rub marks" bullet describes. Upload the 1024×768 file (Information images need 700px+ wide) with the alt text as written. Licence confirmed on the Flickr page 2026-11-26.',
			kind: 'body',
			bullets: [
				'**Droppings** about the size and shape of a grain of rice, often near food, under sinks, or along walls',
				'**Chewed food packages** or gnaw marks on wood and plastic',
				'**Greasy rub marks** along walls where they travel',
				'**Scratching sounds** in walls or ceilings, mostly at night',
				'**Nests** made of shredded paper or fabric'
			]
		},
		{
			heading: 'Store food and garbage safely',
			fieldKey: 'cut-off-their-food-and-water',
			karl: "Maps to a Title and text block: Title = this heading, Text = the paragraph plus the bulleted list below. The fridge-storage bullet is an HHVC decision 2026-11-26. Split on 2026-11-26 from one 7-item list: SF.gov keeps a bulleted list to 3 to 5 items (A-to-Z, Bullets). Split into storing food (this section) and cleaning up food and water. The fieldKey keeps this section's original ids.",
			kind: 'body',
			paragraphs: [
				'Rats and mice stay where they can find food. Taking away food is one of the most important things you can do.'
			],
			bullets: [
				'**Store food in glass, metal, or hard plastic containers** with tight lids.',
				'**Keep flour, rice, and nuts in the fridge** if you store them for a long time.',
				'**Do not leave pet food out overnight.** Feed pets only what they will eat at one time. Store large bags of pet food in a metal garbage can with a lid.',
				'**Put garbage in bins with tight lids**, and take it out often.'
			]
		},
		{
			heading: 'Clean up food and water',
			karl: 'Maps to a Title and text block: Title = this heading, Text = the bulleted list below. Split on 2026-11-26 from one 7-item list: SF.gov keeps a bulleted list to 3 to 5 items (A-to-Z, Bullets).',
			kind: 'body',
			bullets: [
				'**Clean up crumbs and spills** right away, including under the stove and fridge.',
				'**Do not feed birds, pigeons, or other wildlife.** The food also feeds rats.',
				'**Fix dripping faucets**, or ask your landlord to.'
			]
		},
		{
			heading: 'Take away hiding places',
			karl: 'Maps to a Title and text block: Title = this heading, Text = the bulleted list below.',
			kind: 'body',
			bullets: [
				'**Clear clutter**, like piles of paper, boxes, and bags, where mice can nest.',
				'**Keep storage off the floor** and away from walls when you can.',
				'**Keep yards and shared spaces clear** of junk, fallen fruit, and thick ivy.'
			]
		},
		{
			heading: 'Seal holes and gaps',
			karl: 'Maps to a Title and text block: Title = this heading, Text = the two paragraphs plus the bulleted list below. Gap sizes are UC IPM (rats and mice: seal holes larger than 1/4 inch). Sealing split (owners responsible; tenants may fill small gaps) and the no-foam rule are an HHVC decision 2026-11-26; steel wool or copper mesh then caulk follows the Pestec multifamily guide (Appendix F). On 2026-12-13 (consistency audit) the tell-your-landlord, 72-hour and report bullets and the anonymity Callout moved word for word to "Tell your landlord and report it", the one closing handoff section the four pest guides share, leaving a list of 2 here.',
			kind: 'body',
			paragraphs: [
				'A mouse can squeeze through a hole about the size of a pencil (about 1/4 inch). Rats and mice get in around pipes, vents, and gaps under doors.',
				"In a rental, sealing the building is the owner's responsibility. The owner should close holes with metal, concrete, or steel wool covered with caulk. Rats and mice chew through foam, rubber, plastic, and wood."
			],
			bullets: [
				'**You can fill small gaps inside your home yourself.** Stuff the gap tightly with steel wool or copper mesh, then seal it with caulk.',
				'**Do not use spray foam.** Healthy Housing and Vector Control (HHVC) does not recommend it, because no one can see whether steel wool was packed in first.'
			]
		},
		{
			heading: 'Trap safely',
			fieldKey: 'trap-and-clean-up-safely',
			karl: 'Maps to a Title and text block: Title = this heading, Text = the bulleted list below. Wording matches rodentsReport\'s "While you wait" tips. Pre-baiting and the no-glue-trap rule are from SF Environment\'s "Managing pest problems without toxics"; the daily check and one-week stopping rule, rice-grain droppings, and metal pet-food storage are from the SF Environment / Pestec, Guidelines for IPM in San Francisco Multi-Family Housing Communities (2013; local copy docs/source/hhvc-policy/2026-07-07-pestec-ipm-multifamily-housing.pdf), Appendix F. Split on 2026-11-26 from one 7-item list (SF.gov keeps a bulleted list to 3 to 5 items): the five trapping bullets stay here and the two clean-up bullets are a paragraph in "Clean up droppings safely". The fieldKey keeps this section\'s original ids. The Callout below is its own Callout stream item.',
			kind: 'body',
			bullets: [
				'**Use snap traps indoors.** Put them along walls and in corners, out of reach of children and pets.',
				'**Leave traps unset for the first day.** Bait them but do not set them, so rats and mice get used to them. Then set them.',
				'**Check traps every day.** Keep trapping until you catch nothing for a full week.',
				'**Do not use glue traps.** They are inhumane.',
				'**Do not use poison.** It can harm children, pets, and wildlife.'
			],
			callout: {
				karl: 'Maps to its own Callout stream item (a sibling of the "Trap safely" Title and text item above). Single rich text field only, no separate title field — this callout has none, so no mismatch.',
				text: 'Traps help, but they do not fix the problem. Rats and mice will keep coming back until food, hiding places, and holes are taken care of.'
			}
		},
		{
			heading: 'Clean up droppings safely',
			karl: 'Maps to a Title and text block: Title = this heading, Text = the paragraph below. The two clean-up bullets of "Trap safely" until 2026-11-26, word for word: a list of 2 is below SF.gov\'s 3.',
			kind: 'body',
			paragraphs: [
				'Wear gloves and wet droppings down with disinfectant before you wipe them up. Never dry-sweep or vacuum droppings. That puts germs into the air you breathe.'
			]
		},
		{
			heading: 'Tell your landlord and report it',
			karl: 'Maps to a Title and text block: Title = this heading, Text = the bulleted list below. Added 2026-12-13 (consistency audit) as the one closing handoff section the four pest guides share, under the same heading on each; its three bullets and the Callout moved word for word from "Seal holes and gaps". The report link is a bullet ending in an inline link, the style the four guides share. The Callout below is its own Callout stream item.',
			kind: 'body',
			bullets: [
				'**Tell your landlord in writing** about the signs you see and any holes you find.',
				{
					text: '**Your landlord must look into it within 72 hours** and use a licensed pest control company.',
					unverified: true,
					unverifiedReason:
						"From the Residential Building Owner/Operator Guidelines for Vector Control (Director's Rules excerpt, items 2-3). Confirm against the v4 Director's Rules draft before publication."
				},
				'**If nothing starts within 72 hours, report it.** If there is a serious health or safety danger, report it right away. [Report rats or mice](rodentsReport)'
			],
			callout: {
				karl: 'Maps to its own Callout stream item (a sibling of the "Tell your landlord and report it" Title and text item above). Single rich text field only, no separate title field — this callout has none, so no mismatch.',
				variant: 'info',
				text: 'You can report anonymously. We never share your name or contact information.'
			}
		},
		{
			heading: 'Learn more about rats and mice',
			karl: "Maps to a Title and text block: Title = this heading, Text = the two paragraphs plus the bulleted list below. Each link is a Link-tool External link folded into this block's rich text — the verified Information schema has no external-URL card, so links are kept inline rather than as cards. On 2026-12-13 (consistency audit) the UC IPM Spanish-resources link left the list for a paragraph of its own, word for word, to keep the list at 5, as the cockroach guide did with its video; the bed bug and mold guides carry it the same way.",
			kind: 'placement',
			paragraphs: [
				'These guides come from the University of California pest management program, the Centers for Disease Control and Prevention (CDC), and SF Environment.',
				'[University of California: Recursos en español](https://ipm.ucanr.edu/IPMPROJECT/recursos-espanol.html). Guías sobre plagas en español.'
			],
			bullets: [
				'[University of California: Rats](https://ipm.ucanr.edu/home-and-landscape/rats/). Signs, prevention, and trapping.',
				'[University of California: House mouse](https://ipm.ucanr.edu/home-and-landscape/house-mouse/). How to keep mice out of buildings.',
				'[CDC: How to clean up after rodents](https://www.cdc.gov/healthy-pets/rodent-control/clean-up.html). Step-by-step cleanup that keeps germs out of the air.',
				'[SF Environment: Managing pest problems without toxics](https://www.sfenvironment.org/managing-pest-problems-without-toxics). Simple do and do not tips for rodents and other pests.',
				'[SF Environment: Rats and mice fact sheet](https://api.sf.gov/documents/52927/Integrated_Pest_Management_Rats_and_Mice_PpPaT5q.html). How to tell rats from mice, signs to look for, and how to set traps.'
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
					title: 'Report rats or mice',
					target: 'rodentsReport'
				},
				{
					title: 'Free integrated pest management workshop for residents',
					target: 'ipmEducation'
				},
				{
					title: 'Tenant rights when reporting housing conditions',
					target: 'tenantRights'
				},
				{
					title: 'Integrated pest management for property owners and managers',
					target: 'ownerGuidance'
				}
			]
		}
	],
	seoTitle: 'Keep rats and mice out of your home | SF.gov',
	metaDescription:
		'Signs of rats and mice, how to cut off food and hiding places, and what San Francisco landlords must fix.'
};
