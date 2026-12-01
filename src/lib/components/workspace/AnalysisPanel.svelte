<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import { analyzeReadability, SFGOV_READING_GUIDELINE } from '#lib/analysis/index.ts';
	import { extractLinkTargets } from '#lib/analysis/linkTargets.ts';
	import { plainLanguageFindings } from '#lib/analysis/plainLanguage.ts';
	import CircleAlert from '@lucide/svelte/icons/circle-alert';
	import Info from '@lucide/svelte/icons/info';
	import { pagesByKey } from '#lib/data/index.ts';
	import { pageStore } from '#lib/stores/pageData.svelte.ts';

	// Rendered inside the Fix tab, which scrolls it; the decision pinned under
	// the tabs offers the next undecided page, so this panel does neither.
	let { pageData }: { pageData?: unknown } = $props();

	const page = $derived(
		pageData && typeof pageData === 'object' ? (pageData as Record<string, unknown>) : undefined
	);

	let linkFilter = $state<'all' | 'external' | 'internal'>('all');

	// A filter belongs to the page it was chosen on.
	$effect(() => {
		void page?.id;
		linkFilter = 'all';
	});

	const analysis = $derived(page ? analyzeReadability(page as never) : null);
	// ~2 ms on the longest corpus page, so it reruns on every keystroke undebounced.
	const plain = $derived(page ? plainLanguageFindings(page as never) : null);
	/** Offenders listed per check before the rest are counted instead. */
	const OFFENDERS_SHOWN = 5;

	function countLinkKinds(list: ReturnType<typeof extractLinkTargets>) {
		let external = 0;
		let internal = 0;
		for (const l of list) {
			if (l.kind === 'external') external++;
			else if (l.kind === 'internal') internal++;
		}
		return { external, internal };
	}

	function filterLinksByKind(
		list: ReturnType<typeof extractLinkTargets>,
		filter: 'all' | 'external' | 'internal'
	) {
		return filter === 'all' ? list : list.filter((l) => l.kind === filter);
	}

	const links = $derived(
		extractLinkTargets(page, pagesByKey as unknown as Record<string, Record<string, unknown>>)
	);
	const linkCounts = $derived(countLinkKinds(links));
	/** Targets longer than this keep their last `TAIL` characters on screen. */
	const TAIL_FROM = 32;
	const TAIL = 16;
	const filteredLinks = $derived(filterLinksByKind(links, linkFilter));
</script>

