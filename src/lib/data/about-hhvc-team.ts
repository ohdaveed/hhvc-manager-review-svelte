export const aboutHhvcTeam = {
	slug: 'sf.gov/departments--healthy-housing-and-vector-control--about',
	type: 'About us',
	title: 'About Healthy Housing and Vector Control',
	reading: 'Grade 6',
	editorStatus: 'placeholder',
	editorNote:
		'New About-us-type page mock. Karl\'s "About us" content type (Title, Primary agency, Information, Resources — live-admin-confirmed field list, docs/wagtail-content-mapping.md) has no real, currently-live HHVC equivalent to model content on: HHVC is a program inside the Environmental Health branch, not its own department, and Environmental Health itself has no About-us page. Structure is verified live against sf.gov/departments--controllers-office--about (visible "About {name}" H1, no visible eyebrow or summary, plain Information sections, a Resources block with named sub-groups) — but unlike the Topic-page pass, this page\'s OWN content (team composition, program framing) is illustrative mockup content for review, not reused real copy. Job titles (Environmental Health Inspector / Environmental Health Technician) are real, already confirmed elsewhere in this mockup (pages/pay-healthy-housing-fee.js\'s reinspection-fee rates cite the same two titles). Team size and specific numbers are deliberately not invented here — only scope and role descriptions, which are safer to state without a source. Karl fields with no mockup equivalent: Primary agency (same gap as every other page type in this mockup).',
	sections: [
		{
			heading: 'Who we are',
			karl: 'Maps to one entry in the repeatable Information stream (Title = this heading, rich text = the paragraphs; one 4-sentence paragraph until 2026-11-26, split for SF.gov\'s 3-sentence limit. Since 2026-12-19 it leads with what the team does in everyday words, and says, under "What we do", what "vector control" means, because a resident reading this page may never have heard either name). Confirmed live as the first Information block on sf.gov/departments--controllers-office--about ("Who we are").',
			kind: 'body',
			paragraphs: [
				'We inspect homes and buildings in San Francisco for pests and health problems. These include rats, bed bugs, cockroaches, mold, garbage, and sewage.',
				'When we find a problem, we tell the person responsible what to fix. Then we check that it gets done.',
				'Our staff include Environmental Health Inspectors and Environmental Health Technicians. They look into complaints and do inspections. They also work with tenants and property owners to fix Health Code Article 11 violations.'
			]
		},
		{
			heading: 'What we do',
			karl: 'Maps to a second Information entry (Title = this heading, rich text = the intro sentence plus the bulleted list). Confirmed live as the pattern the reference page itself uses for its own "What we do" block.',
			kind: 'body',
			paragraphs: [
				'Vector control means controlling pests that can spread disease, like rats and mosquitoes. Our work covers:'
			],
			bullets: [
				'Investigating reports of rats, mice, insects, garbage, and other housing health conditions',
				'Inspecting apartments, hotels, and emergency shelters under Health Code Article 11',
				'Following up on Notices of Violation until conditions are corrected',
				'Answering questions from tenants and property owners about healthy housing requirements',
				'Offering free integrated pest management education for community groups and schools'
			]
		},
		{
			heading: 'How the team is organized',
			karl: 'Maps to a third Information entry. Substitutes for the reference page\'s "Our divisions" block (a list of named organizational divisions) — HHVC is a single program rather than a department with divisions, so this describes roles instead, which is the honest equivalent for a program this size.',
			kind: 'body',
			paragraphs: [
				'Healthy Housing and Vector Control is part of the Environmental Health branch of the San Francisco Department of Public Health.'
			],
			bullets: [
				'**Environmental Health Inspectors** investigate reports, conduct inspections, and issue Notices of Violation.',
				'**Environmental Health Technicians** support inspections and reinspections.',
				'**Program staff** answer questions, schedule education sessions, and process annual fee payments.'
			]
		},
		{
			heading: 'Program information',
			karl: 'Maps to Resources (Title = "Resources", one Resource sub-group here titled this heading, Links = each card below — same repeatable Title+Links shape confirmed on Topic and reused via renderResourcesRegion()/renderServiceGroup(). Each card is an SF.gov page entry, which the field map records as a bare page reference: Karl publishes the destination page\'s title and link, nothing else. This was `inherits` (title and summary) until 2026-12-13, with no evidence recorded; the field map gives `inherits` to Agency Services/Resources subsection entries only, and About us `resources` is the shared Resources section component (U17), so the class is `title-only`.',
			kind: 'body',
			component: 'resources',
			cardClass: 'title-only',
			cards: [
				{ title: 'Learn what Healthy Housing and Vector Control can inspect', target: 'scopeInfo' },
				{
					title: 'San Francisco Health Code housing rules in plain language',
					target: 'article11Guide'
				},
				{
					title: 'Integrated pest management for property owners and managers',
					target: 'ownerGuidance'
				},
				{ title: 'Mosquito Control Program', target: 'mosquitoControl' }
			]
		}
	],
	seoTitle: 'About Healthy Housing and Vector Control | SF.gov',
	metaDescription:
		'Learn who the Healthy Housing and Vector Control team is, what they do, and how the program is organized.'
};
