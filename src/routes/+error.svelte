<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import * as Alert from '#lib/components/ui/alert/index.js';

	const notFound = $derived(page.status === 404);
	const heading = $derived(notFound ? 'Page not found' : 'Something went wrong');
	const detail = $derived(
		notFound ? (page.error?.message ?? '') : 'Reload the page, or go back to All pages.'
	);
</script>

<svelte:head>
	<title>{heading} · HHVC mockup review</title>
</svelte:head>

<main class="mx-auto max-w-xl px-6 py-16">
	<Alert.Root
		variant="destructive"
		class="text-sfds-red *:data-[slot=alert-description]:text-sfds-red"
	>
		<Alert.Title><h1 class="text-base font-semibold">{heading}</h1></Alert.Title>
		<Alert.Description class="space-y-3">
			{#if detail}
				<p>{detail}</p>
			{/if}
			<p>
				<a href={resolve('/')} class="underline underline-offset-2">Back to All pages</a>
			</p>
		</Alert.Description>
	</Alert.Root>
</main>
