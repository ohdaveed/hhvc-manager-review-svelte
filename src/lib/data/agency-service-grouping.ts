export const hhvcAgency = {
	slug: 'sf.gov/departments--healthy-housing-and-vector-control',
	type: 'Agency',
	title: 'Healthy Housing and Vector Control',
	summary:
		'Report rats, mold, garbage, or sewage to 311. Find inspection records and get help with a violation notice.',
	reading: 'Grade 6',
	seoTitle: 'Healthy Housing and Vector Control | SF.gov',
	metaDescription:
		'Report pests and housing health problems, get tenant help, and find resources for property owners.',
	contact: {
		phone: ['311 (to report a problem)', '415-252-3800'],
		email: ['healthyhousing@sfdph.org'],
		other: [
			'Need help in person? Go to the Environmental Health counter at the Permit Center, 49 South Van Ness Ave, 2nd floor. Staff there can take paperwork and contact us for you. They cannot take samples.'
		]
	},
	editorNote:
		'APPROVED FOR ITS OWN AGENCY PAGE (David Arrizon, HHVC, 2026-12-22). On the same date he confirmed that the Environmental Health Branch staffs the public counter on the 2nd floor of the Permit Center, 49 South Van Ness Ave; that counter staff can contact HHVC and take paperwork for it but cannot take samples; and that paperwork counts as received the day it is dropped off. These facts come from him, not a document, so they are recorded here and NOT in VERIFIED_FACTS; add them there once a written source exists. REWORKED 2026-12-22 (redline change list, PR 2) so the page routes people instead of repeating the Healthy housing conditions Topic: the nine report cards, the 311 card, both "Healthy housing conditions" cards, the Article 1 and Article 2 links and the public records card are gone from the Services and Resources subsections. Reporting now starts from the first Quick link, which goes to the Topic, where every report page is listed; the Public records panel still links the records request page. The unverified line saying 311 routes noise, asbestos and structural construction concerns was removed with its open question; the About field now names the Department of Building Inspection for leaks and leak-caused mold instead. PAGE CONTENTS, top to bottom: Quick links (4, authored); Services subsections "If you got a Notice of Violation", "If you rent" and "If you own or manage a building"; Resources subsections "Learn the rules", "More records and guides" and "Other City housing services"; About; Public records; Contact us. QUICK LINKS ARE AUTHORED; SUBSECTION CARDS ARE NOT. A Quick link carries its own Title and Description ("Add a title and description for your Quick link. This is what will display on the page.", Karl Help Center, Quick links on an Agency page), so the Quick links text below is real copy to review. A Services or Resources subsection entry is only "add an SF.gov page or External link": it has no label or description field, so each card renders the destination page’s own Title and Description (confirmed in the Karl editor docs, and against the live Environmental Health Agency page). Every subsection card `title` is therefore a COPY of the destination page, kept so the mockup renders something; to change what a subsection card says, change that page. The two External-link cards are the exception worth re-checking, since they have no SF.gov page to inherit from. Agency fields intentionally left empty in this mockup: Logo, Main image, Alert, Highlights, Call to action, Meeting information, Spotlight 1, Spotlight 2, Divisions or subcommittees, People, Topics, Archive information (checked against "How an Agency page works" in the Karl docs). Quick links and Contact us were on that list until 2026-12-22 and are now filled. Public records is NOT left empty (audit B5, 2026-12-13): Karl requires it, because "Agencies must include public record request contact information to comply with the Sunshine Ordinance" (Help Center, Public records and archive information: Link, Email or Phone). The "Public records" section at the end of this page fills it with a Link to "Make a public records request" (`publicRecords`). Two empties are worth revisiting rather than defaulting: Agency allows up to 2 Spotlights and both are unused, and Highlights takes exactly 2 or 3 entries, each REQUIRING an image of at least 350x200 plus a screenreader label, which on this tool means more inline WebP data URIs, so it is a real cost. Partner agencies to tag in Karl: 311, San Francisco Department of Public Health.',
	sections: [
		{
			heading: 'Quick links',
			component: 'quicklinks',
			karl: 'Agency -> Quick links. Up to 4, at or near the top of the page (Karl Help Center, Quick links on an Agency page). Each card is one Quick link: an SF.gov page, plus a Title and Description the card authors itself, so unlike the subsection cards below this text is real copy. The panel has no heading field; the heading here only labels the block in the mockup.',
			kind: 'body',
			cardClass: 'authored',
			cards: [
				{
					title: 'Report a problem',
					text: 'Find the right 311 report for pests, mold, garbage, animal waste, or sewage.',
					target: 'healthyHousingTopic',
					karl: 'Quick link -> SF.gov page link to the Healthy housing conditions Topic, which lists every HHVC report page. The nine report cards left this page for it.'
				},
				{
					title: 'Fix a violation',
					text: 'See the steps from a Notice of Violation to a closed case, and who does each one.',
					target: 'stepCorrectViolation',
					karl: 'Quick link -> SF.gov page link to the Correct a violation Step by step.'
				},
				{
					title: 'Find inspection records',
					text: 'Look up complaints, inspections, and violations by address.',
					target: 'findRecords',
					karl: 'Quick link -> SF.gov page link to the records lookup Transaction.'
				},
				{
					title: 'Find your inspector',
					text: 'See which inspector covers your neighborhood.',
					target: 'inspectorLookup',
					karl: 'Quick link -> SF.gov page link to the inspector-by-neighborhood lookup.'
				}
			]
		},
		{
			heading: 'If you got a Notice of Violation',
			component: 'services',
			karl: 'Agency -> Services. Use one Services subsection titled "If you got a Notice of Violation"; each card becomes an SF.gov page link. It puts the three things a person with a notice can do in one place: fix it, question it, or pay a citation.',
			kind: 'body',
			cardClass: 'inherits',
			cards: [
				{
					title: 'Correct a violation and close your case',
					target: 'stepCorrectViolation',
					karl: 'Services subsection entry -> SF.gov page link to `stepCorrectViolation`. Karl renders that page’s own Title and Description; see the page-level note.'
				},
				{
					title: 'Question a Notice of Violation',
					target: 'appealNotice',
					karl: 'Services subsection entry -> SF.gov page link to `appealNotice`. Karl renders that page’s own Title and Description; see the page-level note.'
				},
				{
					title: 'Pay a Healthy Housing citation',
					target: 'payCitation',
					karl: 'Services subsection entry -> SF.gov page link to `payCitation`. Karl renders that page’s own Title and Description; see the page-level note.'
				}
			]
		},
		{
			heading: 'If you rent',
			component: 'services',
			karl: 'Agency -> Services. Use a second Services subsection titled "If you rent"; each card becomes an SF.gov page link. It keeps what a tenant needs after reporting, and after a notice, apart from owner-only services.',
			kind: 'body',
			cardClass: 'inherits',
			cards: [
				{
					title: 'What happens after you report a housing or pest problem',
					target: 'afterReport',
					karl: 'Services subsection entry -> SF.gov page link to `afterReport`. Karl renders that page’s own Title and Description; see the page-level note.'
				},
				{
					title: 'Tenant rights when reporting housing conditions',
					target: 'tenantRights',
					karl: 'Services subsection entry -> SF.gov page link to `tenantRights`. Karl renders that page’s own Title and Description; see the page-level note.'
				},
				{
					title: 'What tenants need to do after a Notice of Violation',
					target: 'tenantNoticeSteps',
					karl: 'Services subsection entry -> SF.gov page link to `tenantNoticeSteps`. Karl renders that page’s own Title and Description; see the page-level note.'
				}
			]
		},
		{
			heading: 'If you own or manage a building',
			component: 'services',
			karl: 'Agency -> Services. Use a third Services subsection titled "If you own or manage a building"; each card becomes an SF.gov page link. Owner compliance is its own path rather than mixed into a tenant’s choices.',
			kind: 'body',
			cardClass: 'inherits',
			cards: [
				{
					title: 'Property owner responsibilities',
					target: 'ownerHub',
					karl: 'Services subsection entry -> SF.gov page link to `ownerHub`. Karl renders that page’s own Title and Description; see the page-level note.'
				},
				{
					title: 'Integrated pest management for property owners and managers',
					target: 'ownerGuidance',
					karl: 'Services subsection entry -> SF.gov page link to `ownerGuidance`. Karl renders that page’s own Title and Description; see the page-level note.'
				},
				{
					title: 'Pay your annual Healthy Housing fee for apartment buildings',
					target: 'payFee',
					karl: 'Services subsection entry -> SF.gov page link to `payFee`. Karl renders that page’s own Title and Description; see the page-level note.'
				}
			]
		},
		{
			heading: 'Learn the rules',
			component: 'resources',
			karl: 'Agency -> Resources. Use one Resources subsection titled "Learn the rules"; each card becomes an SF.gov page link. What HHVC can inspect, and the Article 11 rules in plain language.',
			kind: 'body',
			cardClass: 'inherits',
			cards: [
				{
					title: 'Learn what Healthy Housing and Vector Control can inspect',
					target: 'scopeInfo',
					karl: 'Resources subsection entry -> SF.gov page link to `scopeInfo`. Karl renders that page’s own Title and Description; see the page-level note.'
				},
				{
					title: 'San Francisco Health Code housing rules in plain language',
					target: 'article11Guide',
					karl: 'Resources subsection entry -> SF.gov page link to `article11Guide`. Karl renders that page’s own Title and Description; see the page-level note.'
				}
			]
		},
		{
			heading: 'More records and guides',
			component: 'resources',
			karl: 'Agency -> Resources. Use a second Resources subsection titled "More records and guides"; each card becomes an SF.gov page link. The complaints and inspections lookup is a Quick link, so this holds the other records lookup and the translated guides.',
			kind: 'body',
			cardClass: 'inherits',
			cards: [
				{
					title: 'Find residential hotel and shelter records',
					target: 'findHotelRecords',
					karl: 'Resources subsection entry -> SF.gov page link to `findHotelRecords`. Karl renders that page’s own Title and Description; see the page-level note.'
				},
				{
					title: 'Guides in other languages',
					target: 'languageGuides',
					karl: 'Resources subsection entry -> SF.gov page link to `languageGuides`. Karl renders that page’s own Title and Description; see the page-level note. `languageGuides` is a PROPOSED page.'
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
			karl: 'Agency -> Resources. Use a final Resources subsection for out-of-scope referrals, as two External links to Citywide services. Keep it to a few links: each addition here is a scope claim in reverse, and a section that grows past a handful stops reading as "not us, try here".',
			kind: 'body',
			cardClass: 'inherits',
			cards: [
				{
					title: 'Report a health nuisance or hazard',
					text: 'Use the Citywide 311 service for lead, water, food, pesticide, or business hygiene concerns.',
					url: 'https://www.sf.gov/report-health-nuisance-or-hazards',
					karl: 'Resources subsection entry -> External link to the Citywide Environmental Health reporting service, for lead, water, food, pesticide, or business hygiene concerns that are not HHVC’s.'
				},
				{
					title: 'Report a residential building concern',
					text: 'Report problems with a building or living conditions in a residential building or residential hotel.',
					url: 'https://www.sf.gov/report-residential-building-concern',
					karl: 'Resources subsection entry -> External link to the Citywide residential-building reporting service. It spans structural and habitability problems well beyond Article 11, so it is a referral rather than an HHVC reporting path.'
				}
			]
		},
		{
			heading: 'About Healthy Housing and Vector Control',
			component: 'body',
			karl: 'Agency -> About field. Keep this short: the page routes tasks, and the About us page holds the program overview, linked from the first paragraph. The second paragraph names the Department of Building Inspection for leaks and leak-caused mold, which people often report to HHVC. The list says what HHVC takes reports about, in the plain words people use.',
			kind: 'body',
			paragraphs: [
				'We are part of Environmental Health at the San Francisco Department of Public Health. San Francisco Health Code Article 11 sets the rules for our work. [About Healthy Housing and Vector Control](aboutHhvcTeam)',
				'The Department of Building Inspection handles leaks from roofs and plumbing, and mold caused by a leak.',
				'We handle reports about these problems in and around housing:'
			],
			bullets: [
				'Rats, mice, insects, and pigeons',
				'Mold',
				'Garbage and overgrown plants',
				'Animal waste',
				'Sewage'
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
