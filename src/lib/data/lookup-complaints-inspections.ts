export const findRecords = {
	slug: 'sf.gov/find-complaints-and-inspection-records',
	type: 'Transaction',
	title: 'Find complaints and inspection records',
	summary:
		'Search investigated complaints, inspections, and health code violations for a San Francisco address.',
	primaryAgency: 'Healthy Housing and Vector Control',
	reading: 'Grade 7',
	editorNote:
		'COPIED FROM KARL 2026-12-29. The copy on this page is the unpublished Karl draft, page 112279, revision 1078456 (api.sf.gov/admin/pages/112279/edit/, address there: find-complaints-and-inspection-records). The slug here is unchanged so saved decisions and edits stay attached. NOTES FROM BEFORE THE COPY, which may describe wording no longer here: SF.gov landing page for an external lookup tool. Primary CTA opens xnet.sfdph.org (Residential Health Code Violations). Verify the external URL before publication. MERGED 2026-11-25 (C1, decided Nov 24, 2026): Look up residential health code violations was a second landing page for the same xnet tool, and is removed. Its audience (tenants, owners and advocates checking violation history) is already covered here, and the description now names violations so those searches still land on this page.',
	whatToKnow: {
		cost: 'Free',
		thingsToKnow: [
			{
				label: 'Complaint privacy',
				text: 'Complaint records are public. We keep the name and contact information of the person who reported private as much as the law allows.'
			},
			{
				label: 'What you can look up',
				text: 'Search by street address, complaint number, or location number. You can see about five years of investigated complaints and inspections, violation history, and complaint status.'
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
					text: [
						'The search tool opens on the Department of Public Health external records site. You will leave SF.gov.'
					],
					bullets: [
						'To report a new problem instead, start from Healthy Housing and Vector Control.'
					],
					button: 'Open lookup tool',
					buttonUrl: 'https://xnet.sfdph.org:8443/ords/eeop/f?p=119:1'
				}
			],
			fieldKey: 'open-the-lookup-tool'
		}
	],
	seoTitle: 'Find complaints and inspection records | SF.gov',
	metaDescription:
		'Search investigated complaints, inspections, and health code violations for a San Francisco address.'
};
