export const findHotelRecords = {
	slug: 'sf.gov/find-residential-hotel-and-shelter-records',
	type: 'Transaction',
	title: 'Find hotel and shelter inspection records',
	summary:
		'Look up complaints and inspections for residential hotels, tourist hotels, and some shelters.',
	primaryAgency: 'Healthy Housing and Vector Control',
	reading: 'Grade 7',
	editorStatus: 'placeholder',
	editorNote:
		'COPIED FROM KARL 2026-12-29. The copy on this page is the unpublished Karl draft, page 112276, revision 1079433 (api.sf.gov/admin/pages/112276/edit/, address there: find-residential-hotel-and-shelter-records). The slug here is unchanged so saved decisions and edits stay attached. NOTES FROM BEFORE THE COPY, which may describe wording no longer here: SF.gov landing page for a separate external lookup from the general complaint search. SME placeholder — the button below links to the public Residential Hotel Program context page as an illustrative interim destination for mockup review; confirm the final xnet lookup entry point with HHVC before publication.',
	whatToKnow: {
		cost: 'Free',
		thingsToKnow: [
			{
				label: 'What you can look up',
				text: 'Search by street name, business name, complaint number, or location number. You can see complaints, inspections, and violations.'
			},
			{
				label: 'For other buildings',
				text: 'For apartments and houses, use [Find complaints and inspection records](findRecords).'
			},
			{
				label: 'Shelters',
				text: 'Some shelters are listed. If you do not find yours, [make a public records request](publicRecords).'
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
					title: 'Open the lookup tool',
					karl: 'what_to_do -> Section. Section title: "Open the lookup tool". Section specifics holds the text, callout and button below as separate blocks.',
					text: ['The tool opens on a Department of Public Health site. You will leave SF.gov.'],
					button: 'Open hotel lookup',
					buttonUrl: 'https://xnet.sfdph.org:8443/ords/eeop/f?p=120:1'
				},
				{
					title: 'Search',
					karl: 'what_to_do -> Section. Section title: "Search". Section specifics holds the text, callout and button below as separate blocks.',
					text: [
						'Type only the street name, like Eddy. Then select Find. If you see “no data found”, search again.'
					]
				},
				{
					title: 'Open a record',
					karl: 'what_to_do -> Section. Section title: "Open a record". Section specifics holds the text, callout and button below as separate blocks.',
					text: [
						'Select View. Then select the plus sign next to Complaints, Inspections, or Violations to see the list.'
					]
				}
			],
			fieldKey: 'open-the-lookup-tool'
		}
	],
	seoTitle: 'Find hotel and shelter inspection records | SF.gov',
	metaDescription:
		'Look up health complaints and inspections for San Francisco residential hotels, tourist hotels, and some shelters.'
};
