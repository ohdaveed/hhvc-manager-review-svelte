export const ownerHub = {
	slug: 'sf.gov/property-owner-responsibilities-hhvc',
	type: 'Resource Collection',
	title: 'Property owner responsibilities',
	summary:
		'What owners and managers must do to keep buildings free of pests, garbage, and other health hazards.',
	reading: 'Grade 7',
	editorNote:
		'COPIED FROM KARL 2026-12-29. The copy on this page is the unpublished Karl draft, page 112274, revision 1078442 (api.sf.gov/admin/pages/112274/edit/, address there: property-owner-responsibilities-hhvc). The slug here is unchanged so saved decisions and edits stay attached. NOTES FROM BEFORE THE COPY, which may describe wording no longer here: Resource collection hub for property owners. Reuses existing Transaction and Information pages instead of duplicating content.',
	sections: [
		{
			heading: 'Keep your building free of pests and health hazards',
			karl: 'Maps to Introductory text: Title = this heading, Text = the copy below.',
			kind: 'body',
			paragraphs: [
				"If you own or manage a building, the [Health Code](https://codelibrary.amlegal.com/codes/san_francisco/latest/sf_health/0-0-0-1890) requires you to keep it free of rats, mice, other pests, garbage, and other housing health hazards. The rules are in Article 11. The Director's Rules and the Article 11 Interpretation Guide explain what you must do.",
				'To prevent violations:'
			],
			bullets: [
				'Seal holes and gaps with metal, concrete, or hardware cloth. Check pipes, vents, doors, and foundations.',
				'Fix leaks and damaged doors, door sweeps, vents, and screens.',
				'Provide enough garbage bins with tight-fitting lids. Keep garbage inside the bins, not on the ground.',
				'Keep yards and shared areas clear of clutter, animal waste, and overgrown plants.',
				'Act quickly when someone reports pests. Hire a licensed pest control company when treatment is needed.',
				'Keep records of reports, repairs, and treatments.'
			],
			fieldKey: 'about-this-collection'
		},
		{
			heading: 'Owner obligations',
			karl: 'Maps to Body -> Resources -> one Resource section: Title = this heading, links = the cards.',
			kind: 'body',
			cardClass: 'title-only',
			cards: [
				{
					title: 'Fees and penalties for property owners',
					target: 'article11Compliance'
				},
				{
					title: 'Pay your annual Healthy Housing fee for apartment buildings',
					target: 'payFee'
				},
				{
					title: 'Correct a violation and close your case',
					target: 'stepCorrectViolation'
				},
				{
					title: 'Prevent pests in your building: a guide for owners and managers',
					target: 'ownerGuidance'
				},
				{
					title: 'Find complaints and inspection records',
					target: 'findRecords'
				}
			]
		},
		{
			heading: 'Fee schedule',
			karl: 'Maps to Body -> Documents -> one Document section: Title = this heading. Each card is a description followed by its document.',
			kind: 'body',
			cardClass: 'authored',
			cards: [
				{
					title: 'FY27 Environmental Health Fees updated 9-1-26',
					text: 'Official fee schedule, including the Healthy Housing apartment-building fee tiers and hourly reinspection rates. Rates apply from July 1, 2026 to June 30, 2027. Check for a newer schedule before you rely on it for a billing year.',
					url: 'https://api.sf.gov/documents/62741/FY27_Environmental_Health_Fees_9-1-26.pdf'
				}
			]
		},
		{
			heading: 'Related pages',
			karl: 'Maps to Body -> Resources -> one Resource section: Title = this heading, links = the cards.',
			kind: 'body',
			cardClass: 'title-only',
			cards: [
				{
					title: 'What happens after you report a housing or pest problem',
					target: 'afterReport'
				}
			]
		}
	],
	seoTitle: 'Property owner responsibilities | SF.gov',
	metaDescription:
		'Owner and manager duties for pests, vectors, and housing health under San Francisco Health Code Article 11.'
};
