<script lang="ts">
	import { tick, untrack } from 'svelte';
	import Plus from '@lucide/svelte/icons/plus';
	import X from '@lucide/svelte/icons/x';
	import { resolve } from '$app/paths';
	import AllPagesList from '#lib/components/landing/AllPagesList.svelte';
	import ProgressSummary from '#lib/components/landing/ProgressSummary.svelte';
	import ProposePageForm from '#lib/components/landing/ProposePageForm.svelte';
	import ReviewGuide from '#lib/components/landing/ReviewGuide.svelte';
	import StatusCard from '#lib/components/landing/StatusCard.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import { reviewHrefFor } from '#lib/corpus/draftPath.ts';
	import { pageTitleFor } from '#lib/corpus/pageTitle.ts';
	import type { StatusFilter } from '#lib/landing/filter.ts';
	import { draftsStore } from '#lib/stores/draftPages.ts';
	import { pageStore } from '#lib/stores/pageData.svelte.ts';
	import { review } from '#lib/review/review.svelte.ts';
	import { ReviewLoad } from '#lib/review/reviewLoad.svelte.ts';
	import { sessionStore } from '#lib/stores/session.svelte.ts';

	// Everything counted here is read from `review`, the review squared with the
	// corpus: the same rows, denominator, counts and resume point the queue
	// reads, so the two "N of M" lines cannot disagree.
	const counts = $derived(review.counts);

	// Where Continue goes. Through `reviewHrefFor`: a draft's `pages.path` is
	// `draft:<uuid>`, which `/review/[slug]` would hard-404.
	const resumeHref = $derived(
		review.resume === undefined ? undefined : reviewHrefFor(review.resume)
	);
	const nextTitle = $derived(
		review.resume === undefined
			? undefined
			: pageTitleFor(review.resume, pageStore.pages, $draftsStore)
	);

	// Short verb, then the page: "Continue: Report mold". The title is inside
	// the button, so it truncates rather than push the button past a phone's
	// edge, and the accessible name is the visible text, which is all of it.
	const verb = $derived(review.decided === 0 ? 'Start' : 'Continue');

	// The list's search and status filter live here, not in the list, so the
	// status card's shortcuts can set them.
	let query = $state('');
	let status = $state<StatusFilter>('all');

	async function showStatus(next: StatusFilter) {
		status = next;
		query = '';
		await tick();
		// Focus moves to the list heading, which also scrolls it into view -- a
		// keyboard or screen-reader user lands where the filtered rows begin.
		document.getElementById('all-pages')?.focus();
	}

	// `/` sits outside the review layout, which is what normally loads the
	// review, so progress needs it loaded here. Only once signed in: every review
	// table is `TO authenticated`, so a signed-out load finds nothing and logs
	// `No review found`, which is a console error for a state that is not one.
	//
	// `loadReview` REJECTS on a query error and RESOLVES when no review is
	// visible, so the two land in different cards: `failed` (Try again) and
	// `ready` with nothing to count (no review yet). Before it rejected, both
	// resolved and the page said "Loading your progress…" forever.
	//
	// The lifecycle is `ReviewLoad`, shared with the review layout. A retry
	// keeps the failed card up, its button reading "Trying…", rather than going
	// back to the loading card.
	const reviewLoad = new ReviewLoad('Landing page: could not load review progress:');
	const ready = $derived(reviewLoad.state === 'ready');
	const retrying = $derived(reviewLoad.state === 'retrying');
	const failed = $derived(reviewLoad.state === 'failed' || retrying);

	$effect(() => {
		if (sessionStore.signedIn === true) reviewLoad.start();
	});

	/** Which card the header shows. One card, always: the slot never sits empty. */
	const card = $derived.by(() => {
		if (sessionStore.signedIn === false) return 'signed-out' as const;
		if (sessionStore.signedIn !== true) return 'checking' as const;
		if (failed) return 'failed' as const;
		if (!ready) return 'loading' as const;
		// Rows, not `review.total`: the total also counts corpus pages with
		// no row, so it is never zero once the corpus loads, and an empty table
		// would have shown a progress card over a review that does not exist.
		return review.rows.length > 0 ? ('progress' as const) : ('empty' as const);
	});

	/**
	 * The review guide starts open for a reviewer who has decided nothing yet;
	 * `undefined` until that is known, so a returning reviewer never sees it
	 * flash open. Signed out it is not rendered at all (see the markup).
	 */
	const guideOpen = $derived(
		card === 'progress'
			? review.decided === 0
			: card === 'failed' || card === 'empty'
				? false
				: undefined
	);

	/**
	 * Propose a page is a side panel the header button opens, not a form always
	 * on the page: it is an occasional action, and the list is the page's main
	 * thing. Opening moves focus to the panel's heading so a keyboard or
	 * screen-reader user lands in it; closing returns focus to the button.
	 * Closing does not cancel a draft -- the row is in the list by then.
	 */
	let proposeOpen = $state(false);
	let proposeButton: HTMLElement | null = $state(null);

	async function openPropose() {
		proposeOpen = true;
		await tick();
		document.getElementById('propose-a-page')?.focus();
	}

	async function closePropose() {
		proposeOpen = false;
		await tick();
		proposeButton?.focus();
	}

	// `/?propose`: the queue rail's "Propose a page" link and the palette land
	// here with the panel open, rather than on a page the reviewer has to search.
	// On mount: arriving from the review workspace always mounts this route.
	$effect(() =>
		untrack(() => {
			if (new URLSearchParams(location.search).has('propose')) void openPropose();
		})
	);

	// Escape closes the panel when focus is inside it. On the window rather
	// than the `<aside>`, which is not an interactive element to listen on.
	// `defaultPrevented`: an Escape something inside already handled is its own.
	function onWindowKeydown(event: KeyboardEvent) {
		if (event.key !== 'Escape' || event.defaultPrevented || !proposeOpen) return;
		if (document.getElementById('propose-panel')?.contains(document.activeElement)) closePropose();
	}

	$effect(() =>
		untrack(() => {
			// The reviewer's dragged queue order, so the list and the resume point
			// follow it here as they do in the workspace. Read on mount, not on
			// import: `localStorage` does not exist during SSR.
			pageStore.loadQueueSectionOrder();
			return reviewLoad.teardown;
		})
	);
