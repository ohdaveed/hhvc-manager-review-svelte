export const tenantNoticeSteps = {
	slug: 'sf.gov/tenant-steps-after-notice-of-violation',
	type: 'Information',
	title: 'Tenants: what to do after a Notice of Violation',
	summary: 'For tenants. Find your tasks, get your home ready for the work, and know who to call.',
	primaryAgency: 'Healthy Housing and Vector Control',
	reading: 'Grade 6',
	editorStatus: 'placeholder',
	editorNote:
		'COPIED FROM KARL 2026-12-29. The copy on this page is the unpublished Karl draft, page 112277, revision 1078479 (api.sf.gov/admin/pages/112277/edit/, address there: tenant-steps-after-notice-of-violation). The slug here is unchanged so saved decisions and edits stay attached. NOTES FROM BEFORE THE COPY, which may describe wording no longer here: New page expanding the tenant half of noticeOfViolation\'s shared "Make a plan to correct the conditions" step into dedicated depth, per docs/superpowers/specs/2026-08-11-hhvc-page-gap-additions-design.md. Reuses noticeOfViolation\'s already-verified statements (the notice does not change tenant habitability rights; contact the investigator named on the notice) rather than restating unsourced enforcement-timeline figures, which stay on afterReport. Unit-prep and access-notice specifics below are unconfirmed and flagged unverified. RETYPED 2026-11-25 from Transaction to Information (C1, decided Nov 24, 2026): it explains a tenant\'s part rather than offering an action with the City. Information has no Cost or Things to know, so "Free" is dropped, the retaliation line moves into "Know your rights during this process", and "Your Notice of Violation lists which actions apply to your unit" is already the first bullet below. Information has no steps container (U3), so the three steps become one bulleted Information section. OPEN QUESTION (2026-12-13 consistency audit): "Contact the investigator named on your notice" under "If nothing happens by the deadline" asks the reader to act with the City, on an Information page. The rule that an Information page carries no actions with the City comes from this repo, not the Karl Help Center, so the sentence stays as written; confirm with Digital Services whether it belongs here or on the Correct a violation Step by step.',
	sections: [
		{
			heading: 'Find your tasks',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			paragraphs: [
				'A Notice of Violation lists what must be fixed, who must fix it, and the deadline. Look for your name or unit number.'
			],
			bullets: [
				'**Do the tasks listed for you.** Finish them by the deadline.',
				'**The owner must do the tasks listed for the owner.** You must still get your home ready and let workers in.',
				'**Not sure which tasks are yours?** Call the inspector named on the notice.'
			]
		},
		{
			heading: 'Get your home ready',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			bullets: [
				'Clear the area where people will work.',
				'Follow the instructions from the pest control company or repair workers.',
				'For bed bugs, do not take infested items out of your home unless the company tells you to. You may take out bagged laundry. [Bed bugs: prevent them, find them, and get ready for treatment](bedBugsInfo)',
				'If you cannot do this work because of a disability or medical need, tell your landlord right away and ask for help.'
			]
		},
		{
			heading: 'Let workers and inspectors in',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			paragraphs: [
				'You must let in your landlord’s workers and the pest control company. Your landlord must usually tell you in writing at least 24 hours before. For bed bug treatment, it is at least 2 working days before.',
				'A City inspector may also ask to come in to check the work.',
				'If you do not cooperate, you could get a Notice of Violation too.'
			]
		},
		{
			heading: 'Stay safe during pest treatment',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			bullets: [
				'If you are told to leave, stay out until the company says it is safe to come back.',
				'Do not use your own sprays or foggers (bug bombs).',
				'For food, pets, pregnancy, and asthma, see [What to expect when your building is treated for pests](pestTreatmentInfo).'
			]
		},
		{
			heading: 'If you need more time',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			paragraphs: ['Call the inspector named on your notice before the deadline.']
		},
		{
			heading: 'What happens next',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			paragraphs: [
				'An inspector comes back to check the work. If the owner has not fixed the problem by the deadline, call the inspector.',
				'You still have your rights as a tenant. It is illegal for your landlord to punish you for reporting a problem.',
				'[Tenant rights when reporting housing conditions](tenantRights)'
			]
		}
	],
	seoTitle: 'Tenants: what to do after a Notice of Violation | SF.gov',
	metaDescription:
		'Learn what to do as a tenant after a Healthy Housing and Vector Control Notice of Violation.'
};
