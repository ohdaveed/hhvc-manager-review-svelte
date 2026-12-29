export const ehOffice = {
	slug: 'sf.gov/environmental-health-office',
	type: 'Location',
	title: 'Environmental Health counter at the Permit Center',
	summary:
		'Drop off paperwork, or ask staff to contact Healthy Housing and Vector Control for you.',
	contact: {
		phone: ['311 (To report a problem)', '415-252-3800 (Healthy Housing and Vector Control)'],
		email: ['healthyhousing@sfdph.org (Healthy Housing and Vector Control)']
	},
	reading: 'Grade 6',
	proposed: true,
	editorStatus: 'needs-review',
	editorNote:
		'PROPOSED PAGE — COPIED FROM KARL 2026-12-29. The copy on this page is the unpublished Karl draft, page 112287, revision 1079432 (api.sf.gov/admin/pages/112287/edit/, address there: environmental-health-office). The slug here is unchanged so saved decisions and edits stay attached. NOTES FROM BEFORE THE COPY, which may describe wording no longer here: not in the current 29, and the ninth Karl type, which the corpus has never used. `design/HHVC Page Ideas.dc.html` argues a team that sends people mail and takes walk-ins needs one, and it is the most straightforwardly missing page in the set. VISIT ADDRESS CONFIRMED (David Arrizon, HHVC, 2026-12-22): the Environmental Health Branch staffs the public counter on the 2nd floor of the Permit Center, 49 South Van Ness Ave. Counter staff can contact HHVC and can take paperwork; they cannot take samples. Paperwork counts as received the day it is dropped off. These facts come from HHVC staff, not a document, so they are recorded here and not in VERIFIED_FACTS. STILL OPEN: the counter hours (linked to the posted Permit Center hours, flagged unverified), the mailing address (flagged unverified), and the accessible entrance and nearest transit (still a PLACEHOLDER bullet). The phone number and email are confirmed by HHVC (2026-08-31): 311, 415-252-3800 and healthyhousing@sfdph.org. An earlier draft of this note called them confirmed on the grounds that `article11Compliance` already published them — that was circular, and both values it carried were wrong. Location was captured at panel level only, so its block internals are unknown; the karl notes below say which panel a section maps to and stop there rather than naming a block type the field map never recorded. Required markers were never measured on this type, so nothing here is marked required.',
	sections: [
		{
			heading: 'Getting here',
			karl: 'Maps to Intro, one rich-text field, which Karl shows under Getting here. The heading only labels the block in the mockup.',
			kind: 'body',
			component: 'intro',
			paragraphs: [
				'Enter on South Van Ness and follow the signs. The closest accessible Muni Metro station is Van Ness.'
			]
		},
		{
			heading: 'What you can do here',
			karl: 'Maps to Intro, one rich-text field, which Karl shows under Getting here. The heading only labels the block in the mockup. Karl holds this as a subheading inside the block above, not as a block of its own.',
			kind: 'body',
			component: 'intro',
			bullets: [
				'Drop off paperwork, such as proof that you fixed a violation. It counts as received the day you drop it off. [Correct a violation and close your case](stepCorrectViolation)',
				'Ask staff to contact us for you.'
			],
			after: [
				'Environmental Health staff run this counter. Our inspectors do not work there. To meet with one, call 415-252-3800 first. Staff cannot take samples, such as insects or mold.'
			]
		},
		{
			heading: 'Before you come in',
			karl: 'Maps to Body, one rich-text field. Each heading is a Heading 3 in that text.',
			kind: 'body',
			paragraphs: ['Most things do not need a visit.'],
			bullets: [
				'Report a problem: call 311',
				'[Find complaints and inspection records](findRecords)',
				'[Pay your annual healthy housing fee for apartment buildings](payFee)',
				'Ask a question: call 415-252-3800 or email healthyhousing@sfdph.org'
			]
		},
		{
			heading: 'Address and hours',
			karl: 'Maps to Body, one rich-text field. Each heading is a Heading 3 in that text.',
			kind: 'body',
			paragraphs: ['Permit Center, 49 South Van Ness Ave, 2nd floor, San Francisco, CA 94103'],
			bullets: [
				'Monday: 9 am to 5 pm',
				'Tuesday to Friday: 8 am to 5 pm',
				'Closed on public holidays'
			],
			after: [
				'[Check Permit Center hours before you come](https://www.sf.gov/location--san-francisco-permit-center)'
			]
		},
		{
			heading: 'Send mail to',
			karl: 'Maps to Body, one rich-text field. Each heading is a Heading 3 in that text.',
			kind: 'body',
			paragraphs: [
				'Healthy Housing and Vector Control, 49 South Van Ness Ave, Suite 600, San Francisco, CA 94103'
			]
		},
		{
			heading: 'Services you can use online',
			karl: 'Maps to the Services panel: Title = this heading, links = the cards.',
			kind: 'body',
			component: 'services',
			cardClass: 'inherits',
			cards: [
				{
					title: 'Make a public records request',
					target: 'publicRecords'
				},
				{
					title: 'Pay your annual Healthy Housing fee for apartment buildings',
					target: 'payFee'
				}
			]
		}
	],
	partnerAgencies: [
		{
			title: '311 Customer Service Center',
			url: 'https://www.sf.gov/departments--311-customer-service-center'
		}
	],
	seoTitle: 'Environmental Health counter at the Permit Center | SF.gov',
	metaDescription:
		'Drop off paperwork, or ask staff to contact Healthy Housing and Vector Control for you.'
};
