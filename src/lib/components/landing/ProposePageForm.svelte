<script lang="ts">
	import { resolve } from '$app/paths';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Textarea } from '#lib/components/ui/textarea/index.js';
	import { MAX_DESCRIPTION_CHARS, reviewHrefFor } from '#lib/corpus/draftPath.ts';
	import {
		composeDraftRequest,
		TEMPLATE_CHOICES,
		type TemplateChoice
	} from '#lib/landing/propose.ts';
	import { PAGE_GROUPS } from '#lib/landing/groups.ts';
	import { createDraft, draftsStore } from '#lib/stores/draftPages.ts';
	import { sessionStore } from '#lib/stores/session.svelte.ts';

	let {
		onCancel
	}: {
		/** Cancel's action: the panel closes. Absent, there is no Cancel button. */
		onCancel?: () => void;
	} = $props();

	let description = $state('');
	// Steers for the drafter, not fields of their own: the model takes one
	// free-text prompt, so they are written into the description it is sent --
	// and stored, so a retry drafts from exactly the same request.
	let section = $state('');
	let template = $state<TemplateChoice>('suggest');
	let suggestedPath = $state('');
	const request = $derived(
		composeDraftRequest({ description, section, template, path: suggestedPath })
	);
	// True from the click until the row exists, which is what a double click needs
	// to be refused. It is deliberately NOT held while the model runs (up to a
	// minute): the queue row is the commitment, and the reviewer may leave.
	let busy = $state(false);
	let error = $state('');
	let confirmed = $state<{ path: string; failed: boolean } | undefined>();

	// Measured on the whole request, since that is what the server bounds.
	const over = $derived(request.length - MAX_DESCRIPTION_CHARS);
	const canSubmit = $derived(!busy && description.trim().length > 0 && over <= 0);
	const invalid = $derived(over > 0 || error !== '');

	const left = $derived(MAX_DESCRIPTION_CHARS - request.length);
	// The count is read on demand (aria-describedby), never live-announced.
	const countText = $derived(
		over > 0
			? `${over} ${over === 1 ? 'character' : 'characters'} over the ${MAX_DESCRIPTION_CHARS.toLocaleString('en-US')} character limit. Shorten it to continue.`
			: `${left.toLocaleString('en-US')} ${left === 1 ? 'character' : 'characters'} left`
	);

	// Each submission takes a number; only the latest may write form state. An
	// earlier draft settling late must not overwrite a newer draft's note or
	// reopen its double-click window. The earlier row is still in the queue and its
	// own page reports a failed draft, so its late failure is only warned.
	let latest = 0;
	let stopWatching = () => {};

	// Teardown: drop the store subscriber and invalidate in-flight handlers, so a
	// navigation mid-flight leaves nothing writing to a destroyed component.
	$effect(() => () => {
		latest++;
		stopWatching();
	});

	function submit(event: SubmitEvent) {
		event.preventDefault();
		if (!canSubmit) return;
		const sent = description;
		const trimmed = request;
		const mine = ++latest;
		const current = () => mine === latest;
		busy = true;
		error = '';
		confirmed = undefined;

		function confirm(path: string) {
			if (!current() || confirmed) return;
			// Only clear what was sent: anything typed since is the reviewer's.
			if (description === sent) {
				description = '';
				section = '';
				template = 'suggest';
				suggestedPath = '';
			}
			confirmed = { path, failed: false };
			busy = false;
		}

		// `createDraft` puts the `drafting` row in `draftsStore` and only then
		// generates, so its promise settles up to a minute after the row exists.
		// Watch the store for the row to confirm; never await the promise for that.
		let known: Set<string> | undefined;
		let row: { path: string } | undefined;
		let unsubscribe: (() => void) | undefined;
		let stopped = false;
		const stop = () => {
			stopped = true;
			unsubscribe?.();
		};
		unsubscribe = draftsStore.subscribe((rows) => {
			if (!known) {
				known = new Set(rows.map((d) => d.id));
				return;
			}
			if (row) return;
			const found = rows.find((d) => !known!.has(d.id) && d.description === trimmed);
			if (!found) return;
			row = found;
			confirm(found.path);
			stop();
		});
		// The first callback runs synchronously, before `unsubscribe` is assigned.
		if (stopped) unsubscribe();
		stopWatching = stop;

		createDraft(trimmed).then(
			(done) => {
				stop();
				// Fallback if the store match never fired: the resolved row is proof it
				// exists, and leaving the text in place would invite a duplicate submit.
				if (!row) {
					row = done;
					confirm(done.path);
				}
			},
			(err: unknown) => {
				stop();
				if (row) {
					// The row is already in the queue and the banner on its page
					// reports a failed draft and offers a retry. `warn`, not `error`.
					console.warn('Propose a page: drafting did not finish:', err);
					if (current()) confirmed = { path: row.path, failed: true };
				} else if (current()) {
					// Nothing was saved, so the text stays exactly as typed.
					busy = false;
					error = 'Nothing was saved. Your description is still here; try again.';
				}
			}
		);
	}
</script>

