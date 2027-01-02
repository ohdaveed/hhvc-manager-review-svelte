import { writable, get } from 'svelte/store';
import { supabase, ensureDevSession } from '#lib/supabase.ts';
import { loadDrafts } from './draftPages';
import { isDraftPath } from '#lib/corpus/draftPath.ts';
import { groupPaths, type QueueSectionOrder } from '#lib/landing/groups.ts';
import { IN_FLIGHT_PREFIX } from '#lib/corpus/overlay.ts';

// Define the shape of our data
export type PageCheck = { status: string; message: string };

export type ReviewPage = {
	id: string;
	review_id: string;
	path: string;
	status: 'needs-review' | 'approved' | 'blocked' | 'revise';
	manager_notes: string | null;
	page_checks: Record<string, PageCheck> | null;
	// NOTE: there is deliberately no `title` here. The pages table stores only
	// id/review_id/path/created_at, so a title on this type would be a promise
	// the database cannot keep. Callers resolve display titles from the static
	// corpus in $lib/stores/pageData.svelte, keyed by `path`.
};

export type Edit = {
	id?: string;
	page_id: string;
	field_id: string;
	new_content: string;
	// `edits` is append-only, so a field can have several rows. Consumers order
	// by this to pick the newest rather than trusting row order.
	created_at?: string;
	/** The author. Null once their account is deleted; absent on optimistic rows. */
	user_id?: string | null;
	/** sha256 of the field's base copy when saved; required since 20261126100000. */
	base_hash?: string;
};

// Our central stores
/**
 * The order the decision statuses are listed in wherever statuses are counted
 * or filtered -- the landing page's status filter and progress counts.
 * `needs-review` first because it is the work. NOT the queue's row order: the
 * queue is grouped by theme (`queueOrder`), so a decision never moves a row.
 */
export const QUEUE_STATUS_ORDER = [
	'needs-review',
	'approved',
	'revise',
	'blocked'
] as const satisfies readonly ReviewPage['status'][];

/**
 * Every path in the order the review queue renders its rows: the review's rows
 * under the landing page's themed headings (`groupPaths`), then `unreviewed`
 * -- corpus pages with no row yet, which the sidebar lists last.
 *
 * The queue's one order. The sidebar renders it; the toolbar's previous/next,
 * `nextUndecidedPath` and the landing page's resume point step through it, so
 * "next" is always the row below the current one on screen. A decision does
 * not change it, because the groups are themes rather than statuses.
 *
 * With no rows it is `unreviewed` alone: when no review is loaded that is every
 * corpus page in corpus order, which is what the queue lists while browsing
 * signed out.
 *
 * `saved` is the reviewer's own order from dragging rows in the queue
 * (`pageStore.queueSectionOrder`). Every function here that walks the order
 * takes it too, so a dragged row is where "next" goes as well as where it is
 * drawn.
 */
export function queueOrder(
	pages: ReviewPage[],
	unreviewed: readonly string[] = [],
	saved: QueueSectionOrder | null = null
): string[] {
	return [
		...groupPaths(
			pages.map((p) => p.path),
			saved
		).flatMap((s) => s.paths),
		...unreviewed
	];
}

/**
 * The `pages` table squared with the static corpus, which drift apart in both
 * directions. A corpus page added after the seed ran has no row (measured: the
 * five pages of #221 on a stack seeded before them), and a page retired from the
 * corpus keeps its row, because retiring one ships no migration (#244, #245).
 * Read alone, the table under-counts the review and lists rows whose link 404s
 * on `/review/[slug]`'s static guard.
 *
 * - `rows` -- rows a reviewer can open: a corpus page or a draft. Store order.
 * - `unreviewed` -- corpus ids with no row. Viewable, but undecidable until a
 *   reviewer adds the row (`addPageToReview`) or a migration does.
 * - `retired` -- rows for a page that is no longer in the corpus.
 * - `total` -- every page a reviewer can open, the progress denominator.
 */
