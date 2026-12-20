export const healthyHousingTopic = {
	slug: 'sf.gov/topics--healthy-housing-conditions',
	type: 'Topic',
	title: 'Healthy housing conditions',
	summary:
		'Report pests, mold, or garbage, look up building records, and find help keeping your home safe.',
	reading: 'Grade 6',
	editorNote:
		"New Topic-type page mock, verified against the real, currently-live sf.gov/topics--healthy-housing-conditions — a Topic page that sits exactly where HHVC's own program belongs in SF.gov's real information architecture, one level above where this mockup's Agency page (hhvcAgency) sits. Field mapping confirmed against docs/wagtail-content-mapping.md's \"Verified against the real Karl 'Topic' add-page form\" section (2026-07-05) plus this live re-check (2026-08-12). Every card below targets a page this mockup already has — no invented pages. The live page's own 'Lead poisoning issues'/asbestos content has no equivalent anywhere in this mockup and sits outside HHVC's established Article 11 scope (CLAUDE.md's banned-terms list), so it is not reproduced; the second Services sub-group below (\"Look up records\") substitutes this mockup's own records Resource Collection in its place. Mockup fields with no equivalent here, matching every other page type's own documented gaps: Primary agency, Set top-level?, Child topics, Timeline (no other Topic pages exist in this mockup to nest under or list as children). MERGED 2026-11-25 (Topic merge, Decided Nov 24, 2026): the Healthy housing and pest resources and Look up building records Resource Collections fold into this page and are retired. Every page and outside document they linked is listed here, under the Topic tab's suggested structure with the reports grouped as Pests and Sanitation; their intro paragraphs have no Topic field to go into. The Agency page card is dropped: the Topic tab notes an Agency page isn't a service. Live on sf.gov this page is titled 'Healthy housing and vector control'; the mockup title is unchanged. RESTRUCTURED 2026-12-13 (consistency audit): Services blocks now hold only Transaction and Step by step pages, as the Help Center's Topic guidance says; the Information, Resource Collection and Report links they held moved to the new Resources block \"More for owners and tenants\". The 11-link \"Guides and forms\" block was split by subheading into three Resources blocks.",
	sections: [
		{
			heading: 'Report a housing health issue',
			karl: "Maps to Topic's repeatable Spotlight block (Spotlight title = this heading, Spotlight description = the paragraph below, nested Button link = the button). Confirmed live: the real page's own Spotlight here links out to sf.gov/report-health-nuisance-or-hazards (a general citywide report path this mockup has no equivalent of); this mockup instead targets its own closest real analog, the rats/mice report Transaction.",
			kind: 'body',
			component: 'spotlight',
			paragraphs: [
				'Contact 311 to report healthy housing issues at homes, businesses, or other buildings.'
			],
			button: 'Start a report',
			buttonTarget: 'rodentsReport'
		},
		// Topic merge (Decided, Nov 24, 2026): the Healthy housing and pest
		// resources and Look up building records Resource Collections fold into
		// this page and are retired. Sections follow the Topic tab's suggested
		// structure, with the report pages grouped as Pests and Sanitation. Each
		// block is a Services or Resources block: Title + a Links list of SF.gov
		// pages or external links (docs/karl-export-field-map.md, Topic).
		{
			heading: 'Report pests',
			fieldKey: 'general-housing-issues',
			karl: 'Maps to a Services block (Title = this heading, Links = the cards). The Pests half of the report group (Decided): the 5 pest condition pages (report regroup, completed 2026-11-25), then the Step by step as the overview. Decided: move the mosquito page up during mosquito season. The Step by step guide (Report a pest problem, start to finish) moved to Learn more on 2026-11-26 (page review): it explains the process, it is not a report form.',
			kind: 'body',
			component: 'services',
			cardClass: 'inherits',
			cards: [
				{ title: 'Report rats or mice', target: 'rodentsReport' },
				{ title: 'Report bed bugs', target: 'bedBugReport' },
				{ title: 'Report cockroaches or other insects', target: 'insectsReport' },
				{ title: 'Report mosquitoes or standing water', target: 'mosquitoReport' },
				{ title: 'Report pigeon droppings, nesting, or feeding', target: 'pigeonReport' }
			]
		},
		{
			heading: 'Report sanitation problems',
			karl: "Maps to a Services block. The Sanitation half of the report group (Decided): the 4 sanitation condition pages (report regroup, completed 2026-11-25). Animal waste is first because it is one of HHVC's largest complaint areas (Decided).",
			kind: 'body',
			component: 'services',
			cardClass: 'inherits',
			cards: [
				{ title: 'Report animal waste on a property', target: 'animalWasteReport' },
				{ title: 'Report a sewage leak or backup', target: 'sewageReport' },
				{ title: 'Report mold', target: 'moldReport' },
				{ title: 'Report garbage, clutter, or overgrown plants', target: 'garbageReport' }
			]
		},
		{
			heading: 'If you got a notice',
			karl: 'Maps to a Services block. Topic tab, suggested structure item 2. Services is for Transaction and Step by step pages only (Help Center, Topic: "you can also manually add a transaction or step by step page under the heading Services"), so the tenant Information page that sat here moved to the Resources block "More for owners and tenants" on 2026-12-13.',
			kind: 'body',
			component: 'services',
			cardClass: 'inherits',
			cards: [
				{ title: 'Correct a violation and close your case', target: 'stepCorrectViolation' },
				{ title: 'Question a Notice of Violation', target: 'appealNotice' },
				{ title: 'Pay a Healthy Housing citation', target: 'payCitation' }
			]
		},
		{
			heading: 'For property owners',
			karl: 'Maps to a Services block. Topic tab, suggested structure item 3. Only the fee Transaction stays here: Services is for Transaction and Step by step pages only, so the owner Resource Collection and the two owner Information pages moved to the Resources block "More for owners and tenants" on 2026-12-13. One link is below the 3 to 5 the page keeps to elsewhere; it is the only owner service in the corpus.',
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
			karl: 'Maps to a Services block. Holds what the retired Look up building records Resource Collection listed: the three lookup Transactions and the public records request. Its annual fee link is under For property owners. The annual summary (a Report page) joined from Learn more on 2026-11-26 and moved on 2026-12-13 to the Resources block "More for owners and tenants": Services is for Transaction and Step by step pages only.',
			kind: 'body',
			component: 'services',
			cardClass: 'inherits',
			cards: [
				{ title: 'Find complaints and inspection records', target: 'findRecords' },
				{ title: 'Find residential hotel and shelter records', target: 'findHotelRecords' },
				{
					title: 'Find your Healthy Housing inspector by neighborhood',
					target: 'inspectorLookup'
				},
				{ title: 'Make a public records request', target: 'publicRecords' }
			]
		},
		{
			heading: 'More for owners and tenants',
			karl: 'Maps to a Resources block (Title = this heading, Links = the cards). Added 2026-12-13: the Help Center keeps Services for Transaction and Step by step pages ("you can also manually add a transaction or step by step page under the heading Services"), and these five are other types, so they left the Services blocks above. From If you got a notice: the tenant Information page. From For property owners: the owner Resource Collection and the two owner Information pages. From Look up records: the annual summary Report. Their link titles are unchanged.',
			kind: 'body',
			component: 'resources',
			cardClass: 'inherits',
			cards: [
				{
					title: 'What tenants need to do after a Notice of Violation',
					target: 'tenantNoticeSteps'
				},
				{ title: 'Property owner responsibilities', target: 'ownerHub' },
				{ title: 'Housing health rules for property owners', target: 'article11Compliance' },
				{
					title: 'Integrated pest management for property owners and managers',
					target: 'ownerGuidance'
				},
				{ title: 'Healthy Housing inspections: annual summary', target: 'inspectionsAnnual' }
			]
		},
		{
			heading: 'Learn more',
			fieldKey: 'guidance-and-resources',
			karl: 'Maps to a Resources block. Topic tab, suggested structure item 5: the pages that explain how reporting works. Cut from 10 cards to 5 on 2026-11-26 (page review), because SF.gov keeps a list to 3 to 5 items: the programs and workshops moved to their own block below, the annual summary to Look up records, and Guides in other languages to Guides and forms. The Step by step guide joined from Report pests.',
			kind: 'body',
			component: 'resources',
			cardClass: 'inherits',
			cards: [
				{ title: 'Learn what Healthy Housing and Vector Control can inspect', target: 'scopeInfo' },
				{ title: 'Report a pest problem, start to finish', target: 'stepPestReport' },
				{ title: 'What happens after you report a housing or pest problem', target: 'afterReport' },
				{ title: 'Tenant rights when reporting housing conditions', target: 'tenantRights' },
				{
					title: 'San Francisco Health Code housing rules in plain language',
					target: 'article11Guide'
				}
			]
		},
		{
			heading: 'Programs and workshops',
			karl: 'Maps to a Resources block (Title = this heading, Links = the cards). Split out of Learn more on 2026-11-26 (page review): the two programs and two free workshops are things to join, not explanations. The workshop Campaigns used to sit in their own Related section; Topic has no `related` field (U5).',
			kind: 'body',
			component: 'resources',
			cardClass: 'inherits',
			cards: [
				{ title: 'Mosquito Control Program', target: 'mosquitoControl' },
				{ title: 'Rat-free blocks', target: 'ratFreeBlocks' },
				{ title: 'Free mosquito education workshop for youth', target: 'mosquitoWorkshop' },
				{
					title: 'Free integrated pest management workshop for residents',
					target: 'ipmEducation'
				}
			]
		},
		{
			heading: 'Prevent pests and mold at home',
			karl: 'Maps to a Resources block (Title = this heading, Links = the cards). The five community-education Information pages ported from HHVC_manager_review_current_tool_package, where they sit in the Healthy housing and pest resources collection this repo retired into the Topic. Placed after Learn more so prevention guidance follows the reporting and help routes.',
			kind: 'body',
			component: 'resources',
			cardClass: 'inherits',
			cards: [
				{
					title: 'Bed bugs: prevent them, find them, and get ready for treatment',
					target: 'bedBugsInfo'
				},
				{ title: 'Keep rats and mice out of your home', target: 'rodentsPrevention' },
				{
					title: 'Get rid of cockroaches without heavy pesticides',
					target: 'cockroachesPrevention'
				},
				{ title: 'Reduce moisture and mold in your home', target: 'reduceMoisture' },
				{
					title: 'What to expect when your building is treated for pests',
					target: 'pestTreatmentInfo'
				}
			]
		},
		{
			heading: 'Guides for residents',
			// Pinned: this block kept the first two links of the old "Guides and
			// forms" block, so keeping its key keeps their field ids.
			fieldKey: 'guides-and-forms',
			karl: 'Maps to a Resources block (Title = this heading, Links = the cards). Split on 2026-12-13 out of "Guides and forms", which had 11 links against the 3 to 5 this page keeps to. No link there repeated another block on this page, so none was dropped; the block was split by subheading instead (a Resources block has its own Title), into this one, Videos, and Guides and forms for owners and pest control companies. Guides in other languages joined first on 2026-11-26 (page review), from Learn more. The api.sf.gov documents are Document Picker uploads in Karl; confirm the current file before publishing.',
			kind: 'body',
			component: 'resources',
			cardClass: 'inherits',
			cards: [
				{ title: 'Guides in other languages', target: 'languageGuides' },
				{
					title: 'Prepare your unit for bed bug treatment (PDF)',
					url: 'https://api.sf.gov/documents/23140/GuidelinesforUnitPreparation_dP56n7G.pdf',
					text: 'How tenants get a unit ready for bed bug treatment. Lists help with laundry and large items.'
				},
				{
					title: '15 Steps to a Healthy Home',
					url: 'https://api.sf.gov/documents/52246/16_Steps_to_a_Healthy_Home.html',
					text: 'Simple steps to keep pests and mold out of your home.'
				},
				{
					title: 'University of California pest resources for homes and buildings',
					url: 'https://ipm.ucanr.edu/home-and-landscape/',
					text: 'University of California guides to pests in homes and gardens. Learn ways to use fewer pesticides.'
				}
			]
		},
		{
			heading: 'Videos',
			karl: 'Maps to a Resources block of External links (Title = this heading, Links = the cards), split out of "Guides and forms" on 2026-12-13. The indoor air and safer cleaning videos joined on 2026-12-12 from the retiring resource collection, which titles them "Improving indoor air quality" and "Identifying cleaning and disinfecting products". Both are SF Environment videos, not SFDPH: "San Francisco Healthy Homes: Simple Actions Make a Difference" (June 2020; chapters cover asthma, pests, mold, toxic cleaners and how to dispose of them) and "Safer Cleaning and Disinfection for a Healthy Home Presentation" (April 2021, 13:58; written during COVID-19, so confirm HHVC still wants it). They are External links, not Document Picker uploads.',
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
			karl: 'Maps to a Resources block (Title = this heading, Links = the cards), split out of "Guides and forms" on 2026-12-13. The api.sf.gov documents are Document Picker uploads in Karl; confirm the current file before publishing. The reporting form instructions (api.sf.gov document 23713) joined on 2026-12-12 beside the form they explain. CONFIRM WITH HHVC before publishing: it is a 2012 letter announcing the requirement (Health Code Article 11, §621(f)) from January 2013, its census-tract lookup link (factfinder2.census.gov) no longer works, its Director\'s Rules link redirects to the DPH department page, and it names two staff contacts. An updated version would serve better. The fee schedule (api.sf.gov document 17453) is the FY 2025–26 file (its pages read "FY 25-26" and "Revised 9/12/2025", checked 2026-12-13), and the card says so; it carries the same title as the Fee schedule card on Property owner responsibilities since 2026-12-13. That page holds the FY 2026–27 figures and waits for an FY 2026–27 URL; replace this link too when one exists.',
			kind: 'body',
			component: 'resources',
			cardClass: 'inherits',
			cards: [
				{
					title: 'Residential building owner-operator guidelines for vector control',
					url: 'https://api.sf.gov/documents/52936/R_Residential_Bldg_Owner-Operator_Guidelines_for_Vector_Control_2026_0SYmmSc.html',
					text: 'Pest control steps for building owners and managers. Covers bed bugs, rats, mosquitoes, and pigeons.'
				},
				{
					title: 'Pest control reporting form (XLS)',
					url: 'https://api.sf.gov/documents/23712/PCOReportingForm_2.xls',
					text: 'For pest control companies. Report the units you treated for bed bugs each month.'
				},
				{
					title: 'Instructions for the pest control reporting form (PDF)',
					url: 'https://api.sf.gov/documents/23713/PCOInstructions_2xVkMRj.pdf',
					text: 'For pest control companies. What to put in the monthly bed bug report and why the City asks for it.'
				},
				{
					title: 'SFDPH Environmental Health Branch fee schedule (PDF)',
					url: 'https://api.sf.gov/documents/17453/Website_Fees_FY25-26_fgM2WjX.pdf',
					text: 'Environmental Health fees for permits, licenses, and inspections. Rates apply from July 1, 2025 to June 30, 2026. Check for a newer one before you use it.'
				}
			]
		}
	],
	// Karl's Partner agencies field — the exact pairing confirmed live on the
	// real sf.gov/topics--healthy-housing-conditions page itself.
	partnerAgencies: [
		{
			title: 'Department of Public Health',
			url: 'https://www.sf.gov/departments--department-public-health'
		},
		{
			title: 'Environmental Health',
			url: 'https://www.sf.gov/departments--department-public-health--environmental-health'
		}
	],
	seoTitle: 'Healthy housing conditions | SF.gov',
	metaDescription:
		'Report housing health problems in San Francisco, look up records, and find guides to prevent pests and mold.'
};
