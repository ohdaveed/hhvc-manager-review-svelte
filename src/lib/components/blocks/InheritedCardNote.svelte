<script lang="ts">
	import CircleAlert from '@lucide/svelte/icons/circle-alert';
	import Link from '@lucide/svelte/icons/link';
	import { resolve } from '$app/paths';

	/**
	 * The words under an inherited card saying whose they are. Not copy: Karl
	 * publishes the linked page's own words here, so the card is read-only and
	 * this is where to change them. A missing linked page is said in words too,
	 * never by colour alone.
	 */
	let { href }: { href: `/review/${string}` | null } = $props();
</script>

<p class="inherited-card-note">
	{#if href}
		<Link class="inherited-card-icon" aria-hidden="true" />
		<a href={resolve(href)}>From the linked page</a>
	{:else}
		<CircleAlert class="inherited-card-icon" aria-hidden="true" />
		Linked page not found: Karl will show nothing here
	{/if}
</p>

<style>
	.inherited-card-note {
		display: flex;
		align-items: center;
		gap: 4px;
		margin: 4px 0 0;
		font-size: 13px;
		line-height: 20px;
		color: #4f4f4f;
	}
	.inherited-card-note :global(.inherited-card-icon) {
		width: 14px;
		height: 14px;
		flex: none;
	}
	.inherited-card-note a {
		color: inherit;
		text-decoration: underline;
	}
</style>
