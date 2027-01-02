<script lang="ts">
	import { goto } from '$app/navigation';
	import { buildSitemap, typeBreakdown, type Publishes } from '#lib/karl/sitemap.ts';
	import { resolve } from '$app/paths';
	import { isDraftPath, reviewHrefFor } from '#lib/corpus/draftPath.ts';
	import { pageStore } from '#lib/stores/pageData.svelte.ts';

	/* Corpus pages and Karl link inheritance; drafts omitted since nothing links to unpublished pages. */
	let { onExit }: { onExit: () => void } = $props();

	const corpusPages = $derived(pageStore.pages.filter((p) => !isDraftPath(p.id)));
	const entries = $derived(buildSitemap(corpusPages));
	const breakdown = $derived(typeBreakdown(corpusPages));

	let query = $state('');
	let filterInput = $state<HTMLInputElement | null>(null);
	const needle = $derived(query.trim().toLowerCase());
	const filteredEntries = $derived(
		needle === ''
			? entries
			: entries.filter(
					(e) =>
						e.title.toLowerCase().includes(needle) ||
						e.slug.toLowerCase().includes(needle) ||
						e.type.toLowerCase().includes(needle)
				)
	);

	// Escape clears a non-empty filter before the layout's window Escape handler closes the site map.
	function onFilterKeydown(event: KeyboardEvent) {
		if (event.key !== 'Escape' || query === '') return;
		query = '';
		event.preventDefault();
	}

	function clearSearch() {
		query = '';
		filterInput?.focus();
	}

	/** What Karl does with the card text the referring page wrote. */
	const PUBLISHES: Record<Publishes, string> = {
		authored: 'Your card text publishes',
		'title-only': 'Karl prints the destination’s title; your card text is dropped',
		inherits: 'Karl prints the destination’s title and summary; your card text is dropped',
		unknown: 'Not settled. Check with the content team before typing anything from these cards'
	};

	/** The card's distinct rules, each naming its sections when they differ: "Report pests: …". */
	function cardRules(links: { sectionHeading: string; publishes: Publishes }[]): string[] {
		const sections: { heading: string; rule: Publishes }[] = [];
		for (const link of links)
			if (!sections.some((s) => s.heading === link.sectionHeading))
				sections.push({ heading: link.sectionHeading, rule: link.publishes });
		const rules = [...new Set(sections.map((s) => s.rule))];
		return rules.map((rule) =>
			rules.length > 1
				? `${sections
						.filter((s) => s.rule === rule)
						.map((s) => s.heading)
						.join(', ')}: ${PUBLISHES[rule]}`
				: PUBLISHES[rule]
		);
	}

	function open(id: string | undefined) {
		if (!id) return;
		// The layout renders this view while mode is 'sitemap', whatever the URL.
		pageStore.showReview();
		goto(resolve(reviewHrefFor(id)));
	}
</script>

