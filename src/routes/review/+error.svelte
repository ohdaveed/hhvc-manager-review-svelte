<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import * as Alert from '#lib/components/ui/alert/index.js';

	// A 404 shows the message `+page.ts` passed to `error()`. Anything else gets
	// fixed copy rather than its status code or message: those name nothing a
	// reviewer can act on.
	const notFound = $derived(page.status === 404);
	const heading = $derived(notFound ? 'Page not found' : 'Something went wrong');
	const detail = $derived(
		notFound ? (page.error?.message ?? '') : 'Reload the page, or go back to All pages.'
	);
</script>

<svelte:head>
	<title>{heading} · HHVC mockup review</title>
</svelte:head>

<!-- SFDS red (6.44:1 on white) keeps error states consistent with Analysis badges; 404s are unit-tested (tests/reviewSlug404.spec.ts). -->
<Alert.Root
	variant="destructive"
	class="text-sfds-red *:data-[slot=alert-description]:text-sfds-red"
>
	<Alert.Title>
		<h1 class="m-0! text-base! leading-snug! font-semibold!">{heading}</h1>
	</Alert.Title>
	<Alert.Description>
		<p>{detail}</p>
		<p class="mt-3">
			<a
				href={resolve('/')}
				class="inline-flex items-center font-semibold text-sfds-action underline underline-offset-2 hover:text-sfds-blue-dark max-lg:min-h-11"
			>
				Back to all pages
			</a>
		</p>
	</Alert.Description>
</Alert.Root>
