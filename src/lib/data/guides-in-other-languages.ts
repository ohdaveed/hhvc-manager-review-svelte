export const languageGuides = {
	slug: 'sf.gov/guides-in-other-languages',
	type: 'Resource Collection',
	title: 'Guides in other languages',
	summary:
		'Get bed bug and mosquito guides, pest videos, and the tenant complaint form in a language besides English.',
	reading: 'Grade 6',
	proposed: true,
	editorNote:
		'PROPOSED PAGE — not in the current 29. `design/HHVC Page Ideas.dc.html` observes that the three existing Resource Collections are organised by AUDIENCE, and proposes three organised by ARTIFACT — the downloads a person is sent to find after a phone call, which is the other way people arrive. The language list was a flagged PLACEHOLDER until 2026-12-12, when the real translated files on the live resource collection replaced it: Chinese, Gujarati, Hindi, Russian, Spanish and Tagalog. The source plan’s proposed Vietnamese has no document, and Spanish exists only inside the four-language complaint form (the live collection says nine guides are "also available in Spanish" but links no Spanish file). The pest, mold and tenant rights placeholders were removed rather than filled: no translated rodent, mold or tenant-rights guide exists. The audience list was removed (2026-11-26): the introductory text already speaks to the reader, and Resource Collection has no things_to_know or intro panel to hold it.',
	editorStatus: 'needs-review',
	sections: [
		{
			heading: 'Find a guide in your language',
			fieldKey: 'about-these-guides',
			karl: 'Maps to Introductory text. Kept short — Resource Collection puts its weight in the Body, and a long preamble pushes the documents below the fold.',
			kind: 'body',
			paragraphs: [
				'These are the Healthy Housing guides we have in languages other than English. If the guide you need is not here, call 311 and ask for an interpreter.'
			]
		},
		{
			heading: 'Chinese (中文)',
			karl: "Maps to the Body panel → Documents block, one Document section per language (Title = this heading). Each card is a document with its own title and text, so the copy is authored here. Filled on 2026-12-12 from the live resource collection (sf.gov/resource--2024--healthy-housing-and-vermin-information), which is to be retired: every translated file it links that still opens (16 of 18; the Building Manager's Guide in Chinese and Filipino return 404). The translated files sit under sf.gov/sites/default/files, not api.sf.gov/documents, so each needs uploading through the Document Picker. Before publishing: title and describe each document in its own language (the English titles here are for review), and ask HHVC for current versions. The dated ones are 2011 to 2015 PDFs, and none is accessible HTML, and the complaint form still prints the old 1390 Market St address.",
			kind: 'body',
			cardClass: 'authored',
			cards: [
				{
					title: 'Tenant complaint form in English, Spanish, Tagalog, and Chinese (PDF)',
					text: 'For tenants. Tell your landlord in writing about bed bugs, cockroaches, rodents, or mold. One form in English, Spanish, Tagalog, and Chinese.',
					url: 'https://api.sf.gov/documents/23130/BBComplaintReportForm_g120G9V.pdf'
				},
				{
					title: 'Prepare your unit for bed bug treatment in Chinese (PDF)',
					text: 'For tenants. How to get your unit ready for bed bug treatment.',
					url: 'https://www.sf.gov/sites/default/files/2024-01/GuidelinesforUnitPreparation_chinese.pdf'
				},
				{
					title: 'Bed bug guide for tenants in Chinese (PDF)',
					text: 'For tenants. Learn about bed bugs and how to prevent them.',
					url: 'https://www.sf.gov/sites/default/files/2024-02/TenantsGuideChinese.pdf'
				},
				{
					title: 'Mosquito prevention flyer in Chinese (PDF)',
					text: 'How to stop mosquitoes from breeding at home and avoid bites.',
					url: 'https://www.sf.gov/sites/default/files/2024-01/mosqflyer_chinese.pdf'
				},
				{
					title: 'Bed bug guide for hotel managers in Chinese (PDF)',
					text: 'For residential hotel (SRO) managers. How to prevent and control bed bugs.',
					url: 'https://www.sf.gov/sites/default/files/2024-02/ManagersGuideChinese.pdf'
				},
				{
					title: 'Sample bed bug plan for owners in Chinese (PDF)',
					text: "For owners and managers. Goes through each owner duty in the City's bed bug rules.",
					url: 'https://www.sf.gov/sites/default/files/2024-01/BBWrittenPlan_Chinese.pdf'
				}
			]
		},
		{
			heading: 'Gujarati (ગુજરાતી)',
			karl: 'Maps to the Body panel → Documents block, a Document section for this language. Same notes as the first language section.',
			kind: 'body',
			cardClass: 'authored',
			cards: [
				{
					title: 'Bed bug guide for tenants in Gujarati (PDF)',
					text: 'For tenants. Learn about bed bugs and how to prevent them.',
					url: 'https://www.sf.gov/sites/default/files/2024-02/TenantsGuideGujarati.pdf'
				},
				{
					title: 'Bed bug guide for hotel managers in Gujarati (PDF)',
					text: 'For residential hotel (SRO) managers. How to prevent and control bed bugs.',
					url: 'https://www.sf.gov/sites/default/files/2024-02/ManagersGuideGujarati.pdf'
				},
				{
					title: 'Sample bed bug plan for owners in Gujarati (PDF)',
					text: "For owners and managers. Goes through each owner duty in the City's bed bug rules.",
					url: 'https://www.sf.gov/sites/default/files/2024-01/BBWrittenPlan_Gujarati.pdf'
				},
				{
					title: 'Bed bug complaint response log in Gujarati (PDF)',
					text: 'For hotel managers. Record each bed bug complaint and what you did about it.',
					url: 'https://www.sf.gov/sites/default/files/2024-01/BBComplaintResponseLog_Gujarati.pdf'
				}
			]
		},
		{
			heading: 'Hindi (हिन्दी)',
			karl: 'Maps to the Body panel → Documents block, a Document section for this language. Same notes as the first language section.',
			kind: 'body',
			cardClass: 'authored',
			cards: [
				{
					title: 'Tenant complaint form in Hindi (PDF)',
					text: 'For tenants. Tell your landlord in writing about bed bugs, cockroaches, rodents, or mold.',
					url: 'https://www.sf.gov/sites/default/files/2024-01/BBComplaintReportForm_Hindi.pdf'
				},
				{
					title: 'Bed bug guide for tenants in Hindi (PDF)',
					text: 'For tenants. Learn about bed bugs and how to prevent them.',
					url: 'https://www.sf.gov/sites/default/files/2024-02/TenantsGuideHindi.pdf'
				},
				{
					title: 'Bed bug guide for hotel managers in Hindi (PDF)',
					text: 'For residential hotel (SRO) managers. How to prevent and control bed bugs.',
					url: 'https://www.sf.gov/sites/default/files/2024-02/ManagersGuideHindi.pdf'
				},
				{
					title: 'Sample bed bug plan for owners in Hindi (PDF)',
					text: "For owners and managers. Goes through each owner duty in the City's bed bug rules.",
					url: 'https://www.sf.gov/sites/default/files/2024-01/BBWrittenPlan_Hindi.pdf'
				},
				{
					title: 'Bed bug complaint response log in Hindi (PDF)',
					text: 'For hotel managers. Record each bed bug complaint and what you did about it.',
					url: 'https://www.sf.gov/sites/default/files/2024-01/BBComplaintResponseLog_Hindi.pdf'
				}
			]
		},
		{
			heading: 'Russian (Русский)',
			karl: 'Maps to the Body panel → Documents block, a Document section for this language. Same notes as the first language section.',
			kind: 'body',
			cardClass: 'authored',
			cards: [
				{
					title: 'Mosquito prevention flyer in Russian (PDF)',
					text: 'How to stop mosquitoes from breeding at home and avoid bites.',
					url: 'https://www.sf.gov/sites/default/files/2024-01/mosqflyer_russian.pdf'
				}
			]
		},
		{
			heading: 'Spanish (Español)',
			karl: 'Maps to the Body panel → Documents block, a Document section for this language. Same notes as the first language section.',
			kind: 'body',
			cardClass: 'authored',
			cards: [
				{
					title: 'Tenant complaint form in English, Spanish, Tagalog, and Chinese (PDF)',
					text: 'For tenants. Tell your landlord in writing about bed bugs, cockroaches, rodents, or mold. One form in English, Spanish, Tagalog, and Chinese.',
					url: 'https://api.sf.gov/documents/23130/BBComplaintReportForm_g120G9V.pdf'
				}
			]
		},
		{
			heading: 'Tagalog (Filipino)',
			karl: 'Maps to the Body panel → Documents block, a Document section for this language. Same notes as the first language section.',
			kind: 'body',
			cardClass: 'authored',
			cards: [
				{
					title: 'Tenant complaint form in English, Spanish, Tagalog, and Chinese (PDF)',
					text: 'For tenants. Tell your landlord in writing about bed bugs, cockroaches, rodents, or mold. One form in English, Spanish, Tagalog, and Chinese.',
					url: 'https://api.sf.gov/documents/23130/BBComplaintReportForm_g120G9V.pdf'
				},
				{
					title: 'Mosquito prevention flyer in Tagalog (PDF)',
					text: 'How to stop mosquitoes from breeding at home and avoid bites.',
					url: 'https://www.sf.gov/sites/default/files/2024-01/mosqflyer_tagalog.pdf'
				}
			]
		},
		{
			heading: 'Videos in Chinese (中文)',
			karl: "Maps to the Body panel → Resources block, a Resource section for this language's videos (Title = this heading). Split out of the Chinese Document section on 2026-12-13: Karl gathers every Document section under one Documents heading and every Resource section under one Resources heading, so videos left inside a language's documents could not stay beside them. Each card is an External link with its own title and text.",
			kind: 'body',
			cardClass: 'authored',
			cards: [
				{
					title: 'Video in Chinese: keep roaches away',
					text: '5 easy steps to keep cockroaches out of your home.',
					url: 'https://www.youtube.com/watch?v=REimdNDUDrM',
					karl: 'Not a document: an External link in this Resource section, not a Document Picker upload. Children’s EHP SFDPH on YouTube; the retiring resource collection lists it.'
				},
				{
					title: 'Video in Chinese: keep mold out of your home',
					text: 'A parent shows how airing out rooms and fixing leaks stops mold.',
					url: 'https://www.youtube.com/watch?v=Xri8N4EJdL4',
					karl: 'Not a document: an External link in this Resource section, not a Document Picker upload. Children’s EHP SFDPH on YouTube; the retiring resource collection lists it.'
				}
			]
		},
		{
			heading: 'Videos in Spanish (Español)',
			karl: "Maps to the Body panel → Resources block, a Resource section for this language's videos (Title = this heading). Split out of the Spanish Document section on 2026-12-13: Karl gathers every Document section under one Documents heading and every Resource section under one Resources heading, so videos left inside a language's documents could not stay beside them. Each card is an External link with its own title and text.",
			kind: 'body',
			cardClass: 'authored',
			cards: [
				{
					title: 'Video in Spanish: keep roaches away',
					text: '5 easy steps to keep cockroaches out of your home.',
					url: 'https://www.youtube.com/watch?v=Jw5TB3Kgoeo',
					karl: 'Not a document: an External link in this Resource section, not a Document Picker upload. Children’s EHP SFDPH on YouTube; the retiring resource collection lists it.'
				},
				{
					title: 'Video in Spanish: keep mold out of your home',
					text: 'A parent shows how airing out rooms and fixing leaks stops mold.',
					url: 'https://www.youtube.com/watch?v=o1TlLA6g7Xg',
					karl: 'Not a document: an External link in this Resource section, not a Document Picker upload. Children’s EHP SFDPH on YouTube; the retiring resource collection lists it.'
				}
			]
		},
		{
			heading: 'Related pages',
			karl: 'Resource Collection has no Related field, so this maps to a second Body → Resources → "Resource section" item (Title = "Related pages"), the same shape as property-owner-responsibilities-hhvc. Cards publish the destination page’s own title and nothing else.',
			kind: 'body',
			cardClass: 'title-only',
			cards: [
				{ title: 'Healthy housing conditions', target: 'healthyHousingTopic' },
				{ title: 'Learn what Healthy Housing and Vector Control can inspect', target: 'scopeInfo' },
				{ title: 'Report a pest problem, start to finish', target: 'stepPestReport' }
			]
		},
		{
			heading: 'Getting help in your language',
			component: 'custom',
			karl: 'Maps to Custom section (one Title and text block: Title = this heading, Text = the paragraph and the bullets, with the Link tool carrying the internal link). Custom section renders after the Body, so this section sits last in the data too. Until 2026-12-13 it sat before Related pages, and this note sent it to a Body → Resources block, which holds links, not prose. It is tagged `component: custom` so the transcript sends it to Custom section rather than to Introductory text, which renders above the documents.',
			kind: 'body',
			paragraphs: [
				'You do not need a written guide to get help. Interpretation is available when you call, and for an inspection.'
			],
			bullets: [
				'Call 311 and say which language you need.',
				'Ask for an interpreter before an inspection, not on the day.',
				'[Tenant rights when reporting housing conditions](tenantRights)'
			]
		}
	],
	partnerAgencies: [
		{
			title: '311 Customer Service Center',
			url: 'https://www.sf.gov/departments--311-customer-service-center'
		},
		{
			title: 'Environmental Health',
			url: 'https://www.sf.gov/departments--department-public-health--environmental-health'
		}
	],
	seoTitle: 'Guides in other languages | SF.gov',
	metaDescription:
		'Bed bug and mosquito guides, pest videos, and the tenant complaint form in Chinese, Gujarati, Hindi, Russian, Spanish, and Tagalog.'
};
