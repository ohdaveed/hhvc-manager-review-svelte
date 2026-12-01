<script lang="ts">
	import { draggable, droppable, type DragDropState } from '@thisux/sveltednd';
	import GripVertical from '@lucide/svelte/icons/grip-vertical';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import PageRow from '#lib/components/review/PageRow.svelte';

	type Row = { path: string; title: string; meta: string | undefined; dot?: string };
	type ThemedSection = { id: string; heading: string; rows: Row[] };
	type DragItem = { path: string };

	let {
		themed,
		filtering,
		currentPath,
		isDraft,
		onDrop
	}: {
		themed: ThemedSection[];
		filtering: boolean;
		currentPath: string | undefined;
		isDraft: (path: string) => boolean;
		onDrop: (state: DragDropState<DragItem>) => void;
	} = $props();

	const DRAG_GROUP = 'review-queue';
</script>

{#snippet draftBadge()}
	<Badge variant="secondary" class="mt-0.5">AI draft</Badge>
{/snippet}

{#each themed as section (section.id)}
	<section aria-labelledby={`queue-group-${section.id}`}>
		<h3 class="mb-2 flex items-center justify-between">
			<span
				id={`queue-group-${section.id}`}
				class="text-[0.6875rem] font-bold tracking-[0.08em] text-sfds-slate-l3 uppercase"
			>
				{section.heading}
			</span>
			<span
				class="inline-flex h-[1.125rem] min-w-[1.125rem] items-center justify-center rounded-full bg-sfds-grey-l2/70 px-1.5 text-[0.6875rem] font-bold text-sfds-black tabular-nums"
			>
				{section.rows.length}
			</span>
		</h3>
		<ul
			class="min-h-6 space-y-0.5 rounded-[3px]"
			use:droppable={{
				container: `section:${section.id}`,
				containerGroup: DRAG_GROUP,
				disabled: filtering,
				attributes: {
					dragOverClass: 'bg-sfds-blue-l1/40 outline-1 outline-dashed outline-sfds-action/60'
				},
				callbacks: { onDrop }
			}}
		>
			{#if section.rows.length === 0}
				<li
					class="rounded-[3px] border border-dashed border-sfds-grey-l2 px-2.5 py-2 text-xs text-sfds-slate-l3"
				>
					Drop a page here
				</li>
			{/if}
			{#each section.rows as row (row.path)}
				<li
					class="group flex items-center gap-0.5 rounded-[3px]"
					use:draggable={{
						container: `row:${section.id}:${row.path}`,
						containerGroup: DRAG_GROUP,
						dragData: { path: row.path },
						handle: '.queue-drag-handle',
						disabled: filtering,
						keyboard: !filtering,
						attributes: { draggingClass: 'opacity-45 bg-sfds-blue-l1/50' }
					}}
					use:droppable={{
						container: `row:${section.id}:${row.path}`,
						containerGroup: DRAG_GROUP,
						disabled: filtering,
						attributes: { dragOverClass: 'bg-sfds-blue-l1/30' },
						callbacks: { onDrop }
					}}
				>
					{#if !filtering}
						<span
							class="queue-drag-handle flex size-6 flex-none cursor-grab items-center justify-center rounded-[3px] text-sfds-slate-l3 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 hover:bg-sfds-grey-l2/60 hover:text-sfds-black focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sfds-black active:cursor-grabbing max-lg:size-9 [@media(hover:none)]:opacity-100"
							role="button"
							aria-label={`Move “${row.title}”`}
							aria-describedby="queue-reorder-help"
							title="Drag to reorder, or to move to another section"
						>
							<GripVertical class="size-3.5" aria-hidden="true" />
						</span>
					{/if}
					<div class="min-w-0 flex-1">
						<PageRow
							density="compact"
							path={row.path}
							title={row.title}
							meta={row.meta}
							dot={row.dot}
							current={currentPath === row.path}
							badge={isDraft(row.path) ? draftBadge : undefined}
						/>
					</div>
				</li>
			{/each}
		</ul>
	</section>
{/each}
