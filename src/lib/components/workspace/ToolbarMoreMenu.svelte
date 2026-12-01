<script lang="ts">
	/**
	 * The toolbar's `…` menu: the one home of the site map, the export, the
	 * keyboard-shortcut switch and the account.
	 *
	 * The first three used to live in two places -- this menu while the queue was
	 * collapsed, the queue rail's footer while it was open -- so where they were
	 * depended on a rail. The shortcut switch sat under the decision, on screen
	 * on every page, for a choice made once.
	 */
	import { buttonVariants } from '#lib/components/ui/button/index.js';
	import { Separator } from '#lib/components/ui/separator/index.js';
	import { sessionStore } from '#lib/stores/session.svelte.ts';
	import { pageStore } from '#lib/stores/pageData.svelte.ts';
	import Download from '@lucide/svelte/icons/download';
	import Ellipsis from '@lucide/svelte/icons/ellipsis';
	import MapIcon from '@lucide/svelte/icons/map';
	import Search from '@lucide/svelte/icons/search';

	let {
		onShowSitemap,
		onExport,
		onSignOut,
		onOpenPalette
	}: {
		onShowSitemap: () => void;
		onExport: () => void;
		onSignOut: () => void;
		onOpenPalette: () => void;
	} = $props();

	const ITEM =
		'flex min-h-9 w-full items-center gap-2 rounded px-2.5 text-left font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-sfds-black max-lg:min-h-11';
	let open = $state(false);

	function placeMore(event: ToggleEvent) {
		open = event.newState === 'open';
		if (!open) return;
		// Anchored by the <style> below where supported (so a click before
		// hydration opens it in place too); placed by hand elsewhere (Firefox).
		if (CSS.supports('position-area: block-end')) return;
		const menu = event.currentTarget as HTMLElement;
		const opener = document.getElementById('toolbarMoreButton')?.getBoundingClientRect();
		if (!opener) return;
		menu.style.inset = 'auto';
		menu.style.margin = '0';
		menu.style.top = `${opener.bottom + 6}px`;
		menu.style.right = `${Math.max(8, window.innerWidth - opener.right)}px`;
	}

	function handleExport() {
		onExport();
		document.getElementById('toolbarMoreButton')?.focus();
	}
</script>

<button
	id="toolbarMoreButton"
	type="button"
	class="{buttonVariants({ variant: 'outline', size: 'icon-sm' })} size-7 flex-none max-lg:size-11"
	aria-label="More"
	aria-haspopup="menu"
	aria-expanded={open}
	title="Site map, export, shortcuts and account"
	popovertarget="toolbarMore"
	data-testid="toolbar-more"
>
	<Ellipsis class="size-3.5" aria-hidden="true" />
</button>
<div
	id="toolbarMore"
	popover
	ontoggle={placeMore}
	class="fixed w-72 rounded-md border border-border bg-background p-1.5 text-sm text-sfds-black shadow-lg"
>
	<button
		type="button"
		class={ITEM}
		popovertarget="toolbarMore"
		popovertargetaction="hide"
		onclick={onOpenPalette}
	>
		<Search class="size-3.5" aria-hidden="true" />
		<span class="flex-1">Go to a page or command</span>
		<kbd class="font-mono text-xs text-sfds-slate-l3" aria-hidden="true">Ctrl K</kbd>
	</button>
	<button
		type="button"
		class={ITEM}
		popovertarget="toolbarMore"
		popovertargetaction="hide"
		onclick={onShowSitemap}
	>
		<MapIcon class="size-3.5" aria-hidden="true" />
		Site map
	</button>
	<button
		type="button"
		class={ITEM}
		popovertarget="toolbarMore"
		popovertargetaction="hide"
		data-testid="export-review-data"
		onclick={handleExport}
	>
		<Download class="size-3.5" aria-hidden="true" />
		Export review data
	</button>
	<Separator class="my-1.5" />
	<!-- A checkbox, because a single-key shortcut has to be something a
	     reviewer can turn off (WCAG 2.1.4): dictation types characters. The
	     keys are listed beneath it, so the switch is also the reference. -->
	<label class="flex min-h-9 items-start gap-2 rounded px-2.5 py-2 hover:bg-muted max-lg:min-h-11">
		<input
			type="checkbox"
			class="mt-0.5 size-3.5 flex-none accent-sfds-action"
			checked={pageStore.shortcutsOn}
			aria-describedby="shortcut-keys-help"
			onchange={(e) => pageStore.setShortcuts(e.currentTarget.checked)}
		/>
		<span class="flex flex-col gap-0.5">
			<span class="font-medium">Keyboard shortcuts</span>
			<span id="shortcut-keys-help" class="text-xs text-sfds-slate-l3">
				Shift+A approved · Shift+R needs revision · Shift+B blocked · Shift+U undecided · ] next
				undecided · \ queue · E edit with AI · K build in Karl · O Karl overlay
			</span>
		</span>
	</label>
	{#if sessionStore.signedIn && sessionStore.email}
		<Separator class="my-1.5" />
		<p
			class="truncate px-2.5 pt-1 text-xs text-sfds-slate-l3"
			title={sessionStore.email}
			data-testid="signed-in-email"
		>
			{sessionStore.email}
		</p>
		<button
			type="button"
			class="{ITEM} font-semibold text-sfds-action"
			popovertarget="toolbarMore"
			popovertargetaction="hide"
			onclick={onSignOut}
		>
			Sign out
		</button>
	{/if}
</div>

<style>
	/* See PreviewWidthMenu: anchored where supported, gated because without
	   support `inset: auto` strands a popover at (0, 0). Right-aligned to the
	   button, flipping if it would leave the viewport. */
	#toolbarMoreButton {
		anchor-name: --toolbar-more;
	}
	@supports (position-area: block-end) {
		#toolbarMore {
			position-anchor: --toolbar-more;
			position-area: block-end span-inline-start;
			position-try-fallbacks: flip-inline;
			inset: auto;
			margin: 0;
			margin-block-start: 6px;
		}
	}
</style>
