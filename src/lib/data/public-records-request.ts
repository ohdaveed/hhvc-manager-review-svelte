export const publicRecords = {
	slug: 'sf.gov/make-public-records-request-environmental-health',
	type: 'Transaction',
	title: 'Make a public records request',
	summary:
		'Ask Environmental Health for inspection, complaint, or enforcement records not in the online lookups.',
	primaryAgency: 'Healthy Housing and Vector Control',
	reading: 'Grade 7',
	editorNote:
		'SF.gov landing page for the citywide public records service (NextRequest). Primary CTA is external. Verify whether HHVC needs a program-specific intro or routes entirely to the citywide portal.',
	whatToKnow: {
		// Karl: Cost radio "Free" with no Cost description; 'Free' is the
		// mockup's rendering of that radio (the data has no radio field).
		cost: 'Free',
		// Reorganized into named subsections (Karl's own "no more than 2, if you
		// can" guidance) to match how real sf.gov Things to know entries render
		// — each with its own H3, not one joined bullet list. 2026-12-13: the
		// "Before you request records" section (its note said things_to_know,
		// the transcript sent it to custom_section after What to do) is folded
		// in as the second entry, replacing "Leaving SF.gov", which repeated the
		// step's own "You will leave SF.gov".
		thingsToKnow: [
			{
				label: 'Check the lookup tools first',
				text: 'The online lookup tools have many complaint and inspection records. Check there before you make a request.'
			},
			{
				label: 'Before you request records',
				text: 'Make a request for certified copies, more records, or records the lookup tools do not have. Give the address or complaint number, the dates, and the records you need.'
			}
		]
	},
	sections: [
		{
			heading: 'What to do',
			fieldKey: 'submit-your-request',
			karl: 'what_to_do, headed "What to do" as Karl shows it (C2, decided Nov 24, 2026). One Section: Section title "Submit your request"; Section specifics: Text block (the paragraph) + Button link block (External URL radio, target = the NextRequest URL).',
			kind: 'body',
			steps: [
				{
					title: 'Submit your request',
					text: [
						'Make your request through the citywide San Francisco NextRequest portal. You will leave SF.gov.'
					],
					button: 'Request records',
					buttonUrl: 'https://sanfrancisco.nextrequest.com/requests/new'
				}
			]
		},
		{
			heading: 'Related pages',
			karl: 'Maps to the related panel: repeatable field "Page *" with a "Choose a page" button. Resolved schema gap: related has no custom title/text per item.',
			kind: 'placement',
			cardClass: 'title-only',
			cards: [
				{
					title: 'Find complaints and inspection records',
					target: 'findRecords',
					karl: 'related panel entry — page chooser only; this description text is not supported in the real schema (see section-level karl note above).'
				},
				{
					title: 'Healthy housing conditions',
					target: 'healthyHousingTopic',
					karl: 'related panel entry — page chooser only; this description text is not supported in the real schema (see section-level karl note above).'
				}
			]
		}
	],
	// Karl's Partner agencies field (distinct from Primary Agency, which the
	// parent-program link above already represents) — Environmental Health
	// holds the records this request would retrieve, even though the request
	// itself routes through the citywide NextRequest portal.
	partnerAgencies: [
		{
			title: 'Environmental Health',
			url: 'https://www.sf.gov/departments--department-public-health--environmental-health'
		}
	],
	seoTitle: 'Make a public records request | SF.gov',
	metaDescription:
		'Request Environmental Health public records through the citywide San Francisco public records portal.'
};