{#if sessionStore.signedIn === true}
	<form onsubmit={submit} class="flex flex-col gap-5">
		<div class="flex flex-col gap-1.5">
			<label for="propose-description" class="font-semibold text-slate-900">
				What should the page do?
			</label>
			<p id="propose-help" class="text-sm text-slate-700">
				Describe it in plain words and an AI will draft it into the review queue. It takes up to a
				minute, and you can leave this page while it works. For example: “A page explaining how
				tenants report bed bugs, and what happens after.”
			</p>
			<!-- `min-h-30`: the shadcn Textarea is `field-sizing-content`, which ignores
			     `rows`, and its `min-h-16` rendered an empty box two lines tall -- too
			     small to invite a paragraph. 7.5rem is five lines of 20px plus padding.
			     It still grows with the text. -->
			<Textarea
				id="propose-description"
				bind:value={description}
				rows={5}
				class="min-h-30"
				aria-invalid={invalid ? 'true' : undefined}
				aria-describedby={[
					'propose-help',
					'propose-count',
					over > 0 && 'propose-over',
					error && 'propose-error'
				]
					.filter(Boolean)
					.join(' ')}
			/>
			<p id="propose-count" class="text-sm text-slate-700">{countText}</p>
			{#if over > 0}
				<!-- Announced, not shown: the count line above already says it is over. -->
				<p id="propose-over" role="alert" class="sr-only">Too long</p>
			{/if}
			{#if error}
				<p id="propose-error" role="alert" class="text-sm font-semibold text-site-danger">
					{error}
				</p>
			{/if}
		</div>

		<div class="flex flex-col gap-1.5">
			<label for="propose-section" class="font-semibold text-slate-900">Section</label>
			<select
				id="propose-section"
				bind:value={section}
				class="h-11 rounded-[4px] border border-slate-300 bg-white px-2.5 text-sfds-black focus:border-sfds-action focus:ring-1 focus:ring-sfds-action focus:outline-none"
			>
				<option value="">Not sure yet</option>
				{#each PAGE_GROUPS as group (group.id)}
					<option value={group.heading}>{group.heading}</option>
				{/each}
			</select>
		</div>

		<!-- Each option is a whole bordered card: the `<label>` wraps the radio, so
		     the card is the hit area and the hint is part of the name. The chosen
		     card is tinted and bordered in the action blue (`has-checked`), and the
		     drafter-suggests option is dashed, a choice not to choose. -->
		<fieldset class="flex flex-col gap-2">
			<legend class="mb-2 font-semibold text-slate-900">Template</legend>
			{#each TEMPLATE_CHOICES as choice (choice.value)}
				<label
					class="flex cursor-pointer items-start gap-2.5 rounded-[4px] border px-3 py-2.5 has-checked:border-sfds-action has-checked:bg-sfds-blue-l1 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-sfds-black {choice.value ===
					'suggest'
						? 'border-dashed border-slate-500 text-slate-800'
						: 'border-slate-300'}"
				>
					<input
						type="radio"
						name="propose-template"
						value={choice.value}
						bind:group={template}
						class="mt-1 accent-sfds-action focus:outline-none"
					/>
					<span class="flex flex-col gap-0.5">
						<span class="font-medium text-slate-900">{choice.label}</span>
						{#if choice.hint}
							<span class="text-sm text-slate-700">{choice.hint}</span>
						{/if}
					</span>
				</label>
			{/each}
		</fieldset>

		<div class="flex flex-col gap-1.5">
			<label for="propose-path" class="font-semibold text-slate-900">Suggested path</label>
			<p id="propose-path-help" class="text-sm text-slate-700">
				Optional. Leave it blank and the AI suggests one.
			</p>
			<div
				class="flex h-11 items-center rounded-[4px] border border-slate-300 bg-slate-50 focus-within:border-sfds-action focus-within:ring-1 focus-within:ring-sfds-action"
			>
				<span class="pl-3 font-mono text-sm text-slate-700" aria-hidden="true">sf.gov/</span>
				<input
					id="propose-path"
					type="text"
					bind:value={suggestedPath}
					autocomplete="off"
					spellcheck="false"
					placeholder="report-dead-animal"
					aria-describedby="propose-path-help"
					class="h-full min-w-0 flex-1 bg-transparent pr-3 font-mono text-sm text-sfds-black placeholder:text-sfds-slate-l3 placeholder:italic focus:outline-none"
				/>
			</div>
		</div>

		<div class="flex flex-wrap justify-end gap-2">
			{#if onCancel}
				<Button type="button" variant="outline" size="lg" class="h-11 px-4" onclick={onCancel}>
					Cancel
				</Button>
			{/if}
			<Button type="submit" size="lg" class="h-11 px-4 font-semibold" disabled={!canSubmit}>
				Draft this page
			</Button>
		</div>
		<div role="status">
			{#if busy}
				<p class="text-slate-800">Saving your description…</p>
			{:else if confirmed}
				<p class="text-slate-800">
					{#if confirmed.failed}
						Your page is in your queue, but drafting did not finish. Open the draft to retry.
					{:else}
						Your page is in your queue and is being drafted. You can leave this page; it will be
						ready in about a minute.
					{/if}
					<a
						href={resolve(reviewHrefFor(confirmed.path))}
						class="font-semibold text-site-action underline underline-offset-[3px] hover:text-site-action-dark"
					>
						Open the draft
					</a>
				</p>
			{/if}
		</div>
	</form>
{:else if sessionStore.signedIn === false}
	<p class="text-slate-800">
		Creating a page needs an account.
		<a
			href={resolve('/login')}
			class="font-semibold text-site-action underline underline-offset-[3px] hover:text-site-action-dark"
		>
			Sign in to propose a page
		</a>.
	</p>
{:else}
	<p class="text-slate-700">Preparing the form…</p>
{/if}
