export const payCitation = {
	slug: 'sf.gov/pay-healthy-housing-citation',
	type: 'Transaction',
	title: 'Pay a Healthy Housing citation',
	summary:
		'Pay a penalty issued after an uncorrected Notice of Violation or a missed re-inspection.',
	primaryAgency: 'Healthy Housing and Vector Control',
	reading: 'Grade 7',
	proposed: true,
	editorNote:
		'PROPOSED PAGE — not in the current 29. THE CITATION AMOUNT IS ONE OF THE FOUR FACTS `design/HHVC Page Ideas.dc.html` FLAGS AS A PLACEHOLDER, and it is not supplied here. No dollar figure, no penalty schedule, no late interest and no payment deadline appears on this page, because none of them is confirmed anywhere in the corpus, and a plausible-looking number on a payment page is the worst possible invention — a reader would act on it. Every one is written as "your citation says". This is distinct from `payFee`, which is the ANNUAL Healthy Housing fee owed by buildings with three or more rental units; a citation is a penalty after enforcement, and the two are separated so neither reads as the other. The audience takes one of the two Things to know entries, matching the live pattern on sf.gov/manage-covid-19-schools-childcare-and-youth-programs.',
	editorStatus: 'needs-review',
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
			karl: 'Maps to the repeatable What to Do panel: each step is one Section block (Section title + Section specifics). Transaction steps have no Cost field; Cost is the one page-level panel under What to know, and the amount there is a PLACEHOLDER because it is set per citation and is not a case-independent value.',
			kind: 'body',
			steps: [
				{
					title: 'Read your citation',
					text: [
						'The citation names the amount, the date it is due, and how to pay. Use the figures on your citation.'
					],
					bullets: [
						'Check which cited condition the penalty relates to.',
						'Check the case or notice number; you will need it to pay.'
					],
					karl: 'Section 1.'
				},
				{
					title: 'Pay by the date on the citation',
					text: ['Use the payment method your citation gives.'],
					bullets: [
						'PLACEHOLDER: the payment channels (online, by mail, in person) are not confirmed.',
						'Quote the case or notice number so the payment reaches the right case.',
						'[Environmental Health office](ehOffice)'
					],
					karl: 'Section 2. No outbound link until a confirmed payment destination exists; on Transaction that link would be a Button link block or a rich-text link in a Text block, both chosen inside Section specifics. The Location page is linked for the in-person and postal route rather than an address being restated here.'
				},
				{
					title: 'Correct the condition as well',
					text: [
						'The violation stays open until the cited conditions are corrected and confirmed, whether or not the citation is paid.'
					],
					bullets: ['[Correct a violation and close your case](stepCorrectViolation)'],
					karl: 'Section 3. The point the whole page exists to make, so it is a step rather than a footnote.'
				},
				{
					title: 'If you think the citation is wrong',
					text: [
						{
							text: 'You can appeal a citation. The Controller must get your appeal within 30 days of the date the citation was served. If you miss that date, the citation is final.',
							unverified: true,
							unverifiedReason:
								'From Health Code Sec. 596.5(b) and Administrative Code Ch. 100 (Secs. 100.8 and 100.9). Confirm with HHVC that its citations follow this route before publication.'
						}
					],
					bullets: [
						{
							text: 'Use the appeal form that came with your citation.',
							unverified: true,
							unverifiedReason: 'Confirm with HHVC that its citations come with an appeal form.'
						},
						{
							text: 'Send the full fine as a deposit with your appeal. If you cannot afford it, apply for a hardship waiver instead.',
							unverified: true,
							unverifiedReason:
								'From Administrative Code Ch. 100 (Secs. 100.8 and 100.9). Confirm the deposit and waiver process with HHVC before publication.'
						}
					],
					karl: 'Section 4. Covers a citation, not a notice. HHVC confirmed on 2026-08-31 that a Notice of Violation has no appeal route, so the link to Question a Notice of Violation is not in this step. The citation route comes from the code and is flagged until HHVC confirms it.'
				}
			]
		},
		{
			heading: 'Related pages',
			karl: 'Maps to the Related panel. Cards publish the destination page’s own title. payFee is included specifically so a reader who has landed here about their annual fee can leave for the right page.',
			kind: 'body',
			cardClass: 'title-only',
			cards: [
				{
					title: 'Pay your annual Healthy Housing fee for apartment buildings',
					target: 'payFee'
				},
				{ title: 'Question a Notice of Violation', target: 'appealNotice' },
				{ title: 'Housing health rules for property owners', target: 'article11Compliance' }
			]
		}
	],
	partnerAgencies: [
		{
			title: 'Environmental Health',
			url: 'https://www.sf.gov/departments--department-public-health--environmental-health'
		}
	],
	seoTitle: 'Pay a Healthy Housing citation | SF.gov',
	metaDescription:
		'Pay a penalty issued after an uncorrected Notice of Violation or a missed re-inspection.'
};
