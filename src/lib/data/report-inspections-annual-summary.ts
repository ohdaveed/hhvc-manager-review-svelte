export const inspectionsAnnual = {
	slug: 'sf.gov/healthy-housing-inspections-annual-summary',
	type: 'Report',
	title: 'Healthy Housing inspections: annual summary',
	reading: 'Grade 8',
	proposed: true,
	editorStatus: 'needs-review',
	editorNote:
		'PROPOSED PAGE — COPIED FROM KARL 2026-12-29. The copy on this page is the unpublished Karl draft, page 112292, revision 1078403 (api.sf.gov/admin/pages/112292/edit/, address there: healthy-housing-inspections-annual-summary). The slug here is unchanged so saved decisions and edits stay attached. NOTES FROM BEFORE THE COPY, which may describe wording no longer here: not in the current 29. Report is the only Karl type that supports tables and the only one carrying a publication date, which is what makes it right for a figures page and wrong for the plain-language guide it is currently also used for (see `article11Guide`, where the type IS correct because that page is built from tables too). EVERY NUMBER IN THE TABLES BELOW IS A PLACEHOLDER. None is estimated, rounded, or carried over from another document — the cells read "PLACEHOLDER" rather than holding a figure, because a page of invented statistics is the single most damaging thing this corpus could publish, and a plausible number is harder to catch than an obvious gap. The table STRUCTURE is the reviewable part: what gets counted, and cut which way. Karl generates the table of contents from Heading 2s, which is why the section headings below are the navigation. Tables work best at three columns or fewer, so none here exceeds three. Report panels, recorded the same way on article11Guide so the two Reports can be compared (audit 2026-12-13): Content = every section, with links to other pages as internal links in the Body rich text, the same shape article11Guide’s cards publish as; Partner agencies = Environmental Health. Left empty: Date — a Report’s publication date, and this page has none to give: the reporting period and the date the figures were pulled still read PLACEHOLDER, so any date would be invented; set it when the figures are published. Spotlight — no existing copy fits one (article11Guide’s points at the legal code it summarises; this page has no source document to point at yet). Print version — no document. Primary agency is supplied by hand (U6).',
	sections: [
		{
			heading: 'What this summary counts',
			karl: 'Report Content -> Body rich text: Heading 2 = this heading, then the copy below.',
			kind: 'body',
			paragraphs: [
				'This summary covers Healthy Housing and Vector Control inspections carried out under Health Code Article 11. It counts inspections, not buildings: one building can be inspected more than once in a year.'
			],
			bullets: [
				'PLACEHOLDER: the reporting period this covers.',
				'PLACEHOLDER: the date these figures were pulled.',
				'Complaints that were routed to another department are not counted here.'
			],
			fieldKey: 'about-these-figures'
		},
		{
			heading: 'Inspections by outcome',
			karl: 'Report Content -> Table block. The heading is the table caption. Text under the table is the next Body block.',
			kind: 'body',
			table: [
				['Outcome', 'Inspections', 'Share'],
				['No violation found', 'PLACEHOLDER', 'PLACEHOLDER'],
				['Violation found, corrected on first re-inspection', 'PLACEHOLDER', 'PLACEHOLDER'],
				['Violation found, needed more than one re-inspection', 'PLACEHOLDER', 'PLACEHOLDER'],
				['Referred for further enforcement', 'PLACEHOLDER', 'PLACEHOLDER']
			]
		},
		{
			heading: 'Violations by condition',
			karl: 'Report Content -> Table block. The heading is the table caption. Text under the table is the next Body block.',
			kind: 'body',
			table: [
				['Condition', 'Article 11 reference', 'Violations'],
				['Rodents', 'Sec. 581(b)', 'PLACEHOLDER'],
				['Insects, including cockroaches and bed bugs', 'Sec. 581(b)', 'PLACEHOLDER'],
				['Garbage, filth, and unsanitary waste', 'Sec. 581(b)(1)', 'PLACEHOLDER'],
				['Mold and moisture', 'Sec. 581(b)', 'PLACEHOLDER'],
				['Overgrown vegetation', 'Sec. 581(b)', 'PLACEHOLDER']
			]
		},
		{
			heading: 'Where inspections happened',
			karl: 'Report Content -> Table block. The heading is the table caption. Text under the table is the next Body block.',
			kind: 'body',
			table: [
				['District', 'Inspections', 'Violations found'],
				['PLACEHOLDER: district', 'PLACEHOLDER', 'PLACEHOLDER']
			]
		},
		{
			heading: 'Reading these numbers',
			karl: 'Report Content -> Body rich text: Heading 2 = this heading, then the copy below.',
			kind: 'body',
			paragraphs: [
				'A rise in violations can mean conditions worsened, or that more people reported them. The two cannot be separated from these counts alone.'
			],
			bullets: [
				'These counts come from inspections, and we inspect when someone reports a problem.',
				'A neighborhood with more reports is not necessarily a neighborhood with more problems.',
				'[Find complaints and inspection records](findRecords) for records on a specific address.',
				'[Make a public records request](publicRecords) for data this summary does not cover.'
			],
			fieldKey: 'how-to-read-these-numbers'
		},
		{
			heading: 'More Healthy Housing resources',
			karl: 'Report Content -> Body rich text: Heading 2 = this heading, then the copy below.',
			kind: 'body',
			bullets: [
				'[San Francisco Health Code housing rules in plain language](article11Guide)',
				'Find complaints and inspection records',
				'[Learn what Healthy Housing and Vector Control can inspect](scopeInfo)'
			]
		}
	],
	seoTitle: 'Healthy Housing inspections: annual summary | SF.gov',
	metaDescription:
		'Inspection counts, violation types, and re-inspection outcomes for the past year.'
};
