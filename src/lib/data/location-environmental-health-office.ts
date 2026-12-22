export const ehOffice = {
	slug: 'sf.gov/environmental-health-office',
	type: 'Location',
	title: 'Environmental Health office',
	summary: 'Drop off paperwork, or get help reaching Healthy Housing and Vector Control.',
	reading: 'Grade 6',
	proposed: true,
	editorNote:
		'PROPOSED PAGE — not in the current 29, and the ninth Karl type, which the corpus has never used. `design/HHVC Page Ideas.dc.html` argues a team that sends people mail and takes walk-ins needs one, and it is the most straightforwardly missing page in the set. VISIT ADDRESS CONFIRMED (David Arrizon, HHVC, 2026-12-22): the Environmental Health Branch staffs the public counter on the 2nd floor of the Permit Center, 49 South Van Ness Ave. Counter staff can contact HHVC and can take paperwork; they cannot take samples. Paperwork counts as received the day it is dropped off. These facts come from HHVC staff, not a document, so they are recorded here and not in VERIFIED_FACTS. STILL OPEN: the counter hours (linked to the posted Permit Center hours, flagged unverified), the mailing address (flagged unverified), and the accessible entrance and nearest transit (still a PLACEHOLDER bullet). The phone number and email are confirmed by HHVC (2026-08-31): 311, 415-252-3800 and healthyhousing@sfdph.org. An earlier draft of this note called them confirmed on the grounds that `article11Compliance` already published them — that was circular, and both values it carried were wrong. Location was captured at panel level only, so its block internals are unknown; the karl notes below say which panel a section maps to and stop there rather than naming a block type the field map never recorded. Required markers were never measured on this type, so nothing here is marked required.',
	editorStatus: 'needs-review',
	contact: {
		phone: ['311 (call or text)', '415-252-3800'],
		email: ['healthyhousing@sfdph.org'],
		other: ['Environmental Health — Healthy Housing and Vector Control']
	},
	sections: [
		{
			heading: 'Who this information is for',
			karl: 'Maps to the Intro panel. Location has no things_to_know, so this is where an audience line goes — the same shape as the Step by step pages.',
			kind: 'body',
			component: 'intro',
			paragraphs: [
				'Most Healthy Housing services do not need a visit. Report a problem through 311, and look up records online.',
				'We count your paperwork as received the day you drop it off. Write the property address and your case number on everything.'
			],
			bullets: [
				'Drop off paperwork, such as proof that you corrected a violation.',
				'Ask staff to contact Healthy Housing and Vector Control for you.',
				'Do not bring samples. The counter cannot take them.',
				'To meet with an inspector, call 415-252-3800 first.'
			]
		},
		{
			heading: 'Before you come in',
			karl: 'Maps to the Body panel. Placed above the address on purpose: the fastest outcome for most readers is not visiting, and a page that leads with an address invites a trip that a phone call would have saved.',
			kind: 'body',
			paragraphs: [
				'Reporting a problem, checking a record, and paying a fee are all quicker without a visit.'
			],
			bullets: [
				'[Report garbage, clutter, or overgrown plants](garbageReport)',
				'[Find complaints and inspection records](findRecords)',
				'[Pay your annual Healthy Housing fee for apartment buildings](payFee)',
				'Call 311 if you are not sure whether your problem needs a visit at all.'
			]
		},
		{
			heading: 'Address and hours',
			karl: 'Maps to the Body panel. In Karl this content belongs with the page’s address fields; Location was captured at panel level, so the exact block is not recorded and this note does not guess one.',
			kind: 'body',
			paragraphs: ['Environmental Health staff run this counter.'],
			bullets: [
				'**Visit:** Permit Center, 49 South Van Ness Ave, 2nd floor, San Francisco, CA 94103',
				{
					text: '**Hours:** [See Permit Center hours](https://www.sf.gov/location--san-francisco-permit-center)',
					unverified: true,
					unverifiedReason:
						'HHVC has not confirmed that the Environmental Health counter keeps all posted Permit Center hours.'
				},
				{
					text: '**Mail to:** Department of Public Health, 49 South Van Ness Ave, Suite 600, San Francisco, CA 94103',
					unverified: true,
					unverifiedReason: 'The mailing address needs confirming.'
				},
				'PLACEHOLDER: accessible entrance and nearest transit'
			]
		},
		{
			heading: 'What you can do here',
			karl: 'Maps to the Services panel. Location has its own services field, like Agency — the field map calls that out specifically, which is why this is a Services section rather than more Body copy.',
			kind: 'body',
			component: 'services',
			cardClass: 'inherits',
			cards: [
				{ title: 'Make a public records request', target: 'publicRecords' },
				{ title: 'Pay your annual Healthy Housing fee for apartment buildings', target: 'payFee' },
				{
					title: 'Find your Healthy Housing inspector by neighborhood',
					target: 'inspectorLookup'
				}
			]
		},
		{
			heading: 'Related pages',
			karl: 'Maps to Related locations if the destination is another Location page, and to the general related field otherwise. Both are panel-level capture only.',
			kind: 'body',
			cardClass: 'title-only',
			cards: [
				{ title: 'About Healthy Housing and Vector Control', target: 'aboutHhvcTeam' },
				{ title: 'Learn what Healthy Housing and Vector Control can inspect', target: 'scopeInfo' }
			]
		}
	],
	partnerAgencies: [
		{
			title: 'Environmental Health',
			url: 'https://www.sf.gov/departments--department-public-health--environmental-health'
		},
		{
			title: '311 Customer Service Center',
			url: 'https://www.sf.gov/departments--311-customer-service-center'
		}
	],
	seoTitle: 'Environmental Health office | SF.gov',
	metaDescription: 'Drop off paperwork, or get help reaching Healthy Housing and Vector Control.'
};
