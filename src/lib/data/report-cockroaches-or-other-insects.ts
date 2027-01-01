export const insectsReport = {
	slug: 'sf.gov/report-cockroaches-or-other-insects',
	type: 'Transaction',
	title: 'Report cockroaches',
	summary: 'Report cockroaches in a home, building, or shared area.',
	primaryAgency: 'Healthy Housing and Vector Control',
	contact: {
		phone: [
			'311 (Report cockroaches)',
			'415-252-3800 (Healthy Housing and Vector Control: Questions about our program or an open case)'
		]
	},
	reading: 'Grade 6',
	editorNote:
		'EDITED HERE 2026-12-31, not yet in Karl: 72 hours changed to 3 business days, per David Arrizon. COPIED FROM KARL 2026-12-29. The copy on this page is the unpublished Karl draft, page 112268, revision 1080326 (api.sf.gov/admin/pages/112268/edit/, address there: report-cockroaches). The slug here is unchanged so saved decisions and edits stay attached. NOTES FROM BEFORE THE COPY, which may describe wording no longer here: Report regroup (Decided, Nov 24, 2026), built 2026-11-25. Replaces "Report cockroaches, mosquitoes, and other insects" in place, so its review status, notes and edits carry over: this page is one of the 9 condition pages. Bed bugs and mosquitoes moved to their own pages. Each insect is routed by how HHVC handles it (Decided): flies are cited but usually point to a garbage or animal waste problem, so they link there and get drain fly and fruit fly tips; mites usually come with rats or pigeons, so those pages name them too; for wasps HHVC confirms the nest and refers a nest on public property to Public Works, replacing the old "until it is treated" line. Fleas are added, since Article 11 §581(b)(8) names them. STILL OPEN: what HHVC does after confirming a nest on private property; the step holds PLACEHOLDER text until HHVC answers. Shared report text lives on What happens after you report and Tenant rights.',
	whatToKnow: {
		thingsToKnow: [
			{
				label: 'What we inspect',
				text: 'Cockroaches in homes, buildings, and shared areas, like garbage rooms. Property owners must keep buildings free of them.'
			},
			{
				label: 'Your privacy',
				text: 'You can report without giving your name. If you do, we cannot follow up with you. If you share your name, email, or phone number, we keep it private as much as the law allows.'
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
					text: ['Share what you can. You do not need every answer.'],
					bullets: [
						'**Address:** Include the unit number.',
						'**Where you see them:** For example, the kitchen, bathroom, hallway, or garbage room.',
						'**What you see:** Live or dead cockroaches, egg cases, or small dark droppings. Tell us how big the cockroaches are, if you can.',
						'**When:** When it started and how often you see them.',
						'**Other homes:** Whether your neighbors have them too.',
						'**Access:** How an inspector can get in.',
						'**If you rent:** Whether you told the owner or manager, and when.'
					],
					callout: {
						text: '**If you rent,** tell your landlord in writing first when you can. Give them 3 business days to respond. This is not a legal requirement.'
					}
				},
				{
					title: 'Report to 311',
					karl: 'what_to_do -> Section. Section title: "Report to 311". Section specifics holds the text, callout and button below as separate blocks.',
					text: [
						'**Online:** Use the 311 form. When it asks what your request is about, choose "Infestation - rodent or insect."'
					],
					button: 'Report online through 311',
					buttonUrl:
						'https://sanfrancisco.form.us.empro.verintcloudservices.com/form/auto/cs_residential_building',
					after: [
						'**By phone:** Call 311 any time, day or night. You can get help in over 160 languages. Outside San Francisco, call 415-701-2311. For TTY, dial 711.',
						'**Restaurants and food businesses:** Call 311. Our [Food Safety program](https://www.sf.gov/departments--food-safety) inspects places that sell food.'
					]
				},
				{
					title: 'Keep your service request number',
					karl: 'what_to_do -> Section. Section title: "Keep your service request number". Section specifics holds the text, callout and button below as separate blocks.',
					text: [
						'Use it to check on your report with 311. If we find a violation, we send a notice to the people responsible for fixing it. The notice says what to fix and by when.',
						'[What happens after you report a housing or pest problem](afterReport)'
					]
				}
			]
		},
		{
			heading: 'Which cockroach is it?',
			karl: 'Maps to supporting_information (Accordions), one Accordion item: Title = this heading, Text = the copy below.',
			kind: 'body',
			component: 'supporting',
			paragraphs: [
				'You do not need to know the kind to report. Two kinds are the ones you are most likely to see inside San Francisco buildings.'
			],
			bullets: [
				'**German cockroaches** are small, about half an inch long. They are light brown with two dark stripes behind the head. They live and breed indoors, mostly in kitchens and bathrooms.',
				'**American cockroaches** are large, up to about 2 inches long, and reddish brown. They often come in from sewers and drains. You may see them in basements and on ground floors.'
			],
			after: [
				'Source: [University of California: Cockroaches](https://ipm.ucanr.edu/home-and-landscape/cockroaches/)'
			]
		},
		{
			heading: 'While you wait: what you can do',
			karl: 'Maps to supporting_information (Accordions), one Accordion item: Title = this heading, Text = the copy below.',
			kind: 'body',
			component: 'supporting',
			bullets: [
				'Clean up crumbs and grease. Keep food in sealed containers.',
				'Do not use sprays or foggers (bug bombs). They can drive cockroaches into other rooms and homes.',
				'If you rent, tell your landlord about any leaks.'
			],
			after: ['[Get rid of cockroaches without heavy pesticides](cockroachesPrevention)']
		},
		{
			heading: 'Related pages',
			karl: 'Maps to the related panel: repeatable field "Page *" with a page chooser. Karl publishes only the linked page title.',
			kind: 'placement',
			cardClass: 'title-only',
			cards: [
				{
					title: 'Get rid of cockroaches without heavy pesticides',
					target: 'cockroachesPrevention'
				},
				{
					title: 'What happens after you report a housing or pest problem',
					target: 'afterReport'
				},
				{
					title: 'Tenant rights when reporting housing conditions',
					target: 'tenantRights'
				},
				{
					title: 'Property owner responsibilities',
					target: 'ownerHub'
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
	seoTitle: 'Report cockroaches | SF.gov',
	metaDescription: 'Report cockroaches in a San Francisco home, building, or shared area.'
};
