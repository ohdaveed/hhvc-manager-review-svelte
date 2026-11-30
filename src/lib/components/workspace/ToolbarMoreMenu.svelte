<script lang="ts">
	import { Button } from '$lib/components/ui/button/index.js';
	import { Separator } from '$lib/components/ui/separator/index.js';
	import { sessionStore } from '$lib/stores/session.svelte';
	import { Download, Ellipsis } from '@lucide/svelte';

	let {
		onShowSitemap,
		onExport,
		onSignOut
	}: {
		onShowSitemap: () => void;
		onExport: () => void;
		onSignOut: () => void;
	} = $props();

	function placeMore(event: ToggleEvent) {
		if (event.newState !== 'open') return;
		const menu = event.currentTarget as HTMLElement;
		const opener = document.getElementById('toolbarMoreButton')?.getBoundingClientRect();
		if (!opener) return;
		menu.style.top = `${opener.bottom + 6}px`;
		menu.style.right = `${Math.max(8, window.innerWidth - opener.right)}px`;
	}
</script>

<Button
	id="toolbarMoreButton"
	variant="outline"
	size="icon-sm"
	class="wide-only size-7"
	aria-label="More"
	title="Site map, export and account"
	popovertarget="toolbarMore"
	data-testid="toolbar-more"
>
	<Ellipsis class="size-3.5" aria-hidden="true" />
</Button>
<div
	id="toolbarMore"
	popover
	ontoggle={placeMore}
	class="fixed inset-auto m-0 w-60 rounded-md border border-border bg-background p-1.5 text-sm text-sfds-black shadow-lg"
>
	<button
		type="button"
		class="flex min-h-9 w-full items-center rounded px-2.5 text-left font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-sfds-black"
		popovertarget="toolbarMore"
		popovertargetaction="hide"
		onclick={onShowSitemap}>Site map</button
	>
	<button
		type="button"
		class="flex min-h-9 w-full items-center gap-2 rounded px-2.5 text-left font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-sfds-black"
		popovertarget="toolbarMore"
		popovertargetaction="hide"
		onclick={onExport}
	>
		<Download class="size-3.5" aria-hidden="true" />
		Export review data
	</button>
	{#if sessionStore.signedIn && sessionStore.email}
		<Separator class="my-1.5" />
		<p class="truncate px-2.5 pt-1 text-xs text-sfds-slate-l3" title={sessionStore.email}>
			{sessionStore.email}
		</p>
		<button
			type="button"
			class="flex min-h-9 w-full items-center rounded px-2.5 text-left font-semibold text-sfds-action hover:bg-muted focus-visible:outline-2 focus-visible:outline-sfds-black"
			popovertarget="toolbarMore"
			popovertargetaction="hide"
			onclick={onSignOut}>Sign out</button
		>
	{/if}
</div>
