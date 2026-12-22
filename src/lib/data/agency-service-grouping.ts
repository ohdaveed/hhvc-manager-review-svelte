export const hhvcAgency = {
	slug: 'sf.gov/departments--healthy-housing-and-vector-control',
	type: 'Agency',
	title: 'Healthy Housing and Vector Control',
	summary:
		'We inspect homes for pests, mold, garbage, and sewage, and get problems fixed. Report a problem to 311.',
	reading: 'Grade 6',
	seoTitle: 'Healthy Housing and Vector Control | SF.gov',
	metaDescription:
		'Report pests and housing health problems, get tenant help, and find resources for property owners.',
	editorNote:
		'Redesigned from the live Healthy housing and vector control topic preview and the empty "Get help with pests, mold, or trash" topic preview as a task-first HHVC Agency landing page. It uses the latter as the first service section rather than creating a duplicate topic with the same reporting paths. It preserves the live topic’s 311 entry point, core services, inspection-program route, fee path, resource collection, and Articles 1, 2, and 11 references, but organizes them by the visitor’s decision: report, rent, manage a building, then research. Lead safety, water service, noise, asbestos, and structural construction concerns remain outside HHVC / Article 11 scope and point to Citywide services rather than being duplicated here. CARD TITLES AND TEXT ON THIS PAGE ARE NOT AUTHORED — they are inherited. A Karl Services/Resources subsection entry is only "add an SF.gov page or External link": there is no label field and no description field, so each card renders the destination page\'s own Title and Description (confirmed in the Karl editor docs, and against the live Environmental Health Agency page, whose card text is verbatim each destination\'s summary). Every `title`/`text` pair below is therefore a COPY of the destination page, kept here so the mockup renders something, and editing one changes nothing in Karl. Keep them in sync with their destination pages; to change what a card says, change that page. External-link cards are the exception worth re-checking, since they have no SF.gov page to inherit from. Agency fields intentionally left empty in this mockup: Logo, Main image, Alert, Highlights, Quick links, Call to action, Meeting information, Spotlight 1, Spotlight 2, Divisions or subcommittees, People, Topics, Archive information. That list was previously missing Quick links, Call to action and Topics, which are real Agency fields — it is now checked against the field inventory in the Karl docs ("How an Agency page works"). Public records is NOT left empty (audit B5, 2026-12-13): Karl requires it, because "Agencies must include public record request contact information to comply with the Sunshine Ordinance" (Help Center, Public records and archive information: Link, Email or Phone). Fill it with a Link to the "Make a public records request" page (`publicRecords`), the same page the "Look up records and rules" subsection links. The "Public records" section at the end of this page maps to that panel. Two of those empties are worth revisiting rather than defaulting: Agency allows up to 2 Spotlights and both are unused, and Highlights takes exactly 2 or 3 entries, each REQUIRING an image of at least 350x200 plus a screenreader label — which on this tool means more inline WebP data URIs, so it is a real cost rather than a free win. Partner agencies to tag in Karl: 311, San Francisco Department of Public Health.',
	sections: [
		{
			heading: 'Get help with pests, mold, or trash',
			component: 'services',
			karl: 'Agency -> Services. Use one Services subsection titled "Get help with pests, mold, or trash"; each card becomes an SF.gov page link or the Citywide 311 link. This supplies the otherwise empty live topic preview as the Agency page’s first service section, preserving its intended direct 311 route while letting visitors who know the condition choose a focused reporting path.',
			kind: 'body',
			cardClass: 'inherits',
			cards: [
				{
					title: 'Get help with pests, mold, or trash through 311',
					text: 'Start a City service request when you are not sure which Healthy Housing and Vector Control report fits.',
					url: 'https://www.sf.gov/topics--311-online-services',
					karl: 'Services subsection entry -> external link to the live topic preview’s "contact 311" destination. This is the general entry point for the "Get help with pests, mold, or trash" topic; the nine condition report pages below remain available for people who know the condition.'
				},
				{
					title: 'Report rats or mice',
					target: 'rodentsReport',
					karl: 'Services subsection entry -> SF.gov page link to the rats-or-mice report Transaction (report regroup, 2026-11-25). The description is a copy of the destination page Description, which is what Karl renders here; see the page-level note.'
				},
				{
					title: 'Report animal waste on a property',
					target: 'animalWasteReport',
					karl: "Services subsection entry -> SF.gov page link to the animal waste report Transaction (report regroup, 2026-11-25). Listed high because animal waste is one of HHVC's largest complaint areas (Decided). The description is a copy of the destination page Description, which is what Karl renders here; see the page-level note."
				},
				{
					title: 'Report bed bugs',
					target: 'bedBugReport',
					karl: 'Services subsection entry -> SF.gov page link to the bed bug report Transaction (report regroup, 2026-11-25). The description is a copy of the destination page Description, which is what Karl renders here; see the page-level note.'
				},
				{
					title: 'Report cockroaches or other insects',
					target: 'insectsReport',
					karl: 'Services subsection entry -> SF.gov page link to the insects report Transaction (report regroup, 2026-11-25). The description is a copy of the destination page Description, which is what Karl renders here; see the page-level note.'
				},
				{
					title: 'Report mosquitoes or standing water',
					target: 'mosquitoReport',
					karl: 'Services subsection entry -> SF.gov page link to the mosquito report Transaction (report regroup, 2026-11-25). Decided: move it up this list during mosquito season. The description is a copy of the destination page Description, which is what Karl renders here; see the page-level note.'
				},
				{
					title: 'Report pigeon droppings, nesting, or feeding',
					target: 'pigeonReport',
					karl: 'Services subsection entry -> SF.gov page link to the pigeon report Transaction (report regroup, 2026-11-25). The description is a copy of the destination page Description, which is what Karl renders here; see the page-level note.'
				},
				{
					title: 'Report a sewage leak or backup',
					target: 'sewageReport',
					karl: 'Services subsection entry -> SF.gov page link to the sewage report Transaction (report regroup, 2026-11-25). The description is a copy of the destination page Description, which is what Karl renders here; see the page-level note.'
				},
				{
					title: 'Report mold',
					target: 'moldReport',
					karl: 'Services subsection entry -> SF.gov page link to the mold report Transaction (report regroup, 2026-11-25). The description is a copy of the destination page Description, which is what Karl renders here; see the page-level note.'
				},
				{
					title: 'Report garbage, clutter, or overgrown plants',
					target: 'garbageReport',
					karl: 'Services subsection entry -> SF.gov page link to the garbage-and-clutter report Transaction (report regroup, 2026-11-25). The description is a copy of the destination page Description, which is what Karl renders here; see the page-level note.'
				},
				{
					title: 'Healthy housing conditions',
					target: 'healthyHousingTopic',
					karl: 'Services subsection entry -> SF.gov page link to the Healthy housing conditions Topic, which the Healthy housing and pest resources collection folded into (Topic merge, 2026-11-25).'
				},
				{
					title: 'Learn what Healthy Housing and Vector Control can inspect',
					target: 'scopeInfo',
					karl: 'Services subsection entry -> SF.gov page link to the inspection-scope Information page. This integrates the live topic’s "Healthy housing inspection programs" service and is also the safe route for a visitor who cannot identify their condition.'
				},
				{
					title: 'Guides in other languages',
					target: 'languageGuides',
					karl: 'Services subsection entry -> SF.gov page link to the translated-guides Resource Collection (a PROPOSED page). Placed last under the reporting services so a visitor who does not read English finds it beside the reporting routes. As with every subsection entry, Karl renders the destination title and Description, so keep this title in sync with `languageGuides`.'
				}
			]
		},
		{
			heading: 'If you rent',
			component: 'resources',
			karl: 'Agency -> Resources. Use one Resources subsection titled "If you rent"; each card becomes an SF.gov page link. It puts tenant protections and reporting expectations where a renter can find them without scanning owner-only services.',
			kind: 'body',
			cardClass: 'inherits',
			cards: [
				{
					title: 'Tenant rights when reporting housing conditions',
					target: 'tenantRights',
					karl: 'Resources subsection entry -> SF.gov page link to the tenant-rights Information page.'
				},
				{
					title: 'What happens after you report a housing or pest problem',
					target: 'afterReport',
					karl: 'Resources subsection entry -> SF.gov page link to the after-report Information page.'
				},
				{
					title: 'Correct a violation and close your case',
					target: 'stepCorrectViolation',
					karl: 'Resources subsection entry -> SF.gov page link to the Correct a violation Step by step, which Fix your violation merged into (C1, decided Nov 24, 2026).'
				}
			]
		},
		{
			heading: 'If you own or manage a building',
			component: 'resources',
			karl: 'Agency -> Resources. Use a second Resources subsection titled "If you own or manage a building"; each card becomes an SF.gov page link. This makes owner compliance a distinct path instead of mixing it with a tenant’s urgent reporting choices.',
			kind: 'body',
			cardClass: 'inherits',
			cards: [
				{
					title: 'Property owner responsibilities',
					target: 'ownerHub',
					karl: 'Resources subsection entry -> SF.gov page link to the owner Resource Collection.'
				},
				{
					title: 'Integrated pest management for property owners and managers',
					target: 'ownerGuidance',
					karl: 'Resources subsection entry -> SF.gov page link to the owner-guidance Information page.'
				},
				{
					title: 'Pay your annual Healthy Housing fee for apartment buildings',
					target: 'payFee',
					karl: 'Resources subsection entry -> SF.gov page link to the fee-payment Transaction.'
				}
			]
		},
		{
			heading: 'Look up records and rules',
			component: 'resources',
			karl: 'Agency -> Resources. Use a third Resources subsection titled "Look up records and rules"; each card becomes an SF.gov page link or an external municipal-code link. Reference tasks follow action tasks so they do not obscure reporting choices. The three Health Code articles preserve the live topic’s code references while keeping Article 11’s plain-language guide first.',
			kind: 'body',
			cardClass: 'inherits',
			cards: [
				{
					title: 'Find complaints and inspection records',
					target: 'findRecords',
					karl: 'Resources subsection entry -> SF.gov page link to the records lookup Transaction. The Look up building records collection it replaced folded into the Topic (2026-11-25).'
				},
				{
					title: 'San Francisco Health Code housing rules in plain language',
					target: 'article11Guide',
					karl: 'Resources subsection entry -> SF.gov page link to the Article 11 Report page.'
				},
				{
					title: 'Health Code Article 1: Animals',
					text: 'Read the City rules about keeping and feeding animals.',
					url: 'https://codelibrary.amlegal.com/codes/san_francisco/latest/sf_health/0-0-0-12',
					karl: 'Resources subsection entry -> external municipal-code link from the live topic preview. Article 1 is relevant to animal-related public-health nuisances; do not summarize legal requirements here.'
				},
				{
					title: 'Health Code Article 2: Communicable diseases',
					text: 'Read the City rules on communicable-disease prevention and rodent control.',
					url: 'https://codelibrary.amlegal.com/codes/san_francisco/latest/sf_health/0-0-0-59718',
					karl: 'Resources subsection entry -> external municipal-code link from the live topic preview. Article 2 includes the rodent-control provision HHVC may enforce through Article 11; do not summarize legal requirements here.'
				},
				{
					title: 'Make a public records request',
					target: 'publicRecords',
					karl: 'Resources subsection entry -> SF.gov page link to the public-records Transaction.'
				}
			]
		},
		{
			heading: 'Other City housing services',
			// Pinned: this heading was reworded by the plain-language audit, and the
			// derived key is a slug of the heading -- so leaving it derived would have
			// re-keyed every `sections.<key>.*` id below and orphaned any edit or
			// comment saved against them. The key is the ORIGINAL slug on purpose.
			fieldKey: 'need-another-city-housing-service',
			component: 'resources',
			karl: 'Agency -> Resources. Use a final Resources subsection for out-of-scope referrals. These are a few links (the Topic by SF.gov page link, the two Citywide services as External links) rather than a parallel directory, so the HHVC page remains limited to Article 11 while still giving a visitor a clear next destination. Keep it that way: each addition here is a scope claim in reverse, and a section that grows past a handful stops reading as "not us, try here" and starts reading as a second, worse copy of the Citywide topic.',
			kind: 'body',
			cardClass: 'inherits',
			cards: [
				{
					title: 'Healthy housing conditions',
					target: 'healthyHousingTopic',
					karl: 'Resources subsection entry -> SF.gov page link to the Healthy housing conditions Topic (`healthyHousingTopic`), which this mockup redesigns, so it is linked by corpus key rather than by URL (audit 2026-12-13). Karl renders the Topic\'s own Title and Description here. Its old authored text called it a route to services "outside HHVC", which is wrong for this corpus: the Topic lists HHVC\'s own report, lookup and guidance pages, and its editorNote records that the live page\'s lead content is not reproduced. Lead and the other non-Article-11 concerns are routed by "Report a health nuisance or hazard" below. The same Topic is also the last entry under "Get help with pests, mold, or trash"; whether it belongs in this out-of-scope list at all is a content decision left open.'
				},
				{
					title: 'Report a health nuisance or hazard',
					text: 'Use the Citywide 311 service for lead, water, food, pesticide, or business hygiene concerns.',
					url: 'https://www.sf.gov/report-health-nuisance-or-hazards',
					karl: 'Resources subsection entry -> External link to the Citywide Environmental Health reporting service. This integrates the broad 311 intake without duplicating its non-HHVC services in the Article 11 page model.'
				},
				{
					title: 'Report a residential building concern',
					text: 'Report problems with a building or living conditions in a residential building or residential hotel.',
					url: 'https://www.sf.gov/report-residential-building-concern',
					karl: 'Resources subsection entry -> External link to the Citywide residential-building reporting service. This is the FIRST service on the live "Healthy housing conditions" topic and the only one covering SRO habitability, but it spans structural and habitability problems well beyond Article 11, so it is a referral rather than an HHVC reporting path. It belongs here rather than in the Services section for that reason: a visitor whose problem is the building itself needs the door, and the HHVC page should not appear to own it.'
				}
			]
		},
		{
			heading: 'About Healthy Housing and Vector Control',
			component: 'body',
			karl: 'Agency -> About field. Its last paragraph is the scope line that used to introduce "Other City housing services": an Agency Resources subsection is links only, with no text of its own, so the line moved here (2026-11-26), as its own paragraph: on the end of the first one it made a 4-sentence paragraph, past SF.gov\'s 3. The two inline lists stay inline: this field is meant to stay short, and its one list is the About us link. Keep this short: the landing page should route tasks, not repeat a program overview. The closing link hands the overview to the About us page, which is otherwise reachable only from the office Location page.',
			kind: 'body',
			bullets: ['[About Healthy Housing and Vector Control](aboutHhvcTeam)'],
			paragraphs: [
				'Healthy Housing and Vector Control is part of Environmental Health at the San Francisco Department of Public Health. We address pests, vectors, garbage, filth, animal waste, overgrown vegetation, and mold from humidity or condensation. Health Code Article 11 sets the rules for this work.',
				{
					text: 'Another City program may handle some concerns. These include lead safety, water service, noise, asbestos, and structural construction. Call 311 to find the right program.',
					unverified: true,
					unverifiedReason:
						'No source in the repo confirms that 311 routes noise, asbestos, or structural construction concerns to the right City program. Existing pages send people to 311 for lead and water only. Confirm with HHVC before publication.'
				}
			]
		},
		{
			heading: 'Public records',
			component: 'public-records',
			karl: 'Agency -> Public records (required). Add one Link block: Link to = SF.gov page, Page = "Make a public records request". The Help Center says Agencies must include public record request contact information to comply with the Sunshine Ordinance, as a Link, Email or Phone; the link reuses the page the "Look up records and rules" subsection already lists, so no new fact is introduced. Karl renders this panel near the bottom of the Agency page, after People.',
			kind: 'placement',
			bullets: ['[Make a public records request](publicRecords)']
		}
	]
};
