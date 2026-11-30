<script lang="ts">
	import SiteHeader from '#lib/components/sfgov/ds/SiteHeader.svelte';
	import SiteFooter from '#lib/components/sfgov/ds/SiteFooter.svelte';
	import './specimen.css';
</script>

<section aria-labelledby="chrome-h" class="spec">
	<h2 id="chrome-h" class="specimen-h2">SiteHeader and SiteFooter</h2>
	<p class="spec-note">
		Real links, a real language select and a real search form — unlike the inert mockup versions one
		folder up.
	</p>
	<div class="frame">
		<SiteHeader
			nav={[
				{ label: 'Services', href: '#' },
				{ label: 'Departments', href: '#' },
				{ label: 'Jobs', href: '#' },
				{ label: 'Contact', href: '#' }
			]}
			languages={[
				{ label: 'English', value: 'en' },
				{ label: 'Español', value: 'es' },
				{ label: '中文', value: 'zh' },
				{ label: 'Filipino', value: 'fil' }
			]}
		/>
	</div>
	<div class="frame">
		<SiteFooter
			contact={[
				{
					heading: 'Healthy Housing and Vector Control',
					body: '49 South Van Ness Ave, San Francisco'
				},
				{ heading: 'Report a problem', body: 'Call 311 or file online at any time.' }
			]}
			departments={[
				{ label: 'Public Health', href: '#' },
				{ label: 'Building Inspection', href: '#' },
				{ label: 'Rent Board', href: '#' }
			]}
			about={[
				{ label: 'About SF.gov', href: '#' },
				{ label: 'Accessibility', href: '#' },
				{ label: 'Privacy', href: '#' }
			]}
		/>
	</div>
</section>
