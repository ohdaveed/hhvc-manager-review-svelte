<script lang="ts">
	import { addPageToReview } from '#lib/stores/reviewState.ts';
	import DraftBadge from './DraftBadge.svelte';
	import QueueSectionHeading from './QueueSectionHeading.svelte';
	import PageRow from '#lib/components/review/PageRow.svelte';
	import { Button } from '#lib/components/ui/button/index.js';

	let {
		paths,
		currentPath,
		titleFor,
		metaFor,
		isDraft
	}: {
		paths: string[];
		currentPath: string | undefined;
		titleFor: (path: string) => string;
		metaFor: (path: string) => string | undefined;
		isDraft: (path: string) => boolean;
	} = $props();

	// "Add to review" on a page with no row. Per page, so adding one does not
	// lock the others; a failure is named on that page's row and the page stays
	// listed here, so the reviewer can try again.
	let adding = $state<Record<string, boolean>>({});
	let addFailed = $state<Record<string, boolean>>({});
	async function addToReview(path: string) {
		if (adding[path]) return;
		adding[path] = true;
		addFailed[path] = false;
		const ok = await addPageToReview(path);
		adding[path] = false;
		addFailed[path] = !ok;
	}
</script>

{#snippet draftBadge()}
	<DraftBadge />
{/snippet}

<!-- Corpus pages with no review row. They open like any other page, but the
     decision control has no row to write to, so they are listed apart rather
     than mixed into Undecided, where they would look decidable. "Add to
     review" creates the row through `PUT /api/pages` (the table has no
     INSERT policy) and the page moves into its group above. The button sits
     beside the row's link, never inside it: PageRow's anchor must hold
     nothing focusable. -->
<section data-testid="queue-unreviewed">
	<QueueSectionHeading heading="Not in the review yet" count={paths.length} />
	<p class="mb-2 text-xs text-sfds-slate-l3">
		These pages are not in the review yet. Add one to decide it.
	</p>
	<ul class="space-y-0.5">
		{#each paths as id (id)}
			<li class="flex flex-wrap items-center gap-x-2">
				<div class="min-w-0 flex-1">
					<PageRow
						density="compact"
						path={id}
						title={titleFor(id)}
						meta={metaFor(id)}
						current={currentPath === id}
						badge={isDraft(id) ? draftBadge : undefined}
					/>
				</div>
				<Button
					variant="outline"
					size="xs"
					class="flex-none"
					aria-busy={adding[id] === true}
					aria-label={`Add “${titleFor(id)}” to the review`}
					onclick={() => addToReview(id)}
				>
					{adding[id] ? 'Adding…' : 'Add'}
				</Button>
				{#if addFailed[id]}
					<span role="alert" class="basis-full pl-2.5 text-xs text-sfds-red">
						Couldn’t add it. Try again.
					</span>
				{/if}
			</li>
		{/each}
	</ul>
</section>
