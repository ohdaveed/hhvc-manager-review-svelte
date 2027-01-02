export const sewageReport = {
	slug: 'sf.gov/report-sewage-leak-or-backup',
	type: 'Transaction',
	title: 'Report a sewage leak or backup',
	summary: 'Report sewage from a drain, toilet, or pipe in a building, yard, or shared area.',
	primaryAgency: 'Healthy Housing and Vector Control',
	contact: {
		phone: [
			'311 (Report sewage)',
			'415-252-3800 (Healthy Housing and Vector Control: Questions about our program or an open case)'
		]
	},
	reading: 'Grade 6',
	editorNote:
		"COPIED FROM KARL 2026-12-30. The copy on this page is the unpublished Karl draft, page 112265, revision 1081250 (api.sf.gov/admin/pages/112265/edit/, address there: report-sewage-leak-or-backup). The slug here is unchanged so saved decisions and edits stay attached. NOTES FROM BEFORE THE COPY, which may describe wording no longer here: Report regroup (Decided, Nov 24, 2026), built 2026-11-25. New page, one of the 9 condition pages. Content is the Decided \"Sewage page\" record: sewage from a drain, toilet, cleanout or pipe, inside or outside a building, including yards and shared areas; HHVC responds within 48 hours of the complaint, so the page says to report right away; the owner hires a plumber and HHVC confirms the sewage is removed and the area sanitized; a leaking pipe with no sewage goes to DBI. The 48-to-72-hour correction window on What happens after you report is the owner's deadline, not HHVC's response time. ANSWERED 2027-01-01 from SFPUC's sewer lateral page, and now under Who fixes the sewer pipe: the owner maintains the pipe from the building to the City sewer, and SFPUC inspects the part past the curb when the owner calls 311. No Article 11 line: the plain-language guide in this mockup cites no sewage section, so none is quoted rather than guessing one.",
	whatToKnow: {
		thingsToKnow: [
			{
				label: 'Stay away from sewage',
				text: 'Keep children and pets away too. Do not use the sink, toilet, or drain that is backing up. Do not step in water near outlets or plugged-in appliances.'
			},
			{
				label: 'How fast we act',
				text: 'We try to contact you or visit the site within 48 hours of getting your report.'
			}
		]
	},
	sections: [
		{
			heading: 'What to do',
			karl: 'what_to_do StreamField. Each step below is one Section block (section_title + section_specifics).',
			kind: 'body',
			steps: [
				{
					title: 'Call 311 right away',
					karl: 'what_to_do -> Section. Section title: "Call 311 right away". Section specifics holds the text, callout and button below as separate blocks.',
					text: [
						'Call 311 any time, day or night. You can get help in over 160 languages. The online form does not list sewage.',
						'Outside San Francisco, call 415-701-2311. For TTY, dial 711.',
						'For sewage on a street, use a different page. [Report flooding, water leaks, sewer backup, or odor issues](https://www.sf.gov/report-flooding-water-leaks-sewer-backup-or-odor-issues)',
						'For a leak with no sewage, use a different page. [Report a building concern to the Department of Building Inspection](https://www.sf.gov/report-residential-building-concern)'
					],
					callout: {
						text: '**If you rent,** do not wait for your landlord. Report sewage right away, and tell your landlord too.'
					}
				},
				{
					title: 'Tell 311 what you see',
					karl: 'what_to_do -> Section. Section title: "Tell 311 what you see". Section specifics holds the text, callout and button below as separate blocks.',
					text: ['Share what you can. You do not need every answer.'],
					bullets: [
						'**Address:** Include the unit number.',
						'**Where it is:** Inside, in a yard, or in a shared area.',
						'**Where it comes from:** A drain, toilet, cleanout, or pipe, if you know.',
						'**When:** When it started, and if it is still flowing.',
						'**Access:** How an inspector can get in.',
						'**Your phone number or email:** So we can reach you quickly. This is optional.',
						'**Your privacy:** You can report without giving your name. If you do, we cannot follow up with you. If you share your name, email, or phone number, we keep it private as much as the law allows.'
					]
				},
				{
					title: 'Keep your service request number',
					karl: 'what_to_do -> Section. Section title: "Keep your service request number". Section specifics holds the text, callout and button below as separate blocks.',
					text: [
						'Use it to [track your report online](https://www.sf.gov/track-your-311-cases), or call 311.',
						'If we find a violation, we send a notice to the people who must fix it. The owner has 48 hours to fix the problem after we issue the notice. Then we check that the sewage is gone and the area is clean and sanitized.',
						'[What happens after you report a housing or pest problem](afterReport)'
					]
				}
			]
		},
		{
			heading: 'If you touch sewage',
			karl: 'Maps to supporting_information (Accordions), one Accordion item: Title = this heading, Text = the copy below.',
			kind: 'body',
			component: 'supporting',
			paragraphs: [
				'Wash your hands and skin well with soap and water. Get medical care if you feel sick or have a cut that touched sewage.'
			]
		},
		{
			heading: 'If you need to clean up a small amount',
			karl: 'Maps to supporting_information (Accordions), one Accordion item: Title = this heading, Text = the copy below.',
			kind: 'body',
			component: 'supporting',
			bullets: [
				'Wear rubber gloves, rubber boots, and goggles. Cover any cuts with a waterproof bandage.',
				'Keep children and pets out until you finish.',
				'Throw out things you cannot wash and dry quickly, like rugs, pillows, and books.',
				'Clean floors, sinks, and other hard surfaces with hot water and dish or laundry soap. If you use bleach, open the windows. Never mix bleach with other cleaners.',
				'Wash your hands with soap and water. Wash your clothes in hot water, apart from other laundry.'
			],
			ordered: true,
			after: [
				'For a large amount, the owner should hire a professional.',
				'Sources: [CDC: Clean up safely after a natural disaster](https://www.cdc.gov/natural-disasters/psa-toolkit/clean-up-safely-after-a-natural-disaster.html) and [CDC: Guidelines for cleaning safely after a disaster](https://www.cdc.gov/natural-disasters/safety/index.html)'
			]
		},
		{
			heading: 'Who fixes the sewer pipe',
			karl: 'Maps to supporting_information (Accordions), one Accordion item: Title = this heading, Text = the copy below.',
			kind: 'body',
			component: 'supporting',
			paragraphs: [
				'The owner must maintain the pipe from the building to the City sewer under the street.'
			],
			bullets: [
				'**If sewage backs up inside:** The owner should hire a licensed plumber to find the problem.',
				'**If the plumber finds damage between the curb and the City sewer:** The owner should call 311. The San Francisco Public Utilities Commission (SFPUC) will inspect the pipe. In most cases, it makes the repair at no extra cost.',
				'**To help prevent backups:** Flush only toilet paper and human waste. Do not pour grease or oil down the drain.'
			],
			after: [
				'Source: [SFPUC: Sewer laterals](https://www.sfpuc.gov/learning/emergency-preparedness/sewer-laterals)'
			]
		},
		{
			heading: 'Related pages',
			karl: 'Maps to the related panel: repeatable field "Page *" with a page chooser. Karl publishes only the linked page title.',
			kind: 'placement',
			cardClass: 'title-only',
			cards: [
				{
					title: 'What happens after you report a housing or pest problem',
					target: 'afterReport'
				},
				{
					title: 'Property owner responsibilities',
					target: 'ownerHub'
				},
				{
					title: 'Tenant rights when reporting housing conditions',
					target: 'tenantRights'
				},
				{
					title: 'Correct a violation and close your case',
					target: 'stepCorrectViolation'
				}
			]
		}
	],
	partnerAgencies: [
		{
			title: '311 Customer Service Center',
			url: 'https://www.sf.gov/departments--311-customer-service-center'
		}
	],
	seoTitle: 'Report a sewage leak or backup | SF.gov',
	metaDescription:
		'Report sewage from a drain, toilet, or pipe in San Francisco. We try to contact you or visit within 48 hours.'
};
