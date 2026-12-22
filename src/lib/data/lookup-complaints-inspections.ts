export const findRecords = {
	slug: 'sf.gov/find-complaints-and-inspection-records',
	type: 'Transaction',
	title: 'Find complaints and inspection records',
	summary:
		'Search investigated complaints, inspections, and health code violations for a San Francisco address.',
	primaryAgency: 'Healthy Housing and Vector Control',
	reading: 'Grade 7',
	editorNote:
		'SF.gov landing page for an external lookup tool. Primary CTA opens xnet.sfdph.org (Residential Health Code Violations). Verify the external URL before publication. MERGED 2026-11-25 (C1, decided Nov 24, 2026): Look up residential health code violations was a second landing page for the same xnet tool, and is removed. Its audience (tenants, owners and advocates checking violation history) is already covered here, and the description now names violations so those searches still land on this page.',
	whatToKnow: {
		// Karl: Cost radio "Free" with no Cost description; 'Free' is the
		// mockup's rendering of that radio (the data has no radio field).
		cost: 'Free',
		// Reorganized into ~2 named subsections (Karl's own "no more than 2, if
		// you can" guidance) to match how real sf.gov Things to know entries
		// render — each with its own H3, not one joined bullet list.
		// 2026-12-13: the "What you can look up" section (its note said
		// things_to_know, the transcript sent it to custom_section after What to
		// do) is folded in as the second entry, five-year window included. It
		// replaces "Leaving SF.gov", which repeated the step's own "You will
		// leave SF.gov".
		thingsToKnow: [
			{
				label: 'Complaint privacy',
				text: 'Complaint records are public. We never share the name or contact information of the person who reported.'
			},
			{
				label: 'What you can look up',
				text: "Search by street address, complaint number, or location number. Results cover about 5 years of investigated complaints and inspections. You will also see each complaint's status and any violation history."
			}
		]
	},
	sections: [
		{
			heading: 'What to do',
			fieldKey: 'open-the-lookup-tool',
			karl: 'what_to_do, headed "What to do" as Karl shows it (C2, decided Nov 24, 2026). One Section: Section title "Open the lookup tool"; Section specifics: Text block (the paragraph) + Button link block (External URL radio, target = the xnet URL).',
			kind: 'body',
			steps: [
				{
					title: 'Open the lookup tool',
					text: [
						'The search tool opens on the Department of Public Health external records site. You will leave SF.gov.'
					],
					bullets: [
						'To report a new problem instead, start from [Healthy Housing and Vector Control](hhvcAgency).'
					],
					button: 'Open lookup tool',
					buttonUrl: 'https://xnet.sfdph.org:8443/ords/eeop/f?p=119:1'
				}
			]
		},
		{
			heading: 'Related pages',
			karl: 'Maps to the related panel: repeatable field "Page *" with a "Choose a page" button. Resolved schema gap: related has no custom title/text per item. One flat list, as Karl publishes it (2026-12-13): the two report cards that sat under a separate "If you need to report a new problem" heading are merged in first, keeping their old reading order, because Karl’s Related has no sub-headings and would have dropped that heading. The Healthy Housing and Vector Control card that used to open that group is an Internal link in the "Open the lookup tool" step (2026-11-26): Karl’s Related takes only Transaction, Information, Campaign and Topic pages, and that is an Agency page.',
			kind: 'placement',
			cardClass: 'title-only',
			cards: [
				{
					title: 'Report rats or mice',
					target: 'rodentsReport',
					karl: 'related panel entry — page chooser only; this description text is not supported in the real schema (see section-level karl note above).'
				},
				{
					title: 'What happens after you report a housing or pest problem',
					target: 'afterReport',
					karl: 'related panel entry — page chooser only; this description text is not supported in the real schema (see section-level karl note above).'
				},
				{
					title: 'Healthy housing conditions',
					target: 'healthyHousingTopic',
					karl: 'related panel entry — page chooser only; this description text is not supported in the real schema (see section-level karl note above).'
				},
				{
					title: 'Find residential hotel and shelter records',
					target: 'findHotelRecords',
					karl: 'related panel entry — page chooser only; this description text is not supported in the real schema (see section-level karl note above).'
				}
			]
		}
	],
	// Karl's Partner agencies field (distinct from Primary Agency, which the
	// parent-program link above already represents) — Environmental Health
	// runs the lookup tool this page links to. Named as on the other HHVC
	// Transaction pages (2026-12-13; was Department of Public Health).
	partnerAgencies: [
		{
			title: 'Environmental Health',
			url: 'https://www.sf.gov/departments--department-public-health--environmental-health'
		}
	],
	seoTitle: 'Find complaints and inspection records | SF.gov',
	metaDescription:
		'Search investigated complaints, inspections, and health code violations for a San Francisco address.'
};
