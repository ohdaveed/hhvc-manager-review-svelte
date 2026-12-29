export const article11Compliance = {
	slug: 'sf.gov/article-11-compliance-for-property-owners',
	type: 'Information',
	title: 'Fees and penalties for property owners',
	summary:
		'For owners and managers. See what you pay for reinspections, late bills, and violations that are not fixed.',
	reading: 'Grade 7',
	editorStatus: 'needs-review',
	topicTag: 'Agency: Healthy Housing and Vector Control',
	editorNote:
		'COPIED FROM KARL 2026-12-29. The copy on this page is the unpublished Karl draft, page 112281, revision 1080465 (api.sf.gov/admin/pages/112281/edit/, address there: fees-and-penalties-for-property-owners). The slug here is unchanged so saved decisions and edits stay attached. NOTES FROM BEFORE THE COPY, which may describe wording no longer here: Information page modeled on the SF.gov minimum wage ordinance pattern (sf.gov/information--minimum-wage-ordinance): a short compliance-first front door, not a replacement for the deep-dive `article11Guide` Report page it links out to. Every fact here (fee tiers, 72-hour window, 2-year records, PCO licensing, pesticide notice, training) is pulled from `article11Guide` and `payFee`, not re-derived — see each section\'s karl note for which source page to cross-check. The one exception is the vermin-log requirement, which no other mockup page carries: it comes straight from the Director\'s Rules excerpt at `docs/source/hhvc-policy/2026-07-08-residential-building-owner-operator-guidelines-vector-control.md` (item 2), the same sentence the 72-hour window is quoted from. Worth adding to `article11Guide`\'s owner-responsibility table as well, so this page keeps summarizing rather than becoming the sole source for it. The design spec\'s open question, whether Karl\'s Information content type has a distinct checklist or callout-with-list block, is answered (Karl Help Center, checked 2026-12-13): an Information section offers only Title and text, Image and Callout, and Karl has one Callout style with a single rich text field. So the bulleted lists on this page stay in Title and text blocks; there is no checklist block to move them to. OPEN QUESTION (2026-12-13 consistency audit): "Contact the inspector named on your notice before the deadline if you need more time" (under "If you need more time or miss a deadline") asks the reader to act with the City, on an Information page. The rule that an Information page carries no actions with the City comes from this repo, not the Karl Help Center, so the sentence stays as written; confirm with Digital Services whether it belongs here or on the Correct a violation Step by step. (A second question, the `cost` panel radio-option gap, no longer applies here: U23 moved the fee out of `whatToKnow` into the "Fees and full requirements" section, since Information has no `cost` panel. It stays open on `payFee`.)',
	sections: [
		{
			heading: 'Fix the problem on time',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			paragraphs: [
				'If you fix the problem by the deadline on your notice, you do not pay civil or administrative penalties for it. This does not apply if you had the same kind of violation at the same property more than twice in 12 months. You may still owe reinspection fees.',
				'If you need more time, call the inspector named on your notice before the deadline.',
				'[Correct a violation and close your case](stepCorrectViolation)'
			]
		},
		{
			heading: 'Reinspection fees',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			paragraphs: ['A reinspection is a visit to check that you fixed the problem.'],
			bullets: [
				'**If your building pays the annual fee:** the first reinspection is included. You pay for each one after that.',
				'**If it does not pay the annual fee:** call 415-252-3800 to ask what you will owe.',
				'**Rates:** $256 an hour for an inspector, or $234 an hour for a technician.',
				'**Visits over 1 hour:** each extra half hour is $128 for an inspector, or $115 for a technician.'
			],
			after: [
				'These rates are for July 2026 through June 2027.',
				'**To pay:** We mail you a separate invoice for reinspections. It is not part of your annual fee. Follow the payment steps on the invoice. Questions about your invoice? Call 415-252-3800.',
				'Your case stays open until you fix the problem **and** pay any reinspection and late fees.'
			]
		},
		{
			heading: 'If you pay a reinspection invoice late',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			bullets: [
				'If you do not pay within 30 days after the due date, you may owe a late fee. Call 415-252-3800 to ask how much.',
				'Unpaid fees can become a lien on your property. A lien is a legal claim for the money you owe. Interest is 1.5% a month.'
			]
		},
		{
			heading: 'If you do not fix the problem',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			bullets: [
				'**Director’s Hearing:** we may hold a public hearing. The Director can order you to fix the problem and pay the City’s costs.',
				'**City repairs:** the City may do the work and bill you. If you do not pay within 10 days of the Director’s order, the City can put a lien on your property. It adds $1,000 or 10% of the cost, whichever is more, plus 1.5% interest a month.',
				'**Attorneys’ fees:** you may have to pay these if the City asks for them and wins.',
				'**Civil or administrative penalties:** up to $1,000 for each violation, for each day. A court or a City hearing officer decides.',
				'**Criminal charges:** a violation can be a misdemeanor (a crime).'
			]
		},
		{
			heading: 'Annual fee',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			paragraphs: [
				'Owners of apartment buildings with 3 or more rental units pay a fee every year. It is not a fine. For apartments, it is $103 to $808, based on the number of rental units. Hotels pay different rates, and the fee may be on your City license bill.',
				'For apartments, we add $10 if you have not paid 30 days after the due date. We add $20 more after 60 days. Unpaid fees can also lead to interest and a lien.'
			],
			bullets: [
				'[Pay your annual healthy housing fee for apartment buildings](payFee)',
				'[See all Environmental Health fees (PDF)](https://media.api.sf.gov/documents/FY27_Environmental_Health_Fees_9-1-26.pdf)'
			]
		},
		{
			heading: 'Questions',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			paragraphs: [
				'Call 415-252-3800 or email healthyhousing@sfdph.org. Have your notice or invoice number ready.',
				'For what the rules require, see [Property owner responsibilities](ownerHub).'
			]
		}
	],
	seoTitle: 'Fees and penalties for property owners | SF.gov',
	metaDescription:
		'What San Francisco property owners pay for reinspections, late bills, and housing health violations that are not fixed.'
};
