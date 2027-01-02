<script lang="ts">
	import { onNavigate } from '$app/navigation';
	import { unsavedNotes } from '#lib/review/unsavedNotes.svelte.ts';
	import { warnBeforeLeaving } from '#lib/stores/leaveGuard.ts';
	import * as Tooltip from '#lib/components/ui/tooltip/index.js';
	import '../app.css';
	let { children } = $props();

	onNavigate((navigation) => {
		if (navigation.shallow && navigation.type === 'goto') return;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		if (!document.startViewTransition) return;
		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
		});
	});
</script>

<!-- Here rather than in the review layout: a note that failed to save outlives
     that layout when the reviewer goes back to the list of pages. -->
<svelte:window onbeforeunload={(e) => warnBeforeLeaving(e, unsavedNotes.count)} />

<!-- Fallback `<title>` (WCAG document-title) and `<meta name="robots">` (`netlify.toml` headers only cover static files). -->
<svelte:head>
	<title>HHVC mockup review</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<!-- Not <main>: each route owns its landmark (`review/+layout`, `login`,
     `/`), and a <main> here nested a second one inside every page. -->
<!-- One provider for every tooltip, so moving along the toolbar opens the next
     tip at once instead of waiting out the delay again. -->
<Tooltip.Provider delayDuration={400} disableHoverableContent>
	<div class="min-h-dvh bg-slate-200/70 antialiased">
		{@render children?.()}
	</div>
</Tooltip.Provider>
