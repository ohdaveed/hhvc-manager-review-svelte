export const publicRecords = {
	slug: 'sf.gov/make-public-records-request-environmental-health',
	type: 'Transaction',
	title: 'Make a public records request',
	summary: 'Ask for inspection, complaint, or enforcement records you cannot find online.',
	primaryAgency: 'Healthy Housing and Vector Control',
	reading: 'Grade 7',
	editorNote:
		'COPIED FROM KARL 2026-12-29. The copy on this page is the unpublished Karl draft, page 112275, revision 1079434 (api.sf.gov/admin/pages/112275/edit/, address there: make-public-records-request-environmental-health). The slug here is unchanged so saved decisions and edits stay attached. NOTES FROM BEFORE THE COPY, which may describe wording no longer here: SF.gov landing page for the citywide public records service (NextRequest). Primary CTA is external. Verify whether HHVC needs a program-specific intro or routes entirely to the citywide portal.',
	whatToKnow: {
		cost: 'Free. Asking is free. Paper copies may cost up to 10 cents a page, plus postage.',
		thingsToKnow: [
			{
				label: 'Check online first',
				text: '[Find complaints and inspection records](findRecords) covers about the past five years. For hotels, use [Find hotel and shelter inspection records](findHotelRecords).'
			},
			{
				label: 'How long it takes',
				text: 'The Health Department has 10 days to respond. If it needs more time, it will tell you in writing when to expect an answer.'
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
					title: 'Get your details ready',
					karl: 'what_to_do -> Section. Section title: "Get your details ready". Section specifics holds the text, callout and button below as separate blocks.',
					text: ['You will need:'],
					bullets: ['The address or complaint number', 'The dates', 'The records you want']
				},
				{
					title: 'Submit your request',
					karl: 'what_to_do -> Section. Section title: "Submit your request". Section specifics holds the text, callout and button below as separate blocks.',
					text: ['Use NextRequest, the City’s records portal. You will leave SF.gov.'],
					button: 'Request records',
					buttonUrl: 'https://sanfrancisco.nextrequest.com/requests/new',
					after: [
						'You can also email DPH.sunshine@sfdph.org. For urgent requests, see [Get public records from SF Public Health](https://www.sf.gov/get-public-records-dph).'
					]
				}
			],
			fieldKey: 'submit-your-request'
		}
	],
	seoTitle: 'Make a public records request | SF.gov',
	metaDescription:
		'Request Environmental Health public records through the citywide San Francisco public records portal.'
};
