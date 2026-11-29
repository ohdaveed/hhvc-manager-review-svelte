<script lang="ts">
	import ArrowLeft from '@lucide/svelte/icons/arrow-left';
	import Download from '@lucide/svelte/icons/download';
	import ExternalLink from '@lucide/svelte/icons/external-link';
	import FileText from '@lucide/svelte/icons/file-text';
	import { asset, resolve } from '$app/paths';
	import ToolPageShell from '$lib/components/landing/ToolPageShell.svelte';
	import { Button } from '$lib/components/ui/button/index.js';
	import { RESOURCE_LIBRARY } from '$lib/resources/catalog';
</script>

<svelte:head>
	<title>Resource library · HHVC mockup review</title>
</svelte:head>

<ToolPageShell
	title="Resource library"
	subtitle="Reference guides and downloadable source documents used to support HHVC mockup pages."
>
	{#snippet actions()}
		<Button
			href={resolve('/')}
			variant="outline"
			size="lg"
			class="h-11 border-white bg-transparent px-4 text-white hover:bg-white/15 hover:text-white"
		>
			<ArrowLeft aria-hidden="true" data-icon="inline-start" />
			All pages
		</Button>
	{/snippet}

	<section aria-labelledby="resource-list-heading" class="space-y-4">
		<div class="flex flex-wrap items-baseline justify-between gap-2">
			<h2 id="resource-list-heading" class="font-heading text-xl font-semibold text-slate-900">
				Downloadable reference guides
			</h2>
			<p class="text-sm text-slate-700">
				{RESOURCE_LIBRARY.length}
				{RESOURCE_LIBRARY.length === 1 ? 'document' : 'documents'}
			</p>
		</div>

		<ul class="space-y-4">
			{#each RESOURCE_LIBRARY as item (item.id)}
				<li class="rounded-[4px] border border-sfds-grey-l2 bg-white p-5 sm:p-6">
					<div class="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
						<div class="min-w-0 flex-1 space-y-3">
							<div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-700">
								<span
									class="inline-flex items-center gap-1.5 rounded-[4px] bg-site-action-soft px-2 py-0.5 font-medium text-site-action-dark"
								>
									<FileText aria-hidden="true" class="size-3.5" />
									{item.format} · {item.pages} pages · {item.sizeLabel}
								</span>
								<span>{item.organization}</span>
								<span aria-hidden="true">·</span>
								<span>{item.published}</span>
							</div>

							<h3 class="font-heading text-xl leading-7 font-semibold text-slate-900">
								{item.title}
							</h3>

							<p class="text-base leading-6 text-slate-800">{item.summary}</p>

							{#if item.highlights.length > 0}
								<ul class="list-disc space-y-1.5 pl-5 text-sm leading-6 text-slate-700">
									{#each item.highlights as point, idx (idx)}
										<li>{point}</li>
									{/each}
								</ul>
							{/if}

							{#if item.usedOn.length > 0}
								<div class="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-sm">
									<span class="font-medium text-slate-800">Referenced in mockups:</span>
									{#each item.usedOn as target (target.slug)}
										<a
											href={resolve(`/review/${target.slug}`)}
											class="font-medium text-site-action-dark underline underline-offset-2 hover:text-primary"
										>
											{target.title}
										</a>
									{/each}
								</div>
							{/if}
						</div>

						<div class="flex shrink-0 flex-col gap-2 sm:flex-row lg:flex-col">
							<Button
								href={asset(item.filePath)}
								download={item.downloadName}
								size="lg"
								class="h-11 px-4 font-semibold"
							>
								<Download aria-hidden="true" data-icon="inline-start" />
								Download {item.format} ({item.sizeLabel})
							</Button>
							<Button
								href={item.publisherUrl}
								target="_blank"
								rel="noopener noreferrer"
								variant="outline"
								size="lg"
								class="h-11 px-4"
							>
								<ExternalLink aria-hidden="true" data-icon="inline-start" />
								Publisher page
							</Button>
						</div>
					</div>
				</li>
			{/each}
		</ul>
	</section>
</ToolPageShell>
