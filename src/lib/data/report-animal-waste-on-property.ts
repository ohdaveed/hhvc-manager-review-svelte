export const animalWasteReport = {
	slug: 'sf.gov/report-animal-waste-on-property',
	type: 'Transaction',
	title: 'Report animal waste on a property',
	summary:
		'Report dog poop, cat waste, or raccoon droppings left in a yard, building, or shared area.',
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
		"Report regroup (Decided, Nov 24, 2026), built 2026-11-25. New page, one of the 9 condition pages, and one of HHVC's largest complaint areas, so it is listed high in the Topic and Agency report groups (Decided). The description is the Decided search-words example. Private property only, said at the top (Decided): HHVC does not respond to dog waste on sidewalks or streets. Raccoon droppings are cited here because of the roundworm egg risk: What to know warns of the hazard, and a dedicated supporting section explains the dangers of raccoon feces and links CDC pages for safe cleanup. Pigeon droppings moved to their own page, which this one links. TO CONFIRM: which 311 service takes dog waste on public property (likely Public Works street cleaning), so that line is flagged unverified; and whether HHVC cites the owner in every raccoon latrine case (§596 also allows a manager or whoever created the condition), so the page does not say who is cited.",
	whatToKnow: {
		thingsToKnow: [
			{
				label: 'Private property only',
				text: 'We respond to animal waste on private property, such as yards, buildings, and shared areas. We do not respond to dog waste on sidewalks or streets. It may take us a few weekdays to get back to you.'
			},
			{
				label: 'Raccoon droppings',
				text: 'Raccoon feces can carry roundworm eggs that cause severe brain, eye, or organ damage. Report them to 311 instead of cleaning them up without safety gear. [Centers for Disease Control and Prevention: About raccoon roundworm](https://www.cdc.gov/baylisascaris/about/index.html)'
			}
		]
	},
	sections: [
		{
			heading: 'What to do',
			karl: 'Karl: what_to_do StreamField. Each step below = one Section block (section_title + section_specifics). Step order is the one all 9 report pages share (2026-12-13): any step this condition needs first, then "Gather your details", then "Start your report" with the 311 button last.',
			kind: 'body',
			steps: [
				{
					title: 'Gather your details',
					text: [
						'If you rent, tell your landlord in writing first and give them 3 days to fix it, unless the problem is urgent. Have these details ready when you report. Only share what applies to your situation:'
					],
					bullets: [
						'**What you saw:** The kind of waste, and how much has built up.',
						'**Where it is:** The address, and where on the property, such as a yard, stairwell, roof, or shared area.',
						'**When it started:** How long it has been building up.',
						'**Other issues:** Whether it smells or draws flies, rats, or mice.',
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
						'Use 311 to report animal waste on private property. The [Health Code](https://codelibrary.amlegal.com/codes/san_francisco/latest/sf_health/0-0-0-1890) requires property owners to keep animal waste from building up. Build-up that shelters pests or creates a health hazard is a violation.',
						{
							text: 'For dog waste on a sidewalk or street, ask 311 for street cleaning instead.',
							unverified: true,
							unverifiedReason:
								'Decided: send public-property reports to the right 311 service, and confirm the agency, likely Public Works street cleaning. Confirm the 311 service name before publication.'
						},
						'Pigeon droppings have their own page: [Report pigeon droppings, nesting, or feeding](pigeonReport).'
					],
					button: 'Report through 311',
					buttonUrl:
						'https://sanfrancisco.form.us.empro.verintcloudservices.com/form/auto/cs_residential_building',
					karl: 'what_to_do -> Section. Section title: "Start your report". Section specifics: Text block (these 3 paragraphs: the action, the public-property routing, and the pigeon page) + Button link block ("Report through 311", URL: the 311 residential building online form, https://sanfrancisco.form.us.empro.verintcloudservices.com/form/auto/cs_residential_building, set by David on 2026-12-20; until then it went to the 311 online services page, https://www.sf.gov/topics--311-online-services). The 311 phone lines are not repeated in this step: the Contact us block carries them, and "Other ways to report" is an accordion in Special cases (2026-12-13). The one-line SRO note every report page carried was removed on 2026-11-26 (owner). The Article 11 line was folded in on 2026-11-26 from the retired "What the Health Code requires" custom section (HHVC content standards Ch. 8.7.1-8.7.2), and the who-can-report line was dropped: What happens after you report owns it.'
				}
			]
		},
		{
			heading: 'While you wait: tips to help with the problem',
			karl: 'Maps to supporting_information (Accordions), collapsed by default as the real accordion renders. Contents: one Text block (tips). The response-time lead paragraph moved to the first Things to know item on 2026-12-13, because every reader needs it and a collapsed accordion hides it (Help Center: response time belongs in Things to know). Cut on 2026-11-26 (page review, as on Report rats or mice) to the tips a resident can act on now. The pet waste tip is the Decided cross-link line.',
			kind: 'body',
			component: 'supporting',
			bullets: [
				'**Pick up pet waste daily:** It feeds rats.',
				'**Bag it:** Put pet waste in a bag, then in a bin with a tight lid.'
			]
		},
		{
			heading: 'Dangers of raccoon feces and safe cleanup',
			karl: 'Maps to supporting_information (Accordions), collapsed by default as the real accordion renders. Contents: one Text block explaining the health dangers of raccoon feces (Baylisascaris procyonis) and linking CDC pages for safe cleanup.',
			kind: 'body',
			component: 'supporting',
			paragraphs: [
				'Raccoon feces often carry tiny roundworm eggs. People can swallow or breathe in eggs from soil, hands, or objects. Young children face the highest risk.',
				'The eggs take 2 to 4 weeks to become harmful and can live in soil for years. Once inside the body, the worms can harm the brain, eyes, and organs, causing blindness or death. Bleach and common cleaners do not kill the eggs.'
			],
			bullets: [
				'**Keep people and pets away:** Block off raccoon waste areas and cover sandboxes.',
				'**Do not dry-sweep:** Sweeping or blowing dry droppings puts roundworm eggs into the air.',
				'**Follow federal cleanup steps:** Wear gloves, rubber boots, and an N95 mask in tight spaces, and use boiling water to kill eggs. [Centers for Disease Control and Prevention: Preventing raccoon roundworm](https://www.cdc.gov/baylisascaris/prevention/index.html)',
				'**Read the federal latrine guide:** Learn how to spot raccoon latrines and throw away waste safely. [Centers for Disease Control and Prevention: Raccoon latrines identification and clean-up (PDF, 111 KB)](https://www.cdc.gov/parasites/baylisascaris/resources/raccoonlatrines.pdf)',
				'**Learn the health risks:** Read how roundworm spreads and what signs to watch for. [Centers for Disease Control and Prevention: About raccoon roundworm](https://www.cdc.gov/baylisascaris/about/index.html)'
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
			karl: 'Maps to the related panel: repeatable field "Page *" with a "Choose a page" button. 5 cards below = 5 related "Page" entries, in the order all 9 report pages share (2026-12-13): What happens after you report, Tenant rights, What HHVC can inspect (added 2026-12-13), then the sibling reports. All internal SF.gov pages — Karl Related is a page chooser and cannot hold external links.',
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
					title: 'Report pigeon droppings, nesting, or feeding',
					target: 'pigeonReport'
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
	seoTitle: 'Report animal waste on a property | SF.gov',
	metaDescription:
		'Report dog poop, cat waste, or raccoon droppings in a San Francisco yard, building, or shared area.'
};
