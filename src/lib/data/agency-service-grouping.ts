export const hhvcAgency = {
	slug: 'sf.gov/departments--healthy-housing-and-vector-control',
	type: 'Agency',
	title: 'Healthy Housing and Vector Control',
	summary:
		'Report rats, bed bugs, mold, or garbage to 311. Find inspection records and get help with a violation notice.',
	contact: {
		phone: [
			'311 (Report a problem)',
			'415-252-3800 (Program questions or an open case: To meet with an inspector or find out who has your case, call first. Have the address or complaint number ready.)'
		],
		email: ['healthyhousing@sfdph.org'],
		other: [
			'Environmental Health, 49 South Van Ness Ave, Suite 600, San Francisco, CA 94103',
			'Get help in person\nGo to the Environmental Health counter at the Permit Center, 49 South Van Ness Ave, 2nd floor. Staff there can take paperwork and contact us for you. They cannot take samples. Paperwork counts as received the day you drop it off.\n[See Permit Center hours](https://www.sf.gov/location--san-francisco-permit-center)'
		]
	},
	reading: 'Grade 6',
	editorNote:
		'COPIED FROM KARL 2026-12-29. The copy on this page is the unpublished Karl draft, page 112633, revision 1080345 (api.sf.gov/admin/pages/112633/edit/, address there: department-healthy-housing-and-vector-control). The slug here is unchanged so saved decisions and edits stay attached. In Karl, Section title 2 is "Rules, records, and guides"; this mockup has no field for it. NOTES FROM BEFORE THE COPY, which may describe wording no longer here: APPROVED FOR ITS OWN AGENCY PAGE (David Arrizon, HHVC, 2026-12-22). On the same date he confirmed that the Environmental Health Branch staffs the public counter on the 2nd floor of the Permit Center, 49 South Van Ness Ave; that counter staff can contact HHVC and take paperwork for it but cannot take samples; and that paperwork counts as received the day it is dropped off. These facts come from him, not a document, so they are recorded here and NOT in VERIFIED_FACTS; add them there once a written source exists. REWORKED 2026-12-22 (redline change list, PR 2) so the page routes people instead of repeating the Healthy housing conditions Topic: the nine report cards, the 311 card, both "Healthy housing conditions" cards, the Article 1 and Article 2 links and the public records card are gone from the Services and Resources subsections. Reporting now starts from the first Quick link, which goes to the Topic, where every report page is listed; the Public records panel still links the records request page. The unverified line saying 311 routes noise, asbestos and structural construction concerns was removed with its open question; the About field now names the Department of Building Inspection for leaks and leak-caused mold instead. PAGE CONTENTS, top to bottom: Quick links (4, authored); Services subsections "If you got a Notice of Violation", "If you rent" and "If you own or manage a building"; Resources subsections "Learn the rules", "More records and guides" and "Other City housing services"; About; Public records; Contact us. QUICK LINKS ARE AUTHORED; SUBSECTION CARDS ARE NOT. A Quick link carries its own Title and Description ("Add a title and description for your Quick link. This is what will display on the page.", Karl Help Center, Quick links on an Agency page), so the Quick links text below is real copy to review. A Services or Resources subsection entry is only "add an SF.gov page or External link": it has no label or description field, so each card renders the destination page’s own Title and Description (confirmed in the Karl editor docs, and against the live Environmental Health Agency page). Every subsection card `title` is therefore a COPY of the destination page, kept so the mockup renders something; to change what a subsection card says, change that page. The two External-link cards are the exception worth re-checking, since they have no SF.gov page to inherit from. Agency fields intentionally left empty in this mockup: Logo, Main image, Alert, Highlights, Call to action, Meeting information, Spotlight 1, Spotlight 2, Divisions or subcommittees, People, Topics, Archive information (checked against "How an Agency page works" in the Karl docs). Quick links and Contact us were on that list until 2026-12-22 and are now filled. Public records is NOT left empty (audit B5, 2026-12-13): Karl requires it, because "Agencies must include public record request contact information to comply with the Sunshine Ordinance" (Help Center, Public records and archive information: Link, Email or Phone). The "Public records" section at the end of this page fills it with a Link to "Make a public records request" (`publicRecords`). Two empties are worth revisiting rather than defaulting: Agency allows up to 2 Spotlights and both are unused, and Highlights takes exactly 2 or 3 entries, each REQUIRING an image of at least 350x200 plus a screenreader label, which on this tool means more inline WebP data URIs, so it is a real cost. Partner agencies to tag in Karl: 311, San Francisco Department of Public Health.',
	sections: [
		{
			heading: 'Quick links',
			karl: 'Agency -> Quick links, up to 4. Each card is one Quick link with its own Title and Description. The heading only labels the block in the mockup.',
			kind: 'body',
			component: 'quicklinks',
			cardClass: 'authored',
			cards: [
				{
					title: 'Report a problem',
					text: 'Find the right report for pests, mold, garbage, animal waste, or sewage.',
					target: 'healthyHousingTopic'
				},
				{
					title: 'Fix a violation',
					text: 'See the steps from a Notice of Violation to a closed case, and who does each one.',
					target: 'stepCorrectViolation'
				},
				{
					title: 'Find inspection records',
					text: 'Look up complaints, inspections, and violations by address.',
					target: 'findRecords'
				},
				{
					title: 'Guides in other languages',
					text: 'Get guides, forms, and videos in Spanish, Chinese, Filipino, and more.',
					target: 'languageGuides'
				}
			]
		},
		{
			heading: 'Report a problem to 311',
			karl: "Maps to a Services subsection: Title = this heading, links = the cards. Karl shows each linked page's own title and description.",
			kind: 'body',
			component: 'services',
			cardClass: 'inherits',
			cards: [
				{
					title: 'Report a pest problem, start to finish',
					target: 'stepPestReport'
				},
				{
					title: 'Report rats or mice',
					target: 'rodentsReport'
				},
				{
					title: 'Report bed bugs',
					target: 'bedBugReport'
				},
				{
					title: 'Report cockroaches',
					target: 'insectsReport'
				},
				{
					title: 'Report flies, fleas, mites, wasps, or black widow spiders',
					target: 'otherPestsReport'
				},
				{
					title: 'Report mosquitoes or standing water',
					target: 'mosquitoReport'
				},
				{
					title: 'Report pigeon droppings, nesting, or feeding',
					target: 'pigeonReport'
				},
				{
					title: 'Report mold',
					target: 'moldReport'
				},
				{
					title: 'Report garbage, clutter, or overgrown plants',
					target: 'garbageReport'
				},
				{
					title: 'Report animal waste on a property',
					target: 'animalWasteReport'
				},
				{
					title: 'Report a sewage leak or backup',
					target: 'sewageReport'
				},
				{
					title: 'What happens after you report a housing or pest problem',
					target: 'afterReport'
				}
			]
		},
		{
			heading: 'If you got a Notice of Violation',
			karl: "Maps to a Services subsection: Title = this heading, links = the cards. Karl shows each linked page's own title and description.",
			kind: 'body',
			component: 'services',
			cardClass: 'inherits',
			cards: [
				{
					title: 'Correct a violation and close your case',
					target: 'stepCorrectViolation'
				},
				{
					title: 'Tenants: what to do after a Notice of Violation',
					target: 'tenantNoticeSteps'
				},
				{
					title: 'Environmental Health counter at the Permit Center',
					target: 'ehOffice'
				}
			]
		},
		{
			heading: 'If you rent',
			karl: "Maps to a Services subsection: Title = this heading, links = the cards. Karl shows each linked page's own title and description.",
			kind: 'body',
			component: 'services',
			cardClass: 'inherits',
			cards: [
				{
					title: 'Tenant rights when reporting housing conditions',
					target: 'tenantRights'
				}
			]
		},
		{
			heading: 'If you own or manage a building',
			karl: "Maps to a Services subsection: Title = this heading, links = the cards. Karl shows each linked page's own title and description.",
			kind: 'body',
			component: 'services',
			cardClass: 'inherits',
			cards: [
				{
					title: 'Property owner responsibilities',
					target: 'ownerHub'
				},
				{
					title: 'Prevent pests in your building: a guide for owners and managers',
					target: 'ownerGuidance'
				},
				{
					title: 'Pay your annual Healthy Housing fee for apartment buildings',
					target: 'payFee'
				},
				{
					title: 'Fees and penalties for property owners',
					target: 'article11Compliance'
				}
			]
		},
		{
			heading: 'Prevent pests and mold',
			karl: "Maps to a Resources subsection: Title = this heading, links = the cards. Karl shows each linked page's own title and description.",
			kind: 'body',
			component: 'resources',
			cardClass: 'inherits',
			cards: [
				{
					title: 'Bed bugs: prevent them, find them, and get ready for treatment',
					target: 'bedBugsInfo'
				},
				{
					title: 'Keep rats and mice out of your home',
					target: 'rodentsPrevention'
				},
				{
					title: 'Get rid of cockroaches without heavy pesticides',
					target: 'cockroachesPrevention'
				},
				{
					title: 'Stop mosquitoes around your home',
					target: 'mosquitoControl'
				},
				{
					title: 'What to expect when your building is treated for pests',
					target: 'pestTreatmentInfo'
				},
				{
					title: 'Reduce moisture and mold in your home',
					target: 'reduceMoisture'
				}
			]
		},
		{
			heading: 'Free workshops',
			karl: "Maps to a Resources subsection: Title = this heading, links = the cards. Karl shows each linked page's own title and description.",
			kind: 'body',
			component: 'resources',
			cardClass: 'inherits',
			cards: [
				{
					title: 'Free pest prevention workshop for residents',
					target: 'ipmEducation'
				},
				{
					title: 'Free mosquito education workshop for youth',
					target: 'mosquitoWorkshop'
				}
			]
		},
		{
			heading: 'Learn the rules',
			karl: "Maps to a Resources subsection: Title = this heading, links = the cards. Karl shows each linked page's own title and description.",
			kind: 'body',
			component: 'resources',
			cardClass: 'inherits',
			cards: [
				{
					title: 'Pest and housing problems we inspect',
					target: 'scopeInfo'
				},
				{
					title: 'Health Code rules for housing in plain language',
					target: 'article11Guide'
				}
			]
		},
		{
			heading: 'More records and guides',
			karl: "Maps to a Resources subsection: Title = this heading, links = the cards. Karl shows each linked page's own title and description.",
			kind: 'body',
			component: 'resources',
			cardClass: 'inherits',
			cards: [
				{
					title: 'Find hotel and shelter inspection records',
					target: 'findHotelRecords'
				},
				{
					title: 'Guides in other languages',
					target: 'languageGuides'
				},
				{
					title: 'Make a public records request',
					target: 'publicRecords'
				}
			]
		},
		{
			heading: 'Problems other City teams handle',
			karl: "Maps to a Resources subsection: Title = this heading, links = the cards. Karl shows each linked page's own title and description.",
			kind: 'body',
			component: 'resources',
			cardClass: 'inherits',
			cards: [
				{
					title: 'Report a health nuisance or hazards',
					url: 'https://www.sf.gov/report-health-nuisance-or-hazards'
				},
				{
					title: 'Report a residential building concern',
					url: 'https://www.sf.gov/report-residential-building-concern'
				}
			],
			fieldKey: 'need-another-city-housing-service'
		},
		{
			heading: 'About Healthy Housing and Vector Control',
			karl: 'Agency -> About field, one rich-text field.',
			kind: 'body',
			component: 'body',
			paragraphs: [
				'We are part of Environmental Health at the San Francisco Department of Public Health. We handle reports about these problems in and around housing:'
			],
			bullets: [
				'Rats, mice, insects, and pigeons',
				'Mold',
				'Garbage and overgrown plants',
				'Animal waste',
				'Sewage'
			],
			after: [
				'San Francisco Health Code Article 11 sets the rules for this work.',
				'The Department of Building Inspection handles leaks from roofs and plumbing, and mold caused by a leak.'
			]
		},
		{
			heading: 'Public records',
			component: 'public-records',
			karl: 'Agency -> Public records (required): one Link.',
			kind: 'placement',
			bullets: [
				'[Make a public records request](https://sanfrancisco.nextrequest.com/requests/new)'
			]
		}
	],
	partnerAgencies: [
		{
			title: 'Environmental Health',
			url: 'https://www.sf.gov/departments--department-public-health--environmental-health'
		}
	]
};