export function reconcileReview(
	pages: ReviewPage[],
	corpusIds: readonly string[]
): { rows: ReviewPage[]; unreviewed: string[]; retired: ReviewPage[]; total: number } {
	const corpus = new Set(corpusIds);
	const rows: ReviewPage[] = [];
	const retired: ReviewPage[] = [];
	for (const p of pages) (corpus.has(p.path) || isDraftPath(p.path) ? rows : retired).push(p);
	const rowed = new Set(rows.map((p) => p.path));
	const unreviewed = corpusIds.filter((id) => !rowed.has(id));
	return { rows, unreviewed, retired, total: rows.length + unreviewed.length };
}

/**
 * The pages with no decision, in `queueOrder`: every `needs-review` row, then
 * every unreviewed page.
 *
 * An unreviewed page counts. It is in `reconcileReview`'s `total` and can
 * never be in the decided count, so leaving it out here let the progress line
 * read "3 of 5 decided" beside a resume point that said nothing was left.
 * Counting it makes the two inseparable: there is an undecided page exactly
 * when fewer pages are decided than `total`. Opening one offers "Add to
 * review", which is the work it still needs.
 *
 * Empty when the review has no rows. Every corpus page is unreviewed then, but
 * that is no review loaded (signed out, or none exists), and with no review to
 * add a page to there is nothing to resume.
 */
function undecidedInOrder(
	pages: ReviewPage[],
	unreviewed: readonly string[],
	saved: QueueSectionOrder | null
): string[] {
	if (pages.length === 0) return [];
	const awaiting = new Set(pages.filter((p) => p.status === 'needs-review').map((p) => p.path));
	return [...queueOrder(pages, [], saved).filter((path) => awaiting.has(path)), ...unreviewed];
}

/**
 * The page after `current` that still has no decision, so a reviewer can move on
 * without going back to the sidebar.
 *
 * Undecided rows first: the next `needs-review` row below `current` in
 * `queueOrder`, wrapping round to the rows above it. Deciding `current` does
 * not move it, so "next" still means the row that came after it. Only when no
 * other row is undecided does it name an unreviewed page -- the one after
 * `current` if `current` is itself unreviewed, wrapping among them -- so the
 * unreviewed pages are reached only after every undecided row, as they are for
 * `resumePath`. A `current` that is not in the order searches from the top.
 *
 * Never returns `current`; `undefined` once every other page has a decision,
 * and when the review has no rows (see `undecidedInOrder`).
 */
export function nextUndecidedPath(
	pages: ReviewPage[],
	current: string,
	unreviewed: readonly string[] = [],
	saved: QueueSectionOrder | null = null
): string | undefined {
	const undecided = undecidedInOrder(pages, unreviewed, saved);
	const rows = undecided.slice(0, undecided.length - unreviewed.length);
	return (
		firstAfter(queueOrder(pages, [], saved), current, new Set(rows)) ??
		firstAfter(unreviewed, current, new Set(undecided.slice(rows.length)))
	);
}

/** The first of `wanted` after `current` in `order`, wrapping; from the top when `current` is not in it. Never `current`. */
function firstAfter(
	order: readonly string[],
	current: string,
	wanted: ReadonlySet<string>
): string | undefined {
	const start = order.indexOf(current) + 1;
	for (let i = 0; i < order.length; i++) {
		const path = order[(start + i) % order.length];
		if (wanted.has(path) && path !== current) return path;
	}
	return undefined;
}

/**
 * Where a reviewer picks the review back up: the first undecided page in
 * `queueOrder`, from the top. A different question from `nextUndecidedPath`,
 * which starts below the page a reviewer is on; both answer it over the same
 * order and the same idea of "undecided" (`undecidedInOrder`). `undefined`
 * once every page has a decision, and when no review is loaded.
 */
export function resumePath(
	pages: ReviewPage[],
	unreviewed: readonly string[] = [],
	saved: QueueSectionOrder | null = null
): string | undefined {
	return undecidedInOrder(pages, unreviewed, saved)[0];
}

