<script lang="ts">
	/**
	 * A queue section's heading: the uppercase label and its count pill. One
	 * definition, so the themed sections and "Not in the review yet" read alike.
	 */
	let {
		id,
		heading,
		count
	}: {
		/** Set when the section is `aria-labelledby` this label. */
		id?: string;
		heading: string;
		count: number;
	} = $props();
</script>

<h3 class="mb-2 flex items-center justify-between">
	<span {id} class="text-[0.6875rem] font-bold tracking-[0.08em] text-sfds-slate-l3 uppercase">
		{heading}
	</span>
	<span
		class="inline-flex h-[1.125rem] min-w-[1.125rem] items-center justify-center rounded-full bg-sfds-grey-l2/70 px-1.5 text-[0.6875rem] font-bold text-sfds-black tabular-nums"
	>
		{count}
	</span>
</h3>
