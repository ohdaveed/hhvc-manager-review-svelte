export const healthyHousingTopic = {
	slug: 'sf.gov/topics--healthy-housing-conditions',
	type: 'Topic',
	title: 'Get help with pests, mold, or trash',
	summary: 'Report pests, mold, trash, or sewage in San Francisco, and learn how to prevent them.',
	reading: 'Grade 6',
	editorNote:
		"EDITED HERE 2026-12-31, not yet in Karl: 72 hours changed to 3 business days, per David Arrizon. COPIED FROM KARL 2026-12-29. The copy on this page is the unpublished Karl draft, page 97543, revision 1080444 (api.sf.gov/admin/pages/97543/edit/, address there: topic-get-help-with-pests-mold-or-trash). The slug here is unchanged so saved decisions and edits stay attached. NOTES FROM BEFORE THE COPY, which may describe wording no longer here: New Topic-type page mock, verified against the real, currently-live sf.gov/topics--healthy-housing-conditions — a Topic page that sits exactly where HHVC's own program belongs in SF.gov's real information architecture, one level above where this mockup's Agency page (hhvcAgency) sits. Field mapping confirmed against docs/wagtail-content-mapping.md's \"Verified against the real Karl 'Topic' add-page form\" section (2026-07-05) plus this live re-check (2026-08-12). Every card below targets a page this mockup already has — no invented pages. The live page's own 'Lead poisoning issues'/asbestos content has no equivalent anywhere in this mockup and sits outside HHVC's established Article 11 scope (CLAUDE.md's banned-terms list), so it is not reproduced; the second Services sub-group below (\"Look up records\") substitutes this mockup's own records Resource Collection in its place. Mockup fields with no equivalent here, matching every other page type's own documented gaps: Primary agency, Set top-level?, Child topics, Timeline (no other Topic pages exist in this mockup to nest under or list as children). MERGED 2026-11-25 (Topic merge, Decided Nov 24, 2026): the Healthy housing and pest resources and Look up building records Resource Collections fold into this page and are retired. Every page and outside document they linked is listed here, under the Topic tab's suggested structure with the reports grouped as Pests and Sanitation; their intro paragraphs have no Topic field to go into. The Agency page card is dropped: the Topic tab notes an Agency page isn't a service. Live on sf.gov this page is titled 'Healthy housing and vector control'; the mockup title is unchanged. RESTRUCTURED 2026-12-13 (consistency audit): Services blocks now hold only Transaction and Step by step pages, as the Help Center's Topic guidance says; the Information, Resource Collection and Report links they held moved to the new Resources block \"More for owners and tenants\". The 11-link \"Guides and forms\" block was split by subheading into three Resources blocks.",
	sections: [
		{
			heading: 'How we can help',
			karl: 'Maps to content_fields -> Content top: Title = this heading, Text = the copy below.',
			kind: 'body',
			component: 'content',
			paragraphs: [
				'Call 311 to report pests, mold, garbage, animal waste, or sewage in or around a building. You can also [report online through 311](https://www.sf.gov/topics--311-online-services). Outside San Francisco, call 415-701-2311. For relay service, dial 711. Free language help is available.',
				'If you rent, tell your landlord in writing first when you can. Give them 3 business days to respond. This is not a legal requirement. Report right away if:'
			],
			bullets: [
				'there is sewage',
				'someone was bitten by a rat or mouse',
				'rats or mice are near a baby or a person with a serious health condition'
			],
			after: [
				'We are the Healthy Housing and Vector Control program at the San Francisco Department of Public Health. We inspect apartments, residential hotels, shelters, and other property. If we find a violation, we tell the person responsible what to fix.',
				'The Department of Building Inspection handles leaks, and mold caused by a leak. [Report a residential building concern](https://www.sf.gov/report-residential-building-concern)'
			]
		},
		{
			heading: 'Report pests',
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
				}
			],
			fieldKey: 'general-housing-issues'
		},
		{
			heading: 'Report mold, sewage, or trash',
			karl: "Maps to a Services subsection: Title = this heading, links = the cards. Karl shows each linked page's own title and description.",
			kind: 'body',
			component: 'services',
			cardClass: 'inherits',
			cards: [
				{
					title: 'Report animal waste on a property',
					target: 'animalWasteReport'
				},
				{
					title: 'Report a sewage leak or backup',
					target: 'sewageReport'
				},
				{
					title: 'Report mold',
					target: 'moldReport'
				},
				{
					title: 'Report garbage, clutter, or overgrown plants',
					target: 'garbageReport'
				}
			]
		},
		{
			heading: 'After you report',
			karl: "Maps to a Services subsection: Title = this heading, links = the cards. Karl shows each linked page's own title and description.",
			kind: 'body',
			component: 'services',
			cardClass: 'inherits',
			cards: [
				{
					title: 'What happens after you report a housing or pest problem',
					target: 'afterReport'
				},
				{
					title: 'Tenant rights when reporting housing conditions',
					target: 'tenantRights'
				}
			]
		},
		{
			heading: 'If you got a notice',
			karl: "Maps to a Services subsection: Title = this heading, links = the cards. Karl shows each linked page's own title and description.",
			kind: 'body',
			component: 'services',
			cardClass: 'inherits',
			cards: [
				{
					title: 'Correct a violation and close your case',
					target: 'stepCorrectViolation'
				}
			]
		},
		{
			heading: 'For property owners',
			karl: "Maps to a Services subsection: Title = this heading, links = the cards. Karl shows each linked page's own title and description.",
			kind: 'body',
			component: 'services',
			cardClass: 'inherits',
			cards: [
				{
					title: 'Pay your annual Healthy Housing fee for apartment buildings',
					target: 'payFee'
				}
			]
		},
		{
			heading: 'Look up records',
			karl: "Maps to a Services subsection: Title = this heading, links = the cards. Karl shows each linked page's own title and description.",
			kind: 'body',
			component: 'services',
			cardClass: 'inherits',
			cards: [
				{
					title: 'Find complaints and inspection records',
					target: 'findRecords'
				},
				{
					title: 'Find hotel and shelter inspection records',
					target: 'findHotelRecords'
				},
				{
					title: 'Make a public records request',
					target: 'publicRecords'
				}
			]
		},
		{
			heading: 'Learn more',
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
			],
			fieldKey: 'guidance-and-resources'
		},
		{
			heading: 'Prevent pests and mold at home',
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
					title: 'Reduce moisture and mold in your home',
					target: 'reduceMoisture'
				},
				{
					title: 'What to expect when your building is treated for pests',
					target: 'pestTreatmentInfo'
				}
			]
		},
		{
			heading: 'More for owners and tenants',
			karl: "Maps to a Resources subsection: Title = this heading, links = the cards. Karl shows each linked page's own title and description.",
			kind: 'body',
			component: 'resources',
			cardClass: 'inherits',
			cards: [
				{
					title: 'Tenants: what to do after a Notice of Violation',
					target: 'tenantNoticeSteps'
				},
				{
					title: 'Property owner responsibilities',
					target: 'ownerHub'
				},
				{
					title: 'Fees and penalties for property owners',
					target: 'article11Compliance'
				},
				{
					title: 'Prevent pests in your building: a guide for owners and managers',
					target: 'ownerGuidance'
				}
			]
		},
		{
			heading: 'Programs and workshops',
			karl: "Maps to a Resources subsection: Title = this heading, links = the cards. Karl shows each linked page's own title and description.",
			kind: 'body',
			component: 'resources',
			cardClass: 'inherits',
			cards: [
				{
					title: 'Stop mosquitoes around your home',
					target: 'mosquitoControl'
				},
				{
					title: 'Free mosquito education workshop for youth',
					target: 'mosquitoWorkshop'
				},
				{
					title: 'Free pest prevention workshop for residents',
					target: 'ipmEducation'
				}
			]
		},
		{
			heading: 'Guides for residents',
			karl: "Maps to a Resources subsection: Title = this heading, links = the cards. Karl shows each linked page's own title and description.",
			kind: 'body',
			component: 'resources',
			cardClass: 'inherits',
			cards: [
				{
					title: 'Guides in other languages',
					target: 'languageGuides'
				},
				{
					title: 'Prepare your unit for bed bug treatment (PDF, 387 KB)',
					url: 'https://api.sf.gov/documents/23140/GuidelinesforUnitPreparation_dP56n7G.pdf',
					text: 'How tenants get a unit ready for bed bug treatment. Lists help with laundry and large items.'
				},
				{
					title: '16 Steps to a Healthy Home',
					url: 'https://api.sf.gov/documents/52246/16_Steps_to_a_Healthy_Home.html',
					text: 'Simple steps to keep pests and mold out of your home.'
				},
				{
					title: 'University of California pest resources for homes and buildings',
					url: 'https://ipm.ucanr.edu/home-and-landscape/',
					text: 'University of California guides to pests in homes and gardens. Learn ways to use fewer pesticides.'
				}
			],
			fieldKey: 'guides-and-forms'
		},
		{
			heading: 'Videos',
			karl: "Maps to a Resources subsection: Title = this heading, links = the cards. Karl shows each linked page's own title and description.",
			kind: 'body',
			component: 'resources',
			cardClass: 'inherits',
			cards: [
				{
					title: 'Watch a roach-prevention video',
					url: 'https://www.youtube.com/watch?v=S-aJzCk-rNQ',
					text: 'A 3-minute video with 5 daily steps to keep roaches away.'
				},
				{
					title: 'Watch a video on healthier indoor air',
					url: 'https://www.youtube.com/watch?v=1iZnnSlsYWw',
					text: 'SF Environment shows simple ways to keep pests, mold, and harsh chemicals out of the air at home.'
				},
				{
					title: 'Watch a video on safer cleaning products',
					url: 'https://www.youtube.com/watch?v=i6qNpr8mURA',
					text: 'A 14-minute SF Environment talk on how to choose safer cleaners and use disinfectants safely.'
				}
			]
		},
		{
			heading: 'Guides and forms for owners and pest control companies',
			karl: "Maps to a Resources subsection: Title = this heading, links = the cards. Karl shows each linked page's own title and description.",
			kind: 'body',
			component: 'resources',
			cardClass: 'inherits',
			cards: [
				{
					title: 'Pest control reporting form (XLS, 32 KB)',
					url: 'https://api.sf.gov/documents/23712/PCOReportingForm_2.xls',
					text: 'For pest control companies. Report the units you treated for bed bugs each month.'
				},
				{
					title: 'Instructions for the pest control reporting form (PDF, 99 KB)',
					url: 'https://api.sf.gov/documents/23713/PCOInstructions_2xVkMRj.pdf',
					text: 'For pest control companies. What to put in the monthly bed bug report and why the City asks for it.'
				},
				{
					title: 'SFDPH Environmental Health Branch fee schedule (PDF, 163 KB)',
					url: 'https://api.sf.gov/documents/62741/FY27_Environmental_Health_Fees_9-1-26.pdf',
					text: 'Environmental Health fees for permits, licenses, and inspections. Rates apply from July 1, 2026 to June 30, 2027.'
				}
			]
		}
	],
	metaDescription:
		'Report pests, mold, trash, or sewage in your home or building, and learn how we can help.'
};
