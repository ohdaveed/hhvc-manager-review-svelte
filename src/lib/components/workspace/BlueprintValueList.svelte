<script lang="ts">
	import Check from '@lucide/svelte/icons/check';
	import type { PagePlacements } from '#lib/karl/placement.ts';
	import { linksOf, parseRichValue, type RichBlock, type RichInline } from '#lib/karl/richValue.ts';

	type BlueprintSlot = PagePlacements['panels'][number];
	type RichLink = ReturnType<typeof linksOf>[number];

	let {
		slot,
		copied,
		failed,
		onCopy
	}: {
		slot: BlueprintSlot;
		copied: string | null;
		failed: string | null;
		onCopy: (key: string, what: string, value: string) => void;
	} = $props();
</script>

{#snippet inlineRow(row: RichInline[])}
	<!-- prettier-ignore -->
	{#each row as part, i (i)}{#if part.kind === 'strong'}<strong>{part.text}</strong>{:else if part.kind === 'link'}<span class="bp-inline-link">{part.text}</span>{:else}{part.text}{/if}{/each}
{/snippet}

{#snippet paragraphLines(lines: RichInline[][])}
	<p>
		{#each lines as line, l (l)}{#if l > 0}<br />{/if}{@render inlineRow(line)}{/each}
	</p>
{/snippet}

{#snippet richBlocks(blocks: RichBlock[])}
	<div class="bp-value-text">
		{#each blocks as block, b (b)}
			{#if block.kind === 'p'}
				{@render paragraphLines(block.lines)}
			{:else}
				<svelte:element this={block.kind}>
					{#each block.items as item, n (n)}
						<li>{@render inlineRow(item)}</li>
					{/each}
				</svelte:element>
			{/if}
		{/each}
	</div>
{/snippet}

{#snippet linkTarget(link: RichLink)}
	{#if link.to.kind === 'external'}
		<span class="bp-links-kind">External link</span>
		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
		<a href={link.to.href} target="_blank" rel="noopener noreferrer">{link.to.href}</a>
	{:else if link.to.kind === 'internal'}
		<span class="bp-links-kind">Internal link</span>
		choose the page “{link.to.title}” in Karl
	{:else if link.to.kind === 'inert'}
		<span class="bp-links-kind bp-links-gap">No destination yet</span>
	{:else}
		<span class="bp-links-kind bp-links-gap">Unknown destination</span>
		{link.to.target}
	{/if}
{/snippet}

{#snippet linkList(links: RichLink[], what: string)}
	{#if links.length}
		<ul class="bp-links" aria-label={`Links in ${what}`}>
			{#each links as link, n (n)}
				<li>
					<span class="bp-links-text">“{link.text}”</span>
					{@render linkTarget(link)}
				</li>
			{/each}
		</ul>
	{/if}
{/snippet}

<ul class="bp-values">
	{#each slot.values as v, i (i)}
		{const key = $derived(`${slot.rawName}:${i}`)}
		{const same = $derived(v.label === slot.label)}
		{const what = $derived(same ? slot.label : `${slot.label}, ${v.label}`)}
		{const blocks = $derived(parseRichValue(v.value))}
		{const links = $derived(linksOf(blocks))}
		<li class="bp-value">
			<div class="bp-value-body">
				{#if !same}<span class="bp-value-label">{v.label}</span>{/if}
				{@render richBlocks(blocks)}
			</div>
			<button
				type="button"
				class="bp-copy"
				data-copied={copied === key ? '' : undefined}
				aria-label={`Copy ${what}`}
				onclick={() => onCopy(key, what, v.value)}
			>
				{#if copied === key}
					Copied
					<Check class="size-3.5" aria-hidden="true" />
				{:else}
					Copy
				{/if}
			</button>
			{@render linkList(links, what)}
		</li>
		{#if failed === key}
			<li class="bp-copy-failed">
				Couldn’t reach the clipboard. Select the text above and copy it by hand.
			</li>
		{/if}
	{/each}
</ul>
