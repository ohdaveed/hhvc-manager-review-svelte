export const garbageReport = {
	slug: 'sf.gov/report-garbage-clutter-or-overgrown-plants',
	type: 'Transaction',
	title: 'Report garbage, clutter, or overgrown plants',
	summary:
		'Report garbage, clutter, stored items, or overgrown plants that draw pests to a home or yard.',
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
		'COPIED FROM KARL 2026-12-29. The copy on this page is the unpublished Karl draft, page 112262, revision 1080359 (api.sf.gov/admin/pages/112262/edit/, address there: report-garbage-clutter-or-overgrown-plants). The slug here is unchanged so saved decisions and edits stay attached. NOTES FROM BEFORE THE COPY, which may describe wording no longer here: Report regroup (Decided, Nov 24, 2026), built 2026-11-25. New page, one of the 9 condition pages. Scope is the Decided one: garbage, excessive materials and overgrown vegetation, with links to Adult Protective Services and the Fire Marshal, phrased as offers of help rather than threats of enforcement. Both link targets were checked live on 2026-11-25: the APS page answers 200, and the fire safety page redirects to the Fire Department\'s own report form. Text is carried from "Report garbage, mold, and overgrown vegetation", which was retired once pigeons and animal waste got their own pages (2026-11-25). Shared report text lives on What happens after you report and Tenant rights.',
	whatToKnow: {
		thingsToKnow: [
			{
				label: 'How fast we respond',
				text: 'It may take us a few weekdays to get back to you.'
			},
			{
				label: 'If someone may need support',
				text: 'Adult Protective Services can help an older or dependent adult who is living with a lot of stored items. [Get help from Adult Protective Services](https://www.sf.gov/recognize-and-get-help-for-elder-abuse-in-san-francisco).\nIf stored items block an exit or could start a fire, the Fire Marshal can help make the building safe. [Report a fire safety concern](https://www.sf.gov/report-fire-life-safety-issue).\nIf you or someone you know is struggling with hoarding, [find hoarding and cluttering support](https://www.sf.gov/information--information-hoarding-and-cluttering).'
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
					title: 'Gather your details',
					karl: 'what_to_do -> Section. Section title: "Gather your details". Section specifics holds the text, callout and button below as separate blocks.',
					text: [
						'Have these details ready before you start. Only share what applies to your situation:'
					],
					bullets: [
						'**What you saw:** Garbage, debris, clutter, stored items, overgrown plants and brush, or poison oak.',
						'**Where it is:** The address or location, and whether it is inside, outside, or in a shared area.',
						'**When it started:** How long it has been happening.',
						'**Other issues:** Whether you saw rats, mice, or other pests nearby.',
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
						'Use 311 to report garbage, clutter, or overgrown plants to the City. The [Health Code](https://codelibrary.amlegal.com/codes/san_francisco/latest/sf_health/0-0-0-1890) requires property owners to keep trash, filth, and overgrown plants from building up. Build-up that shelters pests or creates a health hazard is a violation.',
						'Poison oak is a noxious plant. When it is reported on private property, we require the property owner to remove it. If you see poison oak on public property, report it to Public Works.'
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
				'**Contain garbage:** Bag garbage before you toss it, and keep bin lids fully closed.',
				'**Trim plants:** Cut back overgrown plants and brush, especially where they touch buildings or fences.',
				'**Store items off the ground:** Keep stored items on shelves or pallets so pests cannot hide under them.'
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
					title: 'Report rats or mice',
					target: 'rodentsReport'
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
	seoTitle: 'Report garbage, clutter, or overgrown plants | SF.gov',
	metaDescription:
		'Report garbage, clutter, stored materials, or overgrown plants that draw pests to a San Francisco property.'
};
