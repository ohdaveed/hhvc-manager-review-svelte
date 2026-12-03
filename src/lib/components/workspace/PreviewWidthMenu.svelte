<script lang="ts">
	/**
	 * The width the mockup is drawn at, as one button that says what it is now
	 * ("Desktop · 97%") and opens the four choices.
	 *
	 * It was a four-button group beside a separate read-out of the same fact,
	 * five slots of a crowded toolbar for a setting changed once a session. At
	 * 1440px Fit and Desktop were also the same picture (97% against 100%).
	 */
	import Check from '@lucide/svelte/icons/check';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import Maximize2 from '@lucide/svelte/icons/maximize-2';
	import Monitor from '@lucide/svelte/icons/monitor';
	import Smartphone from '@lucide/svelte/icons/smartphone';
	import Tablet from '@lucide/svelte/icons/tablet';
	import { buttonVariants } from '#lib/components/ui/button/index.js';
	import { pageStore, previewBand, type PreviewWidth } from '#lib/stores/pageData.svelte.ts';

	let { frameWidth, scale }: { frameWidth: number; scale: number } = $props();

	const OPTIONS: { value: PreviewWidth; label: string; icon: typeof Monitor }[] = [
		{ value: 'fit', label: 'Fit to pane', icon: Maximize2 },
		{ value: 'desktop', label: 'Desktop width, 1024px', icon: Monitor },
		{ value: 'tablet', label: 'Tablet width, 768px', icon: Tablet },
		{ value: 'phone', label: 'Phone width, 390px', icon: Smartphone }
	];

	const current = $derived(OPTIONS.find((o) => o.value === pageStore.previewWidth) ?? OPTIONS[0]);
	const band = $derived(frameWidth > 0 ? previewBand(frameWidth) : '');
	const readout = $derived(
		band ? `${band}${scale < 1 ? ` · ${Math.round(scale * 100)}%` : ''}` : ''
	);
	const tooltip = $derived(
		frameWidth > 0
			? `Rendered at ${frameWidth}px: the SF.gov ${band.toLowerCase()} layout`
			: 'Preview width'
	);
	let open = $state(false);

	function place(event: ToggleEvent) {
		open = event.newState === 'open';
		if (!open) return;
		const menu = event.currentTarget as HTMLElement;
		// Where CSS anchor positioning works, the <style> below already put the
		// menu under its button -- before hydration too, when this handler is
		// not attached yet. Elsewhere (Firefox), place it by hand.
		if (!CSS.supports('position-area: block-end')) {
			const opener = document.getElementById('previewWidthButton')?.getBoundingClientRect();
			if (opener) {
				menu.style.inset = 'auto';
				menu.style.margin = '0';
				menu.style.top = `${opener.bottom + 6}px`;
				menu.style.left = `${Math.max(8, Math.min(opener.left, window.innerWidth - 232))}px`;
			}
		}
		menu.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();
	}

	function choose(value: PreviewWidth) {
		pageStore.setPreviewWidth(value);
		document.getElementById('previewWidthMenu')?.hidePopover();
		document.getElementById('previewWidthButton')?.focus();
	}

	// Arrow keys move between the four, as in any menu.
	function onMenuKeydown(event: KeyboardEvent) {
		if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
		event.preventDefault();
		const items = [
			...(event.currentTarget as HTMLElement).querySelectorAll<HTMLElement>(
				'[role="menuitemradio"]'
			)
		];
		const at = items.indexOf(document.activeElement as HTMLElement);
		const step = event.key === 'ArrowDown' ? 1 : -1;
		items[(at + step + items.length) % items.length]?.focus();
	}
</script>

<button
	id="previewWidthButton"
	type="button"
	class="{buttonVariants({
		variant: 'outline',
		size: 'sm'
	})} h-7 flex-none gap-1.5 px-2 text-xs font-semibold text-sfds-slate-l3 tabular-nums max-lg:h-11 max-lg:px-3"
	popovertarget="previewWidthMenu"
	aria-haspopup="menu"
	aria-expanded={open}
	aria-label="Preview width: {current.label}{readout ? `, drawn as ${readout}` : ''}"
	title={tooltip}
>
	<current.icon class="size-3.5 flex-none text-sfds-black" aria-hidden="true" />
	<!-- On a phone or a narrow toolbar (e.g. 1280px with both rails open, <42rem)
	     the readout would push the view controls onto a second row; the icon still
	     says which band, and the button's aria-label/title carry the rest. -->
	<span class="max-sm:sr-only @max-[42rem]/toolbar:sr-only" data-testid="preview-width">
		{readout}
	</span>
	<ChevronDown class="size-3 flex-none" aria-hidden="true" />
</button>
<div
	id="previewWidthMenu"
	popover
	role="menu"
	aria-label="Mockup preview width"
	tabindex="-1"
	ontoggle={place}
	onkeydown={onMenuKeydown}
	class="fixed w-56 rounded-md border border-border bg-background p-1.5 text-sm text-sfds-black shadow-lg"
>
	{#each OPTIONS as option (option.value)}
		<button
			type="button"
			role="menuitemradio"
			aria-checked={pageStore.previewWidth === option.value}
			class="flex min-h-9 w-full items-center gap-2 rounded px-2.5 text-left font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-sfds-black max-lg:min-h-11"
			onclick={() => choose(option.value)}
		>
			<option.icon class="size-3.5 flex-none" aria-hidden="true" />
			<span class="flex-1">{option.label}</span>
			{#if pageStore.previewWidth === option.value}
				<Check class="size-3.5 flex-none text-sfds-action" aria-hidden="true" />
			{/if}
		</button>
	{/each}
</div>

<style>
	/* Anchored to its button where CSS anchor positioning is supported, so the
	   menu opens in place even when clicked before the app has hydrated -- the
	   popover opens natively then, with no script to place it. Gated, because
	   without support `inset: auto` strands a popover at (0, 0). */
	#previewWidthButton {
		anchor-name: --preview-width;
	}
	@supports (position-area: block-end) {
		#previewWidthMenu {
			position-anchor: --preview-width;
			position-area: block-end span-inline-end;
			position-try-fallbacks: flip-inline;
			inset: auto;
			margin: 0;
			margin-block-start: 6px;
		}
	}
</style>
