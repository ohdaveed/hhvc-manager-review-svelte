<script lang="ts">
	import { tick } from 'svelte';
	import { pageStore } from '#lib/stores/pageData.svelte.ts';
	import type { Walkthrough, WalkthroughStep } from '#lib/karl/walkthrough.ts';
	import WalkthroughStepCard from './WalkthroughStepCard.svelte';
	import WalkthroughGaps from './WalkthroughGaps.svelte';

	/**
	 * The Karl rebuild drawer: steps on the left, the mockup beside it.
	 *
	 * The tool's second job. A reviewer who has approved a mockup then rebuilds
	 * it BY HAND in the real Karl CMS, in another tab, and this walks them down
	 * the form panel by panel with one Copy button per field.
	 *
	 * Three details here are requirements rather than styling, and each has a
	 * reason that is easy to lose:
	 *
	 * 1. **A completed step keeps its number.** The numeral is the step's
	 *    identity -- it is how a reviewer says where they are -- so a checkmark
	 *    never replaces it. Done renders the same numeral in green plus the word
	 *    "Copied".
	 * 2. **Copy yields plain, unstyled text.** That is the entire point of the
	 *    feature: the value goes into a Wagtail field, so a highlight span or a
	 *    markdown wrapper riding along would be pasted into the CMS. The step
	 *    values come from the transcript as plain strings and are written to the
	 *    clipboard unchanged.
	 * 3. **Scrolling uses `scrollTop`, not `scrollIntoView`.** The drawer is a
	 *    nested scroll container inside a fixed-height grid; `scrollIntoView`
	 *    scrolls the nearest ancestor it likes, which here drags the whole app
	 *    shell sideways. Computing the offset keeps the movement inside the list.
	 */
	// No exit control here: the navy header above owns both it and the add-page
	// link, and two copies of the same two controls is just noise on screen.
	let { walkthrough, pageId }: { walkthrough: Walkthrough; pageId: string } = $props();

	let listEl = $state<HTMLDivElement | null>(null);
	let cardEl = $state<HTMLDivElement | null>(null);
	/** Step id -> its host element, for scrolling. A plain record: nothing
	    subscribes to it, it is written during render and read in an effect. */
	const stepEls: Record<string, HTMLElement> = {};
	/** Which value's Copy button just fired, for the transient confirmation. */
	let justCopied = $state<string | null>(null);
	/** The step whose Copy & next could not reach the clipboard. */
	let copyFailed = $state<string | null>(null);
	/** Read out by the live region: a copy is otherwise silent. */
	let announcement = $state('');

	const steps = $derived(walkthrough.steps);
	const index = $derived(Math.min(pageStore.stepIndex, Math.max(steps.length - 1, 0)));
	const active = $derived(steps[index]);
	const page = $derived(pageStore.pages.find((p) => p.id === pageId));

	/**
	 * Focus moves into the drawer on open, onto the active step's card. The
	 * card rather than the drawer's heading: that heading is screen-reader-only
	 * (the navy bar above already shows the page title), and focus on an
	 * invisible element leaves a sighted keyboard user with no ring to follow.
	 * Without it a keyboard user tabs from wherever they were into a drawer that
	 * has replaced the page, with no announcement that anything changed.
	 */
	let focusedOnOpen = false;
	$effect(() => {
		if (cardEl && !focusedOnOpen) {
			focusedOnOpen = true;
			cardEl.focus({ preventScroll: true });
		}
	});

	/** Bring the active step into view within the LIST, never the whole page. */
	async function revealActive() {
		await tick();
		const el = active ? stepEls[active.id] : null;
		if (!el || !listEl) return;
		const top = el.offsetTop - listEl.offsetTop;
		listEl.scrollTop = Math.max(0, top - 12);
	}

	$effect(() => {
		void index;
		revealActive();
	});

	/**
	 * The active step's section, scrolled into the mockup preview and marked
	 * there, so an editor can check its formatting (numbered or bulleted, where
	 * the links are) before pasting. Positional on purpose: the transcript
	 * indexes `page.sections`, and a field id built from `fieldKey` need not
	 * match it. The mark is a data attribute, not a class -- Svelte owns the
	 * section's `class` and would drop an added one on its next update -- and
	 * the effect's cleanup clears it on every step change and when the drawer
	 * closes. Same `scrollTop` arithmetic as the layout's `showOnPage`, for
	 * the reason at the top of this file.
	 */
	$effect(() => {
		const n = active?.sectionIndex;
		if (n === undefined) return;
		const region = document.querySelector<HTMLElement>(
			'[role="region"][aria-label="Mockup preview"]'
		);
		const el = region?.querySelector<HTMLElement>(`[data-section-index="${n}"]`);
		if (!region || !el) return;
		region.scrollTop += el.getBoundingClientRect().top - region.getBoundingClientRect().top - 32;
		el.setAttribute('data-walkthrough-active', '');
		return () => el.removeAttribute('data-walkthrough-active');
	});

	function goTo(n: number) {
		pageStore.stepIndex = Math.max(0, Math.min(n, steps.length - 1));
	}

	/** Copy one value; true when it reached the clipboard. */
	async function copyValue(step: WalkthroughStep, label: string, value: string): Promise<boolean> {
		try {
			await navigator.clipboard.writeText(value);
			justCopied = `${step.id}:${label}`;
			copyFailed = null;
			announcement = `Copied ${label}`;
			setTimeout(() => {
				if (justCopied === `${step.id}:${label}`) justCopied = null;
			}, 1400);
			return true;
		} catch {
			// Clipboard is permission-gated and unavailable over plain http. The
			// value is on screen and selectable either way, so a failure here is
			// an inconvenience, not a dead end -- and a thrown error would take
			// the drawer down mid-rebuild.
			justCopied = null;
			return false;
		}
	}

	/** After advancing, the button that was pressed is gone: put focus on the new card. */
	async function advance(step: WalkthroughStep) {
		pageStore.markCopied(pageId, step.id);
		goTo(index + 1);
		await tick();
		cardEl?.focus({ preventScroll: true });
	}

	/**
	 * One click for a one-value step: copy, mark it, move on. It refuses to
	 * advance on a failed copy -- marking a step copied with nothing on the
	 * clipboard sends an editor to Karl to paste the previous field.
	 */
	async function copyAndNext(step: WalkthroughStep) {
		const [only] = step.values;
		if (await copyValue(step, only.label, only.value)) await advance(step);
		else copyFailed = step.id;
	}

	/**
	 * A row's badge when there is nothing to paste, so an editor can see which
	 * steps those are without opening each one. Named by what the step asks
	 * for: a chooser and a gap are not blanks, and calling them "Empty" would
	 * invite skipping a field Karl will not save without.
	 */
	function badgeFor(step: WalkthroughStep): { text: string; tone: string } | null {
		if (step.values.length > 0) return null;
		if (step.outcome === 'CHOOSE') return { text: 'Choose', tone: 'choose' };
		if (step.outcome === 'FLAG')
			return step.severity === 'blocking'
				? { text: 'Blocking', tone: 'blocking' }
				: { text: 'Decide', tone: 'advisory' };
		return { text: 'Empty', tone: 'empty' };
	}
