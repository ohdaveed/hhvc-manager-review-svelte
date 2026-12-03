<script lang="ts">
	// The decision footer, which holds the Note section, mounted without the tabs.
	import YourChanges from '../src/lib/components/workspace/YourChanges.svelte';
	import DecisionFooter from '../src/lib/components/workspace/DecisionFooter.svelte';

	let {
		pageData,
		karlReadiness = null,
		onDecided,
		onWriteFeedback
	}: {
		pageData?: { id?: string };
		karlReadiness?: string | null;
		onDecided?: (status: string) => void;
		onWriteFeedback?: () => void;
	} = $props();
</script>

<YourChanges {pageData} />
<DecisionFooter {pageData} {karlReadiness} {onDecided} {onWriteFeedback} />
