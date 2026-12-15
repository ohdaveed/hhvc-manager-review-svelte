export const findHotelRecords = {
	slug: 'sf.gov/find-residential-hotel-and-shelter-records',
	type: 'Transaction',
	title: 'Find residential hotel and shelter records',
	summary: 'Look up inspection and program history for SROs and emergency shelters.',
	primaryAgency: 'Healthy Housing and Vector Control',
	reading: 'Grade 7',
	editorNote:
		'SF.gov landing page for a separate external lookup from the general complaint search. SME placeholder — the button below links to the public Residential Hotel Program context page as an illustrative interim destination for mockup review; confirm the final xnet lookup entry point with HHVC before publication.',
	editorStatus: 'placeholder',
	whatToKnow: {
		// Karl: Cost radio "Free" with no Cost description; 'Free' is the
		// mockup's rendering of that radio (the data has no radio field).
		cost: 'Free',
		// Reorganized into named subsections (Karl's own "no more than 2, if you
		// can" guidance) to match how real sf.gov Things to know entries render
		// — each with its own H3, not one joined bullet list. 2026-12-13: the
		// duplicate "What this tool covers" section (its note said
		// things_to_know, the transcript sent it to custom_section after What to
		// do) is removed; its one fact this entry did not already say, which
		// buildings belong in the general lookup, is the second entry. That
		// replaces "Leaving SF.gov", which repeated the step's own "You will
		// leave SF.gov".
		thingsToKnow: [
			{
				label: 'What this tool covers',
				text: 'This lookup covers residential hotels, SROs, and shelters. It is a separate dataset from the general complaints and inspection lookup.'
			},
			{
				label: 'Use the general lookup for other buildings',
				text: 'For a standard apartment, a mixed-use building, or a regular tourist hotel, use the general complaints and inspection lookup.'
			}
		]
	},
	sections: [
		{
			heading: 'What to do',
			fieldKey: 'open-the-lookup-tool',
			karl: 'what_to_do, headed "What to do" as Karl shows it (C2, decided Nov 24, 2026). One Section: Section title "Open the lookup tool"; Section specifics: Text block (the paragraph) + Button link block (External URL radio, target = the sfdph.org URL). No callout in this section.',
			kind: 'body',
			steps: [
				{
					title: 'Open the lookup tool',
					text: [
						'The lookup opens on the Department of Public Health external site. You will leave SF.gov.'
					],
					button: 'Open hotel lookup',
					buttonUrl: 'https://sfdph.org/dph/EH/ResidentialHotels/default.asp'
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
				},
				{
					title: 'Tenant rights when reporting housing conditions',
					target: 'tenantRights',
					karl: 'related panel entry — page chooser only; this description text is not supported in the real schema (see section-level karl note above).'
				},
				{
					title: 'Report cockroaches or other insects',
					target: 'insectsReport',
					karl: 'related panel entry — page chooser only; this description text is not supported in the real schema (see section-level karl note above).'
				}
			]
		}
	],
	// Karl's Partner agencies field (distinct from Primary Agency, which the
	// parent-program link above already represents) — Environmental Health
	// holds the records this lookup searches. Named as on the other HHVC
	// Transaction pages (2026-12-13; was Department of Public Health).
	partnerAgencies: [
		{
			title: 'Environmental Health',
			url: 'https://www.sf.gov/departments--department-public-health--environmental-health'
		}
	],
	seoTitle: 'Find residential hotel and shelter records | SF.gov',
	metaDescription:
		'Look up Environmental Health records for San Francisco residential hotels, SROs, and shelters.'
};
