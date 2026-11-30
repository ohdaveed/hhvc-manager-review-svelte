<script lang="ts">
	import PageHeader from '$lib/components/sfgov/ds/PageHeader.svelte';
	import PageAlert from '$lib/components/sfgov/ds/PageAlert.svelte';
	import ListItem from '$lib/components/sfgov/ds/ListItem.svelte';
	import Spotlight from '$lib/components/sfgov/ds/Spotlight.svelte';
	import DataTable from '$lib/components/sfgov/ds/DataTable.svelte';
	import OnThisPage from '$lib/components/sfgov/ds/OnThisPage.svelte';
	import './specimen.css';

	const sections = [
		{ heading: 'What to know before you start' },
		{ heading: 'What to do' },
		{ heading: 'Supporting information' }
	];

	// Inline so the specimen never depends on a file that may not be copied yet.
	const photo =
		"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='420' height='315'%3E%3Crect width='420' height='315' fill='%23EFEFEC'/%3E%3Crect width='420' height='315' fill='none' stroke='%23C9CACA' stroke-width='2'/%3E%3Ctext x='210' y='160' font-family='monospace' font-size='13' fill='%235B5F63' text-anchor='middle'%3EPHOTO 4:3%3C/text%3E%3C/svg%3E";
</script>

<section aria-labelledby="alerts-h" class="spec">
	<h2 id="alerts-h" class="specimen-h2">PageAlert</h2>
	<p class="spec-note">
		One per page. <code>danger</code> is <code>role="alert"</code>; the other four are
		<code>role="status"</code>, so an archive notice does not interrupt a screen reader
		mid-sentence.
	</p>
	<div class="stack">
		<PageAlert kind="information" title="Inspections are running about two weeks out">
			File the report anyway — the queue is ordered by the date you file.
		</PageAlert>
		<PageAlert kind="success" title="Your report was filed">
			Your case number is EH-2026-00412. An inspector will contact you.
		</PageAlert>
		<PageAlert kind="warning" title="This form closes at 5pm on Friday">
			Reports filed after Friday are handled the following week.
		</PageAlert>
		<PageAlert kind="danger" title="This building has an open Notice of Violation">
			Corrections are due 30 September 2026. Ask for an extension before the deadline, not after.
		</PageAlert>
		<PageAlert kind="archive" title="This page is no longer maintained" dismissible>
			It describes the 2024 fee schedule. See Healthy Housing fees and deadlines for current rates.
		</PageAlert>
	</div>
</section>

<section aria-labelledby="header-h" class="spec">
	<h2 id="header-h" class="specimen-h2">PageHeader</h2>
	<p class="spec-note">One H1, sentence case, under 65 characters. The lede runs under 110.</p>
	<div class="frame">
		<PageHeader
			eyebrow="Transaction"
			title="Report rats, mice, and other four-legged problems"
			subtitle="Report rats, mice, raccoons, bats, or other four-legged pest problems in a home, building, yard, or shared area."
			partOf={{ label: 'Healthy Housing and Vector Control', href: '/hhvc' }}
		/>
	</div>
</section>

<section aria-labelledby="otp-h" class="spec">
	<h2 id="otp-h" class="specimen-h2">OnThisPage</h2>
	<p class="spec-note">
		Renders nothing below two headings. Entries are real anchors here; the mockup version at
		<code>sfgov/OnThisPage.svelte</code> renders inert spans on purpose.
	</p>
	<div class="frame frame-narrow">
		<OnThisPage {sections} />
	</div>
</section>

<section aria-labelledby="spot-h" class="spec">
	<h2 id="spot-h" class="specimen-h2">Spotlight</h2>
	<p class="spec-note">One per page. Three hues x light/dark, three layouts.</p>
	<div class="stack">
		<Spotlight
			tone="primary"
			layout="side"
			title="Free integrated pest management workshop"
			image={photo}
			credit={{ label: 'SF Environment', href: '#' }}
			action={{ label: 'Request a session', href: '#' }}
		>
			Request a free session for tenant groups, resident councils, and community organizations in
			San Francisco.
		</Spotlight>
		<Spotlight
			tone="primary"
			dark
			layout="none"
			title="Report standing water"
			action={{ label: 'Start a report', href: '#' }}
		>
			Standing water in a yard, roof, gutter, or catch basin is where mosquitoes breed. Tell us and
			we will treat or remove it.
		</Spotlight>
		<Spotlight
			tone="secondary"
			layout="none"
			title="Guides in other languages"
			action={{ label: 'Browse the guides', href: '#' }}
		>
			Pest, mold, and tenant rights guides in Spanish, Chinese, Filipino, Russian, and Vietnamese.
		</Spotlight>
		<Spotlight
			tone="secondary"
			dark
			layout="none"
			title="Request an interpreter"
			action={{ label: 'Ask for an interpreter', href: '#' }}
		>
			Ask for an interpreter or a translated notice before a Healthy Housing inspection.
		</Spotlight>
		<Spotlight
			tone="accent"
			layout="none"
			title="Your Notice of Violation has a deadline"
			action={{ label: 'Read what it means', href: '#' }}
		>
			A notice lists the conditions to correct and the date they are due. Contact the investigator
			named on it before that date if you need more time.
		</Spotlight>
		<Spotlight
			tone="accent"
			dark
			layout="none"
			title="Pay a Healthy Housing citation"
			action={{ label: 'Pay your citation', href: '#' }}
		>
			A penalty issued after an uncorrected Notice of Violation or a missed re-inspection.
		</Spotlight>
	</div>
</section>

<section aria-labelledby="list-h" class="spec">
	<h2 id="list-h" class="specimen-h2">ListItem</h2>
	<p class="spec-note">Link text is the full title. Never "Read more".</p>
	<div class="stack">
		<ListItem
			title="Free mosquito education workshop"
			href="#"
			meta={[
				{ icon: 'date', label: '12 September 2026' },
				{ icon: 'time', label: '10:00am – 11:30am' },
				{ icon: 'location', label: '49 South Van Ness Ave' }
			]}
		>
			Request a free mosquito science workshop for schools, camps, museums, and science fairs.
		</ListItem>
		<ListItem title="Free IPM education workshop" href="#" badge={{ label: 'Cancelled' }}>
			This session was cancelled. The next one is scheduled for October.
		</ListItem>
	</div>
</section>

<section aria-labelledby="table-h" class="spec">
	<h2 id="table-h" class="specimen-h2">DataTable</h2>
	<p class="spec-note">
		A real <code>&lt;table&gt;</code> with <code>&lt;th scope&gt;</code>. Three columns or fewer.
		Report is the only Karl type that supports tables.
	</p>
	<DataTable
		caption="Inspection outcomes by district, 2025"
		headers={['District', 'Inspections', 'Notices issued']}
		rows={[
			{ cells: [{ label: 'Mission', href: '#' }, '412', '96'] },
			{ cells: [{ label: 'Tenderloin', href: '#' }, '388', '141'] },
			{ cells: [{ label: 'Bayview', href: '#' }, '265', '72'] }
		]}
	/>
	<p class="spec-caption">Row layout, with a header cell down the left:</p>
	<DataTable
		caption="Fee schedule for apartment buildings"
		layout="row"
		rows={[
			{ header: '3–6 units', cells: ['$189 per year'] },
			{ header: '7–29 units', cells: ['$372 per year'] },
			{ header: '30+ units', cells: ['$744 per year'] }
		]}
	/>
</section>
