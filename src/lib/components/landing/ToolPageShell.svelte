<script lang="ts">
	import type { Snippet } from 'svelte';

	/**
	 * Shared outer page shell for tool-level routes (`/` and `/resources`):
	 * dark action-blue banner header with optional right-aligned actions, over
	 * a light blue-tinted `<main>` container.
	 */
	let {
		title,
		subtitle,
		actions,
		children
	}: {
		title: string;
		subtitle: string;
		actions?: Snippet;
		children?: Snippet;
	} = $props();
</script>

<div class="site-skin min-h-screen bg-site-tint!">
	<header data-on-dark class="bg-site-action-dark text-white">
		<div
			class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-4 px-4 py-6"
		>
			<div class="min-w-0 flex-[1_1_28rem] space-y-1">
				<h1 class="font-heading text-[2rem] leading-10 font-semibold text-white">{title}</h1>
				<p class="text-white">{subtitle}</p>
			</div>
			{#if actions}
				<div class="flex max-w-full min-w-0 flex-wrap items-center gap-2">
					{@render actions()}
				</div>
			{/if}
		</div>
	</header>

	<main class="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:py-8">
		{@render children?.()}
	</main>
</div>
