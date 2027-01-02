export const afterReport = {
	slug: 'sf.gov/what-happens-after-you-report-housing-pest-problem',
	type: 'Information',
	title: 'What happens after you report a housing or pest problem',
	summary: 'Learn what happens after you report to 311, and when an inspector may contact you.',
	reading: 'Grade 7',
	editorNote:
		'EDITED HERE 2027-01-01, AI-assisted; not yet in Karl. Checked against Health Code Sec. 596 (30-day limit and extensions, public hearing) and Sec. 609.1 (reinspection fees), and the SF311 app FAQ (a closed report may not be fixed). The live SF.gov page Report a health nuisance or hazards says complaints are public records; that is not added here, because Legal approved the privacy wording on 2026-12-28. No public source found for the 48-hour sewage deadline; HHVC to confirm. Also for HHVC: Sec. 596(a) says the Director shall inspect after a complaint, and Sec. 596(b) says a notice goes out within 15 days of finding a violation; this page promises neither. COPIED FROM KARL 2026-12-29. The copy on this page is the unpublished Karl draft, page 112269, revision 1080504 (api.sf.gov/admin/pages/112269/edit/, address there: what-happens-after-you-report-housing-pest-problem). The slug here is unchanged so saved decisions and edits stay attached.',
	sections: [
		{
			heading: 'Who this information is for',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			paragraphs: ['This page is for anyone who reported a pest or housing problem to 311.']
		},
		{
			heading: 'How your report moves through the City',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			bullets: [
				'**311 sends your report to the right City department.** Reports about pests, mold, garbage, animal waste, or sewage come to us, Healthy Housing and Vector Control.',
				'**Some reports go to another department.** The Department of Building Inspection handles leaks from roofs and plumbing, and mold caused by a leak.',
				'**We assign your report to an inspector.** We do this on weekdays. For sewage, we try to contact you or visit the site within 48 hours.',
				'**The inspector may contact you.** They may ask questions or set up a visit. If you did not give contact information, they may visit without notice.'
			],
			ordered: true,
			after: [
				'To get ready for a visit about pests, follow [Report a pest problem, start to finish](stepPestReport).'
			]
		},
		{
			heading: 'If we find a violation',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			paragraphs: [
				'We send a Notice of Violation to the people who must fix the problem. This can be the owner, the manager, or another person who caused it.',
				'The notice says what to fix and by when:'
			],
			bullets: [
				'**Sewage:** within 48 hours after we issue the notice',
				'**Other problems:** up to 30 days. The City can give more time if the work needs it.'
			],
			after: [
				'We inspect again to check the work. If the problem is not fixed, the owner may have to pay for more inspections.',
				"The case can also go to a Director's Hearing. This hearing is open to the public, and tenants can share what they know about the problem."
			]
		},
		{
			heading: 'If we do not find a violation',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			paragraphs: [
				'We send the property owner a report that says we did not find a violation.',
				'If you gave us your contact information, we will let you know too.'
			]
		},
		{
			heading: 'What we cannot promise',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			bullets: [
				'We cannot give you an exact time for a call or visit.',
				'We cannot promise that we will find a violation or send a notice.'
			],
			fieldKey: 'what-this-page-does-not-promise'
		},
		{
			heading: 'Check on your report',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			bullets: [
				'[Track your report online](https://www.sf.gov/track-your-311-cases) with your service request number, or call 311.',
				'If you do not have the number, give 311 the address and the date you reported.',
				'Tell 311 if the problem gets worse or becomes urgent.',
				'"Closed" does not always mean the problem is fixed. Some departments close a report in 311 when they add it to their own list. Read the notes on your report, or ask 311.',
				'To see past complaints and inspections for an address, go to [Find complaints and inspection records](findRecords).'
			]
		},
		{
			heading: 'Your privacy',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			paragraphs: [
				'You can report without giving your name. If you do, we cannot follow up with you. If you share your name, email, or phone number, we keep it private as much as the law allows.',
				'Worried about your landlord? See [Tenant rights when reporting housing conditions](tenantRights).'
			]
		}
	],
	seoTitle: 'What happens after you report | SF.gov',
	metaDescription:
		'Reported a housing or pest problem to 311? See who handles it, when an inspector may contact you, and how to check on your report.'
};
