<script lang="ts">
	import { Textarea } from '#lib/components/ui/textarea/index.js';
	import { tick } from 'svelte';
	import { fieldCopy } from '#lib/review/fieldCopy.svelte.ts';
	import { unsavedNotes } from '#lib/review/unsavedNotes.svelte.ts';

	let {
		pageData,
		open = $bindable(false)
	}: {
		pageData?: { id?: string } | null;
		/** Whether the section is expanded. The footer opens it to ask for feedback. */
		open?: boolean;
	} = $props();

	let liveRecord = $derived(fieldCopy.liveRow(pageData?.id));

	// Sending a page back without saying why leaves the content team guessing,
	// so the hint says the feedback is needed. Shown, not enforced: the decision
	// is already recorded, and the reviewer may be about to type.
	const sendingBack = $derived(liveRecord?.status === 'revise' || liveRecord?.status === 'blocked');

	let notesValue = $state('');
	let debounceTimeout: ReturnType<typeof setTimeout> | undefined;
	let lastRecordId = $state<string | undefined>(undefined);
	const notesError = $derived(unsavedNotes.get(liveRecord?.id) !== undefined);
	// Success feedback for the autosave. Failures already had `notesError`;
	// before this a successful save showed nothing at all.
	let notesStatus = $state<'idle' | 'saving' | 'saved'>('idle');
	let savedTimeout: ReturnType<typeof setTimeout> | undefined;

	const missing = $derived(sendingBack && notesValue.trim() === '');
	const hasNote = $derived(notesValue.trim() !== '');

	// Sending a page back with no note opens the section by itself, once per
	// page: a reviewer who closes it again is not reopened on every keystroke.
	let askedFor: string | undefined;
	$effect(() => {
		const id = liveRecord?.id;
		if (!missing || !id || askedFor === id) return;
		askedFor = id;
		open = true;
	});

	// Retry is inside the section, so a failed note opens it.
	$effect(() => {
		if (notesError) open = true;
	});

	/** Open the section and put the cursor in the note. */
	export async function focusNote() {
		open = true;
		await tick();
		document.getElementById('notes')?.focus();
	}

	const markSaved = () => {
		notesStatus = 'saved';
		clearTimeout(savedTimeout);
		savedTimeout = setTimeout(() => (notesStatus = 'idle'), 3000);
	};

	// Cancelling on teardown silently threw away whatever the reviewer had typed
	// in the last 500ms before navigating. Flush it instead.
	let pendingNote: { pageId: string; value: string } | null = null;

	const flushPendingNote = () => {
		if (!pendingNote) return;
		clearTimeout(debounceTimeout);
		const { pageId, value } = pendingNote;
		pendingNote = null;
		void unsavedNotes.save(pageId, value);
	};

	$effect(() => () => {
		flushPendingNote();
		clearTimeout(savedTimeout);
	});

	let lastSyncedNotes = $state('');

	// Sync local notesValue when the live record identity changes, or when
	// manager_notes updates externally (e.g. from another tab) while no local edit
	// debounce is pending.
	$effect(() => {
		const id = liveRecord?.id;
		const remoteNotes = liveRecord?.manager_notes ?? '';
		const failedNotes = unsavedNotes.get(id);
		if (id !== lastRecordId) {
			flushPendingNote();
			lastRecordId = id;
			lastSyncedNotes = remoteNotes;
			notesValue = unsavedNotes.get(id) ?? remoteNotes;
			// A write still in flight for the page just left must not report
			// "Saved" here; the guards below also check `lastRecordId`.
			clearTimeout(savedTimeout);
			notesStatus = 'idle';
		} else if (failedNotes !== undefined) {
			// The rollback has already put the older note back in the store. Keep
			// showing what the reviewer typed, which is what Retry sends.
			lastSyncedNotes = remoteNotes;
			if (!pendingNote) notesValue = failedNotes;
		} else if (remoteNotes !== lastSyncedNotes) {
			lastSyncedNotes = remoteNotes;
			if (!pendingNote && notesStatus !== 'saving') {
				notesValue = remoteNotes;
			}
		}
	});

	const save = async (id: string, value: string) => {
		const saved = await unsavedNotes.save(id, value);
		// Only report if this is still the page on screen and the reviewer has
		// not typed since; otherwise a newer write owns the field.
		if (lastRecordId !== id || notesValue !== value) return;
		if (saved) markSaved();
		else notesStatus = 'idle';
	};

	/** Re-send the note the debounce already gave up on. */
	const retryNotes = () => {
		if (!liveRecord) return;
		notesStatus = 'saving';
		void save(liveRecord.id, notesValue);
	};

	const setNotes = (value: string) => {
		notesValue = value;

		// Capture the page ID and note value now so the callback is bound to
		// the current page even if navigation changes liveRecord before it fires.
		const capturedId = liveRecord?.id;
		const capturedValue = notesValue;
		if (!capturedId) return;
		clearTimeout(debounceTimeout);
		clearTimeout(savedTimeout);
		notesStatus = 'saving';
		pendingNote = { pageId: capturedId, value: capturedValue };
		debounceTimeout = setTimeout(() => {
			pendingNote = null;
			void save(capturedId, capturedValue);
		}, 500);
	};

	const onNotesInput = (e: Event) => setNotes((e.target as HTMLTextAreaElement).value);
</script>

<details bind:open class="group rounded-xl bg-white shadow-[0_0_0_1px_var(--color-sfds-grey-l2)]">
	<summary
		class="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-xl px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sfds-black [&::-webkit-details-marker]:hidden"
	>
		<span class="flex items-center gap-2">
			Note
			{#if missing}
				<span
					class="inline-flex min-w-5 items-center justify-center rounded-full bg-sfds-amber-l1 px-1.5 py-px text-xs font-semibold text-sfds-amber"
				>
					<span aria-hidden="true">!</span><span class="sr-only">needed to send back</span>
				</span>
			{:else if hasNote}
				<span
					class="inline-flex min-w-5 items-center justify-center rounded-full bg-sfds-grey-l2 px-1.5 py-px text-xs font-semibold text-sfds-black"
				>
					<span aria-hidden="true">✓</span><span class="sr-only">written</span>
				</span>
			{/if}
		</span>
		<span aria-live="polite" class="text-[0.8125rem] font-normal text-sfds-slate-l3">
			{notesStatus === 'saving' ? 'Saving…' : notesStatus === 'saved' ? 'Saved' : ''}
		</span>
	</summary>
	<div class="flex flex-col gap-1.5 px-3 pb-3">
		<div class="flex items-baseline justify-between gap-2">
			<!-- svelte-doctor-ignore-next-line label-without-control -- paired with <Textarea id="notes"> below -->
			<label for="notes" class="text-xs font-semibold text-sfds-slate-l3">Notes</label>
			{#if missing}
				<span class="text-[0.8125rem] font-semibold text-sfds-red">Required to send back</span>
			{/if}
			{#if notesError}
				<!-- The word is the control: "Not saved — retry" as plain text
				     named an action the UI did not offer. -->
				<button
					type="button"
					class="text-[0.8125rem] font-semibold text-destructive underline underline-offset-2 max-lg:inline-flex max-lg:min-h-11 max-lg:items-center"
					onclick={retryNotes}
				>
					Not saved. Retry
				</button>
			{/if}
		</div>
		<Textarea
			id="notes"
			rows={4}
			placeholder="Notes for the page owner, or for yourself"
			value={notesValue}
			aria-invalid={notesError}
			oninput={onNotesInput}
			disabled={!liveRecord}
			class="min-h-24 text-[0.9375rem] leading-normal disabled:opacity-100"
		/>
	</div>
</details>
