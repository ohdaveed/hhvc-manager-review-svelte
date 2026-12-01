<script lang="ts">
	// The review panel's two stateful parts, mounted together as the workspace
	// mounts them, without the tabs: Notes sits in a tab panel
	// that renders one at a time, and these tests are about the parts.
	import DecisionFooter from '../src/lib/components/workspace/DecisionFooter.svelte';
	import NotesPanel from '../src/lib/components/workspace/NotesPanel.svelte';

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

<NotesPanel {pageData} />
<DecisionFooter {pageData} {karlReadiness} {onDecided} {onWriteFeedback} />
