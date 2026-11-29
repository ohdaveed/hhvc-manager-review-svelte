<script lang="ts">
	import Check from '@lucide/svelte/icons/check';
	import { linksOf, parseRichValue, type RichInline } from '$lib/karl/richValue';

	let {
		slotLabel,
		slotRawName,
		index,
		label,
		value,
		copiedKey,
		failedKey,
		onCopy
	}: {
		slotLabel: string;
		slotRawName: string;
		index: number;
		label: string;
		value: string;
		copiedKey: string | null;
		failedKey: string | null;
		onCopy: (key: string, what: string, value: string) => void;
	} = $props();

	const key = $derived(`${slotRawName}:${index}`);
	// A one-value panel often names its value as itself ("Page title"):
	// say it once, on screen and in the button's name.
	const same = $derived(label === slotLabel);
	const what = $derived(same ? slotLabel : `${slotLabel}, ${label}`);
	const blocks = $derived(parseRichValue(value));
	const links = $derived(linksOf(blocks));
</script>

<!-- One line of a value: its words, bold where the copy is bold, and a link
     shown by its label. A link is a span, not an anchor: the box selects on a
     click, and where each link goes is listed under it. One line of markup, so
     no newline lands between two parts and renders as a stray space. -->
{#snippet inlineRow(row: RichInline[])}
	<!-- prettier-ignore -->
	{#each row as part, i (i)}{#if part.kind === 'strong'}<strong>{part.text}</strong>{:else if part.kind === 'link'}<span class="bp-inline-link">{part.text}</span>{:else}{part.text}{/if}{/each}
{/snippet}

<li class="bp-value">
	<div class="bp-value-body">
		{#if !same}<span class="bp-value-label">{label}</span>{/if}
		<!-- The value as text: no markdown brackets, asterisks or
		     dashes, on screen or on the clipboard. -->
		<div class="bp-value-text">
			{#each blocks as block, b (b)}
				{#if block.kind === 'p'}
					<p>
						{#each block.lines as line, l (l)}{#if l > 0}<br />{/if}{@render inlineRow(line)}{/each}
					</p>
				{:else}
					<svelte:element this={block.kind}>
						{#each block.items as item, n (n)}
							<li>{@render inlineRow(item)}</li>
						{/each}
					</svelte:element>
				{/if}
			{/each}
		</div>
	</div>
	<button
		type="button"
		class="bp-copy"
		data-copied={copiedKey === key ? '' : undefined}
		aria-label={`Copy ${what}`}
		onclick={() => onCopy(key, what, value)}
	>
		{#if copiedKey === key}
			Copied
			<Check class="size-3.5" aria-hidden="true" />
		{:else}
			Copy
		{/if}
	</button>
	{#if links.length}
		<!-- Where each link goes, in the terms Karl's link tool asks
		     for. An SF.gov page is picked in Karl's chooser, so no
		     paste can bring it; an outside address is spelled out to
		     check, or to add again after a plain paste. -->
		<ul class="bp-links" aria-label={`Links in ${what}`}>
			{#each links as link, n (n)}
				<li>
					<span class="bp-links-text">“{link.text}”</span>
					{#if link.to.kind === 'external'}
						<span class="bp-links-kind">External link</span>
						<!-- An absolute address from the corpus, which `resolve()`,
						     a resolver for this app's own routes, has nothing to
						     say about. -->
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
				</li>
			{/each}
		</ul>
	{/if}
</li>
{#if failedKey === key}
	<li class="bp-copy-failed">
		Couldn’t reach the clipboard. Select the text above and copy it by hand.
	</li>
{/if}

<style>
	/* The text box and its Copy button share a row, the button at the box's
	   foot; the value's link notes wrap onto a row of their own beneath. */
	.bp-value {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: 4px 8px;
	}

	.bp-value-body {
		flex: 1 1 0;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 3px;
	}

	.bp-value-label {
		font-size: 0.6875rem;
		font-weight: 600;
		letter-spacing: 0.02em;
		color: #545b64;
	}

	/* One click selects the whole value, for when the clipboard is refused. */
	.bp-value-text {
		padding: 7px 10px;
		border: 1px solid #c6cdd4;
		border-radius: 4px;
		background: #ffffff;
		font-size: 0.8125rem;
		line-height: 1.125rem;
		color: #1c2b39;
		overflow-wrap: anywhere;
		user-select: all;
		-webkit-user-select: all;
		cursor: text;
	}

	/* The value's own structure. Tailwind's reset strips list markers and
	   margins, so the list look is stated here. */
	.bp-value-text :is(p, ul, ol) {
		margin: 0;
	}

	.bp-value-text :is(p, ul, ol) + :is(p, ul, ol) {
		margin-top: 8px;
	}

	.bp-value-text ul {
		padding-left: 18px;
		list-style: disc;
	}

	.bp-value-text ol {
		padding-left: 20px;
		list-style: decimal;
	}

	.bp-value-text li + li {
		margin-top: 2px;
	}

	.bp-inline-link {
		color: #1b519e;
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	/* Where each link in the value goes. */
	.bp-links {
		flex: 1 0 100%;
		margin: 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 2px;
		font-size: 0.75rem;
		line-height: 1.0625rem;
		color: #3d4551;
		overflow-wrap: anywhere;
	}

	.bp-links-text {
		color: #1c2b39;
		font-weight: 600;
	}

	.bp-links-kind {
		margin: 0 2px;
		padding: 0 5px;
		border-radius: 3px;
		background: #eef1f4;
		color: #3d4551;
		font-weight: 600;
		white-space: nowrap;
	}

	.bp-links-gap {
		background: #fdebd8;
		color: #8a3a06;
	}

	.bp-links a {
		color: #1b519e;
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.bp-copy {
		flex: none;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		min-width: 84px;
		min-height: 44px;
		padding: 0 12px;
		border: 1px solid #1b519e;
		border-radius: 6px;
		background: #ffffff;
		color: #1b519e;
		font-size: 0.8125rem;
		font-weight: 600;
		cursor: pointer;
	}

	.bp-copy[data-copied] {
		border-color: #1f7a4d;
		background: #e7f4ec;
		color: #1f7a4d;
	}

	.bp-copy-failed {
		font-size: 0.75rem;
		color: #8c1d18;
	}
</style>
