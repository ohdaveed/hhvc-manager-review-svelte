export const moldReport = {
	slug: 'sf.gov/report-mold',
	type: 'Transaction',
	title: 'Report mold',
	summary: 'Report mold on a wall or ceiling from damp air or condensation in a home or building.',
	primaryAgency: 'Healthy Housing and Vector Control',
	contact: {
		phone: [
			'311',
			'415-701-2311 (if you are outside of San Francisco)',
			'711 (Relay service if you are deaf, hard of hearing, or have a speech disability)'
		]
	},
	reading: 'Grade 6',
	editorNote:
		'COPIED FROM KARL 2026-12-29. The copy on this page is the unpublished Karl draft, page 112267, revision 1080365 (api.sf.gov/admin/pages/112267/edit/, address there: report-mold). The slug here is unchanged so saved decisions and edits stay attached. NOTES FROM BEFORE THE COPY, which may describe wording no longer here: Report regroup (Decided, Nov 24, 2026), built 2026-11-25. New page, one of the 9 condition pages. Scope is the Decided one: visible mold, the 10 sq ft threshold, the moisture source, and a referral to DBI for leaks. C8 (decided Nov 24, 2026): the Department of Building Inspection handles mold caused by a leak, so the leak referral names DBI. Text is carried from the mold half of "Report garbage, mold, and overgrown vegetation", which was retired once all 9 condition pages existed (2026-11-25). That page stated the 10 sq ft rule three times; here it is stated once, in Things to know. The third-party test-kit line stays flagged unverified, as it was there.',
	whatToKnow: {
		thingsToKnow: [
			{
				label: 'When we can act',
				text: 'For mold on a wall or ceiling, we can act when the affected area totals at least 10 square feet. It may take us a few weekdays to get back to you.'
			},
			{
				label: 'Mold from a leak',
				text: 'The Department of Building Inspection handles mold caused by a leak from a pipe, roof, or window. We handle mold caused by humidity or condensation.'
			},
			{
				label: 'Cost',
				text: 'The inspection is free.'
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
					title: 'Find the moisture source',
					karl: 'what_to_do -> Section. Section title: "Find the moisture source". Section specifics holds the text, callout and button below as separate blocks.',
					text: [
						'Mold needs excess moisture to grow. Look for leaks from plumbing, roofs, or windows, and for condensation from humid indoor air.',
						'If a leak is causing the mold, [report the leak to the Department of Building Inspection](https://www.sf.gov/report-residential-building-concern) instead.'
					]
				},
				{
					title: 'Tell the owner in writing',
					karl: 'what_to_do -> Section. Section title: "Tell the owner in writing". Section specifics holds the text, callout and button below as separate blocks.',
					text: [
						'If you rent, tell the property owner or manager in writing as soon as you find the mold. Include the date, where the mold is, and where you think the moisture is coming from. Keep a copy of your message.',
						'Ask them to fix the mold and any leaks. Give them 72 hours to respond. This is not a legal requirement.'
					]
				},
				{
					title: 'Gather your details',
					karl: 'what_to_do -> Section. Section title: "Gather your details". Section specifics holds the text, callout and button below as separate blocks.',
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
						'Do not buy a mold test kit. We do not accept the results.'
					],
					callout: {
						text: 'You can report without giving your name. If you do, we cannot follow up with you. If you share your name, email, or phone number, we keep it private as much as the law allows. You do not need to send photos.'
					}
				},
				{
					title: 'Start your report',
					karl: 'what_to_do -> Section. Section title: "Start your report". Section specifics holds the text, callout and button below as separate blocks.',
					text: [
						'Use 311 to report mold caused by humidity or condensation.',
						'The [Health Code](https://codelibrary.amlegal.com/codes/san_francisco/latest/sf_health/0-0-0-1890) lists visible mold inside a building as a public health nuisance. Fixing it means fixing the moisture source too.'
					],
					button: 'Report through 311',
					buttonUrl:
						'https://sanfrancisco.form.us.empro.verintcloudservices.com/form/auto/cs_residential_building'
				}
			]
		},
		{
			heading: 'What happens after you report',
			karl: 'Maps to supporting_information (Accordions), one Accordion item: Title = this heading, Text = the copy below.',
			kind: 'body',
			component: 'supporting',
			paragraphs: [
				'If you left contact information, an inspector may call you to set up a visit. To check inside your home, we need someone to let us in.',
				'The inspector looks for mold, signs of leaks, and poor air flow. If we find a violation, we send a Notice of Violation.',
				'[What happens after you report a housing or pest problem](afterReport)'
			]
		},
		{
			heading: 'While you wait: tips to help with the problem',
			karl: 'Maps to supporting_information (Accordions), one Accordion item: Title = this heading, Text = the copy below.',
			kind: 'body',
			component: 'supporting',
			paragraphs: [
				'**Reduce indoor moisture:** Open windows or run fans in kitchens and bathrooms to slow mold growth.'
			]
		},
		{
			heading: 'Other ways to report',
			karl: 'Maps to supporting_information (Accordions), one Accordion item: Title = this heading, Text = the copy below.',
			kind: 'body',
			component: 'supporting',
			paragraphs: [
				'Download our mobile app to report a problem and track your request. Available on [Android](https://play.google.com/store/apps/details?id=org.sfgov.sf311) or [iOS](https://apps.apple.com/us/app/sf311/id666635420).',
				'[Learn more about the SF311 mobile app](https://www.sf.gov/sf311-mobile-app)'
			]
		},
		{
			heading: 'Related pages',
			karl: 'Maps to the related panel: repeatable field "Page *" with a page chooser. Karl publishes only the linked page title.',
			kind: 'placement',
			cardClass: 'title-only',
			cards: [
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
		}
	],
	seoTitle: 'Report mold | SF.gov',
	metaDescription:
		'Report mold from humidity or condensation in a San Francisco home, and find where to report a leak.'
};
