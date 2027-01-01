export const reduceMoisture = {
	slug: 'sf.gov/reduce-moisture-and-mold-in-your-home',
	type: 'Information',
	title: 'Reduce moisture and mold in your home',
	summary:
		'For renters and owners. Learn what causes mold, who fixes it, and simple steps that keep your home dry.',
	reading: 'Grade 4–6',
	editorStatus: 'needs-review',
	topicTag: 'Agency: Healthy Housing and Vector Control',
	editorNote:
		'EDITED HERE 2026-12-31, not yet in Karl: 72 hours changed to 3 business days, per David Arrizon. COPIED FROM KARL 2026-12-29. The copy on this page is the unpublished Karl draft, page 112294, revision 1078486 (api.sf.gov/admin/pages/112294/edit/, address there: reduce-moisture-and-mold-in-your-home). The slug here is unchanged so saved decisions and edits stay attached. NOTES FROM BEFORE THE COPY, which may describe wording no longer here: New community-education Information page, planned in the source register as `reduceMoisture` (Phase 2 Information; docs/source/hhvc-policy/2026-07-02-mold-moisture-guidance.md and 2026-07-02-mold-tenants-landlords-guidance.md). The two SFDPH sources disagree slightly on the humidity target (below 55%, ideally 40-50%, versus below about 40-50%) and on furniture spacing (6 inches); this page uses "below 50%" and 6 inches — confirm with HHVC. UC ANR publishes no indoor-mold guidance (searched 2026-11-26), so the UC IPM links here cover pests that thrive in damp homes, and the general mold link is EPA. All external links verified 200 on 2026-11-26.',
	sections: [
		{
			heading: 'See a leak?',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			paragraphs: [
				'Tell your landlord in writing today. If they do not fix it, report it to the [Department of Building Inspection](https://www.sf.gov/report-residential-building-concern). They also handle mold caused by a leak.'
			]
		},
		{
			heading: 'Why mold is a health risk',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			paragraphs: [
				'Tiny mold spores are in every home. They only grow into visible mold when a surface stays wet. Stop the water, and you stop the mold.',
				'Mold can trigger asthma and allergies, especially in children and people with breathing problems. Mold can start to grow in just a couple of days, so act quickly.'
			],
			fieldKey: 'mold-is-a-moisture-problem',
			image: {
				src: '/images/mockup/mold-above-light-switch.webp',
				alt: 'Dark spots of mold spread across a damp wall above a light switch.',
				width: 1280,
				height: 960,
				credit: {
					title: 'Mold grows above a switch plate in this home',
					creator: 'FEMA',
					sourceUrl:
						'https://commons.wikimedia.org/wiki/File:Flooding_%5E_Severe_Storm_-_Memphis,_Tenn._,_May_28,_2011_--_Mold_grows_above_a_switch_plate_in_this_home._FEMA_mitigation_teams_are_emphatic_about_the_dangers_of_mold_and_have_precau_-_DPLA_-_ca96e17a8de030703b06da269682a80d.jpg',
					license: 'Public domain'
				}
			}
		},
		{
			heading: 'Where the water comes from',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			paragraphs: ['Who fixes mold usually depends on where the water comes from.'],
			bullets: [
				'**Leaks from outside,** like a roof or window frame. The owner must fix these.',
				'**Plumbing leaks,** like a dripping pipe or water heater. The owner must fix these.',
				'**Damp air** from cooking, showers, and breathing. It collects on cold walls and windows. Tenants can help by airing out the home. If a fan, vent, or window is broken, tell your landlord.'
			]
		},
		{
			heading: 'Let damp air out',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			paragraphs: [
				'Fresh, moving air is your best tool against mold. These steps cost little or nothing.'
			],
			bullets: [
				'**Open windows for 5 to 15 minutes a day.** This lets damp air out and drier air in, even on a foggy day.',
				'**Run the fan when you cook or shower.** Leave it on for 15 to 20 minutes after. To test a fan, see if it holds up a square of toilet paper. If a fan or vent is broken, tell your landlord.',
				'**Put lids on pots** when you cook.',
				'**Dry laundry in a dryer**, not on racks indoors.'
			],
			fieldKey: 'keep-your-home-dry-every-day'
		},
		{
			heading: 'Keep air moving along walls and in closets',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			bullets: [
				'Move furniture at least 6 inches away from outside walls so air can flow behind it.',
				'Wipe water off windows and sills when you see it.',
				'Leave space between clothes in closets, and leave closet doors a little open.'
			]
		},
		{
			heading: 'Check your humidity',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			paragraphs: [
				'A small gauge called a hygrometer measures how damp the air is. Try to keep humidity below 50%. If it stays higher, open windows more often or use a dehumidifier.'
			]
		},
		{
			heading: 'Clean small areas of mold',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			paragraphs: [
				'You can usually clean mold yourself if it covers less than 10 square feet. That is about 3 feet by 3 feet.'
			],
			bullets: [
				'**Do not clean it yourself** if you have asthma, a mold allergy, lung disease, or a weak immune system. Ask someone else.',
				'**Do not clean it yourself** if the area is larger. If you rent, tell your landlord.',
				'**If the water came from sewage,** stay away from it. Tell your landlord and report it to 311 right away. [Report a sewage leak or backup](sewageReport)',
				'Wear gloves, goggles, and an N-95 mask. Open a window.',
				'Scrub hard surfaces with soap and water. Dry them fully.',
				'You do not need bleach. Never mix bleach with ammonia or other cleaners. The gas is poisonous.',
				'Do not paint over mold.',
				'Wash moldy clothes in warm water and dry them completely.'
			],
			after: ['Mold comes back if the water problem is not fixed.']
		},
		{
			heading: 'Tell your landlord and report it',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			bullets: [
				'Tell your landlord in writing first when you can. Give them 3 business days to respond. This is not a legal requirement.',
				'If they do not fix a mold problem, report it. [Report mold](moldReport)',
				'We can act when mold on walls or ceilings covers at least 10 square feet in total.',
				'We cannot help with mold on personal items, like furniture or clothing.',
				'[Health Code rules for housing in plain language](article11Guide)'
			],
			fieldKey: 'when-to-report-mold-to-the-city'
		},
		{
			heading: 'Learn more about mold',
			karl: 'Maps to information_section -> Title and text: Title = this heading, Text = the copy below. A callout under it is the next Callout block.',
			kind: 'body',
			paragraphs: [
				'[University of California: Recursos en español](https://ipm.ucanr.edu/IPMPROJECT/recursos-espanol.html). Guías sobre plagas en español.'
			],
			bullets: [
				'[Video: Keep mold out of your home](https://www.youtube.com/watch?v=7A56JwN4cao). In this 2-minute video from the San Francisco Department of Public Health, a parent shows how airing out rooms and fixing leaks stops mold.',
				'[Centers for Disease Control and Prevention: Mold](https://www.cdc.gov/mold-health/about/index.html). How mold affects health.',
				'[Environmental Protection Agency: A brief guide to mold, moisture, and your home](https://www.epa.gov/mold/brief-guide-mold-moisture-and-your-home)'
			],
			fieldKey: 'learn-more'
		}
	],
	seoTitle: 'Reduce moisture and mold at home | SF.gov',
	metaDescription:
		'What causes mold, who fixes it, and daily steps San Francisco tenants can take to keep their home dry.'
};
