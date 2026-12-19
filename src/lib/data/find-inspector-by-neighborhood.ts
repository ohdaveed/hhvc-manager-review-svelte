export const inspectorLookup = {
	slug: 'sf.gov/find-healthy-housing-inspector-by-neighborhood',
	type: 'Transaction',
	title: 'Find your Healthy Housing inspector by neighborhood',
	summary: 'Look up the Environmental Health inspector assigned to your part of San Francisco.',
	primaryAgency: 'Healthy Housing and Vector Control',
	reading: 'Grade 7',
	editorStatus: 'placeholder',
	editorNote:
		"New page reinstating content dropped in the 40->19 page consolidation (previously the retired findInspector key, aliased to scopeInfo — see js/core/page-data.js's HHVC_DELETED_PAGE_ALIASES). Confirmed during design (docs/superpowers/specs/2026-08-11-hhvc-page-gap-additions-design.md) that scopeInfo holds no inspector-lookup content; the alias exists only so an old shared link resolves to something. Modeled on findHotelRecords' explainer-plus-lookup-button shape. The lookup tool's actual entry point (URL or internal tool) is unconfirmed — the button below targets the inert \"#\" placeholder until HHVC confirms a real destination; do not invent a URL.",
	whatToKnow: {
		// Karl: Cost radio "Free" with no Cost description; 'Free' is the
		// mockup's rendering of that radio (the data has no radio field).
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
			fieldKey: 'open-the-lookup-tool',
			karl: 'what_to_do, headed "What to do" as Karl shows it (C2, decided Nov 24, 2026). One Section: Section title "Open the lookup tool"; Section specifics: Text block (the paragraph) + Button link block + Callout. Target is the inert "#" placeholder — see editorNote — rather than an invented URL; C3 keeps it that way until the editor builds the live page.',
			kind: 'body',
			steps: [
				{
					title: 'Open the lookup tool',
					text: [
						'Select your neighborhood to see the assigned inspector and their contact information.'
					],
					bullets: ['[Healthy Housing and Vector Control](hhvcAgency)'],
					button: 'Find your inspector',
					buttonUrl: '#',
					callout: {
						text: 'This button is a placeholder until Healthy Housing and Vector Control confirms the real lookup tool and entry point.'
					}
				}
			]
		},
		{
			heading: 'What this tool covers',
			karl: 'Maps to custom_section: one Title and text block (Title = this heading, Text = the paragraph). Karl renders custom_section after What to do, so this section sits after it here too (moved 2026-12-13; the note used to say things_to_know, which the transcript never did). It stays out of Things to know because its paragraph is unverified (facts registry: inspector-territories) and a Things to know entry cannot carry that flag; fold it in once HHVC confirms how inspectors are assigned.',
			kind: 'body',
			paragraphs: [
				{
					text: 'Healthy Housing and Vector Control assigns inspectors by neighborhood. Find contact information for the inspector who covers your area.',
					unverified: true,
					unverifiedReason:
						'Whether HHVC organizes inspector assignments strictly by neighborhood, or by some other territory division, has no tier-1 source. Confirm with HHVC before publication.'
				}
			]
		},
		{
			heading: 'Related pages',
			karl: 'Maps to the Related field: a generic unrestricted "Page" chooser, repeatable. The Healthy Housing and Vector Control card is now an Internal link in the "Open the lookup tool" step (2026-11-26): Karl’s Related takes only Transaction, Information, Campaign and Topic pages (Help Center › Components › Related), and this is an Agency page.',
			kind: 'placement',
			cardClass: 'title-only',
			cards: [
				{
					title: 'Healthy housing conditions',
					target: 'healthyHousingTopic'
				},
				{
					title: 'Find complaints and inspection records',
					target: 'findRecords'
				}
			]
		}
	],
	// Karl's Partner agencies field, named as on the sibling lookup pages:
	// the inspectors this page looks up are Environmental Health's, as the
	// page's own description says.
	partnerAgencies: [
		{
			title: 'Environmental Health',
			url: 'https://www.sf.gov/departments--department-public-health--environmental-health'
		}
	],
	seoTitle: 'Find your Healthy Housing inspector by neighborhood | SF.gov',
	metaDescription:
		'Look up which Healthy Housing and Vector Control inspector covers your San Francisco neighborhood.'
};
