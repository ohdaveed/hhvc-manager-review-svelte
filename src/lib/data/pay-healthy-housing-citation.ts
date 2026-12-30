export const payCitation = {
	slug: 'sf.gov/pay-healthy-housing-citation',
	type: 'Transaction',
	title: 'Pay a Healthy Housing invoice',
	summary: 'San Franciscans who own a building with 3 or more units can pay their annual fee.',
	primaryAgency: 'Healthy Housing and Vector Control',
	reading: 'Grade 7',
	proposed: true,
	editorStatus: 'needs-review',
	editorNote:
		'PROPOSED PAGE — RETIRED on 2026-12-28: do not publish. HHVC does not issue citations. The live annual fee page covers the yearly fee, and Fees and penalties for property owners covers reinspection invoices. COPIED FROM KARL 2026-12-29. The copy on this page is the unpublished Karl draft, page 112289, revision 1078374 (api.sf.gov/admin/pages/112289/edit/, address there: pay-a-healthy-housing-invoice). The slug here is unchanged so saved decisions and edits stay attached. NOTES FROM BEFORE THE COPY, which may describe wording no longer here: not in the current 29. THE CITATION AMOUNT IS ONE OF THE FOUR FACTS `design/HHVC Page Ideas.dc.html` FLAGS AS A PLACEHOLDER, and it is not supplied here. No dollar figure, no penalty schedule, no late interest and no payment deadline appears on this page, because none of them is confirmed anywhere in the corpus, and a plausible-looking number on a payment page is the worst possible invention — a reader would act on it. Every one is written as "your citation says". This is distinct from `payFee`, which is the ANNUAL Healthy Housing fee owed by buildings with three or more rental units; a citation is a penalty after enforcement, and the two are separated so neither reads as the other. The audience takes one of the two Things to know entries, matching the live pattern on sf.gov/manage-covid-19-schools-childcare-and-youth-programs.',
	whatToKnow: {
		cost: 'PLACEHOLDER: the citation amount is set on the citation and is not confirmed for this page',
		thingsToKnow: [
			{
				label: 'Who this information is for',
				text: 'A property owner, manager, or billing contact who has received a Healthy Housing and Vector Control citation.'
			},
			{
				label: 'Paying is not the same as fixing',
				text: 'A citation is a penalty. Paying it does not correct the cited condition or close the violation. You must still do the work.'
			}
		]
	},
	sections: [
		{
			heading: 'What to do',
			karl: 'what_to_do StreamField. Each step below is one Section block (section_title + section_specifics).',
			kind: 'body',
			steps: [
				{
					title: 'Read your citation',
					karl: 'what_to_do -> Section. Section title: "Read your citation". Section specifics holds the text, callout and button below as separate blocks.',
					text: [
						'The citation names the amount, the date it is due, and how to pay. Use the figures on your citation.'
					],
					bullets: [
						'Check which cited condition the penalty relates to.',
						'Check the case or notice number; you will need it to pay.'
					]
				},
				{
					title: 'Pay by the date on the citation',
					karl: 'what_to_do -> Section. Section title: "Pay by the date on the citation". Section specifics holds the text, callout and button below as separate blocks.',
					text: ['Use the payment method your citation gives.'],
					bullets: [
						'PLACEHOLDER: the payment channels (online, by mail, in person) are not confirmed.',
						'Quote the case or notice number so the payment reaches the right case.',
						'[Environmental Health office](ehOffice)'
					]
				},
				{
					title: 'Correct the condition as well',
					karl: 'what_to_do -> Section. Section title: "Correct the condition as well". Section specifics holds the text, callout and button below as separate blocks.',
					text: [
						'The violation stays open until the cited conditions are corrected and confirmed, whether or not the citation is paid.'
					],
					bullets: ['[Correct a violation and close your case](stepCorrectViolation)']
				},
				{
					title: 'If you think the citation is wrong',
					karl: 'what_to_do -> Section. Section title: "If you think the citation is wrong". Section specifics holds the text, callout and button below as separate blocks.',
					text: [
						'Contact the investigator named on your notice if you disagree. Do not simply withhold payment.'
					],
					bullets: [
						'[Question a Notice of Violation](appealNotice)',
						'Contact the investigator named on your notice before the due date.'
					]
				}
			]
		}
	],
	seoTitle: 'Pay a Healthy Housing citation | SF.gov',
	metaDescription:
		'Pay a penalty issued after an uncorrected Notice of Violation or a missed re-inspection.'
};
