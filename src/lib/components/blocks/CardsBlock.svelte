<script>
	import EditTarget from '../EditTarget.svelte';
	import MarkdownText from '../MarkdownText.svelte';
	import MockupLink from '../MockupLink.svelte';
	import KarlOrphanNotice from '../KarlOrphanNotice.svelte';
	import { pageStore } from '$lib/stores/pageData.svelte';
	import { pagesByKey } from '$lib/data';

	/**
	 * `section.cards`: a grid of link-style items. 54 sections carry this key
	 * and none of them render today.
	 *
	 * A card's `target` (an internal routing id -- which other mockup page it
	 * points at) and `url` (a real destination) are two different shapes of
	 * the same "cards" key; only `url` is reader-visible copy (`extractCopy`
	 * reads it, not `target`), so a card with no `url` shows title/text only.
	 * Outside Present, titles never render as `<a href>` (in Present they are
	 * real links, through `MockupLink`) -- there is nothing in this tool for
	 * them to navigate to, and every reviewable string here already gets a
	 * click-to-select affordance via `EditTarget`, which is the tool's real
	 * interaction, not page navigation.
	 */
	let { cards, sectionKey, label } = $props();

	// Only resource tiles are a Karl component with a page-type rule; the other
	// card sets this renders are not checked. The section is found by the same
	// key `Section.svelte` derives, since it does not pass `component` in.
	const activePage = $derived(pageStore.pages.find((p) => p.id === pageStore.activePageId));
	// Topic pages draw cards as live sf.gov's link rows -- blue title, a
	// description, an arrow, a hairline rule -- rather than tiles (measured on
	// `topics--housing`, 2026-11-26). Live's description is the linked page's
	// own summary, so a card with no `text` shows its target's summary,
	// read-only: it belongs to that page, and is edited there.
	const linkRows = $derived(activePage?.type === 'Topic');
	/** @param {string | undefined} target */
	const targetSummary = (target) =>
		target
			? /** @type {Record<string, { summary?: string }>} */ (pagesByKey)[target]?.summary
			: undefined;
	const isResources = $derived(
		activePage?.sections?.find(
			/** @param {{ fieldKey?: string }} s @param {number} i */
			(s, i) => (s.fieldKey ?? `section-${i}`) === sectionKey
		)?.component === 'resources'
	);
</script>

{#if isResources}
	<KarlOrphanNotice component="resources" pageType={activePage?.type} />
{/if}

<ul class="cards-block">
	{#each cards as card, i (i)}
		<li class="cards-block-item">
			{#if card.title && pageStore.presenting}
				<!-- Present: the title is the link live draws (`MockupLink`). -->
				<h3
					class="cards-block-title"
					data-rewrite-field={`sections.${sectionKey}.cards.${i}.title`}
				>
					<MockupLink target={card.url ?? card.target}
						><MarkdownText value={card.title} interactive={false} /></MockupLink
					>
				</h3>
			{:else if card.title}
				<EditTarget
					as="h3"
					class="cards-block-title"
					fieldId={`sections.${sectionKey}.cards.${i}.title`}
					name={`${label} · Card [${i + 1}] Title`}
					value={card.title}
				/>
			{/if}
			{#if card.text}
				<EditTarget
					as="p"
					fieldId={`sections.${sectionKey}.cards.${i}.text`}
					name={`${label} · Card [${i + 1}] Text`}
					value={card.text}
				/>
			{:else if linkRows && targetSummary(card.target)}
				<p class="cards-block-desc">{targetSummary(card.target)}</p>
			{/if}
			{#if linkRows}
				<span class="cards-block-arrow" aria-hidden="true">
					<svg viewBox="0 0 24 24" fill="currentColor" width="20" height="24">
						<path
							d="M22.4142 12L13.7071 3.29285L12.2929 4.70706L18.5858 11L2 11V13L18.5858 13L12.2929 19.2928L13.7071 20.7071L22.4142 12Z"
						/>
					</svg>
				</span>
			{/if}
			<!-- sf.gov never prints a card's URL. It is copy, so it appears while
			     the card is being edited and stays out of the page otherwise. -->
			{#if card.url && pageStore.hasSelectionUnder(`sections.${sectionKey}.cards.${i}.`)}
				<EditTarget
					as="p"
					class="cards-block-url"
					fieldId={`sections.${sectionKey}.cards.${i}.url`}
					name={`${label} · Card [${i + 1}] Link`}
					value={card.url}
				/>
			{/if}
		</li>
	{/each}
</ul>

<style>
	.cards-block {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
		gap: 16px;
		margin: 16px 0;
		padding: 0;
		list-style: none;
	}

	.cards-block-item {
		border: 1px solid #e2e2e2;
		border-radius: 4px;
		padding: 4px 14px 14px;
	}

	:global(.cards-block-title) {
		font-family: var(--font-display);
		font-weight: 700;
	}

	:global(.cards-block-url) {
		font-size: 13px;
		color: var(--text-secondary, #1d4d70);
		word-break: break-all;
	}
</style>