/**
 * The live rows and the live edits of the loaded review.
 *
 * NEVER MUTATE EITHER IN PLACE. Every write replaces the array (`set`, or an
 * `update` that returns a new one) and replaces any row it changes.
 * `fieldCopy` (`#lib/review/fieldCopy.svelte.ts`) folds the review once and keeps
 * the fold for as long as these two values are the same objects, so a `push`
 * or an assignment to a row would leave every reader on a stale fold, silently.
 * `tests/reviewStoreIdentity.spec.ts` walks the writers.
 */
export const pagesStore = writable<ReviewPage[]>([]);
export const editsStore = writable<Edit[]>([]);
/**
 * True once `loadReview` has fetched the saved edits. Until then `editsStore`
 * is empty for want of a fetch, not for want of edits, and an unsaved change
 * stamped against it would mistake every older save for a new one.
 */
export const editsLoaded = writable(false);

/**
 * Ids of the edits THIS TAB inserted. `saveInlineEdit` picks the id itself and
 * records it before the insert, so its own row is recognised even when the
 * realtime echo arrives before the insert call returns. What tells a save
 * from this tab apart from one made elsewhere -- another reviewer, or the same
 * reviewer in another tab, which overwrites typing just the same.
 */
const ownEditIds = new Set<string>();
export const isOwnEdit = (id: string) => ownEditIds.has(id);

/**
 * Loads all pages for the most recent review and initializes realtime.
 * Called by the `ReviewLoad` instances in `#lib/review/reviewLoad.svelte.ts`
 * (the review layout's and the landing page's), once per mount.
 * Returns the unsubscribe cleanup function.
 *
 * REJECTS when a query fails, and resolves with a no-op cleanup when no review
 * is visible. The two used to look the same -- both resolved -- so a caller
 * could not tell "the database errored" from "there is nothing to show", and
 * the landing page sat on "Loading your progress…" forever after an error.
 * The error is still logged first: `tests/fixtures.ts` ignores that message by
 * text, and a rejection carries nothing the e2e gate would recognise.
 */
export async function loadReview(): Promise<() => void> {
	// Every policy is `FOR ALL TO authenticated`, so without a session each query
	// below returns nothing. No-op outside development.
	await ensureDevSession();

	// Fetch the most recent review
	const { data: reviews, error: reviewsError } = await supabase
		.from('reviews')
		.select('id')
		.order('created_at', { ascending: false })
		.limit(1);

	// No error and no rows is the normal signed-out state (RLS hides every
	// review), not a failure, so only a real error is logged as one.
	if (reviewsError) {
		console.error('No review found:', reviewsError);
		throw new Error('Could not load the review', { cause: reviewsError });
	}
	if (!reviews || reviews.length === 0) {
		if (import.meta.env.DEV) console.info('No review visible (signed out, or none exists).');
		return () => {};
	}

	const reviewId = reviews[0].id;

	// Subscribe first, then hydrate. Doing it the other way round left a window --
	// the pages query plus the whole edits fetch -- in which another reviewer's
	// change had no subscriber and no place in the snapshot, so the queue and
	// decision stayed stale until the next update or a reload.
	const channel = initializeRealtime(reviewId);

	// Fetch all pages for that review
	const { data: pages, error: pagesError } = await supabase
		.from('pages')
		.select('*')
		.eq('review_id', reviewId);

	if (pagesError) {
		console.error('Failed to load pages:', pagesError);
		channel.unsubscribe();
		throw new Error('Could not load the review pages', { cause: pagesError });
	}

	pagesStore.set((pages as ReviewPage[]) ?? []);

	// Hydrate saved edits too. initializeRealtime only observes future inserts,
	// so without this a reload leaves editsStore empty and `reviewRecordFor`
	// builds a Karl walkthrough with none of the reviewer's previous edits in it.
	//
	// Read `latest_edits`, not `edits`. The view is one row per
	// (page_id, field_id), the newest, which is all any reader folds to
	// (`#lib/corpus/overlay.ts`). Querying the table
	// meant fetching an unbounded append-only history, and PostgREST truncates
	// at max_rows (1000) without erroring: ascending order plus a
	// last-write-wins fold made the silently dropped rows the NEWEST ones. See
	// 20260827110000_latest_edits_view.sql.
	const pageIds = (pages ?? []).map((p) => p.id);
	if (pageIds.length > 0) {
		const { data: edits, error: editsError } = await supabase
			.from('latest_edits')
			.select('*')
			.in('page_id', pageIds)
			.order('created_at', { ascending: true });

		if (editsError) {
			console.error('Failed to load edits:', editsError);
		} else {
			editsStore.set((edits as Edit[]) ?? []);
			editsLoaded.set(true);
		}
	}

	// Drafts join the page store before buffered events replay against them.
	await loadDrafts(reviewId);

	// Snapshot is in; replay anything that arrived while it was in flight.
	channel.applyHydration();

	return () => channel.unsubscribe();
}