</script>

<!-- `max-w-6xl` now the list is a table: Template, Status, Notes and Karl
     columns use the width that, as a two-line list, left a row's title at the
     far left and its status 1,100px away at the far right. -->
<svelte:window onkeydown={onWindowKeydown} />

<!-- The page's anchor: a full-width band across the top in the site's dark
     action blue, the colour sf.gov's own header wears, with the title on the
     left and the page's two actions on the right. It was a white bar until the
     page took the site palette; white on the #fcfcfc ground no longer read as
     a bar at all. The page under it sits on the site's blue tint, so the white
     cards read as cards. A `<header>` outside `<main>` is the page's banner
     landmark. `data-on-dark` switches its buttons to the white-first focus
     ring (app.css). -->
<div class="site-skin min-h-screen bg-site-tint!">
	<header data-on-dark class="bg-site-action-dark text-white">
		<div
			class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-4 px-4 py-6"
		>
			<!-- Grows and wraps its own text, so the actions stay on the right of a
		     wide screen rather than dropping under a long subtitle. -->
			<div class="min-w-0 flex-[1_1_28rem] space-y-1">
				<h1 class="font-heading text-[2rem] leading-10 font-semibold text-white">
					HHVC mockup review
				</h1>
				<!-- What the pages ARE, for anyone opening this to look at them -- the
			     manager first. Everything else on the page is about the review. -->
				<p class="text-balance text-white">
					Proposed SF.gov pages for Healthy Housing and Vector Control, shown the way they would
					appear on SF.gov.
				</p>
			</div>
			<!-- Signed out, neither action applies: proposing a page needs an account,
		     and there is no review to resume. `knownSignedOut`, so the button is not
		     hidden during the session check and then flashed in. -->
			{#if !sessionStore.knownSignedOut || (card === 'progress' && resumeHref)}
				<div class="flex max-w-full min-w-0 flex-wrap items-center gap-2">
					{#if !sessionStore.knownSignedOut}
						<Button
							variant="outline"
							size="lg"
							bind:ref={proposeButton}
							aria-expanded={proposeOpen}
							aria-controls="propose-panel"
							onclick={() => (proposeOpen ? closePropose() : openPropose())}
							class="h-11 px-4 {proposeOpen
								? 'border-site-action-soft bg-site-action-soft text-site-action-dark hover:bg-site-action-soft-strong hover:text-site-action-dark'
								: 'border-white bg-transparent text-white hover:bg-white/15 hover:text-white'}"
						>
							<Plus aria-hidden="true" data-icon="inline-start" />
							Propose a page
						</Button>
					{/if}
					<!-- `resumeHref` is undefined once every page in the review has a
				     decision; the progress card then says so in place of a button. -->
					{#if card === 'progress' && resumeHref}
						<Button
							href={resolve(resumeHref)}
							size="lg"
							class="h-11 max-w-full min-w-0 bg-site-surface px-4 font-semibold text-site-action-dark hover:bg-site-action-soft"
						>
							<span class="truncate">{verb}: {nextTitle}</span>
						</Button>
					{/if}
				</div>
			{/if}
		</div>
	</header>

	<main class="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:py-8">
		<!-- With the panel open, the list and the panel share the row on a wide
	     screen; narrower, the panel comes first, where the button that opened it
	     is. `min-w-0` on the column: a flex item defaults to `min-width: auto`,
	     and a long title would otherwise widen it past a 375px phone. -->
		<div class="flex flex-col gap-6 lg:flex-row lg:items-start">
			<div class="min-w-0 flex-1 space-y-6">
				{#if card === 'progress'}
					<ProgressSummary
						decided={review.decided}
						total={review.total}
						{counts}
						nextHref={resumeHref}
						unreviewed={review.unreviewed.length}
						onShow={showStatus}
					>
						{#snippet footer()}
							<ReviewGuide startOpen={guideOpen} attached />
						{/snippet}
					</ProgressSummary>
				{:else}
					<div class="space-y-3">
						{#if card === 'checking' || card === 'loading'}
							<StatusCard
								kind="loading"
								loadingLabel={card === 'checking'
									? 'Checking your session…'
									: 'Loading your progress…'}
							/>
						{:else}
							<StatusCard kind={card} {retrying} onRetry={reviewLoad.retry} />
						{/if}
						<!-- Signed out, the guide describes a review and a Karl move that
					     need an account: a visitor gets the sign-in card and then the
					     pages, which is what they came to see. -->
						{#if !sessionStore.knownSignedOut}
							<ReviewGuide startOpen={guideOpen} />
						{/if}
					</div>
				{/if}

				<AllPagesList bind:query bind:status />
			</div>

			{#if proposeOpen}
				<aside
					id="propose-panel"
					aria-labelledby="propose-a-page"
					class="order-first rounded-[4px] border border-sfds-grey-l2 bg-white lg:sticky lg:top-6 lg:order-none lg:w-[26rem] lg:flex-none"
				>
					<div
						class="flex items-center justify-between gap-3 border-b border-sfds-grey-l2 py-2 pr-2 pl-4 sm:pl-5"
					>
						<h2
							id="propose-a-page"
							tabindex="-1"
							class="font-heading text-xl leading-7 font-medium text-slate-900 focus:outline-none"
						>
							Propose a new page
						</h2>
						<Button
							variant="ghost"
							size="icon-lg"
							class="size-11"
							aria-label="Close panel"
							onclick={closePropose}
						>
							<X aria-hidden="true" />
						</Button>
					</div>
					<div class="p-4 sm:p-5">
						<ProposePageForm onCancel={closePropose} />
					</div>
				</aside>
			{/if}
		</div>
	</main>
</div>
