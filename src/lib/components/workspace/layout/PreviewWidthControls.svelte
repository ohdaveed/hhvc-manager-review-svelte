<script lang="ts">
	import { Button } from '$lib/components/ui/button/index.js';
	import * as ToggleGroup from '$lib/components/ui/toggle-group/index.js';
	import { pageStore, previewBand, type PreviewWidth } from '$lib/stores/pageData.svelte';
	import { Maximize2, Monitor, Presentation, Smartphone, Tablet } from '@lucide/svelte';

	let { frameWidth, scale }: { frameWidth: number; scale: number } = $props();

	const previewOptions: { value: PreviewWidth; label: string; icon: typeof Monitor }[] = [
		{ value: 'fit', label: 'Fit to pane', icon: Maximize2 },
		{ value: 'desktop', label: 'Desktop width, 1024px', icon: Monitor },
		{ value: 'tablet', label: 'Tablet width, 768px', icon: Tablet },
		{ value: 'phone', label: 'Phone width, 390px', icon: Smartphone }
	];

	const setPreview = (value: string) => {
		// ToggleGroup emits '' when the active item is toggled off. There is
		// always a width, so that is a no-op rather than a write -- the same
		// trap the decision control fell into.
		if (value) pageStore.setPreviewWidth(value as PreviewWidth);
	};
</script>

<!-- Which rendering is on screen, and how to change it.
     Icon-only because the toolbar had zero slack to spend:
     four labelled buttons would not fit beside the walkthrough
     button at 1280px. Each carries an aria-label and a title. -->
<div class="flex min-w-0 flex-wrap items-center gap-2">
	<span
		class="text-[0.6875rem] font-semibold text-sfds-slate-l3 tabular-nums"
		data-testid="preview-width"
		title="Rendered at {frameWidth}px: the sf.gov {previewBand(frameWidth).toLowerCase()} layout"
	>
		<!-- The layout and the zoom are what a reviewer reads off this;
		     the pixel width is a detail, so it moved to the tooltip.
		     Blank until the frame is measured: `frameWidth` starts at 0,
		     which `previewBand` calls Phone, so every load said "Phone"
		     before settling on "Desktop · 70%". -->
		{#if frameWidth > 0}
			{previewBand(frameWidth)}{scale < 1 ? ` · ${Math.round(scale * 100)}%` : ''}
		{/if}
	</span>
	<ToggleGroup.Root
		type="single"
		variant="outline"
		size="sm"
		spacing={0}
		aria-label="Mockup preview width"
		value={pageStore.previewWidth}
		onValueChange={setPreview}
	>
		{#each previewOptions as option (option.value)}
			<ToggleGroup.Item
				value={option.value}
				aria-label={option.label}
				title={option.label}
				class="size-7 max-lg:size-11"
			>
				<option.icon class="size-3.5" />
			</ToggleGroup.Item>
		{/each}
	</ToggleGroup.Root>
	<!-- Present: both rails away and the review controls hidden, so
	     the page is shown the way it would look on SF.gov and at
	     full size. Icon-only for the same reason as the width
	     control beside it. -->
	<Button
		variant={pageStore.presenting ? 'default' : 'outline'}
		size="icon-sm"
		class="size-7"
		aria-pressed={pageStore.presenting}
		aria-label="Present"
		title={pageStore.presenting
			? 'Stop presenting: show the review controls again'
			: 'Present: hide the review controls and show the page full size'}
		data-testid="present-toggle"
		onclick={() => pageStore.togglePresent()}
	>
		<Presentation class="size-3.5" aria-hidden="true" />
	</Button>
</div>
