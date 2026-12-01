<script lang="ts">
	import * as Tooltip from '#lib/components/ui/tooltip/index.js';
	import type { Snippet } from 'svelte';

	/**
	 * A styled tooltip in place of a native `title`, which shows on neither
	 * keyboard focus nor touch. Spread `props` onto the focusable trigger, last,
	 * and route its own `onclick` through bits-ui's `mergeProps` -- spreading
	 * over it would drop the handler that closes the tip on click.
	 *
	 * The text is a description, not a name: an icon-only trigger still needs
	 * its own `aria-label`.
	 */
	let {
		text,
		side = 'bottom',
		children
	}: {
		text: string;
		side?: 'top' | 'right' | 'bottom' | 'left';
		children: Snippet<[Record<string, unknown>]>;
	} = $props();
</script>

<Tooltip.Root>
	<Tooltip.Trigger>
		{#snippet child({ props })}
			{@render children(props)}
		{/snippet}
	</Tooltip.Trigger>
	<!-- pointer-events-none: the tip holds no controls, and a hoverable one
	     could sit over the next toolbar button and swallow its click.
	     role="tooltip": bits-ui links the trigger to it with aria-describedby
	     but gives the content no role of its own. -->
	<Tooltip.Content {side} sideOffset={6} role="tooltip" class="pointer-events-none">
		{text}
	</Tooltip.Content>
</Tooltip.Root>
