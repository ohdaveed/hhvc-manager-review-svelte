export const bedBugReport = {
	slug: 'sf.gov/report-bed-bugs',
	type: 'Transaction',
	title: 'Report bed bugs',
	summary:
		'Report bed bugs, or signs of them, like bites or small dark spots, in your unit or building.',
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
		'COPIED FROM KARL 2026-12-29. The copy on this page is the unpublished Karl draft, page 112261, revision 1080347 (api.sf.gov/admin/pages/112261/edit/, address there: report-bed-bugs). The slug here is unchanged so saved decisions and edits stay attached. NOTES FROM BEFORE THE COPY, which may describe wording no longer here: Report regroup (Decided, Nov 24, 2026), built 2026-11-25. New page, one of the 9 condition pages. Scope is the Decided one: bed bugs in a unit or building, including owner duties, unit prep and adjacent units. Text is carried from the bed bug lines of "Report cockroaches, mosquitoes, and other insects". The 2-working-day treatment rule comes from the drafts (writing audit row 132) and is still on the To confirm list, so it is flagged unverified. Unit prep links the existing Step by step rather than repeating it; that page cannot go in Related, which takes only Transaction, Information, Campaign and Topic pages. 2026-11-26 (page review): What to know now holds only the confidentiality sentence, placed before the 311 step because fear of retaliation stops people filing; Cost is left blank (optional in Karl, and the live SF.gov 311 report pages omit it); Nearby units moved into Tell the owner as its second bullet and Get your unit ready into While you wait; the UC IPM and EPA links moved to the Information page. 2026-12-13 (consistency audit): the confidentiality sentence moved back into the shared Callout in Gather your details, as on the other 8 report pages, What to know now holds the response time (moved out of the While you wait accordion), and the Health Code line moved to Start your report.',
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
			karl: 'what_to_do StreamField. Each step below is one Section block (section_title + section_specifics).',
			kind: 'body',
			steps: [
				{
					title: 'Tell the owner',
					karl: 'what_to_do -> Section. Section title: "Tell the owner". Section specifics holds the text, callout and button below as separate blocks.',
					text: [
						'If you rent, tell the property owner or manager about the bed bugs right away. Owners must look into pest reports from tenants. You do not have to wait for the owner before you report to 311.',
						'Within 2 working days of your report, the owner or manager must hire a licensed pest control company to check for bed bugs.'
					],
					bullets: [
						'If bed bugs are confirmed, the owner or manager must hire a licensed company to treat them within 2 working days.',
						'Bed bugs spread between units. The company must also check the units above, below, beside, and across from yours.'
					]
				},
				{
					title: 'Gather your details',
					karl: 'what_to_do -> Section. Section title: "Gather your details". Section specifics holds the text, callout and button below as separate blocks.',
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
						text: 'You can report without giving your name. If you do, we cannot follow up with you. If you share your name, email, or phone number, we keep it private as much as the law allows. You do not need to send photos.'
					}
				},
				{
					title: 'Start your report',
					karl: 'what_to_do -> Section. Section title: "Start your report". Section specifics holds the text, callout and button below as separate blocks.',
					text: [
						'Use 311 to report bed bugs to the City, especially if the owner does not respond or start treatment.',
						'The [Health Code](https://codelibrary.amlegal.com/codes/san_francisco/latest/sf_health/0-0-0-1890) requires property owners to keep buildings free of bed bugs.'
					],
					button: 'Report through 311',
					buttonUrl:
						'https://sanfrancisco.form.us.empro.verintcloudservices.com/form/auto/cs_residential_building'
				}
			]
		},
		{
			heading: 'While you wait: tips to help with the problem',
			karl: 'Maps to supporting_information (Accordions), one Accordion item: Title = this heading, Text = the copy below.',
			kind: 'body',
			component: 'supporting',
			bullets: [
				'**Keep your furniture:** Do not throw out furniture before treatment. Moving it can spread the bugs.',
				'**Wash on high heat:** Wash and dry bedding and clothes on the hottest setting they can take. Dry them for at least 30 minutes.',
				'**Get your unit ready:** Treatment works only if the unit is ready. Bed bugs: prevent them, find them, and get ready for treatment explains what to wash, bag, and leave in place.'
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
					title: 'Report cockroaches',
					target: 'insectsReport'
				},
				{
					title: 'Bed bugs: prevent them, find them, and get ready for treatment',
					target: 'bedBugsInfo'
				},
				{
					title: 'What happens after you report a housing or pest problem',
					target: 'afterReport'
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
	seoTitle: 'Report bed bugs | SF.gov',
	metaDescription:
		'Report bed bugs in a San Francisco apartment or building, and learn what the property owner must do.'
};
