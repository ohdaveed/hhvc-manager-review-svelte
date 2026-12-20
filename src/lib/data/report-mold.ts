export const moldReport = {
	slug: 'sf.gov/report-mold',
	type: 'Transaction',
	title: 'Report mold',
	summary:
		'Report mold on a wall or ceiling from humidity, condensation, or a leak in a home or building.',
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
		'Report regroup (Decided, Nov 24, 2026), built 2026-11-25. New page, one of the 9 condition pages. Scope is the Decided one: visible mold, the 10 sq ft threshold, the moisture source, and a referral to DBI for leaks. C8 (decided Nov 24, 2026): the Department of Building Inspection handles mold caused by a leak, so the leak referral names DBI. Text is carried from the mold half of "Report garbage, mold, and overgrown vegetation", which was retired once all 9 condition pages existed (2026-11-25). That page stated the 10 sq ft rule three times; here it is stated once, in Things to know. The third-party test-kit line stays flagged unverified, as it was there.',
	whatToKnow: {
		thingsToKnow: [
			{
				label: 'When we can act',
				text: 'For mold on a wall or ceiling, we can act when the affected area totals at least 10 square feet. It may take us a few weekdays to get back to you.'
			},
			{
				label: 'Mold from a leak',
				text: 'The Department of Building Inspection handles mold caused by a leak from a pipe, roof, or window. We handle mold caused by humidity or condensation.'
			}
		]
	},
	sections: [
		{
			heading: 'What to do',
			karl: 'Karl: what_to_do StreamField. Each step below = one Section block (section_title + section_specifics). Step order is the one all 9 report pages share (2026-12-13): any step this condition needs first, then "Gather your details", then "Start your report" with the 311 button last. Here the first steps are Find the moisture source, because it decides who handles the report, and Tell the owner in writing.',
			kind: 'body',
			steps: [
				{
					title: 'Find the moisture source',
					text: [
						'Mold needs excess moisture to grow. Look for leaks from plumbing, roofs, or windows, and for condensation from humid indoor air.',
						'If a leak is causing the mold, [report the leak to the Department of Building Inspection](https://www.sf.gov/report-residential-building-concern) instead.'
					],
					karl: 'what_to_do -> Section. Section title: "Find the moisture source". Section specifics: one Text block (these 2 paragraphs; the second carries a rich-text link to the DBI residential building concern Transaction on sf.gov). The DBI referral is C8. It was a second Button link block until 2026-12-13, when it became a link so the 311 button is the page\'s one button (Help Center: no more than one button on a page, the others as links).'
				},
				{
					title: 'Tell the owner in writing',
					text: [
						'If you rent, tell the property owner or manager in writing as soon as you find the mold. Include the date, where the mold is, and where you think the moisture is coming from. Keep a copy of your message.',
						'Give them at least 3 days (72 hours) to start fixing it. If it is not fixed, report it to 311.'
					],
					karl: 'what_to_do -> Section. Section title: "Tell the owner in writing". Section specifics: one Text block. Mold-specific, so it stays here; the general landlord notice lives on Tenant rights (Decided shared-content rule). The Article 11 line folded in here on 2026-11-26 moved to Start your report on 2026-12-13, where all 9 report pages carry it.'
				},
				{
					title: 'Gather your details',
					text: [
						'Have these details ready before you start. Only share what applies to your situation:'
					],
					bullets: [
						'**What you saw:** Whether the mold is on a wall, ceiling, or somewhere else.',
						'**Where it is:** The address, and the room or shared area.',
						'**How big it is:** The size of the area, and whether it is spreading.',
						'**The moisture source:** What you think is causing the moisture.',
						'**The owner:** Whether you told the property owner or manager, if you rent.',
						'**Your contact info:** Leave a phone number or email if you want an inspector to contact you.',
						{
							text: 'Do not rely on a third-party mold test kit when you report. Describe the visible condition and moisture source instead.',
							unverified: true,
							unverifiedReason:
								'This instruction appears on the live draft "Report mold in my home" page but is not established by the available SFDPH mold source documents. Confirm it with HHVC before publication.'
						}
					],
					callout: {
						karl: 'Callout block inside the "Gather your details" Section specifics: single rich text field, no separate title. Text: the one confidentiality sentence (Decided: the same on every page, once per page) plus the photo note.',
						text: 'We never share your name or contact information. You do not need to send photos.',
						title: false
					},
					karl: 'what_to_do -> Section. Section title: "Gather your details". Section specifics: Text block (intro sentence + bulleted checklist) + Callout block below. The checklist took the bold lead-ins the other report pages use on 2026-12-13; the unverified test-kit line is an instruction rather than a detail to have ready, so it has none.'
				},
				{
					title: 'Start your report',
					text: [
						'Use 311 to report mold caused by humidity or condensation.',
						'The [Health Code](https://codelibrary.amlegal.com/codes/san_francisco/latest/sf_health/0-0-0-1890) lists visible mold inside a building as a public health nuisance. Fixing it means fixing the moisture source too.'
					],
					button: 'Report through 311',
					buttonUrl:
						'https://sanfrancisco.form.us.empro.verintcloudservices.com/form/auto/cs_residential_building',
					karl: 'what_to_do -> Section. Section title: "Start your report". Section specifics: Text block (these 2 paragraphs: the action, and the Article 11 line moved here from Tell the owner in writing on 2026-12-13) + Button link block ("Report through 311", URL: the 311 residential building online form, https://sanfrancisco.form.us.empro.verintcloudservices.com/form/auto/cs_residential_building, set by David on 2026-12-20; until then it went to the 311 online services page, https://www.sf.gov/topics--311-online-services). The 311 phone lines are not repeated in this step: the Contact us block carries them, and "Other ways to report" is an accordion in Special cases (2026-12-13). The one-line SRO note every report page carried was removed on 2026-11-26 (owner). The who-can-report line was dropped on 2026-11-26: What happens after you report owns it.'
				}
			]
		},
		{
			heading: 'While you wait: tips to help with the problem',
			karl: 'Maps to supporting_information (Accordions), collapsed by default as the real accordion renders. Contents: one Text block (tips). The response-time lead paragraph moved to the first Things to know item on 2026-12-13, because every reader needs it and a collapsed accordion hides it. Cut on 2026-11-26 (page review, as on Report rats or mice) to the tips a resident can act on now. The EPA and CDC links were dropped: Reduce moisture and mold in your home carries both.',
			kind: 'body',
			component: 'supporting',
			bullets: [
				'**Reduce indoor moisture:** Open windows or run fans in kitchens and bathrooms to slow mold growth.'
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
			karl: 'Maps to the related panel: repeatable field "Page *" with a "Choose a page" button. 4 cards below = 4 related "Page" entries, in the order all 9 report pages share (2026-12-13): What happens after you report, Tenant rights, What HHVC can inspect, then the community-education Information page for this condition. That last card (added 2026-11-26, appended so the earlier cards keep their `cards.N` field ids): it was reachable only from the Topic and the home page, so a reader who came to report had no route to prevention. All internal SF.gov pages — Karl Related is a page chooser and cannot hold external links.',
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
					title: 'Reduce moisture and mold in your home',
					target: 'reduceMoisture'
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
	seoTitle: 'Report mold | SF.gov',
	metaDescription:
		'Report mold from humidity or condensation in a San Francisco home, and find where to report a leak.'
};
