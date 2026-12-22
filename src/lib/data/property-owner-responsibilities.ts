export const ownerHub = {
	slug: 'sf.gov/property-owner-responsibilities-hhvc',
	type: 'Resource Collection',
	title: 'Property owner responsibilities',
	summary:
		'What owners and managers must do under Health Code Article 11 for pests and housing health.',
	reading: 'Grade 7',
	editorNote:
		'Resource collection hub for property owners. Reuses existing Transaction and Information pages instead of duplicating content.',
	sections: [
		{
			heading: 'Keep your building free of health nuisances',
			fieldKey: 'about-this-collection',
			karl: 'Maps to the top-level "Introductory text" field (Title + rich-text Text) — a repeatable field separate from the Body stream. Heading → Title, paragraphs → Text.',
			kind: 'body',
			paragraphs: [
				"If you own or manage a building, you must keep it free of pests, vectors, garbage, and other housing health nuisances. Article 11 covers these. The Director's Rules and the Article 11 Interpretation Guide set out what you must do.",
				'Respond quickly to pest reports, document actions, and use qualified professionals when needed. Keep garbage areas clean and prevent conditions that support pests.',
				'These pages show you what you must do, what fees apply, and how to respond to a violation. They also help you prevent problems before they spread.'
			]
		},
		{
			heading: 'Owner obligations',
			karl: 'Maps to Body → Resources → one "Resource section" item (Title = "Owner obligations"). Each card below becomes an SF.gov page block in that section\'s Links stream.',
			kind: 'body',
			cardClass: 'title-only',
			cards: [
				{
					title: 'Housing health rules for property owners',
					target: 'article11Compliance',
					karl: "SF.gov page link block, links to an existing Information page. Added 2026-11-26: the compliance page linked to this hub but the hub did not link back, though it is the one page that lists the obligations this section is named for. This block is just an unrestricted page reference with no custom title or description field; Karl shows the linked page's own title."
				},
				{
					title: 'Pay your annual Healthy Housing fee for apartment buildings',
					target: 'payFee',
					karl: "SF.gov page link block, links to an existing Transaction page. This block is just an unrestricted page reference with no custom title or description field; Karl shows the linked page's own title."
				},
				{
					title: 'Correct a violation and close your case',
					target: 'stepCorrectViolation',
					karl: "SF.gov page link block, links to an existing Step by step page. This block is just an unrestricted page reference with no custom title or description field; Karl shows the linked page's own title."
				},
				{
					title: 'Integrated pest management for property owners and managers',
					target: 'ownerGuidance',
					karl: "SF.gov page link block, links to an existing Information page. This block is just an unrestricted page reference with no custom title or description field; Karl shows the linked page's own title."
				},
				{
					title: 'Find complaints and inspection records',
					target: 'findRecords',
					karl: 'SF.gov page link block, links to the records lookup Transaction. Replaces the Look up building records collection, which folded into the Topic (2026-11-25). This block has no custom title/text field.'
				}
			]
		},
		{
			heading: 'Fee schedule',
			karl: 'Maps to Body → Documents → one "Document section" item (Title = "Fee schedule"), the block type distinct from the "Resources" (SF.gov page link) sections above — Documents is for downloadable PDF files via the Document Picker (docs/wagtail-content-mapping.md item 5), not a page reference. In the real CMS this card would be uploaded through the Document Picker rather than linked by raw URL; the external `url` here is a mockup stand-in for that upload.',
			kind: 'body',
			cardClass: 'authored',
			cards: [
				{
					title: 'Environmental Health fee schedule (PDF)',
					text: 'Official fee schedule, including the Healthy Housing apartment-building fee tiers and hourly reinspection rates. Rates apply from July 1, 2025 to June 30, 2026. Check for a newer schedule before you rely on it for a billing year.',
					url: 'https://api.sf.gov/documents/17453/Website_Fees_FY25-26_fgM2WjX.pdf',
					karl: 'Document Picker upload in the real CMS (see section-level karl note). The `url` above is the FY 2025–26 PDF\'s live SF.gov location (its pages read "FY 25-26" and "Revised 9/12/2025", and it does list the Healthy Housing apartment tiers and reinspection rates; checked 2026-12-13), so since 2026-12-13 the description says FY 2025–26, as the Topic\'s card for the same file does, and the two cards share this title. Until then it said "Rates apply from July 1, 2026 to June 30, 2027", which described a different file. The FY26-27 PDF (docs/source/hhvc-policy/2026-07-06-dph-ehb-fee-schedule-fy26-27.md) was obtained directly and has no confirmed public URL yet; do not publish this card until a live FY26-27 URL is confirmed, then point it there and change the year back.'
				}
			]
		},
		{
			heading: 'Related pages',
			karl: 'Resource Collection has no dedicated Related field (confirmed live) — maps to a second Body → Resources → "Resource section" item (Title = "Related pages"), using the same SF.gov page link blocks as the section above rather than a separate right-panel field. A Find complaints and inspection records card was dropped here on 2026-11-26: the same card is already under Owner obligations.',
			kind: 'placement',
			cardClass: 'title-only',
			cards: [
				{
					title: 'Healthy Housing and Vector Control',
					target: 'hhvcAgency',
					karl: 'SF.gov page link block within the "Related pages" Resource section (Body → Resources). No custom title or description field; Karl shows the linked page\'s own title.'
				},
				{
					title: 'What happens after you report a housing or pest problem',
					target: 'afterReport',
					karl: 'SF.gov page link block within the "Related pages" Resource section (Body → Resources). No custom title or description field; Karl shows the linked page\'s own title.'
				}
			]
		}
	],
	seoTitle: 'Property owner responsibilities | SF.gov',
	metaDescription:
		'Owner and manager duties for pests, vectors, and housing health under San Francisco Health Code Article 11.'
};
