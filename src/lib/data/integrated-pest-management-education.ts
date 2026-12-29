export const ipmEducation = {
	slug: 'sf.gov/integrated-pest-management-education',
	type: 'Campaign',
	title: 'Free pest prevention workshop for residents',
	contact: {
		phone: ['311 (Call 311)'],
		email: ['healthyhousing@sfdph.org (Healthy Housing and Vector Control)']
	},
	reading: 'Grade 6',
	editorStatus: 'placeholder',
	topicTag: 'Agency: Healthy Housing and Vector Control',
	editorNote:
		'COPIED FROM KARL 2026-12-29. The copy on this page is the unpublished Karl draft, page 112284, revision 1080503 (api.sf.gov/admin/pages/112284/edit/, address there: free-pest-prevention-workshop-for-residents). The slug here is unchanged so saved decisions and edits stay attached. NOTES FROM BEFORE THE COPY, which may describe wording no longer here: Campaign page mock, modeled directly on mosquito-education-workshop.js\'s structure and karl-annotation style (see docs/wagtail-content-mapping.md, "Verified against the real Karl Campaign add-page form"). Deliberately distinct from the existing Information-type ownerGuidance page ("Integrated pest management for property owners and managers"): that page is compliance guidance for owners/managers/staff citing Director\'s Rules obligations; this page is a free educational program for tenants, resident groups, and community organizations, with no compliance-obligation framing. Spotlight, Additional-content Accordion sections, and Top facts now render as their own real-Karl-matching components (verified live against sf.gov/shop-dine-sf and sf.gov/1865-til-infinity) — remaining Campaign page-level fields with no mockup equivalent: Primary agency, Logo, Background header image, Color theme (no source image assets exist for this illustrative program). Unlike mosquitoWorkshop, this program has no dedicated request form in forms/ — the CTA below routes through 311 (https://www.sf311.org/) as an illustrative placeholder; confirm the actual intake channel (311, a direct program line, email, or a future dedicated form) with HHVC before publication. Session capacity and lead-time figures are illustrative example content for mockup review; confirm actual values with HHVC before publication.',
	sections: [
		{
			heading: 'Learn how to prevent pests without heavy pesticide use',
			karl: 'Maps to Spotlight 1: Spotlight title = this heading, Spotlight description = the paragraphs, nested Button link = the button if there is one.',
			kind: 'body',
			component: 'spotlight',
			paragraphs: [
				'Healthy Housing and Vector Control offers free integrated pest management education sessions in San Francisco. They are for tenants, resident groups, and community organizations.',
				'This approach prevents pests first. Instead of relying on heavy pesticide use, it focuses on sealing entry points and removing food and water sources. It also catches problems early.',
				'This is a free City service for eligible tenant groups, resident councils, and community organizations within San Francisco.'
			]
		},
		{
			heading: 'Questions before you request',
			karl: 'Maps to Top facts: Facts title = this heading, and each fact is one Fact item.',
			kind: 'body',
			component: 'top-facts',
			facts: [
				{
					label: 'Service area',
					text: 'Available to tenant groups, resident councils, and community organizations located within San Francisco'
				},
				{
					label: 'Group size',
					text: 'Up to about 40 residents a session. We can split larger groups',
					unverified: true,
					unverifiedReason:
						'SME placeholder — capacity is illustrative example content for mockup review; confirm actual value with HHVC before publication (see page editorNote).'
				},
				{
					label: 'Lead time',
					text: 'Request at least 2 weeks before your event',
					unverified: true,
					unverifiedReason:
						'SME placeholder — lead time is illustrative example content for mockup review; confirm actual value with HHVC before publication (see page editorNote).'
				}
			]
		},
		{
			heading: 'Who can request a session',
			karl: 'Maps to Additional content -> Image with text: Title = this heading, Description = the copy below.',
			kind: 'body',
			component: 'supporting',
			paragraphs: [
				'Sessions are for adult residents and community members. Healthy Housing and Vector Control can help you choose the right format for your group size and space.'
			],
			bullets: [
				'Tenant associations and resident councils',
				'Community centers, senior centers, and nonprofits',
				'Neighborhood associations and community groups',
				'Building resident meetings organized by tenants, not by property management'
			]
		},
		{
			heading: 'What the session covers',
			karl: 'Maps to Additional content -> Image with text: Title = this heading, Description = the copy below.',
			kind: 'body',
			component: 'supporting',
			paragraphs: [
				'Sessions cover practical, low-cost steps residents can take themselves, and when to ask a landlord or the City for help.'
			],
			bullets: [
				'How to seal small gaps and cracks that let pests inside',
				'Safe food and garbage storage that does not attract rodents or insects',
				'Why to pick up pet waste: it can attract rats',
				'Early signs of rats, mice, cockroaches, and bed bugs',
				'When to notify your landlord and when to report a problem to the City',
				'Least-toxic tools you can use yourself, and which pesticides to avoid indoors'
			],
			fieldKey: 'what-you-ll-learn'
		},
		{
			heading: 'Request a session',
			karl: 'Maps to Spotlight 2: Spotlight title = this heading, Spotlight description = the paragraphs, nested Button link = the button if there is one.',
			kind: 'body',
			component: 'spotlight',
			paragraphs: [
				"Contact 311 to request a free pest prevention session for your tenant group, resident council, or community organization. Tell 311 your group's name, the meeting address, 2 dates that work, and how many people will come.",
				'You can also reach the Healthy Housing and Vector Control program directly with questions before requesting a session.'
			],
			button: 'Request through 311',
			buttonUrl: 'https://www.sf311.org/'
		},
		{
			heading: 'Related pages',
			karl: "Maps to Campaign's related_links: each card is one entry with a Link text.",
			kind: 'placement',
			cardClass: 'title-only',
			cards: [
				{
					title: 'Prevent pests in your building: a guide for owners and managers',
					target: 'ownerGuidance'
				},
				{
					title: 'Free mosquito education workshop for youth',
					target: 'mosquitoWorkshop'
				},
				{
					title: 'Report rats or mice',
					target: 'rodentsReport'
				}
			]
		}
	],
	seoTitle: 'Free pest prevention workshop for residents | SF.gov',
	metaDescription:
		'Request a free class on safer pest control for tenant groups and community organizations in San Francisco.'
};
