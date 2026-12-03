<script lang="ts">
	import Page from '#lib/components/Page.svelte';
	import DraftBanner from '#lib/components/workspace/DraftBanner.svelte';
	import { draftPathFor } from '#lib/corpus/draftPath.ts';
	import { resolve } from '$app/paths';
	import { draftsLoaded, draftsStore } from '#lib/stores/draftPages.ts';
	import { pageStore } from '#lib/stores/pageData.svelte.ts';

	let { data } = $props();

	const draft = $derived($draftsStore.find((d) => d.id === data.id));
	// Only a `ready` draft has a store entry; drafting and failed ones show the
	// banner alone.
	const pageData = $derived(pageStore.pages.find((p) => p.id === draftPathFor(data.id)));
</script>

<svelte:head>
	<title
		>{draft ? `Draft: ${draft.title} · HHVC mockup review` : 'Draft · HHVC mockup review'}</title
	>
</svelte:head>

{#if draft}
	<DraftBanner {draft} />
	{#if pageData}
		<Page page={pageData} />
	{:else}
		<!-- No page to carry a heading yet, so without this the route has none. -->
		<h1 class="px-5 pt-4 text-xl font-bold text-sfds-black">{draft.title}</h1>
	{/if}
{:else if $draftsLoaded}
	<!-- Only once the drafts are fetched: before that, no match means "not
	     loaded yet", and calling it missing would flash over a real draft. -->
	<p class="p-6 text-sm text-sfds-black">
		This draft doesn’t exist or was deleted.
		<a href={resolve('/')} class="font-semibold text-sfds-action underline">
			Go back to All pages
		</a>.
	</p>
{:else}
	<p class="p-6 text-sm text-sfds-slate-l3">Loading draft…</p>
{/if}
