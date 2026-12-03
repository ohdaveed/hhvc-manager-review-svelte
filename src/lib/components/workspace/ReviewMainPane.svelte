<script lang="ts">
	import type { Snippet } from 'svelte';
	import { resolve } from '$app/paths';
	import SiteMapView from '#lib/components/workspace/SiteMapView.svelte';
	import BlueprintView from '#lib/components/workspace/BlueprintView.svelte';
	import ReviewToolbar from '#lib/components/workspace/ReviewToolbar.svelte';
	import MockupCanvas from '#lib/components/workspace/MockupCanvas.svelte';
	import type { BlueprintHandoff } from '#lib/karl/handoff.ts';
	import type { PagePlacements } from '#lib/karl/placement.ts';
	import type { ReviewStatus } from '#lib/review/statusLabels.ts';
	import { pageStore } from '#lib/stores/pageData.svelte.ts';
	import { sessionStore } from '#lib/stores/session.svelte.ts';

	type PageEntry = (typeof pageStore.pages)[number];

	let {
		children,
		isInert,
		currentPath,
		pageData,
		prevPath,
		nextPath,
		titleOf,
		status,
		statusLabel,
		unsavedCount,
		frameWidth = $bindable(0),
		paneBox = $bindable<DOMRectReadOnly | undefined>(undefined),
		scale,
		frameWidthPx,
		presetWidth,
		fit,
		panelCollapsed,
		outlinePlacements,
		blueprintPage,
		blueprintPlacements,
		blueprintHandoff,
		onGo,
		onExport,
		onShowReview,
		onShowField,
		onOpenSheet,
		onToggleQueueRail,
		onTogglePresent,
		onShowSitemap,
		onSignOut,
		canBuild,
		signOutError,
		onEditWithAi,
		onOpenPalette
	}: {
		children: Snippet;
		isInert: boolean;
		currentPath: string | undefined;
		pageData: PageEntry | undefined;
		prevPath: string | undefined;
		nextPath: string | undefined;
		titleOf: (path: string) => string;
		status: ReviewStatus | undefined;
		statusLabel: string;
		unsavedCount: number;
		frameWidth?: number;
		paneBox?: DOMRectReadOnly | undefined;
		scale: number;
		frameWidthPx: number | null | undefined;
		presetWidth: number | null | undefined;
		fit: { width: number; scale: number } | null;
		panelCollapsed: boolean;
		outlinePlacements: PagePlacements | null;
		blueprintPage: PageEntry | null;
		blueprintPlacements: PagePlacements | null;
		blueprintHandoff: BlueprintHandoff | null;
		onGo: (path: string) => void;
		onExport: () => void;
		onShowReview: () => void;
		onShowField: (fieldId: string) => void;
		onOpenSheet: (which: 'queue' | 'panel', event: MouseEvent) => void;
		onToggleQueueRail: () => void;
		onTogglePresent: () => void;
		onShowSitemap: () => void;
		onSignOut: () => void;
		canBuild: boolean;
		signOutError: string;
		onEditWithAi: (event: MouseEvent) => void;
		onOpenPalette: () => void;
	} = $props();
</script>

<main
	class="relative flex h-full cursor-default flex-col overflow-hidden bg-[#e2e7ef]"
	inert={isInert}
>
	{#if sessionStore.knownSignedOut}
		<div
			class="border-b border-sfds-amber bg-sfds-amber-l1 px-4 py-2 text-sm text-sfds-black"
			role="status"
		>
			<strong class="font-semibold">Viewing signed out.</strong> You can read every page, but
			editing is disabled because edits cannot be saved without an account.
			<a href={resolve('/login')} class="font-semibold underline underline-offset-2">Sign in</a> to edit.
		</div>
	{/if}
	{#if signOutError}
		<div class="border-b border-sfds-red/40 bg-red-50 px-4 py-2 text-sm text-sfds-red" role="alert">
			{signOutError}
		</div>
	{/if}

	{#if pageStore.mode === 'sitemap'}
		<SiteMapView onExit={onShowReview} />
	{:else if pageStore.mode === 'blueprint' && blueprintPlacements && blueprintPage}
		<BlueprintView
			placements={blueprintPlacements}
			handoff={blueprintHandoff ?? { stale: [], markdown: '' }}
			page={blueprintPage}
			pageId={blueprintPage.id}
			{status}
			{unsavedCount}
			{onGo}
			{onExport}
			onExit={onShowReview}
			onShow={onShowField}
		/>
	{:else}
		<ReviewToolbar
			{currentPath}
			pageTitle={pageData?.title}
			pageSlug={pageData?.slug}
			{prevPath}
			{nextPath}
			{titleOf}
			{status}
			{statusLabel}
			{unsavedCount}
			{frameWidth}
			{scale}
			{panelCollapsed}
			{canBuild}
			{onEditWithAi}
			{onOpenPalette}
			{onOpenSheet}
			{onToggleQueueRail}
			{onTogglePresent}
			{onShowSitemap}
			{onExport}
			{onSignOut}
		/>

		<MockupCanvas
			{children}
			{outlinePlacements}
			presenting={pageStore.presenting}
			bind:frameWidth
			bind:paneBox
			{frameWidthPx}
			{presetWidth}
			{fit}
		/>
	{/if}
</main>
