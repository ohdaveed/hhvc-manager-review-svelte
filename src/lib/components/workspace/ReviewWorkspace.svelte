<script lang="ts">
	import * as Tabs from '#lib/components/ui/tabs/index.js';
	import * as ToggleGroup from '#lib/components/ui/toggle-group/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { PanelRightClose } from '@lucide/svelte';
	import { tick, untrack } from 'svelte';
	import DecisionFooter from './DecisionFooter.svelte';
	import NotesPanel from './NotesPanel.svelte';
	import KarlPanel from './KarlPanel.svelte';
	import PageChecks from './PageChecks.svelte';
	import FieldsPanel from './FieldsPanel.svelte';
	import RethinkPanel from './RethinkPanel.svelte';
	import AnalysisPanel from './AnalysisPanel.svelte';
	import { pageStore } from '#lib/stores/pageData.svelte.ts';
	import { fieldCopy } from '#lib/review/fieldCopy.svelte.ts';
	import type { PageCheck } from '#lib/stores/reviewState.ts';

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

	// Three tabs, in the order of the job: put the page right, say what is
	// left, move it into Karl. The decision is not a tab -- it is pinned under
	// them, on screen throughout.
	let activeTab = $state<'fix' | 'notes' | 'karl'>('fix');

	// Fix holds three tools. Checks is what is wrong; Fields and Rethink are the
	// two ways to change the copy (a field at a time, or a whole section).
	let tool = $state<'checks' | 'fields' | 'rethink'>('checks');

	// Selecting copy in the mockup is a request to work on it, so the panel
	// follows. Deliberately one-way: a reviewer who then opens Checks stays
	// there, and only a NEW selection pulls them back.
	let lastSelection = $state('');
	$effect(() => {
		const key = pageStore.selectedFieldIds.join('|');
		if (key !== lastSelection) {
			lastSelection = key;
			if (key !== '') {
				activeTab = 'fix';
				tool = 'fields';
			}
		}
	});

	// "Edit with AI" (toolbar, `E`, palette): Fix > Fields, and the cursor where
	// the next thing to do is -- the rewrite instruction once copy is selected,
	// otherwise the prompt that says how to select it.
	$effect(() => {
		void pageStore.aiEditRequest;
		if (!untrack(() => pageStore.takeAiEditRequest())) return;
		activeTab = 'fix';
		tool = 'fields';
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

	$effect(() => {
		void pageStore.rethinkRequest;
		if (!untrack(() => pageStore.takeRethinkRequest())) return;
		activeTab = 'fix';
		tool = 'rethink';
	});

	// "Analysis" (Build in Karl's header): Fix > Checks, scrolled to the reading
	// level, which is where the Analysis starts.
	$effect(() => {
		void pageStore.analysisRequest;
		if (!untrack(() => pageStore.takeAnalysisRequest())) return;
		activeTab = 'fix';
		tool = 'checks';
		void tick().then(() => {
			document
				.getElementById('analysis-reading-level')
				?.scrollIntoView({ block: 'start', behavior: 'instant' });
		});
	});

	// Selecting a section is a request to work on it, so the panel follows.
	// One-way, like the field effect above.
	let lastSection = $state<string | undefined>(undefined);
	$effect(() => {
		const key = pageStore.selectedSectionKey;
		if (key !== lastSection) {
			lastSection = key;
			if (key) {
				activeTab = 'fix';
				tool = 'rethink';
			}
		}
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
		if (karlOpenedByApproval && activeTab === 'karl') activeTab = 'fix';
		karlOpenedByApproval = false;
	});

	// The mockup shows its "Rethink section" buttons at rest while Rethink is
	// the tool open; otherwise they wait for the pointer.
	$effect(() => {
		pageStore.rethinkTabOpen = activeTab === 'fix' && tool === 'rethink';
		return () => (pageStore.rethinkTabOpen = false);
	});

	// The Fix badge: the synced page checks that have not passed. It counted
	// the Checks tool's own findings until that tool became Reading Level and
	// Link Targets, which measure and list rather than pass or fail. `null`
	// with no row to read, so nothing is claimed about a page not in the review.
	// The Notes badge: a tick once there is feedback, a warning while a page is
	// being sent back without any.
	function summarizeLiveRecord(record: ReturnType<typeof fieldCopy.liveRow>) {
		if (!record) return { openIssues: null, hasNotes: false, missingNote: false };
		let issues = 0;
		for (const check of Object.values(record.page_checks ?? {})) {
			if ((check as PageCheck).status !== 'pass') issues++;
		}
		const notesPresent = (record.manager_notes ?? '').trim() !== '';
		const noteMissing =
			!notesPresent && (record.status === 'revise' || record.status === 'blocked');
		return { openIssues: issues, hasNotes: notesPresent, missingNote: noteMissing };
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
				<Tabs.Trigger value="fix" class={TRIGGER}>
					Fix
					{#if recordSummary.openIssues}
						<span class="{BADGE} {WARN}">
							{recordSummary.openIssues}<span class="sr-only"> to fix</span>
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
	     region axe asks for. Fields and Rethink scroll themselves and pin their
	     own action bar, so for them the panel only lays out. -->
	<Tabs.Content
		value="fix"
		class="min-h-0 flex-1 {tool === 'checks' ? 'overflow-y-auto' : 'flex flex-col overflow-hidden'}"
	>
		<div class="flex-none px-3 pt-3">
			<ToggleGroup.Root
				type="single"
				variant="outline"
				size="sm"
				spacing={0}
				class="grid w-full grid-cols-3 gap-1 rounded-xl bg-muted p-1"
				aria-label="Fix tools"
				value={tool}
				onValueChange={(next: string) => {
					// '' is the active item toggled off. There is always a tool.
					if (next) tool = next as typeof tool;
				}}
			>
				{#each [['checks', 'Checks'], ['fields', 'Fields'], ['rethink', 'Rethink']] as [value, label] (value)}
					<ToggleGroup.Item
						{value}
						class="h-9 rounded-[9px]! border-0! bg-transparent text-sm font-medium text-slate-700 data-[state=on]:bg-white data-[state=on]:font-semibold data-[state=on]:text-sfds-black data-[state=on]:shadow-sm"
					>
						{label}
						{#if value === 'fields' && pageStore.selectedFieldIds.length > 0}
							<span
								class="ml-1.5 inline-flex size-[1.0625rem] items-center justify-center rounded-full bg-sfds-action text-[0.625rem] font-bold text-white"
							>
								{pageStore.selectedFieldIds.length}
							</span>
						{/if}
					</ToggleGroup.Item>
				{/each}
			</ToggleGroup.Root>
		</div>
		{#if tool === 'checks'}
			<!-- Reading level and link targets, measured here, then the
			     `page_checks` rows synced into Supabase. Two sources with two
			     owners -- a synced check is someone's recorded judgement, the rest
			     is this session's measurement -- in one place to read. -->
			<PageChecks pageId={page?.id} />
			<AnalysisPanel {pageData} />
		{:else if tool === 'fields'}
			<div class="mt-3 min-h-0 flex-1 overflow-hidden border-t border-sfds-grey-l2 bg-background">
				<FieldsPanel {pageData} {livePageId} />
			</div>
		{:else}
			<div class="mt-3 min-h-0 flex-1 overflow-hidden border-t border-sfds-grey-l2 bg-background">
				<RethinkPanel {pageData} active={activeTab === 'fix' && tool === 'rethink'} />
			</div>
		{/if}
	</Tabs.Content>
	<Tabs.Content value="notes" class="min-h-0 flex-1 overflow-y-auto">
		<NotesPanel pageData={page} openIssues={recordSummary.openIssues} />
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