// Not exported: called only by loadReview above. It is live code -- knip
// flagged the redundant `export`, not the function.
function initializeRealtime(reviewId: string) {
	const channel = supabase.channel(`review-${reviewId}`);

	// Events that land between subscribing and the initial snapshot being applied
	// have nowhere to go: the store is still empty, so a page UPDATE would match
	// no row and be dropped, and a snapshot applied afterwards would overwrite it
	// anyway. They are buffered here and replayed by `applyHydration` once the
	// snapshot is in, which is what closes the query-to-subscribe gap.
	let hydrated = false;
	const buffered: (() => void)[] = [];
	const runOrBuffer = (apply: () => void) => (hydrated ? apply() : buffered.push(apply));

	// Listen for page status changes
	channel.on(
		'postgres_changes',
		{ event: 'UPDATE', schema: 'public', table: 'pages', filter: `review_id=eq.${reviewId}` },
		(payload) => {
			runOrBuffer(() =>
				pagesStore.update((pages) =>
					pages.map((p) => (p.id === payload.new.id ? { ...p, ...payload.new } : p))
				)
			);
		}
	);

	// Listen for new rows: a page another reviewer added to the review from the
	// queue's "Not in the review yet" list, or a draft created in another tab.
	// Deduplicated by id, since the reviewer who added it already holds it.
	channel.on(
		'postgres_changes',
		{ event: 'INSERT', schema: 'public', table: 'pages', filter: `review_id=eq.${reviewId}` },
		(payload) => {
			runOrBuffer(() =>
				pagesStore.update((pages) => withPageRow(pages, payload.new as ReviewPage))
			);
		}
	);

	// Listen for new inline edits
	channel.on(
		'postgres_changes',
		{ event: 'INSERT', schema: 'public', table: 'edits' },
		(payload) => {
			runOrBuffer(() =>
				editsStore.update((edits) => {
					// Don't add if we already have it (optimistic UI guard)
					if (edits.find((e) => e.id === payload.new.id)) return edits;
					return [...edits, payload.new as Edit];
				})
			);
		}
	);

	channel.subscribe();

	return {
		/** Replay anything that arrived while the snapshot was being fetched. */
		applyHydration() {
			hydrated = true;
			for (const apply of buffered.splice(0)) apply();
		},
		unsubscribe() {
			supabase.removeChannel(channel);
		}
	};
}

/** `pages` with `row` added, unless a row with its id is already there. */
export function withPageRow(pages: ReviewPage[], row: ReviewPage): ReviewPage[] {
	return pages.some((p) => p.id === row.id) ? pages : [...pages, row];
}

/**
 * Adds a corpus page with no row to the review, so it can be decided.
 *
 * Not a direct insert: `pages` has no INSERT policy, so the row is written by
 * `PUT /api/pages` with the service-role key after it verifies the caller and
 * checks `path` is a corpus page. Not optimistic either -- the row's id comes
 * from the database, and a decision cannot be recorded without it -- so the
 * page moves into the queue when the server answers. Returns false on any
 * failure, for the caller to say so; the page stays where it was.
 */
