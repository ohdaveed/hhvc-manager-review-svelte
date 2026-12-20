export const rodentsReport = {
	slug: 'sf.gov/report-rats-or-mice',
	type: 'Transaction',
	title: 'Report rats or mice',
	summary:
		'Report rats, mice, or signs of them, like droppings or gnaw marks, in a home, building, or yard.',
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
		'Report regroup (Decided, Nov 24, 2026), built 2026-11-25. Replaces "Report rats, mice, and other four-legged problems" in place, so its review status, notes and edits carry over: this page is one of the 9 condition pages. Scope is the Decided one: rats and mice, their droppings and burrows, and the mites that come with them. Live raccoons are named only in a one-line scope note in What to know (we inspect for rats and mice, not live wildlife). Raccoon droppings belong to the animal waste page, which is not built yet. Bats are left out on purpose (owner, Nov 25, 2026): the old page covered them, but bat reports are rare. Shared report text (reporting anonymously, the landlord notice, reporting for someone else, language help) now lives on What happens after you report and Tenant rights, per the Decided shared-content rule. The "While you wait" section is the Supporting information block requested by the manager. Restructured 2026-11-26 from a reading-flow review: What to know now leads with If you rent and holds who can report and when to report now (Karl allows 2 Things to know items), the standalone Health Code section folded into that item, and While you wait is collapsed and cut to immediate tips. 2026-12-13 (consistency audit): the landlord-notice and report-for-someone-else lines left What to know, matching the other 8 report pages (Tenant rights and What happens after you report carry them), the Health Code line moved to Start your report, and the response time moved out of While you wait into What to know.',
	whatToKnow: {
		thingsToKnow: [
			{
				label: 'How fast we respond',
				text: 'It may take us a few weekdays to get back to you.'
			},
			{
				label: 'What you can report',
				text: 'We inspect for rats and mice, not live wildlife like raccoons.'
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
						'**What you saw:** Rats, mice, droppings, burrows, gnaw marks, or mite bites.',
						'**Where it is:** The address, and whether you saw it inside, outside, or in a shared area.',
						'**When it started:** How long this has been happening.',
						'**Other issues:** Any garbage, clutter, pet waste, holes, or overgrown plants nearby.',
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
						'Use 311 to report rats or mice to the City.',
						'The [Health Code](https://codelibrary.amlegal.com/codes/san_francisco/latest/sf_health/0-0-0-1890) requires property owners to keep buildings free of rats and mice.',
						'If you see rats or mice in a restaurant, grocery store, or other food business, still report through 311. Our [Food Safety program](https://www.sf.gov/departments--food-safety) inspects places that sell food.'
					],
					button: 'Report through 311',
					buttonUrl:
						'https://sanfrancisco.form.us.empro.verintcloudservices.com/form/auto/cs_residential_building',
					karl: 'what_to_do -> Section. Section title: "Start your report". Section specifics: Text block (these 3 paragraphs: the action, the Article 11 line, moved here from What to know on 2026-12-13 so it sits in the same step on every report page, and the food-business line added 2026-12-19 so a resident who sees rats in a restaurant knows 311 still takes it; Food Safety page checked live 2026-12-19, and Things to know was not used because Karl allows only 2 items) + Button link block ("Report through 311", URL: the 311 residential building online form, https://sanfrancisco.form.us.empro.verintcloudservices.com/form/auto/cs_residential_building, set by David on 2026-12-20; until then it went to the 311 online services page, https://www.sf.gov/topics--311-online-services). The 311 phone lines are not repeated in this step: the Contact us block carries them, and "Other ways to report" is an accordion in Special cases (2026-12-13). The one-line SRO note every report page carried was removed on 2026-11-26 (owner). Who can report and when to report moved to What to know on 2026-11-26 (page review), and left the page on 2026-12-13: What happens after you report and Tenant rights carry them, as on the other 8 report pages.'
				}
			]
		},
		{
			heading: 'While you wait: tips to help with the problem',
			karl: 'Maps to supporting_information (Accordions), collapsed by default as the real accordion renders. Contents: one Text block (bullets). The response-time lead paragraph moved to Things to know on 2026-12-13, because every reader needs it and a collapsed accordion hides it. Cut on 2026-11-26 (page review) to the tips a resident can act on right away, so the accordion does not turn a report page into a prevention guide: "Close off entry points and hiding places" and the four external links (UC IPM Rats, UC IPM House mouse, CDC, NEHA) were removed, because Keep rats and mice out of your home, linked from Related pages, already covers sealing and hiding places and carries its own UC IPM and CDC links. The pet waste tip is the Decided cross-link line ("Pick up pet waste daily. It feeds rats."), linked to the animal waste page.',
			kind: 'body',
			component: 'supporting',
			bullets: [
				'**Cut off food:** Store food and garbage in bins with tight-fitting lids. Do not leave pet food out overnight.',
				'**Pick up pet waste daily:** It feeds rats. [Report animal waste on a property](animalWasteReport)',
				'**Trap safely:** Use snap traps indoors. Do not use poisons. They can harm children, pets, and wildlife.',
				'**Clean up safely:** Wet down droppings with a disinfectant and wear gloves. Never dry-sweep or vacuum droppings.'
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
			karl: 'Maps to the related panel: repeatable field "Page *" with a "Choose a page" button. 6 cards below = 6 related "Page" entries, in the order all 9 report pages share (2026-12-13): What happens after you report, Tenant rights, What HHVC can inspect, then the prevention pages for this condition and the sibling report. The Keep rats and mice out card links the community-education Information page for this condition (added 2026-11-26): it was reachable only from the Topic and the home page, so a reader who came to report had no route to prevention. All internal SF.gov pages — Karl Related is a page chooser and cannot hold external links.',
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
					title: 'Keep rats and mice out of your home',
					target: 'rodentsPrevention'
				},
				{
					title: 'Rat-free blocks',
					target: 'ratFreeBlocks'
				},
				{
					title: 'Report garbage, clutter, or overgrown plants',
					target: 'garbageReport'
				}
			]
		}
	],
	// Karl's Partner agencies field (distinct from Primary Agency, which the
	// parent-program link above already represents) — the two departments this
	// report actually routes through, matching the pattern confirmed live on
	// sf.gov/report-health-nuisance-or-hazards.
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
	seoTitle: 'Report rats or mice | SF.gov',
	metaDescription:
		'Report rats, mice, droppings, burrows, or rodent mites in a San Francisco home, building, or yard.'
};