{#snippet linkText(displayUrl: string, rawTarget: string)}
	{#if displayUrl.length > TAIL_FROM}
		<span class="flex min-w-0 flex-1 font-mono text-xs text-sfds-black" title={rawTarget}>
			<span class="truncate">{displayUrl.slice(0, -TAIL)}</span>
			<span class="flex-none">{displayUrl.slice(-TAIL)}</span>
		</span>
	{:else}
		<span class="min-w-0 flex-1 truncate font-mono text-xs text-sfds-black" title={rawTarget}>
			{displayUrl}
		</span>
	{/if}
{/snippet}

<div>
	<div class="space-y-4 p-4">
		{#if !analysis}
			<p class="text-sm text-sfds-slate-l3">Checks run once this page has content.</p>
		{:else}
			<!-- Reading level card -->
			<section
				class="overflow-hidden rounded-lg border border-border bg-background"
				aria-labelledby="analysis-reading-level"
			>
				<div class="p-4">
					<h2 id="analysis-reading-level" class="text-sm font-semibold text-sfds-black">
						Reading level
					</h2>
					{#if !analysis.readability.hasContent}
						<p class="mt-2 text-xs text-sfds-slate-l3">Not enough text on this page to score.</p>
					{:else}
						<div class="mt-2.5 flex flex-wrap items-center gap-2">
							<span class="text-lg font-semibold text-sfds-black">
								Grade {analysis.readability.score}
							</span>
							{#if analysis.target !== null}
								<span
									class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold {analysis.targetStatus ===
									'pass'
										? 'bg-sfds-green-l1 text-sfds-green'
										: 'bg-sfds-amber-l1 text-sfds-amber'}"
								>
									{analysis.targetStatus === 'pass'
										? `Meets target: Grade ${analysis.target}`
										: `Above target: Grade ${analysis.target}`}
								</span>
							{:else}
								<span
									class="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-sfds-slate-l3"
								>
									SF.gov guideline: Grade {SFGOV_READING_GUIDELINE}
								</span>
							{/if}
						</div>
					{/if}
				</div>
				{#if analysis.readability.hasContent}
					<div class="border-t border-border px-4 py-2.5">
						<button
							type="button"
							class="text-xs font-medium text-sfds-action underline underline-offset-2 hover:text-sfds-blue-dark"
							aria-label="Show on page: reading level"
							onclick={() => pageStore.highlightTarget('readability', 'page')}
						>
							Show on page
						</button>
					</div>
				{/if}
			</section>

			<!-- Plain language card -->
			{#if plain}
				<section
					class="overflow-hidden rounded-lg border border-border bg-background"
					aria-labelledby="analysis-plain-language"
				>
					<div class="p-4">
						<h2 id="analysis-plain-language" class="text-sm font-semibold text-sfds-black">
							Plain language
						</h2>
						{#if !plain.measured}
							<p class="mt-2 text-xs text-sfds-slate-l3">Not enough text on this page to check.</p>
						{:else if plain.failing.length === 0}
							<p class="mt-2 text-xs text-sfds-slate-l3">
								All {plain.passedCount} checks pass.
							</p>
						{:else}
							<p class="mt-2 text-xs text-sfds-slate-l3">
								{plain.passedCount} of {plain.passedCount + plain.failing.length} checks pass.
							</p>
						{/if}
					</div>
					{#if plain.measured && plain.failing.length > 0}
						<ul
							class="divide-y divide-border border-t border-border"
							aria-label="Plain language issues"
						>
							{#each plain.failing as finding (finding.id)}
								<li class="px-4 py-3">
									<div class="flex flex-wrap items-center gap-2">
										<span
											class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold {finding.severity ===
											'error'
												? 'bg-sfds-amber-l1 text-sfds-amber'
												: 'bg-muted text-sfds-slate-l3'}"
										>
											{#if finding.severity === 'error'}
												<CircleAlert class="size-3" aria-hidden="true" />
												Must fix
											{:else}
												<Info class="size-3" aria-hidden="true" />
												Advice
											{/if}
										</span>
										<span class="text-sm font-medium text-sfds-black">{finding.label}</span>
									</div>
									<p class="mt-1 text-xs text-sfds-black">{finding.detail}</p>
									<p class="mt-0.5 text-[0.6875rem] text-sfds-slate-l3">{finding.citation}</p>
									{#if finding.offenders.length > 0}
										<ul class="mt-2 space-y-1.5">
											{#each finding.offenders.slice(0, OFFENDERS_SHOWN) as offender, i (i)}
												<li class="flex items-start justify-between gap-2">
													<span class="min-w-0 flex-1 text-xs text-sfds-black">
														“{offender.text}”
														{#if offender.note}
															<span class="text-sfds-slate-l3">· {offender.note}</span>
														{/if}
													</span>
													{#if offender.fieldId}
														{@const fieldId = offender.fieldId}
														<Button
															variant="outline"
															size="sm"
															class="h-7 flex-none px-2.5 text-xs"
															aria-label="Show on page: “{offender.text}”"
															onclick={() => pageStore.highlightTarget('field', fieldId)}
														>
															Show on page
														</Button>
													{/if}
												</li>
											{/each}
										</ul>
										{#if finding.offenders.length > OFFENDERS_SHOWN}
											<p class="mt-1.5 text-xs text-sfds-slate-l3">
												{finding.offenders.length - OFFENDERS_SHOWN} more on this page.
											</p>
										{/if}
									{/if}
								</li>
							{/each}
						</ul>
					{/if}
				</section>
			{/if}

			<!-- Link targets card -->
			<section
				class="overflow-hidden rounded-lg border border-border bg-background"
				aria-labelledby="analysis-link-targets"
			>
				<div class="p-4 pb-3">
					<h2 id="analysis-link-targets" class="text-sm font-semibold text-sfds-black">
						Link targets
					</h2>

					<div class="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Filter link targets">
						{#each [{ key: 'all', label: 'All', count: links.length }, { key: 'external', label: 'External', count: linkCounts.external }, { key: 'internal', label: 'Internal', count: linkCounts.internal }] as const as tab (tab.key)}
							{@const active = linkFilter === tab.key}
							<button
								type="button"
								aria-pressed={active}
								class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors {active
									? 'border-sfds-action bg-sfds-blue-l1 text-sfds-action'
									: 'border-border bg-background text-sfds-black hover:bg-muted/50'}"
								onclick={() => (linkFilter = tab.key)}
							>
								<span>{tab.label}</span>
								<span
									class="inline-flex min-w-4 items-center justify-center rounded-full px-1 text-[0.6875rem] font-semibold {active
										? 'bg-background text-sfds-action'
										: 'bg-muted text-sfds-slate-l3'}"
								>
									{tab.count}
								</span>
							</button>
						{/each}
					</div>
				</div>

				{#if filteredLinks.length === 0}
					<p class="border-t border-border px-4 py-3 text-xs text-sfds-slate-l3">
						No {linkFilter === 'all' ? '' : `${linkFilter} `}links on this page.
					</p>
				{:else}
					<ul class="divide-y divide-border border-t border-border" aria-label="Link targets">
						{#each filteredLinks as link (link.id)}
							<li class="flex items-center justify-between gap-2 px-4 py-2.5">
								<!-- A long target is cut in the MIDDLE: its end is the part that
								     tells two sf.gov paths apart. A short one is one text node. -->
								{@render linkText(link.displayUrl, link.rawTarget)}
								<Button
									variant="outline"
									size="sm"
									class="h-7 flex-none px-2.5 text-xs"
									aria-label="Show on page: {link.displayUrl}"
									onclick={() => pageStore.highlightTarget('link', link.fieldId)}
								>
									Show on page
								</Button>
							</li>
						{/each}
					</ul>
				{/if}
			</section>
		{/if}
	</div>
</div>
