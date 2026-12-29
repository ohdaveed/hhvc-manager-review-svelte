export const aboutHhvcTeam = {
	slug: 'sf.gov/departments--healthy-housing-and-vector-control--about',
	type: 'About us',
	title: 'About Healthy Housing and Vector Control',
	reading: 'Grade 6',
	editorStatus: 'placeholder',
	editorNote:
		'COPIED FROM KARL 2026-12-29. The copy on this page is the unpublished Karl draft, page 112273, revision 1079430 (api.sf.gov/admin/pages/112273/edit/, address there: departments--healthy-housing-and-vector-control--about). The slug here is unchanged so saved decisions and edits stay attached. NOTES FROM BEFORE THE COPY, which may describe wording no longer here: New About-us-type page mock. Karl\'s "About us" content type (Title, Primary agency, Information, Resources — live-admin-confirmed field list, docs/wagtail-content-mapping.md) has no real, currently-live HHVC equivalent to model content on: HHVC is a program inside the Environmental Health branch, not its own department, and Environmental Health itself has no About-us page. Structure is verified live against sf.gov/departments--controllers-office--about (visible "About {name}" H1, no visible eyebrow or summary, plain Information sections, a Resources block with named sub-groups) — but unlike the Topic-page pass, this page\'s OWN content (team composition, program framing) is illustrative mockup content for review, not reused real copy. Job titles (Environmental Health Inspector / Environmental Health Technician) are real, already confirmed elsewhere in this mockup (pages/pay-healthy-housing-fee.js\'s reinspection-fee rates cite the same two titles). Team size and specific numbers are deliberately not invented here — only scope and role descriptions, which are safer to state without a source. Karl fields with no mockup equivalent: Primary agency (same gap as every other page type in this mockup).',
	sections: [
		{
			heading: 'Who we are',
			karl: 'Maps to one entry in the repeatable Information stream: Title = this heading, Text = the copy below.',
			kind: 'body',
			paragraphs: [
				'We are part of Environmental Health at the San Francisco Department of Public Health. We enforce Health Code Article 11, the City’s rules about public health nuisances.',
				'“Vector control” means controlling pests that can spread disease, like rats and mosquitoes.'
			]
		},
		{
			heading: 'What we do',
			karl: 'Maps to one entry in the repeatable Information stream: Title = this heading, Text = the copy below.',
			kind: 'body',
			bullets: [
				'Inspect homes and buildings after reports of pests, mold, garbage, animal waste, or sewage',
				'Do routine inspections of apartment buildings with 3 or more rental units, hotels, and shelters',
				'Send a Notice of Violation when we find a violation, then check that the problem is fixed',
				'Answer questions from tenants and owners',
				'Teach free pest prevention workshops'
			]
		},
		{
			heading: 'Our staff',
			karl: 'Maps to one entry in the repeatable Information stream: Title = this heading, Text = the copy below.',
			kind: 'body',
			paragraphs: [
				'Inspectors and technicians investigate reports, inspect buildings, issue Notices of Violation, and check the work. Program staff answer questions, schedule workshops, and process annual fee payments.',
				'To report a problem, call 311.'
			]
		}
	],
	seoTitle: 'About Healthy Housing and Vector Control | SF.gov',
	metaDescription:
		'Learn who the Healthy Housing and Vector Control team is, what they do, and how the program is organized.'
};