export async function addPageToReview(path: string): Promise<boolean> {
	try {
		const {
			data: { session }
		} = await supabase.auth.getSession();
		if (!session) return false;
		const res = await fetch('/api/pages', {
			method: 'PUT',
			headers: {
				'Content-Type': 'application/json',
				Authorization: `Bearer ${session.access_token}`
			},
			body: JSON.stringify({ path })
		});
		if (!res.ok) {
			console.error('Failed to add page to review:', res.status);
			return false;
		}
		const row = (await res.json()) as ReviewPage;
		pagesStore.update((pages) => withPageRow(pages, row));
		return true;
	} catch (err) {
		console.error('Failed to add page to review:', err);
		return false;
	}
}

/**
 * Saves a page review decision optimistically
 */
export async function updatePageStatus(
	pageId: string,
	newStatus: ReviewPage['status']
): Promise<boolean> {
	// 1. Optimistic Update (instant UI)
	const previousPages = get(pagesStore);
	pagesStore.update((pages) =>
		pages.map((p) => (p.id === pageId ? { ...p, status: newStatus } : p))
	);

	// 2. Background Sync
	const { error } = await supabase.from('pages').update({ status: newStatus }).eq('id', pageId);

	// 3. Rollback on failure
	//
	// Returns a boolean rather than logging and swallowing. A rolled-back
	// decision is the one failure in this app the reviewer MUST see: the
	// optimistic update already moved the queue row into another group, so a
	// silent rollback reads as "the click did nothing" on a control whose
	// whole output is which pages are approved. `updatePageNotes` already
	// reports this way and the Notes panel surfaces it; status now matches.
	if (error) {
		console.error('Failed to update status:', error);
		pagesStore.set(previousPages);
		return false;
	}
	return true;
}

/**
 * Note saves in flight, by page id. Each waits for the one before it, so an
 * older note cannot reach the database last. `saved` is the last note the
 * database accepted, which is what a failed save goes back to.
 */
type NoteQueue = { pending: number; tail?: Promise<unknown>; saved: string | null | undefined };
const noteSaves = new Map<string, NoteQueue>();

/**
 * Saves page decision notes optimistically
 */
export function updatePageNotes(pageId: string, notes: string): Promise<boolean> {
	const queue: NoteQueue = noteSaves.get(pageId) ?? {
		pending: 0,
		saved: get(pagesStore).find((p) => p.id === pageId)?.manager_notes
	};
	queue.pending++;
	noteSaves.set(pageId, queue);
	pagesStore.update((pages) =>
		pages.map((p) => (p.id === pageId ? { ...p, manager_notes: notes } : p))
	);

	const send = async () => {
		try {
			const { error } = await supabase
				.from('pages')
				.update({ manager_notes: notes })
				.eq('id', pageId);
			if (!error) {
				queue.saved = notes;
				return true;
			}
			console.error('Failed to update notes:', error);
			const { saved } = queue;
			if (saved !== undefined) {
				pagesStore.update((pages) =>
					pages.map((p) =>
						p.id === pageId && p.manager_notes === notes ? { ...p, manager_notes: saved } : p
					)
				);
			}
			// Reported so the caller can tell the reviewer. Rolling the store back on
			// its own is invisible while the same page is open: the textarea keeps
			// showing text that was never saved.
			return false;
		} finally {
			if (--queue.pending === 0) noteSaves.delete(pageId);
		}
	};
	const save = queue.tail ? queue.tail.then(send) : send();
	queue.tail = save.catch(() => {});
	return save;
}

/**
 * Saves one edit, holding an optimistic row in `editsStore` (id prefixed
 * `IN_FLIGHT_PREFIX`) until the insert answers.
 *
 * Returns whether the row reached the database, and never throws: a refusal, no
 * session and a thrown client error all answer false, for the caller to keep
 * the unsaved change and offer a retry. The optimistic row is this function's
 * alone to manage -- appended beside the field's older rows, swapped for the
 * confirmed row on success, and taken back by id on every other way out.
 * `tests/saveInlineEdit.spec.ts` pins each of those.
 */
