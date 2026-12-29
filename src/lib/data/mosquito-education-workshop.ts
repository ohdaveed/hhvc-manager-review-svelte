export const mosquitoWorkshop = {
	slug: 'sf.gov/mosquito-education-workshop',
	type: 'Campaign',
	title: 'Free mosquito education workshop for youth',
	contact: {
		phone: ['415-252-3806 (Mosquito Control Program)']
	},
	reading: 'Grade 7',
	editorStatus: 'placeholder',
	editorNote:
		'COPIED FROM KARL 2026-12-29. The copy on this page is the unpublished Karl draft, page 112280, revision 1078476 (api.sf.gov/admin/pages/112280/edit/, address there: mosquito-education-workshop). The slug here is unchanged so saved decisions and edits stay attached. NOTES FROM BEFORE THE COPY, which may describe wording no longer here: Campaign page mock. Maps conceptually to Karl\'s "Campaign" content type (see docs/wagtail-content-mapping.md). Spotlight, Additional-content Accordion sections, and Top facts now render as their own real-Karl-matching components (verified live against sf.gov/shop-dine-sf and sf.gov/1865-til-infinity) — remaining Campaign page-level fields with no mockup equivalent: Primary agency, Logo, Background header image, Color theme (no source image assets exist for this illustrative program). Workshop form: the CTA links OUT to a Fillout form, matching how SF.gov form pages behave — the page describes the service and hands off to the real form rather than embedding one. The URL is a REPLACE-ME sentinel: no Fillout form exists for this workshop yet. The embedded mock at forms/mosquito-workshop-request/ is retained as a design reference for what that form should capture, but nothing links to it and it has no intake backend. SME placeholder — production form URL, intake backend, capacity, service area, lead time, and standards crosswalk below are illustrative example content for mockup review; confirm actual values with HHVC before publication. In Karl Button: screenreader label “Go to mosquito workshop request form.” CONTACT US (2026-12-13): the program phone moved out of Top facts into the page-level contact, which maps to Contact us (Phone block: Owner = “Mosquito Control Program”, Phone number = 415-252-3806). UNVERIFIED: 415-252-3806 appears in no tier-1/2/3 source doc (source-of-truth audit 2026-07-06, cross-cutting finding #2); the tier-1-confirmed DPH number is 415-252-3800 and this reads as a digit swap. A contact entry is a plain string and cannot carry an `unverified` flag, so the flag lives here and in the open question `mosquito-program-phone`. Confirm the real program line with HHVC before entering it in Karl.',
	sections: [
		{
			heading: 'Bring mosquito science to your students',
			karl: 'Maps to Spotlight 1: Spotlight title = this heading, Spotlight description = the paragraphs, nested Button link = the button if there is one.',
			kind: 'body',
			component: 'spotlight',
			paragraphs: [
				'Healthy Housing and Vector Control offers a free mosquito education workshop for youth audiences in San Francisco.',
				'Our team sets up science stations where students look at mosquitoes up close, find out where they breed, and learn how avoiding bites helps prevent disease.',
				'This is a free City service for eligible schools, summer camps, museums, and science fairs within San Francisco.'
			],
			image: {
				src: '/images/mockup/culex-mosquito-magnified.webp',
				alt: 'A Culex mosquito’s head under magnification, with its large green compound eye and long antennae.',
				width: 1390,
				height: 1043,
				credit: {
					title: 'Culex',
					creator: 'Alex Wild, Insects Unlocked, University of Texas at Austin',
					sourceUrl: 'https://commons.wikimedia.org/wiki/File:Culex_(25414001085).jpg',
					license: 'CC0 (public domain)'
				}
			}
		},
		{
			heading: 'Before you request a workshop',
			karl: 'Maps to Top facts: Facts title = this heading, and each fact is one Fact item.',
			kind: 'body',
			component: 'top-facts',
			facts: [
				{
					label: 'Service area',
					text: 'Available to schools, camps, museums, and youth groups located within San Francisco'
				},
				{
					label: 'Group size',
					text: 'Up to about 60 students a session. We can split larger groups',
					unverified: true,
					unverifiedReason:
						'SME placeholder — capacity is illustrative example content for mockup review; confirm actual value with HHVC before publication (see page editorNote).'
				},
				{
					label: 'Lead time',
					text: 'Request at least 3 weeks before your event',
					unverified: true,
					unverifiedReason:
						'SME placeholder — lead time is illustrative example content for mockup review; confirm actual value with HHVC before publication (see page editorNote).'
				}
			]
		},
		{
			heading: 'Who can request a workshop',
			karl: 'Maps to Additional content -> Image with text: Title = this heading, Description = the copy below.',
			kind: 'body',
			component: 'supporting',
			paragraphs: [
				'Workshops are for elementary and middle school students. Healthy Housing and Vector Control can help you choose the right station setup for your group size and space.'
			],
			bullets: [
				'Public and private schools',
				'Summer camps and after-school programs',
				'Museums and library science programs',
				'Science fairs and youth science events'
			]
		},
		{
			heading: 'What students experience',
			karl: 'Maps to Additional content -> Image with text: Title = this heading, Description = the copy below.',
			kind: 'body',
			component: 'supporting',
			paragraphs: [
				'Each workshop uses mobile science stations. Students observe mosquitoes up close and learn how small changes at home can prevent breeding.'
			],
			bullets: [
				'Microscopes to view mosquito specimens and larvae',
				'Live mosquito larvae demonstrations in safe, contained displays',
				'Hands-on activities about standing water, life cycles, and bite prevention',
				'Educational handouts and discussion prompts for teachers and group leaders',
				'Connections to local West Nile virus surveillance and community reporting'
			]
		},
		{
			heading: 'For teachers',
			karl: 'Maps to Additional content -> Image with text: Title = this heading, Description = the copy below.',
			kind: 'body',
			component: 'supporting',
			paragraphs: ['Teachers can ask us which California science standards the workshop covers.']
		},
		{
			heading: 'Request a workshop',
			karl: 'Maps to Spotlight 2: Spotlight title = this heading, Spotlight description = the paragraphs, nested Button link = the button if there is one.',
			kind: 'body',
			component: 'spotlight',
			paragraphs: [
				'Call the Mosquito Control Program at 415-252-3806. Tell us your school or group, the grade level, 2 dates that work, and how many students will come.',
				'We will follow up about availability.'
			]
		},
		{
			heading: 'Related pages',
			karl: "Maps to Campaign's related_links: each card is one entry with a Link text.",
			kind: 'placement',
			cardClass: 'title-only',
			cards: [
				{
					title: 'Stop mosquitoes around your home',
					target: 'mosquitoControl'
				},
				{
					title: 'Centers for Disease Control and Prevention: Preventing mosquito bites',
					url: 'https://www.cdc.gov/mosquitoes/prevention/index.html'
				},
				{
					title: 'Report a dead bird to the State',
					url: 'https://westnile.ca.gov/report'
				}
			]
		}
	],
	seoTitle: 'Free mosquito education workshop for youth | SF.gov',
	metaDescription:
		'Request a free mosquito science workshop with microscopes and live larvae for San Francisco schools.'
};
