<script lang="ts">
	/**
	 * `Review | Build in Karl`: the modes of one page, as one control drawn
	 * the same way in both, so the way back sits where the way in was.
	 *
	 * Buttons, not links: they change the view, not the address. The current mode
	 * is `aria-current`, the other a button, which is what the Build in Karl
	 * header has said since it existed; the review toolbar now says it too, where
	 * the only way in used to be the third card of the panel's Karl tab.
	 */
	import LayoutTemplate from '@lucide/svelte/icons/layout-template';
	import PanelTop from '@lucide/svelte/icons/panel-top';

	let {
		current,
		onReview,
		onBuild,
		canBuild = true,
		size = 'md',
		showKey = false
	}: {
		current: 'review' | 'blueprint';
		onReview: () => void;
		onBuild: () => void;
		/** Build in Karl needs a Karl outline; AI drafts have none. */
		canBuild?: boolean;
		/** `sm` sits in the 48px review toolbar; `md` in the Build in Karl header. */
		size?: 'sm' | 'md';
		/** Name the `K` key in the tooltip, while single-key shortcuts are on. */
		showKey?: boolean;
	} = $props();

	const ITEM = $derived(
		size === 'sm'
			? 'h-7 gap-1.5 px-2.5 text-xs max-lg:h-11 max-lg:px-3'
			: 'min-h-10 gap-2 px-3.5 text-sm max-lg:min-h-11'
	);
	const ALL_MODES = [
		{ id: 'review', label: 'Review', icon: PanelTop },
		{ id: 'blueprint', label: 'Build in Karl', icon: LayoutTemplate }
	] as const;
	const MODES = $derived(ALL_MODES.filter((m) => m.id === 'review' || canBuild));
	const hint = $derived(showKey ? ' (K)' : '');
</script>

<nav
	class="flex flex-none gap-1 rounded-lg bg-[#eef1f4] {size === 'sm' ? 'p-0.5' : 'p-1'}"
	aria-label="Mode"
	data-testid="mode-switch"
>
	{#each MODES as mode (mode.id)}
		{#if mode.id === current}
			<span
				class="flex items-center rounded-md bg-white font-semibold text-sfds-blue-dark shadow-[0_1px_2px_rgba(16,24,40,0.12)] {ITEM}"
				aria-current="page"
			>
				<mode.icon class="size-3.5 flex-none" aria-hidden="true" />
				<span class="mode-label">{mode.label}</span>
			</span>
		{:else}
			<button
				type="button"
				class="flex items-center rounded-md font-medium text-[#3d4550] hover:bg-[#e1e6eb] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sfds-black {ITEM}"
				title={mode.id === 'blueprint'
					? `Build in Karl: this page as Karl blocks, beside the mockup${hint}`
					: 'Back to reviewing this page'}
				onclick={mode.id === 'blueprint' ? onBuild : onReview}
			>
				<mode.icon class="size-3.5 flex-none" aria-hidden="true" />
				<span class="mode-label">{mode.label}</span>
			</button>
		{/if}
	{/each}
</nav>

<style>
	/* In the review toolbar the labels give way first on a narrow bar; the
	   button keeps its name for a screen reader through the visible-or-not text. */
	@container toolbar (max-width: 80rem) {
		.mode-label {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
			white-space: nowrap;
		}
	}
</style>
