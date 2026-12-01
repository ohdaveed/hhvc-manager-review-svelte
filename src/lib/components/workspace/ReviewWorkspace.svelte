<script lang="ts">
	import * as Tabs from '#lib/components/ui/tabs/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { PanelRightClose } from '@lucide/svelte';
	import { tick, untrack } from 'svelte';
	import DecisionFooter from './DecisionFooter.svelte';
	import NotesPanel from './NotesPanel.svelte';
	import KarlPanel from './KarlPanel.svelte';
	import FieldsPanel from './FieldsPanel.svelte';
	import AnalysisPanel from './AnalysisPanel.svelte';
	import { pageStore } from '#lib/stores/pageData.svelte.ts';
	import { fieldCopy } from '#lib/review/fieldCopy.svelte.ts';
	import { analyzeReadability } from '#lib/analysis/index.ts';
	import { plainLanguageFindings } from '#lib/analysis/plainLanguage.ts';
	import { outlineContext, pagePlacements } from '#lib/karl/outlineContext.ts';

	let {
		pageData,
		livePageId,
		karlReadiness = null,
		karlViews = false,
		collapseLabel = 'Collapse review panel',
		onCollapse
	}: {
		/** "Close review panel" when the panel is the narrow-viewport sheet. */
		collapseLabel?: string;
		pageData: unknown;
		livePageId?: string;
		/** The Karl outline's summary for this page, for the decision. */
		karlReadiness?: string | null;
		/** Offer the Karl tab's canvas views. Off on drafts (decision 12). */
		karlViews?: boolean;
		onCollapse?: () => void;
	} = $props();

	const page = $derived(
		pageData && typeof pageData === 'object' ? (pageData as { id?: string; title?: unknown }) : null
	);
	const title = $derived(typeof page?.title === 'string' ? page.title : '');

	// One row of tabs, in the order of the job: see what is wrong (Checks), put
	// the copy right (Edit), say what is left (Notes), move it into Karl. The
	// decision is not a tab -- it is pinned under them, on screen throughout.
	let activeTab = $state<'checks' | 'edit' | 'notes' | 'karl'>('checks');

	// Selecting copy in the mockup is a request to work on it, so the panel
	// follows. Deliberately one-way: a reviewer who then opens Checks stays
	// there, and only a NEW selection pulls them back.
	let lastSelection = $state('');
	$effect(() => {
		const key = pageStore.selectedFieldIds.join('|');
		if (key !== lastSelection) {
			lastSelection = key;
			if (key !== '') {
				activeTab = 'edit';
			}
		}
	});

	// "Edit with AI" (toolbar, `E`, palette): Edit, and the cursor where
	// the next thing to do is -- the rewrite instruction once copy is selected,
	// otherwise the prompt that says how to select it.
	$effect(() => {
		void pageStore.aiEditRequest;
		if (!untrack(() => pageStore.takeAiEditRequest())) return;
		activeTab = 'edit';
		void tick().then(() => {
			const target =
				pageStore.selectedFieldIds.length > 0
					? document.querySelector<HTMLElement>(
							'#reviewWorkspace [aria-label="Rewrite instruction"]'
						)
					: document.getElementById('fields-empty');
			target?.focus();
		});
	});

	// "Analysis" (Build in Karl's header): Checks, scrolled to the reading
	// level, which is where the Analysis starts.
	$effect(() => {
		void pageStore.analysisRequest;
		if (!untrack(() => pageStore.takeAnalysisRequest())) return;
		activeTab = 'checks';
		void tick().then(() => {
			document
				.getElementById('analysis-reading-level')
				?.scrollIntoView({ block: 'start', behavior: 'instant' });
		});
	});

	// An approval opens the Karl tab (`onDecided`, below). The layout keeps this
	// panel mounted from page to page, so without this the NEXT page opened on
	// Karl too, and every page after it. Only that jump is undone: a tab the
	// reviewer chose themselves is theirs to keep across pages.
	let karlOpenedByApproval = false;
	let lastPageId: string | undefined;
	$effect(() => {
		const id = page?.id;
		if (id === lastPageId) return;
		lastPageId = id;
		if (karlOpenedByApproval && activeTab === 'karl') activeTab = 'checks';
		karlOpenedByApproval = false;
	});

	// The Checks badge: live problems on this page. Reading level above target,
	// plain-language findings at error severity, and Karl sections that need a
	// fix or have no home -- the same functions the Analysis panel and the Karl
	// outline use, not a second measurement. `null` with no page to read.
	const outline = outlineContext();
	const openIssues = $derived.by(() => {
		if (!page || typeof pageData !== 'object' || !pageData) return null;
		let n = 0;
		if (analyzeReadability(pageData as never).targetStatus === 'issue') n++;
		const plain = plainLanguageFindings(pageData as never);
		if (plain.measured) n += plain.failing.filter((f) => f.severity === 'error').length;
		const placements = pagePlacements(outline, pageData as never);
		if (placements) {
			for (const sec of placements.sections.values()) {
				if (sec.status === 'needs-fix' || sec.status === 'unplaced') n++;
			}
		}
		return n;
	});
	// The Notes badge: a tick once there is feedback, a warning while a page is
	// being sent back without any.
	function summarizeLiveRecord(record: ReturnType<typeof fieldCopy.liveRow>) {
		if (!record) return { hasNotes: false, missingNote: false };
		const notesPresent = (record.manager_notes ?? '').trim() !== '';
		const noteMissing =
			!notesPresent && (record.status === 'revise' || record.status === 'blocked');
		return { hasNotes: notesPresent, missingNote: noteMissing };
	}

	const recordSummary = $derived(summarizeLiveRecord(fieldCopy.liveRow(page?.id)));

	async function writeFeedback() {
		activeTab = 'notes';
		await tick();
		document.getElementById('notes')?.focus();
	}

	const BADGE =
		'inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-px text-xs font-semibold';
	// A warning badge is amber on its tint (5.15:1); a neutral one, black on grey.
	const WARN = 'bg-sfds-amber-l1 text-sfds-amber';
	const NEUTRAL = 'bg-sfds-grey-l2 text-sfds-black';
	const TRIGGER =
		'min-h-11 flex-1 px-2 text-sm data-active:font-semibold data-active:text-sfds-blue-dark after:h-[3px]! after:bg-sfds-action!';
