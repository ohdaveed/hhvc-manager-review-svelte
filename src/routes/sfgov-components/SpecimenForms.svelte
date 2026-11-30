<script lang="ts">
	import TextField from '#lib/components/sfgov/ds/TextField.svelte';
	import TextAreaField from '#lib/components/sfgov/ds/TextAreaField.svelte';
	import ChoiceGroup from '#lib/components/sfgov/ds/ChoiceGroup.svelte';
	import Dropdown from '#lib/components/sfgov/ds/Dropdown.svelte';
	import './specimen.css';

	// Demo bindings. Named so the panel below reads as a form, not as noise.
	let addressValue = $state('');
	let unitValue = $state('');
	let detailsValue = $state('');
	let problemTypes = $state<string[]>(['pests']);
	let contactMethod = $state('email');
	let neighborhood = $state('');
</script>

<section aria-labelledby="fields-h" class="spec">
	<h2 id="fields-h" class="specimen-h2">Form fields</h2>
	<p class="spec-note">
		Labels are always visible and always above the field, help text between the two. Errors are 2px
		and a glyph, never colour alone.
	</p>

	{#snippet dollar()}${/snippet}
	{#snippet sqft()}sq ft{/snippet}

	<div class="grid">
		<TextField
			label="Street address"
			help="The address where the problem is, not your mailing address."
			placeholder="1650 Mission St"
			bind:value={addressValue}
		/>
		<TextField
			label="Unit number"
			help="Leave blank for a whole building."
			bind:value={unitValue}
		/>

		<TextField
			label="Email address"
			type="email"
			error="Enter an email address in the format name@example.com"
			value="not-an-email"
		/>
		<TextField label="Case number" value="EH-2026-00412" disabled />
		<TextField label="Amount owed" prefix={dollar} value="1,240.00" />
		<TextField label="Parcel size" suffix={sqft} value="2,400" />
	</div>

	<div class="grid">
		<TextAreaField
			label="Describe the problem"
			help="What you saw, where, and when it started."
			rows={4}
			bind:value={detailsValue}
		/>
		<TextAreaField
			label="Describe the problem"
			error="Enter a description so the inspector knows what to look for."
			rows={4}
		/>
	</div>

	<div class="grid">
		<ChoiceGroup
			type="checkbox"
			legend="What are you reporting?"
			help="Choose all that apply."
			bind:value={problemTypes}
			options={[
				{ label: 'Rats, mice, or other four-legged pests', value: 'pests' },
				{ label: 'Cockroaches, bed bugs, or other insects', value: 'insects' },
				{ label: 'Garbage, filth, or overgrown vegetation', value: 'garbage' },
				{ label: 'Mold or water damage', value: 'mold' },
				{ label: 'Not listed here', value: 'other', disabled: true }
			]}
		/>
		<ChoiceGroup
			type="radio"
			legend="How should we contact you?"
			bind:value={contactMethod}
			options={[
				{ label: 'Email', value: 'email' },
				{ label: 'Phone', value: 'phone' },
				{ label: 'Do not contact me', value: 'none' }
			]}
		/>
	</div>

	<div class="grid">
		<Dropdown
			label="Neighborhood"
			help="Six or more options is a dropdown; fewer is radios."
			bind:value={neighborhood}
			options={[
				{
					group: 'North',
					options: [
						{ label: 'Chinatown', value: 'chinatown' },
						{ label: 'North Beach', value: 'north-beach' },
						{ label: 'Russian Hill', value: 'russian-hill' }
					]
				},
				{
					group: 'South',
					options: [
						{ label: 'Bayview', value: 'bayview' },
						{ label: 'Mission', value: 'mission' },
						{ label: 'Excelsior', value: 'excelsior' }
					]
				}
			]}
		/>
		<Dropdown
			label="Neighborhood"
			error="Choose the neighborhood where the problem is."
			options={[{ label: 'Mission', value: 'mission' }]}
		/>
		<Dropdown
			label="Neighborhood"
			value="mission"
			options={[{ label: 'Mission', value: 'mission' }]}
			disabled
		/>
	</div>
</section>
