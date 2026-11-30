<script lang="ts">
	import { addPageToReview } from '#lib/stores/reviewState.ts';
	import { Badge } from '#lib/components/ui/badge/index.js';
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
	<Badge variant="secondary" class="mt-0.5">AI draft</Badge>
{/snippet}

<!-- Corpus pages with no review row. They open like any other page, but the
     decision control has no row to write to, so they are listed apart rather
     than mixed into Undecided, where they would look decidable. "Add to
     review" creates the row through `PUT /api/pages` (the table has no
     INSERT policy) and the page moves into its group above. The button sits
     beside the row's link, never inside it: PageRow's anchor must hold
     nothing focusable. -->
<section data-testid="queue-unreviewed">
	<h3 class="mb-1 flex items-center justify-between">
		<span class="text-[0.6875rem] font-bold tracking-[0.08em] text-sfds-slate-l3 uppercase">
			Not in the review yet
		</span>
		<span
			class="inline-flex h-[1.125rem] min-w-[1.125rem] items-center justify-center rounded-full bg-sfds-grey-l2/70 px-1.5 text-[0.6875rem] font-bold text-sfds-black tabular-nums"
		>
			{paths.length}
		</span>
	</h3>
	<p class="mb-2 text-xs text-sfds-slate-l3">
		These pages are not in the review yet. Add one to decide it.
	</p>
	<ul class="space-y-1.5">
		{#each paths as id (id)}
			<li>
				<PageRow
					density="compact"
					path={id}
					title={titleFor(id)}
					meta={metaFor(id)}
					current={currentPath === id}
					badge={isDraft(id) ? draftBadge : undefined}
				/>
				<div class="mt-1 flex flex-wrap items-center gap-2 pl-3">
					<Button
						variant="outline"
						size="xs"
						aria-busy={adding[id] === true}
						aria-label={`Add “${titleFor(id)}” to the review`}
						onclick={() => addToReview(id)}
					>
						{adding[id] ? 'Adding…' : 'Add to review'}
					</Button>
					{#if addFailed[id]}
						<span role="alert" class="text-xs text-sfds-red">Couldn’t add it. Try again.</span>
					{/if}
				</div>
			</li>
		{/each}
	</ul>
</section>
