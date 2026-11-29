<script lang="ts">
	import { STATUS_LABELS, type ReviewStatus } from '$lib/review/statusLabels';

	let { status }: { status: ReviewStatus } = $props();
</script>

<!-- The decision as a dot: the bar colour for a decided status, a ring for
     "Undecided" (an empty slot, as the queue's progress bar shows it).
     Decorative wherever it appears beside the words; the collapsed panel
     gives its own a label. -->
<span
	class="inline-block size-2.5 flex-none rounded-full {status === 'needs-review'
		? 'border border-sfds-slate-l2 bg-white'
		: STATUS_LABELS[status].bar}"
	aria-hidden="true"
></span>