export async function saveInlineEdit(
	pageId: string,
	fieldId: string,
	newContent: string,
	/** sha256 of the field's base copy as the reviewer saw it -- the edit's anchor. */
	baseHash: string
): Promise<boolean> {
	// The id the row will have in the database, chosen here: it names the
	// optimistic row too, so two saves can never share one.
	const editId = crypto.randomUUID();
	const optimisticEdit: Edit = {
		id: IN_FLIGHT_PREFIX + editId,
		page_id: pageId,
		field_id: fieldId,
		new_content: newContent,
		base_hash: baseHash,
		created_at: new Date().toISOString()
	};
	// Takes back this save's row and nothing else. Restoring a snapshot of the
	// whole store undid every save that had confirmed since it was taken.
	const rollBack = () =>
		editsStore.update((edits) => edits.filter((e) => e.id !== optimisticEdit.id));

	// 2. Background Sync (step 1, the optimistic row, is the first thing in the `try`)
	// user_id has to be set explicitly, and once was not -- every insert failed
	// regardless of session. What refuses an unauthored row is now the `edits`
	// INSERT policy, `WITH CHECK ((select auth.uid()) = user_id)`: NULL = uid()
	// is NULL rather than true. It used to be the column's own NOT NULL, which
	// 20260827100000 dropped so that deleting a reviewer nulls their edits
	// instead of cascading them away.
	//
	// `confirmed` is what `finally` goes by: whatever ends this function without
	// a row from the database -- a refusal, no session, a throw from the client
	// or from a store subscriber -- takes the optimistic row back, so nothing
	// can strand it in the store.
	let confirmed = false;
	try {
		// 1. Optimistic Update
		// Appended, never swapped in for the field's older rows. `edits` is
		// append-only and every reader folds to the newest row, so an older
		// confirmed edit stays what the database says until this insert answers.
		// Removing it here left the field with no saved edit for as long as the
		// request took. Inside the `try`, because a subscriber can throw on it:
		// outside, that throw escaped with the row already in the store.
		editsStore.update((edits) => [...edits, optimisticEdit]);

		const {
			data: { user }
		} = await supabase.auth.getUser();

		if (!user) {
			console.error('Cannot save edit: no authenticated user.');
			return false;
		}

		ownEditIds.add(editId);
		const { data, error } = await supabase
			.from('edits')
			.insert({
				id: editId,
				page_id: pageId,
				field_id: fieldId,
				new_content: newContent,
				base_hash: baseHash,
				user_id: user.id
			})
			.select()
			.single();

		if (error) {
			console.error('Failed to save edit:', error);
			return false;
		}

		if (data) {
			// The optimistic row becomes the confirmed one. The realtime echo of this
			// insert can arrive before the insert's own answer, and it is filed under
			// the real id, which the optimistic row never had -- so if the confirmed
			// row is already here, the optimistic one just leaves.
			// Set before the store is touched: the row is in the database from here
			// on. A subscriber that threw during the update below used to land in
			// `catch` with this still false, report a save that had persisted as
			// failed, and take back a row the database holds. What this guarantees
			// is the answer and the store's VALUE. It does not repair the store's
			// notifications: after a subscriber throws, `svelte/store` leaves its
			// subscriber queue wedged and later updates notify nobody until reload.
			confirmed = true;
			editsStore.update((edits) =>
				edits.some((e) => e.id === data.id)
					? edits.filter((e) => e.id !== optimisticEdit.id)
					: edits.map((e) => (e.id === optimisticEdit.id ? data : e))
			);
		}
		return true;
	} catch (thrown) {
		// A throw before the database answered is a save that did not happen,
		// reported like any other: the caller keeps the unsaved change and offers
		// a retry. A throw after it -- from a store subscriber -- is not: the edit
		// is saved, and saying otherwise would invite a second copy of it.
		console.error(
			confirmed ? 'Edit saved; a store subscriber threw:' : 'Failed to save edit:',
			thrown
		);
		return confirmed;
	} finally {
		if (!confirmed) rollBack();
	}
}