<div class="sitemap">
	<nav class="sm-header" aria-label="Site map">
		<div class="sm-head-left">
			<h2 class="sm-title">Site map</h2>
			<p class="sm-meta" title="{entries.length} pages · {breakdown}">
				{entries.length} pages · {breakdown}
			</p>
		</div>
		<button type="button" class="sm-exit" onclick={onExit}>Back to review</button>
	</nav>

	<div class="sm-body">
		<div class="sm-filter-bar">
			<label for="sitemap-filter" class="sm-filter-label">Filter site map</label>
			<div class="sm-filter-row">
				<input
					id="sitemap-filter"
					bind:this={filterInput}
					type="search"
					bind:value={query}
					onkeydown={onFilterKeydown}
					placeholder="Filter by title, slug, or template"
					autocomplete="off"
					class="sm-filter-input"
				/>
				<span class="sm-filter-count" role="status">
					{#if needle !== ''}
						{filteredEntries.length} of {entries.length} pages
					{/if}
				</span>
			</div>
		</div>
		{#if filteredEntries.length === 0}
			<div class="sm-empty">
				<p role="status">No pages match “{query.trim()}”.</p>
				<button type="button" class="sm-exit" onclick={clearSearch}>Clear search</button>
			</div>
		{:else}
			<div class="sm-grid">
				{#each filteredEntries as entry (entry.id)}
					<section class="card">
						<header class="card-head">
							<div class="card-head-row">
								<span class="chip">{entry.type}</span>
								<span class="card-count">
									{entry.outgoing.length} out · {entry.incoming} in
								</span>
							</div>
							<h3 class="card-title">
								<button type="button" class="card-open" onclick={() => open(entry.id)}>
									{entry.title}
								</button>
							</h3>
							<p class="card-slug">{entry.slug}</p>
							<!-- What Karl does with this card's link text, said once here rather
							     than under every link: per section, since the rule is. -->
							{#each cardRules(entry.outgoing) as rule (rule)}
								<p class="card-rule">{rule}</p>
							{/each}
						</header>

						{#if entry.outgoing.length > 0}
							<ul class="links">
								{#each entry.outgoing as link, i (i)}
									<li>
										<button
											type="button"
											class="link"
											disabled={!link.live}
											onclick={() => open(link.id)}
										>
											<span class={['link-title', { 'link-dead': !link.live }]}>{link.title}</span>
											<span class="link-meta">
												{link.sectionHeading}
											</span>
										</button>
									</li>
								{/each}
							</ul>
						{:else}
							<p class="links-empty">Links to nothing in this corpus.</p>
						{/if}
					</section>
				{/each}
			</div>
		{/if}
	</div>
</div>

<style>
	.sitemap {
		display: flex;
		flex-direction: column;
		min-height: 0;
		flex: 1;
	}

	.sm-header {
		min-height: 48px;
		flex: none;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		padding: 6px 20px;
		background: #ffffff;
		border-bottom: 1px solid var(--sfds-color-grey-l2);
	}

	.sm-head-left {
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 0;
	}

	/* `nowrap`: the title stays one line; the breakdown below it is the part
	   that wraps. The header grows past 48px when it does. */
	.sm-title {
		flex: none;
		white-space: nowrap;
		margin: 0;
		font-family: var(--font-display);
		font-size: 0.9375rem;
		font-weight: 700;
	}

	/* Wraps under the heading rather than being cut off: the breakdown is
	   the point of the line, and an ellipsis hid its last types. */
	.sm-meta {
		margin: 0;
		font-size: 0.8125rem;
		color: var(--color-sfds-slate-l3);
	}

	.sm-exit {
		flex: none;
		min-height: 28px;
		padding: 0 12px;
		border: 1px solid var(--sfds-color-grey-l2);
		border-radius: 6px;
		background: #ffffff;
		color: var(--color-sfds-black, #212123);
		font-size: 0.75rem;
		font-weight: 600;
		cursor: pointer;
		transition:
			background-color 150ms ease,
			border-color 150ms ease;
	}

	.sm-exit:hover {
		background: var(--color-sfds-blue-l1, #edf4f7);
		border-color: var(--color-sfds-action, #495ed4);
	}

	.sm-body {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		padding: 20px 20px 80px;
	}

	.sm-filter-bar {
		display: flex;
		flex-direction: column;
		gap: 4px;
		max-width: 1100px;
		margin-bottom: 16px;
	}

	.sm-filter-label {
		font-size: 0.75rem;
		font-weight: 500;
		color: var(--color-sfds-slate-l3);
	}

	.sm-filter-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px 14px;
	}

	.sm-filter-input {
		width: min(100%, 340px);
		height: 34px;
		padding: 0 12px;
		border: 1px solid var(--sfds-color-grey-l2);
		border-radius: 4px;
		background: #ffffff;
		color: var(--color-sfds-black, #212123);
		font-size: 0.8125rem;
	}

	.sm-filter-input::placeholder {
		color: var(--color-sfds-slate-l3);
	}

	.sm-filter-count {
		font-size: 0.8125rem;
		color: var(--color-sfds-slate-l3);
		font-variant-numeric: tabular-nums;
	}

	.sm-empty {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px;
		font-size: 0.875rem;
		color: var(--color-sfds-slate-l3);
	}

	.sm-empty p {
		margin: 0;
	}

	.sm-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr));
		gap: 20px;
		align-items: start;
		max-width: 1100px;
	}

	@media (max-width: 1024px) {
		.sm-exit,
		.sm-filter-input {
			min-height: 44px;
		}
	}

	.card {
		background: #ffffff;
		border: 1px solid var(--sfds-color-grey-l2);
		border-radius: 4px;
		overflow: hidden;
		box-shadow:
			0 1px 2px rgba(12, 20, 100, 0.06),
			0 1px 3px rgba(12, 20, 100, 0.1);
	}

	.card-head {
		padding: 14px 18px;
		border-bottom: 1px solid var(--sfds-color-grey-l2);
		background: #fbfcfd;
	}

	.card-head-row {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.chip {
		display: inline-flex;
		align-items: center;
		height: 20px;
		padding: 0 8px;
		border-radius: 4px;
		background: #f0f0f0;
		font-size: 0.6875rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--sfds-color-grey-dark);
	}

	.card-count {
		margin-left: auto;
		font-size: 0.75rem;
		color: var(--color-sfds-slate-l3);
	}

	.card-title {
		margin: 8px 0 2px;
		font-size: 0.9375rem;
		line-height: 1.3125rem;
	}

	.card-open {
		margin: 0;
		padding: 0;
		border: 0;
		background: none;
		font: inherit;
		font-weight: 700;
		color: var(--color-sfds-action, #495ed4);
		text-align: left;
		text-decoration: underline;
		text-underline-offset: 3px;
		cursor: pointer;
	}

	.card-slug {
		margin: 0;
		font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
		font-size: 0.6875rem;
		line-height: 1rem;
		color: var(--color-sfds-slate-l3);
	}

	.links {
		list-style: none;
		margin: 0;
		padding: 12px 18px 16px;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.link {
		display: block;
		width: 100%;
		margin: 0;
		padding: 4px 8px;
		border: 0;
		border-radius: 4px;
		background: none;
		font: inherit;
		text-align: left;
		cursor: pointer;
	}

	.link:hover:not(:disabled) {
		background: #f0f0f0;
	}

	.link:disabled {
		cursor: not-allowed;
	}

	.link-title {
		display: block;
		font-size: 0.875rem;
		line-height: 1.1875rem;
		font-weight: 600;
		color: var(--color-sfds-action, #495ed4);
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.link-dead {
		color: var(--color-sfds-slate-l3);
		text-decoration: none;
	}

	.card-rule {
		margin: 6px 0 0;
		font-size: 0.75rem;
		line-height: 1.0625rem;
		color: var(--color-sfds-slate-l3);
	}

	.link-meta {
		display: block;
		font-size: 0.75rem;
		line-height: 1.0625rem;
		color: var(--color-sfds-slate-l3);
	}

	.links-empty {
		margin: 0;
		padding: 12px 18px 16px;
		font-size: 0.8125rem;
		color: var(--color-sfds-slate-l3);
	}
</style>
