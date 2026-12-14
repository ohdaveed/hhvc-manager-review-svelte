export const article11Guide = {
	slug: 'sf.gov/health-code-article-11-plain-language',
	type: 'Report',
	title: 'Health Code Article 11 in plain language',
	reading: 'Grade 7',
	reportDate: 'August 7, 2026',
	editorStatus: 'needs-review',
	seoTitle: 'Health Code Article 11 in plain language | SF.gov',
	metaDescription:
		'Plain-language explanations of San Francisco Health Code Article 11 rules for garbage, pests, mold, rodents, and other public health nuisances.',
	editorNote:
		'Draft Report content for the Article 11 sections and violation types HHVC cites most often. It deliberately separates the legal citation from the plain-language translation, links each condition to the existing reporting route, and does not invent deadlines, fines, or case outcomes. Citations are based on the repository’s Article 11 interpretation guide and violation-content source; confirm every excerpt against the official municipal code and obtain legal review before publishing. Report panels, recorded the same way on inspectionsAnnual so the two Reports can be compared (audit 2026-12-13): Date = reportDate; Spotlight = the municipal-code link; Content = every section, with links to other pages as internal links in the Body rich text (the cards are mockup presentation, and Karl publishes only their titles as link text). Left empty: Print version (no print document exists) and Partner agencies (none tagged; inspectionsAnnual tags Environmental Health, and whether this page should too is open). Primary agency is supplied by hand (U6).',
	spotlight: {
		title: 'Read the full Health Code',
		paragraphs: [
			'This guide is a plain-language summary, not the legal code. Use the municipal code for the complete and current text.'
		],
		button: 'View Article 11',
		buttonUrl: 'https://codelibrary.amlegal.com/codes/san_francisco/latest/sf_health/0-0-0-1890',
		karl: 'Report Spotlight -> external Button link. The report points to the official municipal code rather than reproducing every Article 11 provision.'
	},
	sections: [
		{
			heading: 'See which Article 11 rules apply to housing',
			fieldKey: 'how-to-use-this-guide',
			karl: 'Report Content -> Title and text block. Keep this disclaimer before the reference tables so a reader understands that the page translates, but does not replace, the legal code.',
			kind: 'body',
			paragraphs: [
				'Healthy Housing and Vector Control (HHVC) enforces Health Code Article 11, the City rules about public health nuisances. This guide explains the sections most often used for housing, pest, mold, garbage, and animal-related conditions.',
				'The left column names the code section. The right column explains what that rule means in everyday language. A condition may involve more than one section, and an inspector reviews the facts of each case.'
			],
			callout: {
				text: '**This is not legal advice.** The municipal code controls if this guide and the code differ. If you get a Notice of Violation, it names the sections that apply and what you must correct.',
				karl: 'Report Content -> Callout-style rich-text block. Karl’s Report editor does not have a dedicated legal-disclaimer component; retain the bold lead-in in the rich text if a visual callout is unavailable.'
			}
		},
		{
			heading: 'Article 11 sections at a glance',
			karl: 'Report Content -> Table block. This is a navigation table, not a complete table of contents for all Article 11 provisions. It names the sections used in the common-violation translations below and keeps fee and enforcement references distinct from nuisance conditions.',
			kind: 'body',
			table: [
				['Section', 'What it covers', 'In plain language'],
				[
					'**Sec. 581(a)**',
					'General responsibility for public nuisances',
					'Do not allow a public health nuisance on property you own, occupy, or control.'
				],
				[
					'**Sec. 581(b)**',
					'Specific conditions that are public health nuisances',
					'This subsection lists conditions such as garbage, mold, pests, insects, and overgrown vegetation.'
				],
				[
					'**Sec. 596**',
					'Complaints, notices, hearings, orders, and abatement procedures',
					'HHVC can use a formal process to require correction after it finds a nuisance.'
				],
				[
					'**Sec. 600**',
					'Penalties for Article 11 violations',
					'A person who does not correct a violation may face penalties under the code.'
				],
				[
					'**Sec. 605**',
					'Poison oak and poison ivy removal',
					'An owner may be ordered to remove poisonous plants from their property.'
				],
				[
					'**Sec. 609**',
					'Healthy Housing inspection program fee',
					'Owners of eligible apartment buildings pay an annual program fee based on rental units.'
				]
			]
		},
		{
			heading: 'Garbage, filth, and waste',
			karl: 'Report Content -> Table block. Covers the most common sanitation citations: Sec. 581(b)(1), (3), and (5). Pair each translation with an inline link to the consolidated garbage, filth, and mold reporting Transaction rather than adding a new reporting page.',
			kind: 'body',
			paragraphs: [
				'Report trash or animal waste using [Report garbage, clutter, or overgrown plants](garbageReport) or [Report animal waste on a property](animalWasteReport).'
			],
			table: [
				['Health code', 'In plain language'],
				[
					'**Sec. 581(b)(1):** Accumulations of filth, garbage, spoiled food, unsanitary debris, waste, or decaying animal or vegetable matter.',
					'Do not let trash, rotting food, or filth build up inside or outside a building. Put waste out properly for collection and keep shared garbage areas sanitary.'
				],
				[
					'**Sec. 581(b)(3):** Accumulations of waste paper, litter, or combustible trash.',
					'Do not let litter, paper, or flammable trash pile up. Remove it or set it out correctly for collection.'
				],
				[
					'**Sec. 581(b)(5):** Material contaminated by animal or human waste, urine, or other biological fluids.',
					'Remove animal or human waste and clean contaminated materials. Waste left in a yard, hallway, or other shared area can be a health nuisance.'
				]
			]
		},
		{
			heading: 'Overgrown vegetation and poisonous plants',
			karl: 'Report Content -> Table block. Covers Sec. 581(b)(2), (11), and 605. Keep vegetation and poison-plant duties distinct: overgrowth is a nuisance condition; Sec. 605 concerns an order to remove poison oak or ivy.',
			kind: 'body',
			paragraphs: [
				'Report overgrown vegetation using [Report garbage, clutter, or overgrown plants](garbageReport).'
			],
			table: [
				['Health code', 'In plain language'],
				[
					'**Sec. 581(b)(2):** Accumulations of hay, grass, straw, weeds, or vegetation overgrowth.',
					'Keep weeds, grass, and plants from overgrowing in ways that can shelter pests or create a health hazard.'
				],
				[
					'**Sec. 581(b)(11):** Properties infested with poison oak or poison ivy.',
					'Do not allow poison oak or poison ivy to grow where people may be exposed to it.'
				],
				[
					'**Sec. 605:** Removal of poison oak or poison ivy when ordered by the Director.',
					'If the City orders removal, the owner must remove the poisonous plants as directed.'
				]
			]
		},
		{
			heading: 'Mold and lead hazards',
			karl: 'Report Content -> Table block. Covers Sec. 581(b)(6) and (10). The mold row links to the consolidated HHVC report path. Lead is not handled as an HHVC Article 11 reporting Transaction in this mockup; the second card links the Healthy housing conditions Topic by corpus key, which does not cover lead (see that card’s note).',
			kind: 'body',
			table: [
				['Health code', 'In plain language'],
				[
					'**Sec. 581(b)(6):** Visible or otherwise demonstrable mold or mildew inside a building or facility.',
					'Visible mold or mildew inside a building can be a public health nuisance. Address the moisture source as well as the visible condition.'
				],
				[
					'**Sec. 581(b)(10):** Lead hazards under an owner’s control in a building built before 1979.',
					'Owners must address lead hazards they control in older buildings. Lead concerns may be handled through another City program.'
				]
			],
			cardClass: 'authored',
			cards: [
				{
					title: 'Report mold',
					text: 'Use 311 to report mold and describe the moisture source and affected area.',
					target: 'moldReport',
					karl: 'Report Content -> Body rich text, internal link. Report has no page-card block, so Karl publishes only the link text (the card title) and drops this description.'
				},
				{
					title: 'Find Citywide healthy housing services',
					text: 'Report pests, mold, or garbage, look up building records, and find help keeping your home safe.',
					target: 'healthyHousingTopic',
					karl: "Report Content -> Body rich text, internal link to the Healthy housing conditions Topic (`healthyHousingTopic`). Linked by corpus key, not by URL, because this mockup redesigns that Topic (audit 2026-12-13). The card text was \"Find lead safety and other services outside HHVC\", which is wrong for this corpus: the Topic lists HHVC's own pages, and its editorNote records that the live page's lead content is not reproduced. It now uses the Topic's own Description. Report has no page-card block, so Karl publishes only the link text and drops this description. OPEN: this row no longer offers a lead-specific route; the Agency page routes lead to sf.gov/report-health-nuisance-or-hazards."
				}
			]
		},
		{
			heading: 'Pests, rodents, and noxious insects',
			karl: 'Report Content -> Table block. Covers Sec. 581(b)(7), (8), and (13), plus the related Article 2 rodent-control rule. The rows are organized by the condition a reader sees, not in statutory order.',
			kind: 'body',
			table: [
				['Health code', 'In plain language'],
				[
					'**Sec. 581(b)(7):** Pest harborage or infestation, including pigeons and certain wildlife.',
					'Do not allow animals to nest, roost, or live on a property in ways that create a health hazard. Pigeon droppings and nesting materials can be signs of a problem.'
				],
				[
					'**Sec. 581(b)(8):** Noxious insect harborage or infestation, including cockroaches, bed bugs, fleas, flies, wasps, and mosquitoes.',
					'Insect infestations and places where insects breed can be a public health nuisance. Remove the food, water, shelter, or standing water that supports them.'
				],
				[
					'**Sec. 581(b)(13):** A violation of Health Code Sec. 92, the rodent-control rule.',
					'Article 11 treats rodent-control violations as public health nuisances. Owners and occupants must keep buildings clean, sanitary, and free from rodents.'
				],
				[
					'**Sec. 92(c):** Building areas that hold food, goods, or materials must prevent rodent access.',
					'Maintain walls, basements, storage, and food areas so rats and mice cannot get inside, nest, or reach food.'
				]
			],
			cardClass: 'authored',
			cards: [
				{
					title: 'Report rats or mice',
					text: 'Report rodents, burrows, droppings, and related pest concerns.',
					target: 'rodentsReport',
					karl: 'Report Content -> Body rich text, internal link. Report has no page-card block, so Karl publishes only the link text (the card title) and drops this description.'
				},
				{
					title: 'Report cockroaches or other insects',
					text: 'Report cockroaches, fleas, flies, wasps, or mites.',
					target: 'insectsReport',
					karl: 'Report Content -> Body rich text, internal link. Report has no page-card block, so Karl publishes only the link text (the card title) and drops this description.'
				}
			]
		},
		{
			heading: 'Animals, clutter, and other health threats',
			karl: 'Report Content -> Table block. Covers Sec. 581(b)(12) and (18). Both citations need a case-specific inspection finding, so the plain-language column intentionally avoids declaring that a particular animal count or stored item is automatically a violation.',
			kind: 'body',
			paragraphs: [
				'Learn more about what conditions HHVC can inspect at [Find out if HHVC can inspect the problem](scopeInfo).'
			],
			table: [
				['Health code', 'In plain language'],
				[
					'**Sec. 581(b)(12):** A violation of Health Code Sec. 37, the animal-control rule.',
					'Keeping more animals than the code allows, or keeping them in an unapproved enclosure, can be a public health nuisance.'
				],
				[
					'**Sec. 581(b)(18):** Another condition the Director determines threatens public health and safety.',
					'A dangerous condition not named elsewhere can still be a nuisance. Excessive stored materials may be a problem when they block inspection, create a hazard, or shelter pests.'
				]
			]
		},
		{
			heading: 'What happens after HHVC finds a violation',
			karl: 'Report Content -> Title and text plus a two-column Table. Covers Sec. 596 and 600 without assigning a generic correction deadline, repeating a fine amount, or promising a particular outcome. Case-specific requirements belong in the Notice of Violation.',
			kind: 'body',
			paragraphs: [
				'If HHVC confirms a public health nuisance, the City may use the Article 11 enforcement process to require correction.',
				'The notice for a specific case identifies:'
			],
			bullets: ['The condition', 'The responsible party', 'The work to be done', 'The deadline'],
			table: [
				['Health code', 'In plain language'],
				[
					'**Sec. 596:** Complaint, notice, hearing, order, and abatement procedures.',
					'HHVC may inspect after a complaint and issue a Notice of Violation when it finds a nuisance. Further steps may include follow-up inspection and enforcement if the condition is not corrected.'
				],
				[
					'**Sec. 600:** Penalties for Article 11 violations.',
					'Not correcting a violation can lead to penalties under the code. Follow the directions and deadlines in the notice you receive.'
				]
			],
			cardClass: 'authored',
			cards: [
				{
					title: 'Correct a violation and close your case',
					text: 'Understand the next steps after you receive a Notice of Violation.',
					target: 'stepCorrectViolation',
					karl: 'Report Content -> Body rich text, internal link. Report has no page-card block, so Karl publishes only the link text (the card title) and drops this description.'
				},
				{
					title: 'What happens after you report',
					text: 'Learn how a report may be reviewed and assigned for inspection.',
					target: 'afterReport',
					karl: 'Report Content -> Body rich text, internal link. Report has no page-card block, so Karl publishes only the link text (the card title) and drops this description.'
				}
			]
		},
		{
			heading: 'Annual Healthy Housing fee',
			karl: 'Report Content -> short Title and text block. Covers Sec. 609 as an Article 11 reference, but keeps the current fiscal-year rates and payment instructions on the dedicated fee Transaction so they cannot drift in this legal-reference report.',
			kind: 'body',
			paragraphs: [
				'Section 609 establishes the Healthy Housing inspection program fee for eligible apartment buildings. The fee is based on rental units, and the current rate schedule can change each fiscal year. You can [pay your Healthy Housing fee](payFee) online.'
			]
		}
	]
};
