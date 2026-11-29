<script lang="ts">
	import { resolve } from '$app/paths';
	import { Button } from '$lib/components/ui/button/index.js';
	import { ScrollArea } from '$lib/components/ui/scroll-area/index.js';
	import { Separator } from '$lib/components/ui/separator/index.js';
	import ReviewQueue from '$lib/components/workspace/ReviewQueue.svelte';
	import { triggerReviewExportDownload } from '$lib/data/exportReview';
	import { pageStore } from '$lib/stores/pageData.svelte';
	import { editsStore, pagesStore } from '$lib/stores/reviewState';
	import { sessionStore } from '$lib/stores/session.svelte';
	import { supabase } from '$lib/supabase';
	import { ArrowLeft, ChevronsLeft, Download } from '@lucide/svelte';

	let {
		queueLoad,
		onRetry,
		onCloseSheet
	}: {
		queueLoad: 'loading' | 'ready' | 'failed';
		onRetry: () => void;
		onCloseSheet: () => void;
	} = $props();

	/** Stays on this page: the banner and read-only mode follow
	 *  `onAuthStateChange`, so there is nowhere to send anyone. */
	let signOutError = $state('');
	const signOut = async () => {
		signOutError = '';
		const { error } = await supabase.auth.signOut();
		if (error) signOutError = 'Could not sign out. Try again.';
	};
</script>

<!-- The way back to `/`, which nothing in the workspace offered before:
     the landing page (progress, propose a page, every page) was a dead
     end once a reviewer left it. The app name and the account moved
     out of this row -- the name to the link's destination, the account
     to the rail footer -- so the queue starts 35px higher. -->
<div class="flex h-12 flex-none items-center gap-2 border-b border-border pr-3 pl-5">
	<a
		href={resolve('/')}
		class="flex min-w-0 flex-1 items-center gap-1.5 text-[0.8125rem] font-semibold text-sfds-action hover:underline max-lg:min-h-11"
		data-testid="all-pages-link"
	>
		<ArrowLeft class="size-3.5 flex-none" aria-hidden="true" />
		All pages
	</a>
	<Button
		variant="outline"
		size="icon"
		class="size-7 flex-none max-lg:size-11"
		title={pageStore.mobileSheet === 'queue' ? 'Close queue' : 'Collapse queue'}
		aria-label={pageStore.mobileSheet === 'queue' ? 'Close queue' : 'Collapse queue'}
		onclick={() =>
			pageStore.mobileSheet === 'queue' ? onCloseSheet() : pageStore.toggleRail('queue')}
	>
		<ChevronsLeft class="size-3.5" />
	</Button>
</div>
<ScrollArea class="min-h-0 flex-1">
	<ReviewQueue loadState={queueLoad} {onRetry} />
</ScrollArea>
<Separator />
<!-- Who is signed in, and the way out: account business, so it sits with
     the rail's other utilities rather than above the work. Still inside
     the rail, so the queue sheet carries it below 1024px. -->
{#if sessionStore.signedIn && sessionStore.email}
	<div class="flex min-w-0 items-center gap-2 px-5 pt-3 text-xs">
		<span
			class="min-w-0 truncate text-sfds-slate-l3"
			title={sessionStore.email}
			data-testid="signed-in-email">{sessionStore.email}</span
		>
		<button
			type="button"
			class="min-h-6 flex-none font-semibold text-sfds-action underline-offset-2 hover:underline max-lg:min-h-11 max-lg:px-2"
			onclick={signOut}>Sign out</button
		>
	</div>
	{#if signOutError}
		<p class="px-5 pt-1 text-xs text-sfds-red" role="alert">{signOutError}</p>
	{/if}
{/if}
<div class="flex items-center justify-between gap-2 px-5 py-3">
	<!-- No longer dead. It is a view of this same route rather than a
	     page of its own: the queue and the review panel stay put, so
	     making it a route would remount both to change the middle column.
	     Styled as a nav link because that is what it does; still a
	     button, since it switches a mode rather than loading a URL. -->
	<button
		type="button"
		class="shrink-0 text-[0.8125rem] font-semibold whitespace-nowrap text-sfds-action underline-offset-2 hover:underline max-lg:min-h-11 max-lg:px-1"
		onclick={() => pageStore.showSitemap()}>Site map</button
	>
	<!-- Client-side export of live review statuses, checks, notes, and
	     inline edits compiled against the static corpus. A secondary
	     button with a download icon, so it reads as producing a file
	     rather than as another place to go. -->
	<Button
		variant="outline"
		size="sm"
		class="h-7 gap-1.5 px-2.5 text-xs max-lg:h-11"
		data-testid="export-review-data"
		onclick={() => triggerReviewExportDownload(pageStore.pages, $pagesStore, $editsStore)}
	>
		<Download class="size-3.5" aria-hidden="true" />
		Export review data
	</Button>
</div>
