<script lang="ts">
	/**
	 * Test harness: a `Tip` needs the tooltip provider the root layout supplies
	 * in the app. Delay 0 so a test does not wait out the app's 400ms.
	 */
	import Tip from '../src/lib/components/Tip.svelte';
	import * as Tooltip from '../src/lib/components/ui/tooltip/index.js';
	import { mergeProps } from 'bits-ui';

	let { text, onclick }: { text: string; onclick: () => void } = $props();
</script>

<Tooltip.Provider delayDuration={0} disableHoverableContent>
	<Tip {text}>
		{#snippet children(props)}
			<button type="button" aria-label="Karl overlay" {...mergeProps(props, { onclick })}>
				K
			</button>
		{/snippet}
	</Tip>
</Tooltip.Provider>
