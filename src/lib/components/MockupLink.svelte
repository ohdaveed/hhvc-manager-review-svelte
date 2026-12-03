<script lang="ts">
	import type { Snippet } from 'svelte';
	import { resolve } from '$app/paths';
	import { resolveLinkTarget } from '#lib/corpus/links.ts';

	/**
	 * A piece of mockup furniture that SF.gov draws as a link -- a Related or
	 * link-grid title, a card title, a CTA button -- rendered as a real anchor.
	 *
	 * Present only. Everywhere else these stay `EditTarget`s, because selecting
	 * the copy is the tool's interaction and an `<a>` cannot sit inside the
	 * select button. `target` is a card's or button's `url` or `target`, which
	 * take the same three shapes as an inline markdown link, so it goes through
	 * the same `resolveLinkTarget` that `MarkdownText` uses: a corpus page key
	 * opens that page's review, an `http(s)` address opens in a new tab, and `#`
	 * or anything unresolved renders as plain text, since a dead anchor fails axe.
	 */
	let {
		target,
		class: className = undefined,
		children
	}: {
		target: string | undefined;
		class?: string;
		children: Snippet;
	} = $props();

	const destination = $derived(target ? resolveLinkTarget(target) : undefined);
	const internalHref = $derived(
		destination?.kind === 'internal'
			? resolve('/review/[slug]', { slug: destination.slug })
			: undefined
	);
</script>

<!-- The external href is an absolute corpus address, which `resolve()` has
     nothing to say about; the internal one is resolved above. Same reasoning as
     MarkdownText's anchors. -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->
{#if destination?.kind === 'external'}
	<a
		class={className}
		href={destination.href}
		target="_blank"
		rel="noopener noreferrer"
		data-mockup-link="external"
	>
		{@render children()}
	</a>
{:else if internalHref}
	<a class={className} href={internalHref} data-mockup-link="internal">{@render children()}</a>
{:else}
	<span class={className}>{@render children()}</span>
{/if}
