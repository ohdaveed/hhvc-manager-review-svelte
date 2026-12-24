export const article11Compliance = {
	slug: 'sf.gov/article-11-compliance-for-property-owners',
	type: 'Information',
	title: 'Housing health rules for property owners',
	summary:
		'See what landlords and managers must do under the Health Code, plus the yearly fee and who to call.',
	reading: 'Grade 7',
	editorNote:
		'Information page modeled on the SF.gov minimum wage ordinance pattern (sf.gov/information--minimum-wage-ordinance): a short compliance-first front door, not a replacement for the deep-dive `article11Guide` Report page it links out to. Every fact here (fee tiers, 72-hour window, 2-year records, PCO licensing, pesticide notice, training) is pulled from `article11Guide` and `payFee`, not re-derived — see each section\'s karl note for which source page to cross-check. The one exception is the vermin-log requirement, which no other mockup page carries: it comes straight from the Director\'s Rules excerpt at `docs/source/hhvc-policy/2026-07-08-residential-building-owner-operator-guidelines-vector-control.md` (item 2), the same sentence the 72-hour window is quoted from. Worth adding to `article11Guide`\'s owner-responsibility table as well, so this page keeps summarizing rather than becoming the sole source for it. The design spec\'s open question, whether Karl\'s Information content type has a distinct checklist or callout-with-list block, is answered (Karl Help Center, checked 2026-12-13): an Information section offers only Title and text, Image and Callout, and Karl has one Callout style with a single rich text field. So the bulleted lists on this page stay in Title and text blocks; there is no checklist block to move them to. OPEN QUESTION (2026-12-13 consistency audit): "Contact the inspector named on your notice before the deadline if you need more time" (under "If you need more time or miss a deadline") asks the reader to act with the City, on an Information page. The rule that an Information page carries no actions with the City comes from this repo, not the Karl Help Center, so the sentence stays as written; confirm with Digital Services whether it belongs here or on the Correct a violation Step by step. (A second question, the `cost` panel radio-option gap, no longer applies here: U23 moved the fee out of `whatToKnow` into the "Fees and full requirements" section, since Information has no `cost` panel. It stays open on `payFee`.)',
	editorStatus: 'needs-review',
	topicTag: 'Agency: Healthy Housing and Vector Control',
	sections: [
		{
			heading: 'Who this information is for',
			karl: 'Maps to the first "Information section" → Title and text block: Title = this heading, Text = the bulleted list. The heading is the one sf.gov/manage-covid-19-schools-childcare-and-youth-programs gives an audience list (an H3 over bullets). This was the page-level `audience` field until 2026-11-26, when that field was retired; the transcript used to supply this block itself, so what goes into Karl is unchanged.',
			kind: 'body',
			bullets: ['Property owners and managers responsible for Article 11 compliance.']
		},
		{
			heading: 'What Article 11 requires',
			karl: 'Maps to an "Information section" → Title and text block: Title = this heading, Text = the paragraph below. Until 2026-11-26 it also carried a six-item "Quick compliance checklist"; five of the six items repeated "What you must do" further down this page, so the list was removed and its one unique item, the annual fee, moved into "Keep records and stay in compliance".',
			kind: 'body',
			paragraphs: [
				'San Francisco Health Code Article 11 requires property owners and managers to keep buildings free of public health nuisances. These include pests, garbage, mold, and rodent problems.'
			]
		},
		{
			heading: 'If you get a report or notice',
			karl: 'Maps to the "If you get a report or notice" Title and text block: Title = this heading, Text = the two paragraphs plus the two-item linked bullet list below. 72-hour figure and NOV description verified against `article11Guide` and `respond-to-notice-of-violation.js` (`noticeOfViolation`).',
			kind: 'body',
			paragraphs: [
				'When a tenant reports a pest or housing health problem, owners and managers must start investigating within 72 hours.',
				'If Environmental Health finds a violation, they issue a notice of violation. It lists what you must correct and the deadline to do it.'
			],
			bullets: [
				'[Correct a violation and close your case](stepCorrectViolation)',
				'[What happens after you report](afterReport)'
			]
		},
		{
			heading: 'If you need more time or miss a deadline',
			karl: 'Maps to the "If you need more time or miss a deadline" Title and text block: Title = this heading, Text = the paragraphs below. Moved on 2026-11-26 from "What happens after you report" (its Extensions bullet and "If a deadline is missed" section), which is written for the person who reported; what an owner must act on belongs here. Reinspection rates ($256/hour inspector, $234/hour technician) verified against the SFDPH Environmental Health Branch Fee Schedule, "Rates effective 7/1/26-6/30/27" (docs/source/hhvc-policy/2026-07-06-dph-ehb-fee-schedule-fy26-27.md). The first reinspection is covered under Health Code Sec. 609.1(c). The $10 and $30 penalties are certified for the annual fee only (Sec. 609(d)); do not apply them to reinspection invoices. FLAG: the Director\'s Hearing / attorneys\' fees enforcement chain carries an Unverified pill (source-of-truth audit 2026-07-06) and needs legal confirmation.',
			kind: 'body',
			paragraphs: [
				'Contact the inspector named on your notice before the deadline if you need more time. Healthy Housing and Vector Control may give you an extension.',
				'If you pay the annual Healthy Housing fee, it covers the first reinspection. You pay for each one after that. The cost is $256 per hour for an inspector or $234 per hour for a technician.',
				'Pay each invoice within 30 days of its due date. If your annual fee is late, you owe a $10 penalty after 30 days, or $30 after 60 days. The City can also charge 1.5% interest per month and place a lien on your property.',
				{
					text: "If violations continue, you could get a citation or face civil liability. There could also be a Director's Hearing to recover attorneys' fees and administrative abatement costs.",
					unverified: true,
					unverifiedReason:
						"No tier-1 corroboration for this enforcement mechanism — the Director's Hearing / attorneys' fees / administrative abatement chain traces only to tier-3 material (source-of-truth audit 2026-07-06 — High). Confirm with HHVC/legal before publication."
				}
			]
		},
		{
			heading: 'Respond to pest reports',
			// Pinned: the key is the ORIGINAL slug, from before two rewordings
			// ("What you're required to do", then "What you must do", then this
			// split), so edits and comments saved against it keep resolving.
			fieldKey: 'what-you-re-required-to-do',
			karl: 'Maps to the "Respond to pest reports" Title and text block: Title = this heading, Text = the intro paragraph plus the bulleted list below. Condensed from the owner-responsibility and PCO-requirement content in `article11Guide` (Director\'s Rules §V.2 and related citations) — not a full restatement; links out to the complete table. The vermin-log bullet and the 72-hour bullet above it are the two halves of ONE Director\'s Rules sentence (Residential Building Owner/Operator Guidelines for Vector Control, item 2) — the pest list is quoted from it verbatim, so do not trim it to a shorter set. It is deliberately separate from the 2-year records bullet that follows: that one is retention of complaints/inspections/treatments for DPH, this one is a running log handed to the PCO. The vermin-log bullet links two documents directly (2026-12-12), not the live resource collection it used to: that collection is to be retired and redirected to the Topic, which carries neither. Both are Document links (Choose a document) in Karl: pick each with the Document icon in the rich text toolbar rather than typing the file URL, which changes when the document is replaced (Help Center › Body, Main body, Text and title › Document). The transcript lists them as External links by URL. 23130 is the four-language Tenant Complaint Report Form the bed bug Director\'s Rules require owners to give tenants; it still prints the old 1390 Market St address and 415-252-3805/3930 numbers, so ask HHVC for an updated file before publishing. 23133 is a bed bug log laid out for hotels (Hotel DBA, room #), so the bullet offers it for bed bugs only; no general vermin log template exists. Split on 2026-11-26 into this section (reports, treatment, notice) and "Keep records and stay in compliance", from one 7-item list: SF.gov keeps a bulleted list to 3 to 5 items. The fieldKey keeps this section\'s original ids.',
			kind: 'body',
			paragraphs: [
				"These requirements come from Article 11 and the San Francisco Department of Public Health Director's Rules and Regulations."
			],
			bullets: [
				'Investigate tenant pest reports within 72 hours of receiving them.',
				"Keep a written log of every report or sign of vermin: rodents, fleas, flies, bedbugs, spiders, cockroaches, wasps, and mosquitoes. Give it to your pest control operator. Give tenants the City's [tenant complaint form (PDF, 161 KB)](https://api.sf.gov/documents/23130/BBComplaintReportForm_g120G9V.pdf). For bed bugs, use its [complaint response log (PDF, 93 KB)](https://api.sf.gov/documents/23133/BBComplaintResponseLog_Y07dW86.pdf).",
				'Hire only licensed pest control companies to apply pesticides or trap rats. Never use unlicensed staff or over-the-counter treatments for significant infestations.',
				'Give tenants written notice before pesticide application, including the product name, date, and safety information.'
			]
		},
		{
			heading: 'Keep records and stay in compliance',
			karl: 'Maps to a Title and text block: Title = this heading, Text = the bulleted list below. Split from "Respond to pest reports" on 2026-11-26 (SF.gov keeps a bulleted list to 3 to 5 items). A fee bullet that restated "Fees and full requirements" was removed the same day; that section owns the fee.',
			kind: 'body',
			bullets: [
				'Keep records of complaints, inspections, and pest control services for at least 2 years. Make them available to the Department of Public Health on request.',
				'Complete pest-management training if the Director requires it after repeat violations.',
				'[See the full owner-responsibility table](article11Guide)'
			]
		},
		{
			heading: 'Fees and full requirements',
			karl: 'Maps to the "Fees and full requirements" Title and text block: Title = this heading, Text = the paragraph plus the three linked bullets below (the third, to Property owner responsibilities, was a Related card until 2026-11-26: Karl’s Related cannot take a Resource Collection). This content was the page\'s `whatToKnow` (cost + two Things to know) until U23 was resolved 2026-11-21: Information has no `cost` and no `things_to_know` — those sit only under Transaction\'s "What to know before you start" grouping — so it moved here, where Information can carry it. Fee figures match `payFee`\'s `cost` and tier list; `payFee` stays the source of truth for amounts and is also in Related.',
			kind: 'body',
			paragraphs: [
				'Buildings with 3 or more rental units pay an annual Healthy Housing fee. Current certified rates range from $103 to $808 or more, depending on unit count.'
			],
			bullets: [
				'[See the full fee schedule for exact tier amounts and reinspection rates](payFee)',
				'[See the full Article 11 guide for the complete section-by-section mapping](article11Guide)',
				'[See all property owner responsibilities](ownerHub)'
			]
		},
		{
			heading: 'Legal authority',
			karl: 'Maps to the "Legal authority" Title and text block: Title = this heading, Text = the intro paragraph plus the bulleted list below, mirroring the citation pattern and municode URL already used in `health-code-article-11.js`\'s "Enforcement" section and Spotlight button.',
			kind: 'body',
			paragraphs: ['Article 11 defines these requirements and how we enforce them.'],
			bullets: [
				'**Sec. 581:** Defines the public health nuisances covered by this article, including pest, garbage, mold, and rodent conditions.',
				'**Sec. 596:** Sets the complaint, inspection, and notice of violation process.',
				'**Sec. 600:** Sets the penalties. Civil and administrative penalties can be up to $1,000 per violation per day. A violation is also a crime (a misdemeanor). If a court convicts you, you could pay a fine of $100 to $1,000, go to jail for 10 days to 3 months, or both.',
				'[View Health Code Article 11 on municode](https://codelibrary.amlegal.com/codes/san_francisco/latest/sf_health/0-0-0-1890)',
				'[See the full section-by-section mapping](article11Guide)'
			]
		},
		{
			heading: 'Contact Healthy Housing and Vector Control',
			karl: 'Maps to an "Information section" → Title and text block: Title = this heading, Text = the two lines below. Information has no Contact us panel (Transaction has get_help, Campaign and Agency have contact; Information has neither), so the phone and email the mockup used to show in a contact box move into the body (2026-11-26). The box\'s third line, the team name, is this heading.',
			kind: 'body',
			paragraphs: [
				'Call or text 311.',
				'Call Healthy Housing and Vector Control at 415-252-3800, or email healthyhousing@sfdph.org.'
			]
		},
		{
			heading: 'Related pages',
			// Pinned: the section was headed "Resources" until 2026-12-13, so edits
			// and comments saved against its cards keep resolving.
			fieldKey: 'resources',
			component: 'related',
			karl: 'Maps to the Related field: a page picker, repeatable, which Karl publishes under the heading "Related". It takes only Transaction, Information, Campaign and Topic pages (Help Center › Components › Related); these three are two Information pages and a Transaction. Headed "Resources" in the mockup until 2026-12-13, which is not what Karl publishes.',
			kind: 'placement',
			cardClass: 'title-only',
			cards: [
				{
					title: 'Integrated pest management for property owners and managers',
					target: 'ownerGuidance'
				},
				{
					title: 'Learn what Healthy Housing and Vector Control can inspect',
					target: 'scopeInfo'
				},
				{
					title: 'Pay your annual Healthy Housing fee for apartment buildings',
					target: 'payFee'
				}
			]
		}
	],
	seoTitle: 'Housing health rules for property owners | SF.gov',
	metaDescription:
		'What San Francisco landlords and property owners must do to keep housing free of pests, mold, and garbage.'
};
