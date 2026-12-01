<script lang="ts">
	import { goto } from '$app/navigation';
	import { buildSitemap, typeBreakdown, type Publishes } from '#lib/karl/sitemap.ts';
	import { resolve } from '$app/paths';
	import { isDraftPath, reviewHrefFor } from '#lib/corpus/draftPath.ts';
	import { pageStore } from '#lib/stores/pageData.svelte.ts';

	/**
	 * The corpus's pages and what they link to. Drafts are left out: a draft is
	 * unpublished and nothing links to it, so counting it would inflate the page
	 * and type totals and add cards with no links in or out.
	 *
	 * Linked from the queue footer in every design frame and never built, so
	 * that link went nowhere. The reason it is worth having is NOT that it draws
	 * a graph: Karl decides what a card publishes, and for most panels the
	 * referring page gets no say. Measured across the corpus's 143 card links,
	 * six publish the words written on the card and 137 do not -- so a reviewer
	 * can approve card copy that will never appear anywhere.
	 *
	 * Each row therefore leads with the DESTINATION's title, which is what
	 * actually renders, and says underneath what happens to the words the
	 * referring page wrote.
	 */
	let { onExit }: { onExit: () => void } = $props();

	const corpusPages = $derived(pageStore.pages.filter((p) => !isDraftPath(p.id)));
	const entries = $derived(buildSitemap(corpusPages));
	const breakdown = $derived(typeBreakdown(corpusPages));

	/** What Karl does with the card text the referring page wrote. */
	const PUBLISHES: Record<Publishes, string> = {
		authored: 'Your card text publishes',
		'title-only': 'Karl prints the destination’s title; your card text is dropped',
		inherits: 'Karl prints the destination’s title and summary; your card text is dropped',
		unknown: 'Not settled — check with the content team before typing anything from these cards'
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
		<div class="sm-grid">
			{#each entries as entry (entry.id)}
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
										<span class="link-title" class:link-dead={!link.live}>{link.title}</span>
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
		height: 28px;
		padding: 0 12px;
		border: 1px solid var(--sfds-color-grey-l2);
		border-radius: 6px;
		background: #f7f7f7;
		font-size: 0.75rem;
		font-weight: 600;
		cursor: pointer;
	}

	.sm-body {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		padding: 24px 28px 80px;
	}

	.sm-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(380px, 1fr));
		gap: 20px;
		align-items: start;
		max-width: 1100px;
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
		cursor: default;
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
