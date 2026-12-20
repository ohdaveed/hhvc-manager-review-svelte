export const bedBugReport = {
	slug: 'sf.gov/report-bed-bugs',
	type: 'Transaction',
	title: 'Report bed bugs',
	summary:
		'Report bed bugs, or signs of them, like bites or small dark spots, in your unit or building.',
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
		'Report regroup (Decided, Nov 24, 2026), built 2026-11-25. New page, one of the 9 condition pages. Scope is the Decided one: bed bugs in a unit or building, including owner duties, unit prep and adjacent units. Text is carried from the bed bug lines of "Report cockroaches, mosquitoes, and other insects". The 2-working-day treatment rule comes from the drafts (writing audit row 132) and is still on the To confirm list, so it is flagged unverified. Unit prep links the existing Step by step rather than repeating it; that page cannot go in Related, which takes only Transaction, Information, Campaign and Topic pages. 2026-11-26 (page review): What to know now holds only the confidentiality sentence, placed before the 311 step because fear of retaliation stops people filing; Cost is left blank (optional in Karl, and the live SF.gov 311 report pages omit it); Nearby units moved into Tell the owner as its second bullet and Get your unit ready into While you wait; the UC IPM and EPA links moved to the Information page. 2026-12-13 (consistency audit): the confidentiality sentence moved back into the shared Callout in Gather your details, as on the other 8 report pages, What to know now holds the response time (moved out of the While you wait accordion), and the Health Code line moved to Start your report.',
	whatToKnow: {
		thingsToKnow: [
			{
				label: 'How fast we respond',
				text: 'It may take us a few weekdays to get back to you.'
			}
		]
	},
	sections: [
		{
			heading: 'What to do',
			karl: 'Karl: what_to_do StreamField. Each step below = one Section block (section_title + section_specifics). Step order is the one all 9 report pages share (2026-12-13): any step this condition needs first, then "Gather your details", then "Start your report" with the 311 button last. Here that first step is Tell the owner, because the owner has to start treatment.',
			kind: 'body',
			steps: [
				{
					title: 'Tell the owner',
					text: [
						'If you rent, tell the property owner or manager about the bed bugs in writing right away. Owners must look into pest reports from tenants. Give them at least 3 days (72 hours) to start fixing it, then report to 311 if it is not fixed.'
					],
					bullets: [
						{
							text: 'The owner or manager must start professional treatment within 2 working days of confirming bed bugs.',
							unverified: true,
							unverifiedReason:
								'Quoted from the draft pages (writing audit row 132) and listed under To confirm in the Nov 24 decisions record. Confirm the rule and its source with HHVC before publication.'
						},
						'Bed bugs spread between units. The owner may also need to inspect or treat the units next to yours.'
					],
					karl: 'what_to_do -> Section. Section title: "Tell the owner". Section specifics: one Text block (the paragraph + the two owner-duty bullets: the treatment deadline and the adjacent units). Bed bug specific, so it stays here; the general landlord notice lives on Tenant rights. The Article 11 line folded in here on 2026-11-26 moved to Start your report on 2026-12-13, where all 9 report pages carry it.'
				},
				{
					title: 'Gather your details',
					text: [
						'Have these details ready before you start. Only share what applies to your situation:'
					],
					bullets: [
						'**What you saw:** Bites, live bugs, shed skins, or small dark spots on bedding or furniture.',
						'**Where it is:** The address and unit number, and whether neighbors have bed bugs too.',
						'**When it started:** How long this has been happening.',
						'**The owner:** Whether you told the owner or manager, and whether treatment has started.',
						'**Your contact info:** Leave a phone number or email if you want an inspector to contact you.'
					],
					callout: {
						karl: 'Callout block inside the "Gather your details" Section specifics: single rich text field, no separate title. Text: the one confidentiality sentence (Decided: the same on every page, once per page) plus the photo note.',
						text: 'We never share your name or contact information. You do not need to send photos.',
						title: false
					},
					karl: 'what_to_do -> Section. Section title: "Gather your details". Section specifics: Text block (intro sentence + bulleted checklist) + Callout block below. The Callout replaced the "Your privacy" Things to know item on 2026-12-13, so the confidentiality sentence sits where the other 8 report pages put it; the photo note moved out of the intro into the Callout with it.'
				},
				{
					title: 'Start your report',
					text: [
						'Use 311 to report bed bugs to the City, especially if the owner does not respond or start treatment.',
						'The [Health Code](https://codelibrary.amlegal.com/codes/san_francisco/latest/sf_health/0-0-0-1890) requires property owners to keep buildings free of bed bugs.'
					],
					button: 'Report through 311',
					buttonUrl:
						'https://sanfrancisco.form.us.empro.verintcloudservices.com/form/auto/cs_residential_building',
					karl: 'what_to_do -> Section. Section title: "Start your report". Section specifics: Text block (these 2 paragraphs: the action, and the Article 11 line moved here from Tell the owner on 2026-12-13) + Button link block ("Report through 311", URL: the 311 residential building online form, https://sanfrancisco.form.us.empro.verintcloudservices.com/form/auto/cs_residential_building, set by David on 2026-12-20; until then it went to the 311 online services page, https://www.sf.gov/topics--311-online-services). The 311 phone lines are not repeated in this step: the Contact us block carries them, and "Other ways to report" is an accordion in Special cases (2026-12-13). The one-line SRO note every report page carried was removed on 2026-11-26 (owner). The who-can-report line was dropped on 2026-11-26: What happens after you report owns it.'
				}
			]
		},
		{
			heading: 'While you wait: tips to help with the problem',
			karl: 'Maps to supporting_information (Accordions), collapsed by default as the real accordion renders. Contents: one Text block (2 tips + the prep link to the Information page). The response-time lead paragraph moved to Things to know on 2026-12-13, because every reader needs it and a collapsed accordion hides it. Cut on 2026-11-26 (page review, as on Report rats or mice) to the tips a resident can act on now. The UC IPM and EPA links live on Bed bugs: prevent them, find them, and get ready for treatment.',
			kind: 'body',
			component: 'supporting',
			bullets: [
				'**Keep your furniture:** Do not throw out furniture before treatment. Moving it can spread the bugs.',
				'**Wash on high heat:** Wash and dry bedding and clothes on the hottest setting they can take.',
				'**Get your unit ready:** Treatment works only if the unit is ready. [Bed bugs: prevent them, find them, and get ready for treatment](bedBugsInfo) explains what to wash, bag, and leave in place.'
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
			karl: 'Maps to the related panel: repeatable field "Page *" with a "Choose a page" button. 5 cards below = 5 related "Page" entries, in the order all 9 report pages share (2026-12-13): What happens after you report, Tenant rights, What HHVC can inspect, then the community-education Information page for this condition and the sibling report. The Information page card (added 2026-11-26) gives a reader who came to report a route to prevention. All internal SF.gov pages — Karl Related is a page chooser and cannot hold external links.',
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
					title: 'Bed bugs: prevent them, find them, and get ready for treatment',
					target: 'bedBugsInfo'
				},
				{
					title: 'Report cockroaches or other insects',
					target: 'insectsReport'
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
	seoTitle: 'Report bed bugs | SF.gov',
	metaDescription:
		'Report bed bugs in a San Francisco apartment or building, and learn what the property owner must do.'
};
