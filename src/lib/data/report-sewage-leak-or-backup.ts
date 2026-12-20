export const sewageReport = {
	slug: 'sf.gov/report-sewage-leak-or-backup',
	type: 'Transaction',
	title: 'Report a sewage leak or backup',
	summary:
		'Report sewage from a drain, toilet, cleanout, or pipe inside a building, or in a yard or shared area.',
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
		"Report regroup (Decided, Nov 24, 2026), built 2026-11-25. New page, one of the 9 condition pages. Content is the Decided \"Sewage page\" record: sewage from a drain, toilet, cleanout or pipe, inside or outside a building, including yards and shared areas; HHVC responds within 48 hours of the complaint, so the page says to report right away; the owner hires a plumber and HHVC confirms the sewage is removed and the area sanitized; a leaking pipe with no sewage goes to DBI. The 48-to-72-hour correction window on What happens after you report is the owner's deadline, not HHVC's response time. STILL OPEN, and not on this page: sewage at the property line (the building's sewer line vs. the public sewer, likely SFPUC). No Article 11 line: the plain-language guide in this mockup cites no sewage section, so none is quoted rather than guessing one.",
	whatToKnow: {
		thingsToKnow: [
			{
				label: 'How fast we respond',
				text: 'We respond within 48 hours of getting your report. Report sewage right away; you do not need to wait for your landlord.'
			},
			{
				label: 'A leak with no sewage',
				text: 'A leaking pipe with no sewage goes to the Department of Building Inspection. [Report a building concern to the Department of Building Inspection](https://www.sf.gov/report-residential-building-concern)'
			}
		]
	},
	sections: [
		{
			heading: 'What to do',
			karl: 'Karl: what_to_do StreamField. Each step below = one Section block (section_title + section_specifics). Step order is the one all 9 report pages share (2026-12-13): any step this condition needs first, then "Gather your details", then "Start your report" with the 311 button last. This page needs no step before Tell us where it is (its Gather your details). The 311 step came first until 2026-12-13; it still says "right away" (Decided: HHVC responds within 48 hours), and the first Things to know item says the same before any step. The What happens next step, which asked nothing of the reader, became an accordion in Special cases on 2026-12-13.',
			kind: 'body',
			steps: [
				{
					title: 'Tell us where it is',
					text: ['Only share the details that apply to your situation:'],
					bullets: [
						'**Where it comes from:** A drain, toilet, cleanout, or pipe.',
						'**Where it is:** The address, and whether it is inside, in a yard, or in a shared area.',
						'**When it started:** How long it has been happening, and whether it is still flowing.',
						'**Your contact info:** Leave a phone number or email if you want an inspector to contact you.'
					],
					callout: {
						karl: 'Callout block inside the "Tell us where it is" Section specifics: single rich text field, no separate title. Text: the one confidentiality sentence (Decided: the same on every page, once per page) plus the photo note.',
						text: 'We never share your name or contact information. You do not need to send photos.',
						title: false
					},
					karl: 'what_to_do -> Section. Section title: "Tell us where it is". Section specifics: Text block (intro sentence + bulleted checklist) + Callout block below. Moved ahead of the 311 step on 2026-12-13, so the reader has the details ready before the button, as on the other 8 report pages.'
				},
				{
					title: 'Report it right away',
					text: [
						'Use 311 to report sewage as soon as you see it. Stay away from it, and keep children and pets away.'
					],
					button: 'Report through 311',
					buttonUrl:
						'https://sanfrancisco.form.us.empro.verintcloudservices.com/form/auto/cs_residential_building',
					karl: 'what_to_do -> Section. Section title: "Report it right away". Section specifics: Text block (this paragraph) + Button link block ("Report through 311", URL: the 311 residential building online form, https://sanfrancisco.form.us.empro.verintcloudservices.com/form/auto/cs_residential_building, set by David on 2026-12-20; until then it went to the 311 online services page, https://www.sf.gov/topics--311-online-services). The 311 phone lines are not repeated in this step: the Contact us block carries them, and "Other ways to report" is an accordion in Special cases (2026-12-13). The one-line SRO note every report page carried was removed on 2026-11-26 (owner). The who-can-report line was dropped on 2026-11-26: What happens after you report owns it.'
				}
			]
		},
		{
			heading: 'What happens next',
			karl: 'Maps to supporting_information (Accordions), which Karl heads "Special cases" by default. Contents: one Text block. The Decided owner-plumber and HHVC-confirms line. It was a What to do step after the 311 button until 2026-12-13; it asks nothing of the reader, so it moved here and the 311 button is the last action, as on the other 8 report pages.',
			kind: 'body',
			component: 'supporting',
			paragraphs: [
				'The property owner must hire a plumber to fix the problem. We check that the sewage is removed and the area is cleaned and sanitized.'
			]
		},
		{
			heading: 'While you wait: tips to stay safe',
			karl: "Maps to supporting_information (Accordions), collapsed by default as the real accordion renders. Contents: one Text block (safety tips). Shorter than the other report pages' lead, because sewage is handled within 48 hours.",
			kind: 'body',
			component: 'supporting',
			bullets: [
				'**Stop using it:** Do not use the sink, toilet, or drain that is backing up.',
				'**Wash up:** Wash your hands well if you touch anything the sewage reached.'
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
			karl: 'Maps to the related panel: repeatable field "Page *" with a "Choose a page" button. 3 cards below = 3 related "Page" entries, in the order all 9 report pages share (2026-12-13): What happens after you report, Tenant rights, What HHVC can inspect. All internal SF.gov pages — Karl Related is a page chooser and cannot hold external links.',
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
	seoTitle: 'Report a sewage leak or backup | SF.gov',
	metaDescription:
		'Report sewage from a drain, toilet, or pipe at a San Francisco home or building. We respond within 48 hours.'
};