</script>

<div class="drawer" aria-label="Karl rebuild steps">
	<div class="drawer-head">
		<div class="drawer-head-row">
			<span class="drawer-tab">{walkthrough.navPath || 'Content tab'}</span>
			<span class="drawer-position">Step {index + 1} of {steps.length}</span>
		</div>
		<div class="drawer-bar">
			<!-- scaleX rather than width: the bar moves on every step change, and
			     animating width relayouts the header each time. -->
			<div
				class="drawer-bar-fill"
				style:transform="scaleX({steps.length ? (index + 1) / steps.length : 0})"
			></div>
		</div>
		<!-- Screen-reader-only: the navy bar above shows the title and the copied
		     count, and repeating both here pushed the step list down. -->
		<h2 class="sr-only">Karl walkthrough: {walkthrough.title}</h2>
		<p class="sr-only" aria-live="polite">{announcement}</p>
	</div>

	<div bind:this={listEl} class="drawer-list">
		{#each steps as step, i (step.id)}
			{@const done = pageStore.isCopied(pageId, step.id)}
			{@const isActive = i === index}
			<div
				class="step-host"
				bind:this={() => stepEls[step.id] ?? null, (el) => el && (stepEls[step.id] = el)}
			>
				{#if isActive}
					<WalkthroughStepCard
						{step}
						stepIndex={i}
						{justCopied}
						copyFailed={copyFailed === step.id}
						bind:cardEl
						onCopyValue={copyValue}
						onCopyAndNext={copyAndNext}
						onAdvance={advance}
						onSkip={goTo}
					/>
				{:else}
					{@const badge = badgeFor(step)}
					{@const name = step.heading ?? step.uiLabel}
					<button type="button" class="step-row" title={name} onclick={() => goTo(i)}>
						<!-- The numeral is the step's identity and survives completion; a
						     checkmark replacing it would take away the thing a reviewer
						     uses to say where they are. -->
						<span class="numeral" class:numeral-done={done}>{step.n}</span>
						<span class="step-row-name" class:step-row-name-done={done}>{name}</span>
						<!-- No raw field name here: ten rows of `information_section`
						     in a column was the noisiest thing in the drawer, and the
						     open card names the field. -->
						{#if badge || done}
							<span class="step-row-meta">
								{#if badge}<span class="badge badge-{badge.tone}">{badge.text}</span>{/if}
								{#if done}<span class="step-row-copied">Copied</span>{/if}
							</span>
						{/if}
					</button>
				{/if}
			</div>
		{/each}

		<WalkthroughGaps gaps={walkthrough.gaps} stale={walkthrough.stale} {page} />
	</div>
</div>

<style>
	.drawer {
		flex: none;
		/* Never wider than the screen: at 390 a fixed 440px clipped the step
		   count, the actions and the badges at the right edge. */
		width: min(440px, 100%);
		background: #ffffff;
		border-right: 1px solid var(--sfds-color-grey-l2);
		box-shadow: 4px 0 12px rgba(12, 20, 100, 0.06);
		display: flex;
		flex-direction: column;
		min-height: 0;
	}

	.drawer-head {
		flex: none;
		padding: 16px 20px;
		border-bottom: 1px solid var(--sfds-color-grey-l2);
	}

	.drawer-head-row {
		display: flex;
		align-items: baseline;
		gap: 8px;
		margin-bottom: 8px;
	}

	.drawer-tab {
		font-size: 0.6875rem;
		font-weight: 700;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--color-sfds-slate-l3);
	}

	.drawer-position {
		margin-left: auto;
		font-size: 0.75rem;
		color: var(--color-sfds-slate-l3);
	}

	.drawer-bar {
		height: 5px;
		border-radius: 999px;
		background: var(--sfds-color-grey-l2);
		overflow: hidden;
	}

	.drawer-bar-fill {
		width: 100%;
		height: 100%;
		transform-origin: left center;
		background: var(--color-sfds-action, #495ed4);
		transition: transform 150ms ease;
	}

	.drawer-list {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		padding: 12px;
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.numeral {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 22px;
		height: 22px;
		flex: none;
		border-radius: 999px;
		border: 1px solid var(--sfds-color-grey-l3);
		font-size: 0.75rem;
		font-weight: 700;
		color: var(--color-sfds-slate-l3);
	}

	.numeral-done {
		background: #eaf5eb;
		border-color: #eaf5eb;
		color: #16651f;
	}

	.step-row {
		display: flex;
		width: 100%;
		align-items: center;
		gap: 10px;
		padding: 10px 12px;
		border: 0;
		border-radius: 6px;
		background: transparent;
		text-align: left;
		cursor: pointer;
		font: inherit;
	}

	.step-row:hover {
		background: #f0f0f0;
	}

	/* A heading can run to sixty characters. Two lines at most keeps the list
	   scannable; one line left about twenty characters beside the raw-name tag,
	   which cut most headings before the word that tells them apart (observed at
	   1600px). The row's title attribute carries the whole of it. */
	.step-row-name {
		flex: 1;
		min-width: 0;
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		overflow: hidden;
		font-size: 0.875rem;
		line-height: 1.25rem;
	}

	.badge {
		flex: none;
		padding: 1px 6px;
		border-radius: 999px;
		font-size: 0.6875rem;
		font-weight: 600;
		line-height: 1rem;
	}

	.badge-empty,
	.badge-choose {
		background: #f0f0f0;
		color: #4f4f4f;
	}

	.badge-advisory {
		background: #fff7e6;
		color: #6f4a00;
	}

	.badge-blocking {
		background: #fff1f0;
		color: #8f1d15;
	}

	.step-row-name-done {
		color: var(--color-sfds-slate-l3);
	}

	.step-row-meta {
		margin-left: auto;
		flex: none;
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.step-row-copied {
		font-size: 0.6875rem;
		font-weight: 700;
		color: #16651f;
	}
</style>