</script>

<Tabs.Root
	bind:value={activeTab}
	id="reviewWorkspace"
	class="review-workspace flex h-full min-h-0 flex-col gap-0 bg-slate-50"
	aria-label="Review workspace"
>
	<!-- The tabs and the collapse button share the panel's top row. The page
	     title and the previous / next arrows that sat above them were a second
	     copy of the canvas toolbar's, a few pixels to the left. The heading
	     stays for a screen reader, and shows where the panel is a sheet over
	     the toolbar (up to 1024px), which would otherwise name no page. -->
	<header class="flex-none border-b border-sfds-grey-l2 bg-background">
		<h2
			class="sr-only max-lg:not-sr-only max-lg:truncate max-lg:px-4 max-lg:pt-3 max-lg:text-[1.0625rem] max-lg:font-bold"
			{title}
		>
			{title || 'Review'}
		</h2>
		<div class="flex items-center gap-1 pr-2">
			<Tabs.List
				variant="line"
				class="h-auto! min-w-0 flex-1 gap-0 border-0 bg-transparent px-2 pb-[5px]"
			>
				<Tabs.Trigger value="checks" class={TRIGGER}>
					Checks
					{#if openIssues}
						<span class="{BADGE} {WARN}">
							{openIssues}<span class="sr-only"> to fix</span>
						</span>
					{/if}
				</Tabs.Trigger>
				<Tabs.Trigger value="edit" class={TRIGGER}>
					Edit
					{#if pageStore.selectedFieldIds.length > 0}
						<span class="{BADGE} {NEUTRAL}">
							{pageStore.selectedFieldIds.length}<span class="sr-only"> selected</span>
						</span>
					{/if}
				</Tabs.Trigger>
				<Tabs.Trigger value="notes" class={TRIGGER}>
					Notes
					{#if recordSummary.hasNotes}
						<span class="{BADGE} {NEUTRAL}">
							<span aria-hidden="true">✓</span><span class="sr-only">written</span>
						</span>
					{:else if recordSummary.missingNote}
						<span class="{BADGE} {WARN}">
							<span aria-hidden="true">!</span><span class="sr-only">needed</span>
						</span>
					{/if}
				</Tabs.Trigger>
				<Tabs.Trigger value="karl" class={TRIGGER}>Karl</Tabs.Trigger>
			</Tabs.List>
			{#if onCollapse}
				<Button
					variant="outline"
					size="icon"
					class="size-10 flex-none max-lg:size-11"
					title={collapseLabel}
					aria-label={collapseLabel}
					onclick={onCollapse}
				>
					<PanelRightClose class="size-4" />
				</Button>
			{/if}
		</div>
	</header>

	<!-- The tab panel is the scroller for Checks, so it is the focusable scroll
	     region axe asks for. Edit scrolls itself and pins its own action bar, so
	     for it the panel only lays out. -->
	<Tabs.Content value="checks" class="min-h-0 flex-1 overflow-y-auto">
		<AnalysisPanel {pageData} />
	</Tabs.Content>
	<Tabs.Content value="edit" class="flex min-h-0 flex-1 flex-col overflow-hidden">
		<div class="min-h-0 flex-1 overflow-hidden bg-background">
			<FieldsPanel {pageData} {livePageId} />
		</div>
	</Tabs.Content>
	<Tabs.Content value="notes" class="min-h-0 flex-1 overflow-y-auto">
		<NotesPanel pageData={page} {openIssues} />
	</Tabs.Content>
	<Tabs.Content value="karl" class="min-h-0 flex-1 overflow-y-auto">
		<KarlPanel pageId={page?.id} {pageData} views={karlViews} />
	</Tabs.Content>

	<DecisionFooter
		pageData={page}
		{karlReadiness}
		onDecided={(status) => {
			// An approved page's next step is Karl, so the panel goes there.
			if (status === 'approved') {
				activeTab = 'karl';
				karlOpenedByApproval = true;
			}
		}}
		onWriteFeedback={writeFeedback}
		onShowKarl={activeTab === 'karl' ? undefined : () => (activeTab = 'karl')}
	/>
</Tabs.Root>
