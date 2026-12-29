export const inspectorLookup = {
	slug: 'sf.gov/find-healthy-housing-inspector-by-neighborhood',
	type: 'Transaction',
	title: 'Find your Healthy Housing inspector by neighborhood',
	summary: 'Look up the Environmental Health inspector assigned to your part of San Francisco.',
	primaryAgency: 'Healthy Housing and Vector Control',
	reading: 'Grade 7',
	editorStatus: 'placeholder',
	editorNote:
		"COPIED FROM KARL 2026-12-29. The copy on this page is the unpublished Karl draft, page 112271, revision 1078409 (api.sf.gov/admin/pages/112271/edit/, address there: find-healthy-housing-inspector-by-neighborhood). The slug here is unchanged so saved decisions and edits stay attached. NOTES FROM BEFORE THE COPY, which may describe wording no longer here: New page reinstating content dropped in the 40->19 page consolidation (previously the retired findInspector key, aliased to scopeInfo — see js/core/page-data.js's HHVC_DELETED_PAGE_ALIASES). Confirmed during design (docs/superpowers/specs/2026-08-11-hhvc-page-gap-additions-design.md) that scopeInfo holds no inspector-lookup content; the alias exists only so an old shared link resolves to something. Modeled on findHotelRecords' explainer-plus-lookup-button shape. The lookup tool's actual entry point (URL or internal tool) is unconfirmed — the button below targets the inert \"#\" placeholder until HHVC confirms a real destination; do not invent a URL.",
	whatToKnow: {
		cost: 'Free',
		thingsToKnow: [
			{
				label: 'Lookup tool not confirmed',
				text: 'The exact lookup tool and destination have not been confirmed yet.'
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
						'Select your neighborhood to see the assigned inspector and their contact information.'
					],
					bullets: ['Healthy Housing and Vector Control']
				}
			],
			fieldKey: 'open-the-lookup-tool'
		},
		{
			heading: 'What this tool covers',
			karl: 'Maps to custom_section: one Title and text block.',
			kind: 'body',
			paragraphs: [
				{
					text: 'Healthy Housing and Vector Control assigns inspectors by neighborhood. Find contact information for the inspector who covers your area.',
					unverified: true,
					unverifiedReason:
						'Whether HHVC organizes inspector assignments strictly by neighborhood, or by some other territory division, has no tier-1 source. Confirm with HHVC before publication.'
				}
			]
		}
	],
	seoTitle: 'Find your Healthy Housing inspector by neighborhood | SF.gov',
	metaDescription:
		'Look up which Healthy Housing and Vector Control inspector covers your San Francisco neighborhood.'
};
