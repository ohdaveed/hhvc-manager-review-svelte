export const mosquitoReport = {
	slug: 'sf.gov/report-mosquitoes-or-standing-water',
	type: 'Transaction',
	title: 'Report mosquitoes or standing water',
	summary:
		'Report biting mosquitoes, or standing water where they breed, at a home, building, or public space.',
	primaryAgency: 'Healthy Housing and Vector Control',
	// Karl's Contact us block (get_help -> Phone number), in the order and wording
	// live SF.gov 311 report pages use (2026-11-26 page review). In the step text
	// it would push the 311 step past the three-sentence paragraph limit.
	contact: {
		phone: [
			'311',
			'415-701-2311 if you are outside of San Francisco',
			'Dial 711 for relay service if you are deaf, hard of hearing, or have a speech disability'
		]
	},
	reading: 'Grade 6',
	editorNote:
		'Report regroup (Decided, Nov 24, 2026), built 2026-11-25. New page, one of the 9 condition pages: HHVC finds water sources and treats them, so mosquitoes get their own Transaction. The dead-bird West Nile referral moves here from the insects page, and Mosquito Control Program now links here instead of holding its own report section. Things to know follows the Decided order: item 1 is what HHVC checks, item 2 is access. The old insects page was rebuilt as "Report cockroaches or other insects" without its mosquito content (2026-11-25). Decided: move this page up in the Topic and Agency lists during mosquito season. Shared report text lives on What happens after you report and Tenant rights.',
	whatToKnow: {
		thingsToKnow: [
			{
				label: 'What we check',
				text: 'We look for water sources on private property, if the owner or resident lets us in, and in public spaces. We also check public catch basins near your report for mosquito larvae. It may take us a few weekdays to get back to you.'
			},
			{
				label: 'An inspector may ask to come in',
				text: 'To find the water source, an inspector may need to enter a yard or property. Include a phone number or email so we can arrange access.'
			}
		]
	},
	sections: [
		{
			heading: 'What to do',
			karl: 'Karl: what_to_do StreamField. Each step below = one Section block (section_title + section_specifics). Step order is the one all 9 report pages share (2026-12-13): any step this condition needs first, then "Gather your details", then "Start your report" with the 311 button last. This page needs no step before Gather your details. The dead-bird referral, which goes to the State rather than 311, was the last step, after the 311 button; on 2026-12-13 it became an accordion in Special cases, where live sf.gov report pages put referrals to other services.',
			kind: 'body',
			steps: [
				{
					title: 'Gather your details',
					text: [
						'If you rent, tell your landlord in writing first and give them 3 days to fix it, unless the problem is urgent. Have these details ready when you report. Only share what applies to your situation:'
					],
					bullets: [
						'**What you saw:** Biting mosquitoes, or small wriggling larvae in water.',
						'**Where the water is:** Buckets, planters, saucers, clogged gutters, fountains, pools, or a street catch basin.',
						'**The address:** Where the water is, and whether it is on private property or in a public space.',
						'**Access:** Who can let an inspector into the yard or property, if you know.',
						'**Your contact info:** Leave a phone number or email if you want an inspector to contact you.'
					],
					callout: {
						karl: 'Callout block inside the "Gather your details" Section specifics: single rich text field, no separate title. Text: the one confidentiality sentence (Decided: the same on every page, once per page) plus the photo note.',
						text: 'We never share your name or contact information. You do not need to send photos.',
						title: false
					},
					karl: 'what_to_do -> Section. Section title: "Gather your details". Section specifics: Text block (intro sentence + bulleted checklist) + Callout block below.'
				},
				{
					title: 'Start your report',
					text: [
						'Use 311 to report mosquitoes or standing water to the City. The [Health Code](https://codelibrary.amlegal.com/codes/san_francisco/latest/sf_health/0-0-0-1890) requires property owners to remove places where mosquitoes breed.'
					],
					button: 'Report through 311',
					buttonUrl:
						'https://sanfrancisco.form.us.empro.verintcloudservices.com/form/auto/cs_residential_building',
					karl: 'what_to_do -> Section. Section title: "Start your report". Section specifics: Text block (this paragraph) + Button link block ("Report through 311", URL: the 311 residential building online form, https://sanfrancisco.form.us.empro.verintcloudservices.com/form/auto/cs_residential_building, set by David on 2026-12-20; until then it went to the 311 online services page, https://www.sf.gov/topics--311-online-services). The 311 phone lines are not repeated in this step: the Contact us block carries them, and "Other ways to report" is an accordion in Special cases (2026-12-13). The one-line SRO note every report page carried was removed on 2026-11-26 (owner). The Article 11 line was folded in on 2026-11-26 from the retired "What the Health Code requires" custom section (HHVC content standards Ch. 8.7.1-8.7.2), and the who-can-report line was dropped: What happens after you report owns it.'
				}
			]
		},
		{
			heading: 'While you wait: tips to help with the problem',
			karl: 'Maps to supporting_information (Accordions), collapsed by default as the real accordion renders. Contents: one Text block (tips). The response-time lead paragraph moved to the first Things to know item on 2026-12-13, because every reader needs it and a collapsed accordion hides it. Cut on 2026-11-26 (page review, as on Report rats or mice) to the tips a resident can act on now. The UC IPM link moved to More mosquito resources on Mosquito Control Program; the CDC link is on Free mosquito education workshop.',
			kind: 'body',
			component: 'supporting',
			bullets: [
				'**Dump standing water:** Empty buckets, planters, saucers, and toys at least once a week.',
				'**Clear gutters:** Clogged gutters hold water where mosquitoes breed.',
				'**Fix screens:** Repair holes in window and door screens.'
			]
		},
		{
			heading: 'See a dead bird? Report it to the State',
			karl: 'Maps to supporting_information (Accordions), which Karl heads "Special cases" by default. Contents: one Text block (the referral paragraph + a rich-text link to the State WNV reporting site, External link). Moved here from the insects page (Decided). Until 2026-12-13 it was a What to do step after the 311 button, with a second Button link block; it became an accordion so the 311 button is the last action and the page\'s one button (Help Center: no more than one button on a page, the others as links).',
			kind: 'body',
			component: 'supporting',
			paragraphs: [
				'Dead birds help track West Nile virus. The State West Nile virus program collects these reports, not 311.',
				'[Report a dead bird](https://westnile.ca.gov/report)'
			]
		},
		{
			heading: 'Other ways to report',
			karl: 'Maps to supporting_information (Accordions), which Karl heads "Special cases" by default (special_cases left blank). That is where live sf.gov 311 report pages put "Other ways to report" (checked 2026-12-13 on sf.gov/report-health-nuisance-or-hazards). Contents: one Text block (the mobile app lines, with the Android and iOS store links the live page uses; the bold "Use our Mobile App" label was dropped because the accordion heading already names the block, and three one-line paragraphs read as a list). Moved here on 2026-12-13 from the `after` lines of the step with the 311 button; the "Call 311 to make a report" lines were dropped rather than moved, because the Contact us block already carries all three phone lines.',
			kind: 'body',
			component: 'supporting',
			paragraphs: [
				'Download our mobile app to report a problem and track your request. Available on [Android](https://play.google.com/store/apps/details?id=org.sfgov.sf311) or [iOS](https://apps.apple.com/us/app/sf311/id666635420).',
				'[Learn more about the SF311 mobile app](https://www.sf.gov/sf311-mobile-app)'
			]
		},
		{
			heading: 'Related pages',
			karl: 'Maps to the related panel: repeatable field "Page *" with a "Choose a page" button. 5 cards below = 5 related "Page" entries, in the order all 9 report pages share (2026-12-13): What happens after you report, Tenant rights (added 2026-12-13), What HHVC can inspect, then the program and education pages for this condition. All internal SF.gov pages — Karl Related is a page chooser and cannot hold external links.',
			kind: 'placement',
			cardClass: 'title-only',
			cards: [
				{
					title: 'What happens after you report a housing or pest problem',
					target: 'afterReport'
				},
				{
					title: 'Tenant rights when reporting housing conditions',
					target: 'tenantRights'
				},
				{
					title: 'Learn what Healthy Housing and Vector Control can inspect',
					target: 'scopeInfo'
				},
				{
					title: 'Mosquito Control Program',
					target: 'mosquitoControl'
				},
				{
					title: 'Free mosquito education workshop for youth',
					target: 'mosquitoWorkshop'
				}
			]
		}
	],
	partnerAgencies: [
		{
			title: '311 Customer Service Center',
			url: 'https://www.sf.gov/departments--311-customer-service-center'
		},
		{
			title: 'Environmental Health',
			url: 'https://www.sf.gov/departments--department-public-health--environmental-health'
		}
	],
	seoTitle: 'Report mosquitoes or standing water | SF.gov',
	metaDescription:
		'Report biting mosquitoes or standing water where they breed in San Francisco. Report dead birds to the State.'
};
