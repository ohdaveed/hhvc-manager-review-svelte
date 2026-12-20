export const garbageReport = {
	slug: 'sf.gov/report-garbage-clutter-or-overgrown-plants',
	type: 'Transaction',
	title: 'Report garbage, clutter, or overgrown plants',
	summary:
		'Report garbage, clutter, stored items, or overgrown plants that draw pests to a home or yard.',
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
		'Report regroup (Decided, Nov 24, 2026), built 2026-11-25. New page, one of the 9 condition pages. Scope is the Decided one: garbage, excessive materials and overgrown vegetation, with links to Adult Protective Services and the Fire Marshal, phrased as offers of help rather than threats of enforcement. Both link targets were checked live on 2026-11-25: the APS page answers 200, and the fire safety page redirects to the Fire Department\'s own report form. Text is carried from "Report garbage, mold, and overgrown vegetation", which was retired once pigeons and animal waste got their own pages (2026-11-25). Shared report text lives on What happens after you report and Tenant rights.',
	whatToKnow: {
		thingsToKnow: [
			{
				label: 'How fast we respond',
				text: 'It may take us a few weekdays to get back to you.'
			},
			{
				label: 'If someone may need support',
				text: 'Adult Protective Services can help an older or dependent adult who is living with a lot of stored items. [Get help from Adult Protective Services](https://www.sf.gov/recognize-and-get-help-for-elder-abuse-in-san-francisco).\n\nIf stored items block an exit or could start a fire, the Fire Marshal can help make the building safe. [Report a fire safety concern](https://www.sf.gov/report-fire-life-safety-issue).\n\nIf you or someone you know is struggling with hoarding, [find hoarding and cluttering support](https://www.sf.gov/information--information-hoarding-and-cluttering).'
			}
		]
	},
	sections: [
		{
			heading: 'What to do',
			karl: 'Karl: what_to_do StreamField. Each step below = one Section block (section_title + section_specifics). Step order is the one all 9 report pages share (2026-12-13): any step this condition needs first, then "Gather your details", then "Start your report" with the 311 button last. This page needs no step before Gather your details.',
			kind: 'body',
			steps: [
				{
					title: 'Gather your details',
					text: [
						'If you rent, tell your landlord in writing first and give them 3 days to fix it, unless the problem is urgent. Have these details ready when you report. Only share what applies to your situation:'
					],
					bullets: [
						'**What you saw:** Garbage, debris, clutter, stored items, overgrown plants and brush, or poison oak.',
						'**Where it is:** The address or location, and whether it is inside, outside, or in a shared area.',
						'**When it started:** How long it has been happening.',
						'**Other issues:** Whether you saw rats, mice, or other pests nearby.',
						'**Your contact info:** Leave a phone number or email if you want an inspector to contact you.'
					],
					callout: {
						karl: 'Callout block inside the "Gather your details" Section specifics: single rich text field, no separate title. Text: the one confidentiality sentence (Decided: the same on every page, once per page) plus the photo note. The old page\'s "Reporter identities are only shared with the City Attorney\'s Office" line is not carried (Decided).',
						text: 'We never share your name or contact information. You do not need to send photos.',
						title: false
					},
					karl: 'what_to_do -> Section. Section title: "Gather your details". Section specifics: Text block (intro sentence + bulleted checklist) + Callout block below. The checklist took the bold lead-ins the other report pages use on 2026-12-13 (What you saw, Where it is, When it started, Other issues, Your contact info); the address and inside-or-outside lines became one Where it is item.'
				},
				{
					title: 'Start your report',
					text: [
						'Use 311 to report garbage, clutter, or overgrown plants to the City. The [Health Code](https://codelibrary.amlegal.com/codes/san_francisco/latest/sf_health/0-0-0-1890) requires property owners to keep trash, filth, and overgrown plants from building up. Build-up that shelters pests or creates a health hazard is a violation.',
						'Poison oak is a noxious plant. When it is reported on private property, we require the property owner to remove it. If you see poison oak on public property, report it to Public Works.'
					],
					button: 'Report through 311',
					buttonUrl:
						'https://sanfrancisco.form.us.empro.verintcloudservices.com/form/auto/cs_residential_building',
					karl: 'what_to_do -> Section. Section title: "Start your report". Section specifics: Text block (these two paragraphs; the poison oak one was added on 2026-11-26 from HHVC: owners must remove reported poison oak, and Public Works takes it on public property) + Button link block ("Report through 311", URL: the 311 residential building online form, https://sanfrancisco.form.us.empro.verintcloudservices.com/form/auto/cs_residential_building, set by David on 2026-12-20; until then it went to the 311 online services page, https://www.sf.gov/topics--311-online-services). The 311 phone lines are not repeated in this step: the Contact us block carries them, and "Other ways to report" is an accordion in Special cases (2026-12-13). The one-line SRO note every report page carried was removed on 2026-11-26 (owner). The Article 11 line was folded in on 2026-11-26 from the retired "What the Health Code requires" custom section (HHVC content standards Ch. 8.7.1-8.7.2), and the who-can-report line was dropped: What happens after you report owns it.'
				}
			]
		},
		{
			heading: 'While you wait: tips to help with the problem',
			karl: 'Maps to supporting_information (Accordions), collapsed by default as the real accordion renders. Contents: one Text block (tips). The response-time lead paragraph moved to Things to know on 2026-12-13, because every reader needs it and a collapsed accordion hides it. Cut on 2026-11-26 (page review, as on Report rats or mice) to the tips a resident can act on now. The NEHA link, a national reference with no step a resident can take, was dropped.',
			kind: 'body',
			component: 'supporting',
			bullets: [
				'**Contain garbage:** Bag garbage before you toss it, and keep bin lids fully closed.',
				'**Trim plants:** Cut back overgrown plants and brush, especially where they touch buildings or fences.',
				'**Store items off the ground:** Keep stored items on shelves or pallets so pests cannot hide under them.'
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
			karl: 'Maps to the related panel: repeatable field "Page *" with a "Choose a page" button. 4 cards below = 4 related "Page" entries, in the order all 9 report pages share (2026-12-13): What happens after you report, Tenant rights, What HHVC can inspect, then the sibling report. All internal SF.gov pages — Karl Related is a page chooser and cannot hold external links.',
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
					title: 'Report rats or mice',
					target: 'rodentsReport'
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
	seoTitle: 'Report garbage, clutter, or overgrown plants | SF.gov',
	metaDescription:
		'Report garbage, clutter, stored materials, or overgrown plants that draw pests to a San Francisco property.'
};
