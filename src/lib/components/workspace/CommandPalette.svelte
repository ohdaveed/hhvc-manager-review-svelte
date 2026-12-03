<script lang="ts" module>
	export type PaletteItem = {
		id: string;
		label: string;
		/** A second line: the page's section, or what the command does. */
		hint?: string;
		/** The single key that does the same, if shortcuts are on. */
		key?: string;
		group: 'Commands' | 'Pages';
		run: () => void;
	};
</script>

<script lang="ts">
	/**
	 * Ctrl/Cmd+K: go to any page by its title, or run any workspace command,
	 * from one text box. It adds nothing to the toolbar and reaches everything
	 * the toolbar and the panel hide behind a tab or a rail.
	 *
	 * A modal `<dialog>`: `showModal()` gives the focus trap, the inert page
	 * behind and Escape to close for free. The list is an ARIA combobox -- focus
	 * stays in the input, the arrow keys move `aria-activedescendant`.
	 */
	import Search from '@lucide/svelte/icons/search';
	import { tick } from 'svelte';

	let { open = $bindable(false), items }: { open?: boolean; items: PaletteItem[] } = $props();

	let dialog = $state<HTMLDialogElement | null>(null);
	let input = $state<HTMLInputElement | null>(null);
	let query = $state('');
	let active = $state(0);
	// Where focus was before opening, so closing puts it back.
	let opener: HTMLElement | null = null;

	const needle = $derived(query.trim().toLowerCase());
	// Every word has to appear, in any order: "karl report" finds "Build in
	// Karl" on nothing, and "Report a pest problem" when it is a page.
	const shown = $derived.by(() => {
		const words = needle.split(/\s+/).filter(Boolean);
		const hits = items.filter((item) => {
			const text = `${item.label} ${item.hint ?? ''}`.toLowerCase();
			return words.every((w) => text.includes(w));
		});
		// Commands first; with no query, only a handful of pages, so the
		// commands are not pushed off the list by forty titles.
		const commands = hits.filter((i) => i.group === 'Commands');
		const pages = hits.filter((i) => i.group === 'Pages');
		return [...commands, ...(words.length ? pages : pages.slice(0, 6))];
	});

	$effect(() => {
		void needle;
		active = 0;
	});

	$effect(() => {
		if (!dialog) return;
		if (open && !dialog.open) {
			opener = document.activeElement as HTMLElement | null;
			query = '';
			dialog.showModal();
			void tick().then(() => input?.focus());
		} else if (!open && dialog.open) {
			dialog.close();
		}
	});

	function onClose() {
		open = false;
		opener?.focus?.();
		opener = null;
	}

	function run(item: PaletteItem | undefined) {
		if (!item) return;
		open = false;
		// After the dialog has closed and focus is back, so a command that moves
		// focus itself (Edit with AI) is not undone by the restore.
		void tick().then(() => item.run());
	}

	function onKeydown(event: KeyboardEvent) {
		if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			event.preventDefault();
			if (shown.length === 0) return;
			const step = event.key === 'ArrowDown' ? 1 : -1;
			active = (active + step + shown.length) % shown.length;
			document.getElementById(`palette-option-${active}`)?.scrollIntoView({ block: 'nearest' });
		} else if (event.key === 'Enter') {
			event.preventDefault();
			run(shown[active]);
		}
	}

	// A click on the backdrop lands on the dialog element itself.
	function onDialogClick(event: MouseEvent) {
		if (event.target === dialog) open = false;
	}
</script>

<!-- The backdrop click is a pointer convenience; Escape closes the dialog natively. -->
<!-- svelte-ignore a11y_click_events_have_key_events -->
<dialog
	bind:this={dialog}
	aria-label="Go to a page or command"
	class="palette m-0 mx-auto mt-[12vh] w-[min(36rem,calc(100vw-2rem))] rounded-lg border border-border bg-background p-0 text-sfds-black shadow-2xl"
	onclose={onClose}
	onclick={onDialogClick}
>
	<div class="flex items-center gap-2 border-b border-border px-3">
		<Search class="size-4 flex-none text-sfds-slate-l3" aria-hidden="true" />
		<input
			bind:this={input}
			bind:value={query}
			type="text"
			role="combobox"
			aria-expanded="true"
			aria-controls="palette-list"
			aria-autocomplete="list"
			aria-activedescendant={shown.length ? `palette-option-${active}` : undefined}
			aria-label="Go to a page or command"
			placeholder="Go to a page, or type a command…"
			autocomplete="off"
			spellcheck="false"
			class="h-12 min-w-0 flex-1 bg-transparent text-[0.9375rem] placeholder:text-sfds-slate-l3 focus:outline-none"
			onkeydown={onKeydown}
		/>
		<kbd class="font-mono text-xs text-sfds-slate-l3" aria-hidden="true">Esc</kbd>
	</div>
	<ul
		id="palette-list"
		role="listbox"
		aria-label="Results"
		class="max-h-[50vh] overflow-y-auto p-1.5"
	>
		{#each shown as item, i (item.id)}
			{#if i === 0 || shown[i - 1].group !== item.group}
				<li
					role="presentation"
					class="px-2.5 pt-2 pb-1 text-[0.6875rem] font-semibold tracking-[0.08em] text-sfds-slate-l3 uppercase"
				>
					{item.group}
				</li>
			{/if}
			<!-- Keyboard choice is the combobox's: focus stays in the input, Enter runs the active option. -->
			<!-- svelte-ignore a11y_click_events_have_key_events -->
			<li
				id="palette-option-{i}"
				role="option"
				aria-selected={i === active}
				class="flex min-h-10 cursor-pointer items-center gap-3 rounded px-2.5 py-1.5 {i === active
					? 'bg-sfds-blue-l1 text-sfds-blue-dark'
					: ''}"
				onclick={() => run(item)}
				onpointermove={() => (active = i)}
			>
				<span class="flex min-w-0 flex-1 flex-col">
					<span class="truncate text-sm font-medium">{item.label}</span>
					{#if item.hint}
						<span class="truncate text-xs text-sfds-slate-l3">{item.hint}</span>
					{/if}
				</span>
				{#if item.key}
					<kbd
						class="flex-none rounded border border-border px-1.5 font-mono text-xs text-sfds-slate-l3"
						aria-hidden="true"
					>
						{item.key}
					</kbd>
				{/if}
			</li>
		{:else}
			<li role="presentation" class="px-2.5 py-3 text-sm text-sfds-slate-l3">
				Nothing matches “{query.trim()}”.
			</li>
		{/each}
	</ul>
</dialog>

<style>
	.palette::backdrop {
		background: rgb(0 0 0 / 0.4);
	}
</style>
