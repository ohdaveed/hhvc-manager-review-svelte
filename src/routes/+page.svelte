<script lang="ts">
	import { tick, untrack } from 'svelte';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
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

<svelte:window onkeydown={onWindowKeydown} />

<!-- The page is laid out as an SF.gov page about the review: Figma's Basic
     Page Header (eyebrow, Slab title, description, and a slot on the right
     where SF.gov puts a 1:1 image) over its Listed Content. The slot holds
     the status card, so where the review stands and the one action that
     resumes it are above the fold on a phone, not under a guide. -->
<div class="site-skin min-h-screen bg-site-tint!">
	<header class="border-b border-site-border-subtle bg-white">
		<div
			class="mx-auto grid max-w-6xl gap-x-12 gap-y-6 px-5 py-8 sm:px-7 lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-start lg:px-10 lg:py-12"
		>
			<div class="min-w-0">
				<!-- The page-type eyebrow the mockups wear (`.page-type-eyebrow`),
				     so this reads as the same kind of page. -->
				<p
					class="mb-3 w-fit rounded-[4px] bg-site-spotlight-bg px-2.5 py-1.5 leading-6 font-extrabold text-site-action"
				>
					Review tool
				</p>
				<h1
					class="font-heading text-[2rem] leading-10 font-semibold text-site-ink sm:text-[2.75rem] sm:leading-[3.5rem] sm:tracking-[-1px]"
				>
					HHVC mockup review
				</h1>
				<!-- What the pages ARE, for anyone opening this to look at them -- the
				     manager first. Everything else on the page is about the review. -->
				<p
					class="mt-3 max-w-[38rem] text-lg leading-7 text-pretty text-site-ink sm:text-xl sm:leading-[1.875rem]"
				>
					Proposed SF.gov pages for Healthy Housing and Vector Control, shown the way they would
					appear on SF.gov.
				</p>
				<!-- Signed out, proposing a page needs an account. `knownSignedOut`, so
				     the button is not hidden during the session check and then
				     flashed in. -->
				{#if !sessionStore.knownSignedOut}
					<Button
						variant="outline"
						size="lg"
						bind:ref={proposeButton}
						aria-expanded={proposeOpen}
						aria-controls="propose-panel"
						onclick={() => (proposeOpen ? closePropose() : openPropose())}
						class="mt-6 h-11 px-4 {proposeOpen
							? 'border-site-action bg-site-action-soft text-site-action-dark hover:bg-site-action-soft-strong hover:text-site-action-dark'
							: 'border-site-action bg-white text-site-action hover:bg-site-action-soft hover:text-site-action-dark'}"
					>
						<Plus aria-hidden="true" data-icon="inline-start" />
						Propose a page
					</Button>
				{/if}
			</div>

			<div class="min-w-0">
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
							<!-- `resumeHref` is undefined once every page in the review has a
							     decision; the card then says so in place of a button. -->
							{#if resumeHref}
								<div class="border-t border-site-border-subtle p-4 sm:p-5">
									<Button
										href={resolve(resumeHref)}
										size="lg"
										class="h-11 w-full min-w-0 bg-site-action px-4 font-semibold text-white hover:bg-site-action-hover"
									>
										<span class="truncate">{verb}: {nextTitle}</span>
										<ArrowRight aria-hidden="true" data-icon="inline-end" />
									</Button>
								</div>
							{/if}
						{/snippet}
					</ProgressSummary>
				{:else if card === 'checking' || card === 'loading'}
					<StatusCard
						kind="loading"
						loadingLabel={card === 'checking' ? 'Checking your session…' : 'Loading your progress…'}
					/>
				{:else}
					<StatusCard kind={card} {retrying} onRetry={reviewLoad.retry} />
				{/if}
			</div>
		</div>
	</header>

	<main class="mx-auto max-w-6xl px-5 py-6 sm:px-7 sm:py-8 lg:px-10">
		<!-- With the panel open, the list and the panel share the row on a wide
		     screen and the theme rail steps under the list; narrower, the panel
		     comes first, where the button that opened it is. `min-w-0` on the
		     column: a flex item defaults to `min-width: auto`, and a long title
		     would otherwise widen it past a 375px phone. -->
		<div class="flex flex-col gap-6 lg:flex-row lg:items-start">
			<div class="min-w-0 flex-1">
				<AllPagesList bind:query bind:status rail={!proposeOpen}>
					{#snippet aside()}
						<!-- Signed out, the guide describes a review and a Karl move that
						     need an account: a visitor gets the sign-in card and then the
						     pages, which is what they came to see. -->
						{#if !sessionStore.knownSignedOut}
							<ReviewGuide startOpen={guideOpen} />
						{/if}
					{/snippet}
				</AllPagesList>
			</div>

			{#if proposeOpen}
				<aside
					id="propose-panel"
					aria-labelledby="propose-a-page"
					class="order-first rounded-[4px] border border-site-border bg-white lg:sticky lg:top-6 lg:order-none lg:w-[26rem] lg:flex-none"
				>
					<div
						class="flex items-center justify-between gap-3 border-b border-site-border-subtle py-2 pr-2 pl-4 sm:pl-5"
					>
						<h2
							id="propose-a-page"
							tabindex="-1"
							class="font-heading text-xl leading-7 font-medium text-site-ink focus:outline-none"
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
