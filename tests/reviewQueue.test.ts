/**
 * @vitest-environment jsdom
 *
 * The queue only ever renders with rows in `pagesStore`, and locally that store
 * is empty without a Supabase session -- so every row, the progress block and
 * the count pills go unseen in a browser. Each store is a plain Svelte 4
 * `writable`, so this fills them directly.
 *
 * `#lib/supabase` is mocked because `reviewState` imports it and it calls
 * `createClient` at module scope.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/svelte';
import ReviewQueue from '../src/lib/components/workspace/ReviewQueue.svelte';
import { pageStore } from '../src/lib/stores/pageData.svelte.js';
import { sessionStore } from '../src/lib/stores/session.svelte.js';
import { nextUndecidedPath, queueOrder, type ReviewPage } from '../src/lib/stores/reviewState';

// `ensureDevSession` is required because ReviewQueue now reads `sessionStore`
// to tell "signed out" from "this review is empty" in its empty state, and
// `SessionStore`'s constructor calls it at module scope.
// Hoisted so a test can sign a reviewer in for "Add to review"; null elsewhere.
const auth = vi.hoisted(() => ({ session: null as { access_token: string } | null }));
vi.mock('#lib/supabase.ts', () => ({
	ensureDevSession: async () => {},
	supabase: {
		auth: {
			getSession: async () => ({ data: { session: auth.session } }),
			onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } })
		},
		from: () => ({}),
		channel: () => ({ on: () => ({ subscribe: () => ({}) }) })
	}
}));

let currentSlug: string | undefined = 'topic-x--about';
let currentDraftId: string | undefined = undefined;
vi.mock('$app/state', () => ({
	page: {
		params: {
			get slug() {
				return currentSlug;
			},
			get id() {
				return currentDraftId;
			}
		}
	}
}));

const { pagesStore, editsStore } = await import('../src/lib/stores/reviewState.js');
const { draftsStore } = await import('../src/lib/stores/draftPages.js');

// Typed rather than left as `status: string`: the widened parameter was the
// single cause of 12 of the 23 svelte-check errors, and it also meant a typo in
// a status would have produced a row the queue silently never groups.
const row = (path: string, status: ReviewPage['status']): ReviewPage => ({
	id: `id-${path}`,
	review_id: 'r1',
	path,
	status,
	manager_notes: null,
	page_checks: null
});

describe('ReviewQueue', () => {
	beforeEach(() => {
		currentSlug = 'topic-x--about';
		currentDraftId = undefined;
		editsStore.set([]);
		// The queue reads titles and page types from the static corpus, keyed by
		// the derived routable id -- not from the pages table, which has neither.
		pageStore.pages = [
			{ id: 'topic-x--about', title: 'About vector control', type: 'About us', sections: [] },
			{ id: 'topic-x--report', title: 'Report a problem', type: 'Transaction', sections: [] }
		];
	});

	/**
	 * The empty queue is the signed-out queue, almost always: every
	 * `TO authenticated` policy denies the read while the mockups keep
	 * rendering from the static corpus, so this is the state a reviewer hits
	 * when the tool looks broken but isn't.
	 *
	 * It used to read "No pages loaded. (Waiting for Supabase data)" -- a
	 * loading promise the app was not keeping, naming a service the reviewer
	 * cannot act on. The assertion here is that the empty state offers the
	 * one thing that fixes it.
	 */
	it('offers sign-in when the queue is empty because nobody is signed in', () => {
		pagesStore.set([]);
		render(ReviewQueue);

		const link = screen.getByRole('link', { name: 'Sign in' });
		expect(link.getAttribute('href')).toBe('/login');
		expect(screen.getByText(/to load the review queue/)).toBeTruthy();

		// The old copy must not come back.
		expect(screen.queryByText(/Waiting for Supabase data/)).toBeNull();
	});

	// The corpus renders without a session, so signed out the queue still lists
	// it -- otherwise Site map was the only way to browse.
	it('lists every corpus page when signed out, without review data', async () => {
		pagesStore.set([]);
		currentSlug = 'topic-x--report';
		render(ReviewQueue);

		await screen.findByRole('link', { name: 'Sign in' });
		const about = screen.getByRole('link', { name: /About vector control/ });
		const report = screen.getByRole('link', { name: /Report a problem/ });
		expect(about.getAttribute('href')).toBe('/review/topic-x--about');
		expect(report.getAttribute('href')).toBe('/review/topic-x--report');
		expect(report.getAttribute('aria-current')).toBe('page');
		expect(about.getAttribute('aria-current')).toBeNull();
		expect(screen.getByText('Service')).toBeTruthy();

		expect(screen.queryByRole('region', { name: 'Review progress' })).toBeNull();
		expect(screen.queryByText(/decided/)).toBeNull();
		expect(screen.queryByText('Undecided')).toBeNull();
		// Ready for Karl is about decisions, which signed out there are none of;
		// the Proposed chip is about the corpus, so it stays.
		expect(screen.queryByRole('button', { name: 'Ready for Karl' })).toBeNull();
		expect(screen.getByRole('button', { name: 'Proposed' })).toBeTruthy();
	});

	it('filters the signed-out corpus list', async () => {
		pagesStore.set([]);
		render(ReviewQueue);

		await fireEvent.input(await screen.findByLabelText('Filter pages'), {
			target: { value: 'report' }
		});
		expect(screen.getByRole('link', { name: /Report a problem/ })).toBeTruthy();
		expect(screen.queryByRole('link', { name: /About vector control/ })).toBeNull();
	});

	it('counts decisions, not rows', () => {
		pageStore.pages = [
			...pageStore.pages,
			{ id: 'topic-x--third', title: 'Third page', type: 'Information', sections: [] },
			{ id: 'topic-x--fourth', title: 'Fourth page', type: 'Information', sections: [] }
		];
		pagesStore.set([
			row('topic-x--about', 'approved'),
			row('topic-x--report', 'needs-review'),
			row('topic-x--third', 'revise'),
			row('topic-x--fourth', 'blocked')
		]);
		render(ReviewQueue);

		// `needs-review` is the status every seeded row starts on, so it is the
		// only one that is not a decision.
		expect(screen.getByText('3 of 4 decided')).toBeTruthy();
		expect(screen.getByText('75%')).toBeTruthy();
	});

	it('gives the progress bar a text equivalent', () => {
		pagesStore.set([row('topic-x--about', 'approved'), row('topic-x--report', 'needs-review')]);
		render(ReviewQueue);

		// A bar split by colour alone says nothing to a screen reader, and the sum
		// alone does not say what the colours mean -- the label names the parts.
		expect(
			screen.getByRole('img', { name: '1 of 2 pages decided, 50 percent: 1 approved' })
		).toBeTruthy();
	});

	it('renders a row per page, with the corpus title, its decision and page type', () => {
		pagesStore.set([row('topic-x--about', 'needs-review')]);
		render(ReviewQueue);

		expect(screen.getByText('About vector control')).toBeTruthy();
		expect(screen.getByText('About us')).toBeTruthy();
		// Undecided is the default, so the row does not say it.
		expect(screen.queryByText(/Undecided/)).toBeNull();
	});

	it('names a decided page’s status with a word and a dot', () => {
		pagesStore.set([row('topic-x--about', 'approved'), row('topic-x--report', 'needs-review')]);
		const { container } = render(ReviewQueue);

		expect(screen.getByText('Approved · About us')).toBeTruthy();
		// One dot, on the decided row, in the status colour; never the only signal.
		const dots = container.querySelectorAll('[data-status-dot]');
		expect(dots).toHaveLength(1);
		expect(dots[0].classList.contains('bg-sfds-green')).toBe(true);
		expect(dots[0].getAttribute('aria-hidden')).toBe('true');
	});

	it('shows how many fields on a page have been edited', () => {
		pagesStore.set([row('topic-x--about', 'needs-review')]);
		editsStore.set([
			{ page_id: 'id-topic-x--about', field_id: 'title', new_content: 'a' },
			{ page_id: 'id-topic-x--about', field_id: 'summary', new_content: 'b' },
			{ page_id: 'id-topic-x--report', field_id: 'title', new_content: 'c' }
		]);
		render(ReviewQueue);

		expect(screen.getByText('About us · 2 edited fields')).toBeTruthy();
	});

	it('counts a field once however many times it was saved, and not a save still in flight', () => {
		pagesStore.set([row('topic-x--about', 'needs-review')]);
		const at = (n: number) => `2026-11-27T00:00:0${n}Z`;
		editsStore.set([
			{
				id: 'e1',
				page_id: 'id-topic-x--about',
				field_id: 'title',
				new_content: 'a',
				created_at: at(1)
			},
			{
				id: 'e2',
				page_id: 'id-topic-x--about',
				field_id: 'title',
				new_content: 'b',
				created_at: at(2)
			},
			{
				id: 'temp-1',
				page_id: 'id-topic-x--about',
				field_id: 'title',
				new_content: 'c',
				created_at: at(3)
			},
			{
				id: 'temp-2',
				page_id: 'id-topic-x--about',
				field_id: 'summary',
				new_content: 'd',
				created_at: at(3)
			}
		]);
		render(ReviewQueue);

		expect(screen.getByText('About us · 1 edited field')).toBeTruthy();
	});

	it('marks the page being reviewed as the current one', () => {
		pagesStore.set([row('topic-x--about', 'needs-review'), row('topic-x--report', 'needs-review')]);
		render(ReviewQueue);

		const current = screen.getByRole('link', { current: 'page' });
		expect(current.getAttribute('href')).toBe('/review/topic-x--about');
	});

	it('groups pages under the landing page headings, in its order, and counts each', () => {
		// `report-mold` is themed (Report a problem); the fixture pages are in no
		// group, so they fall under Other pages, after every theme.
		pageStore.pages = [
			...pageStore.pages,
			{ id: 'report-mold', title: 'Report mold', type: 'Transaction', sections: [] }
		];
		pagesStore.set([
			row('topic-x--about', 'approved'),
			row('topic-x--report', 'approved'),
			row('report-mold', 'blocked')
		]);
		render(ReviewQueue);

		const headings = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);
		expect(headings.map((t) => t?.replace(/\d+/g, '').trim())).toEqual([
			'Report a problem',
			'Other pages'
		]);
		// The count pill sits beside the heading it belongs to.
		expect(screen.getByText('Other pages').parentElement?.textContent).toContain('2');
		// Empty themes are not drawn.
		expect(screen.queryByText('About HHVC')).toBeNull();
		expect(screen.getByText('Blocked · Service')).toBeTruthy();
	});

	it('says in words when a page has decision notes, with no colour-only marker', () => {
		pagesStore.set([
			{ ...row('topic-x--about', 'needs-review'), manager_notes: 'Check the hours' },
			{ ...row('topic-x--report', 'needs-review'), manager_notes: '   ' }
		]);
		const { container } = render(ReviewQueue);

		expect(screen.getByText('About us · has a note')).toBeTruthy();
		// Whitespace-only notes are not notes.
		expect(screen.getByText('Service')).toBeTruthy();
		// An undecided row carries no status dot.
		expect(container.querySelector('[data-status-dot]')).toBeNull();
	});

	/**
	 * The table and the corpus drift apart in both directions (see
	 * `reconcileReview`). Measured on the local stack: five corpus pages with no
	 * row, and two rows for retired pages, under a queue that said "0 of 38".
	 */
	describe('when the review table and the corpus disagree', () => {
		it('counts and lists corpus pages that have no review row', () => {
			pagesStore.set([row('topic-x--about', 'approved')]);
			render(ReviewQueue);

			expect(screen.getByText('1 of 2 decided')).toBeTruthy();
			const group = screen.getByTestId('queue-unreviewed');
			expect(group.textContent).toContain('Not in the review yet');
			expect(group.textContent).toMatch(/not in the review yet\. Add one to decide it\./);
			expect(screen.getByRole('link', { name: /Report a problem/ }).getAttribute('href')).toBe(
				'/review/topic-x--report'
			);
		});

		it('puts "Add to review" on its page’s row, and counts the section like the others', () => {
			pagesStore.set([row('topic-x--about', 'approved')]);
			render(ReviewQueue);

			const group = screen.getByTestId('queue-unreviewed');
			const link = within(group).getByRole('link', { name: /Report a problem/ });
			const add = within(group).getByRole('button', {
				name: 'Add “Report a problem” to the review'
			});
			// One row: the button is the link's sibling, not on a line of its own.
			expect(add.parentElement).toBe(link.closest('li'));
			const heading = within(group).getByRole('heading', { level: 3 });
			expect(heading.textContent?.replace(/\s+/g, ' ').trim()).toBe('Not in the review yet 1');
		});

		it('leaves rows for retired pages out of the count, and names them without a link', () => {
			pagesStore.set([
				row('topic-x--about', 'needs-review'),
				row('topic-x--report', 'needs-review'),
				row('topic-x--retired', 'approved')
			]);
			render(ReviewQueue);

			expect(screen.getByText('0 of 2 decided')).toBeTruthy();
			expect(screen.queryByText('Approved')).toBeNull();
			expect(screen.getByTestId('queue-retired').textContent).toContain('topic-x--retired');
			expect(
				screen
					.getAllByRole('link')
					.some((a) => a.getAttribute('href') === '/review/topic-x--retired')
			).toBe(false);
		});

		it('adds a page to the review: PUTs its path with the token, then files it as undecided', async () => {
			auth.session = { access_token: 'tok' };
			const fetchMock = vi.fn(async () =>
				Response.json(row('topic-x--report', 'needs-review'), { status: 200 })
			);
			vi.stubGlobal('fetch', fetchMock);
			try {
				pagesStore.set([row('topic-x--about', 'approved')]);
				render(ReviewQueue);

				await fireEvent.click(
					screen.getByRole('button', { name: 'Add “Report a problem” to the review' })
				);
				await vi.waitFor(() => expect(screen.queryByTestId('queue-unreviewed')).toBeNull());

				expect(fetchMock).toHaveBeenCalledWith('/api/pages', {
					method: 'PUT',
					headers: { 'Content-Type': 'application/json', Authorization: 'Bearer tok' },
					body: JSON.stringify({ path: 'topic-x--report' })
				});
				// Now a row like any other: counted, and listed under a decision group.
				expect(screen.getByText('1 of 2 decided')).toBeTruthy();
				expect(screen.getByRole('link', { name: /Report a problem/ })).toBeTruthy();
				expect(screen.queryByText(/Undecided/)).toBeNull();
			} finally {
				auth.session = null;
				vi.unstubAllGlobals();
			}
		});

		it('says so when a page cannot be added, and leaves it listed', async () => {
			auth.session = { access_token: 'tok' };
			vi.stubGlobal(
				'fetch',
				vi.fn(async () => new Response('no', { status: 500 }))
			);
			vi.spyOn(console, 'error').mockImplementation(() => {});
			try {
				pagesStore.set([row('topic-x--about', 'approved')]);
				render(ReviewQueue);

				await fireEvent.click(
					screen.getByRole('button', { name: 'Add “Report a problem” to the review' })
				);
				expect((await screen.findByRole('alert')).textContent).toMatch(/Couldn’t add it/);
				expect(screen.getByTestId('queue-unreviewed')).toBeTruthy();
				expect(screen.getByText('1 of 2 decided')).toBeTruthy();
			} finally {
				auth.session = null;
				vi.unstubAllGlobals();
				vi.restoreAllMocks();
			}
		});

		it('says nothing extra when they agree', () => {
			pagesStore.set([row('topic-x--about', 'approved'), row('topic-x--report', 'needs-review')]);
			render(ReviewQueue);

			expect(screen.queryByTestId('queue-unreviewed')).toBeNull();
			expect(screen.queryByTestId('queue-retired')).toBeNull();
		});
	});

	describe('filter', () => {
		const filterTo = async (text: string) => {
			const box = screen.getByRole('searchbox', { name: 'Filter pages' });
			await fireEvent.input(box, { target: { value: text } });
		};

		beforeEach(() => {
			pageStore.pages = [
				...pageStore.pages,
				{ id: 'topic-x--third', title: 'Third page', type: 'Information', sections: [] }
			];
			pagesStore.set([
				row('topic-x--about', 'approved'),
				row('topic-x--report', 'needs-review'),
				row('topic-x--third', 'needs-review')
			]);
		});

		it('matches titles case-insensitively, and recounts and hides groups', async () => {
			render(ReviewQueue);
			await filterTo('REPORT a');

			expect(screen.getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual([
				'/review/topic-x--report'
			]);
			expect(screen.getByText('Other pages').parentElement?.textContent).toContain('1');
			expect(screen.queryByText(/^Approved/)).toBeNull();
		});

		it('matches the path too', async () => {
			render(ReviewQueue);
			await filterTo('x--third');

			expect(screen.getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual([
				'/review/topic-x--third'
			]);
		});

		it('says when nothing matches, and keeps progress on every page', async () => {
			render(ReviewQueue);
			await filterTo('zzz');

			expect(screen.getByRole('status').textContent).toMatch(/No pages match/);
			expect(screen.queryAllByRole('link')).toHaveLength(0);
			expect(screen.getByText('1 of 3 decided')).toBeTruthy();
		});

		// Signed in to an empty review. Signed out, the corpus list is filterable.
		it('is not offered when there are no pages to filter', () => {
			pagesStore.set([]);
			sessionStore.signedIn = true;
			render(ReviewQueue);

			expect(screen.queryByRole('searchbox')).toBeNull();
			sessionStore.signedIn = false;
		});
	});

	// `proposed: true` marks a page drafted from the page-ideas plan. The toggle
	// narrows every list the queue renders: reviewed rows, corpus pages with no
	// row (proposed pages are the likeliest to lack one), and the signed-out list.
	it('groups the filter chips under a name', () => {
		pagesStore.set([row('topic-x--about', 'approved')]);
		render(ReviewQueue);
		const group = within(screen.getByRole('group', { name: 'Show only' }));
		expect(group.getByRole('button', { name: 'Proposed' })).toBeTruthy();
		expect(group.getByRole('button', { name: 'Ready for Karl' })).toBeTruthy();
	});

	it('says the filter matches titles and paths', () => {
		pagesStore.set([row('topic-x--about', 'approved')]);
		render(ReviewQueue);
		expect(
			screen.getByRole('searchbox', { name: 'Filter pages' }).getAttribute('placeholder')
		).toBe('Filter by title or path');
	});

	describe('Proposed pages only', () => {
		const toggle = () => screen.getByRole('button', { name: 'Proposed' });
		const hrefs = () => screen.getAllByRole('link').map((a) => a.getAttribute('href'));

		beforeEach(() => {
			pageStore.pages = [
				...pageStore.pages,
				{
					id: 'topic-x--idea',
					title: 'An idea',
					type: 'Step by step',
					proposed: true,
					sections: []
				},
				{
					id: 'topic-x--unrowed',
					title: 'No row yet',
					type: 'Campaign',
					proposed: true,
					sections: []
				}
			];
			pagesStore.set([
				row('topic-x--about', 'approved'),
				row('topic-x--report', 'needs-review'),
				row('topic-x--idea', 'needs-review')
			]);
		});

		it('is off by default, and on lists only proposed pages, reviewed or not', async () => {
			render(ReviewQueue);
			expect(toggle().getAttribute('aria-pressed')).toBe('false');
			expect(hrefs()).toContain('/review/topic-x--report');

			await fireEvent.click(toggle());

			expect(toggle().getAttribute('aria-pressed')).toBe('true');
			expect(hrefs()).toEqual(['/review/topic-x--idea', '/review/topic-x--unrowed']);
			// Progress still describes the whole review, not the filtered rows.
			expect(screen.getByText(/of 4 decided/)).toBeTruthy();
		});

		it('says "Proposed" in the meta line, as a word', () => {
			render(ReviewQueue);
			const idea = screen.getByRole('link', { name: /An idea/ });
			expect(idea.textContent).toContain('Step-by-step · Proposed');
			const unrowed = screen.getByRole('link', { name: /No row yet/ });
			expect(unrowed.textContent).toContain('Campaign · Proposed');
			const report = screen.getByRole('link', { name: /Report a problem/ });
			expect(report.textContent).not.toContain('Proposed');
		});

		it('combines with the text filter, and says when nothing is left', async () => {
			render(ReviewQueue);
			await fireEvent.click(toggle());
			const box = screen.getByRole('searchbox', { name: 'Filter pages' });

			await fireEvent.input(box, { target: { value: 'idea' } });
			expect(hrefs()).toEqual(['/review/topic-x--idea']);

			await fireEvent.input(box, { target: { value: 'report' } });
			expect(screen.queryAllByRole('link')).toHaveLength(0);
			expect(screen.getByRole('status').textContent).toMatch(/No proposed pages match “report”/);
		});

		it('says so when there are no proposed pages at all', async () => {
			pageStore.pages = pageStore.pages.filter((p) => !p.proposed);
			pagesStore.set([row('topic-x--about', 'approved')]);
			render(ReviewQueue);
			await fireEvent.click(toggle());

			expect(screen.getByRole('status').textContent).toMatch(/No proposed pages\./);
		});

		it('narrows the signed-out corpus list too', async () => {
			pagesStore.set([]);
			render(ReviewQueue);
			await screen.findByRole('link', { name: 'Sign in' });
			await fireEvent.click(toggle());

			expect(hrefs().filter((h) => h !== '/login')).toEqual([
				'/review/topic-x--idea',
				'/review/topic-x--unrowed'
			]);
		});
	});

	// Signed in with an empty store, the queue said "This review has no pages
	// yet." while the load was still in flight -- seen 1.5s into a normal load.
	// The empty message is now reserved for a load that resolved with nothing.
	describe('while the review is empty and signed in', () => {
		beforeEach(() => {
			pagesStore.set([]);
			sessionStore.signedIn = true;
			return () => {
				sessionStore.signedIn = false;
			};
		});

		it('says it is loading, not that the review is empty', () => {
			render(ReviewQueue, { loadState: 'loading' });

			expect(screen.getByRole('status').textContent).toBe('Loading the queue…');
			expect(screen.queryByText(/no pages yet/)).toBeNull();
		});

		it('says the load failed and offers Try again', async () => {
			const onRetry = vi.fn(async () => {});
			render(ReviewQueue, { loadState: 'failed', onRetry });

			expect(screen.getByRole('alert').textContent).toMatch(/The queue didn’t load/);
			expect(screen.queryByText(/no pages yet/)).toBeNull();
			await fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
			expect(onRetry).toHaveBeenCalledOnce();
		});

		it('says the review has no pages only once the load resolved', () => {
			render(ReviewQueue, { loadState: 'ready' });

			expect(screen.getByText('This review has no pages yet.')).toBeTruthy();
			expect(screen.queryByRole('alert')).toBeNull();
		});
	});
});

describe('queueOrder is the order the sidebar renders', () => {
	beforeEach(() => {
		currentSlug = 'topic-x--about';
		currentDraftId = undefined;
		editsStore.set([]);
		pageStore.pages = [
			{ id: 'topic-x--about', title: 'About vector control', type: 'About us', sections: [] },
			{ id: 'report-mold', title: 'Report mold', type: 'Transaction', sections: [] },
			{ id: 'report-rats-or-mice', title: 'Report rats', type: 'Transaction', sections: [] }
		];
	});

	it('so Prev/Next, next undecided and the resume point land on the row above or below', () => {
		// Store order and status order both disagree with the themed order here:
		// the ungrouped page is stored first and undecided, the themed ones are
		// decided. The sidebar puts the themes first.
		const rows = [
			row('topic-x--about', 'needs-review'),
			row('report-mold', 'blocked'),
			row('report-rats-or-mice', 'approved')
		];
		pagesStore.set(rows);
		render(ReviewQueue);

		const rendered = screen
			.getAllByRole('link')
			.map((a) => a.getAttribute('href') ?? '')
			.filter((href) => href.startsWith('/review/'))
			.map((href) => href.slice('/review/'.length));
		expect(rendered).toEqual(queueOrder(rows));
		expect(rendered).toEqual(['report-rats-or-mice', 'report-mold', 'topic-x--about']);
	});
});

describe('ReviewQueue drafts', () => {
	beforeEach(() => {
		currentSlug = 'topic-x--about';
		currentDraftId = undefined;
		editsStore.set([]);
		pageStore.pages = [];
		draftsStore.set([]);
		pagesStore.set([]);
	});

	const draftRow = (id: string): ReviewPage => ({
		id: `id-${id}`,
		review_id: 'r1',
		path: `draft:${id}`,
		status: 'needs-review',
		manager_notes: null,
		page_checks: null
	});

	it('links a draft to /review/draft/<id> and badges it', () => {
		pagesStore.set([draftRow('9f1c')]);
		draftsStore.set([{ id: '9f1c', path: 'draft:9f1c', title: 'Rat bait stations' } as never]);
		render(ReviewQueue);
		const link = screen.getByRole('link', { name: /Rat bait stations/ });
		expect(link.getAttribute('href')).toBe('/review/draft/9f1c');
		expect(screen.getByText('AI draft')).toBeTruthy();
	});

	it("shows the reviewer's words, not the raw path, for a draft with no store page", () => {
		pagesStore.set([draftRow('9f1c')]);
		draftsStore.set([{ id: '9f1c', path: 'draft:9f1c', title: 'Words I typed' } as never]);
		render(ReviewQueue);
		expect(screen.queryByText('draft:9f1c')).toBeNull();
		expect(screen.getByText('Words I typed')).toBeTruthy();
	});

	it('prefers the model title once the draft is ready and in the page store', () => {
		pagesStore.set([draftRow('9f1c')]);
		pageStore.pages = [{ id: 'draft:9f1c', title: 'Model title', type: 'topic', sections: [] }];
		draftsStore.set([{ id: '9f1c', path: 'draft:9f1c', title: 'Words I typed' } as never]);
		render(ReviewQueue);
		expect(screen.getByText('Model title')).toBeTruthy();
		expect(screen.queryByText('Words I typed')).toBeNull();
	});

	it('highlights the active draft row when on /review/draft/<id>', () => {
		currentSlug = undefined;
		currentDraftId = '9f1c';
		pageStore.pages = [
			{ id: 'topic-x--about', title: 'About vector control', type: 'About us', sections: [] }
		];
		pagesStore.set([row('topic-x--about', 'needs-review'), draftRow('9f1c')]);
		draftsStore.set([{ id: '9f1c', path: 'draft:9f1c', title: 'Rat bait stations' } as never]);
		render(ReviewQueue);
		const draftLink = screen.getByRole('link', { name: /Rat bait stations/ });
		const corpusLink = screen.getByRole('link', { name: /About vector control/ });
		expect(draftLink.getAttribute('aria-current')).toBe('page');
		expect(corpusLink.getAttribute('aria-current')).toBeNull();
	});
});

describe('nextUndecidedPath', () => {
	const row = (path: string, status: ReviewPage['status']): ReviewPage => ({
		id: `id-${path}`,
		review_id: 'r1',
		path,
		status,
		manager_notes: null,
		page_checks: null
	});

	it('names the next undecided row after the current one, skipping decided rows', () => {
		const pages = [row('a', 'needs-review'), row('b', 'approved'), row('c', 'needs-review')];
		expect(nextUndecidedPath(pages, 'a')).toBe('c');
	});

	it('still means "the row after" once the current page has been decided', () => {
		// Deciding `b` moves it out of the needs-review group, but the store keeps
		// its position, so "next" is still `c` rather than jumping back to `a`.
		const pages = [row('a', 'needs-review'), row('b', 'revise'), row('c', 'needs-review')];
		expect(nextUndecidedPath(pages, 'b')).toBe('c');
	});

	it('wraps round to the start of the queue', () => {
		const pages = [row('a', 'needs-review'), row('b', 'needs-review')];
		expect(nextUndecidedPath(pages, 'b')).toBe('a');
	});

	it('never names the current page, and is undefined when nothing else is left', () => {
		expect(
			nextUndecidedPath([row('a', 'needs-review'), row('b', 'approved')], 'a')
		).toBeUndefined();
		expect(nextUndecidedPath([], 'a')).toBeUndefined();
	});

	it('starts from the top when the current page is not in the review', () => {
		const pages = [row('a', 'approved'), row('b', 'needs-review')];
		expect(nextUndecidedPath(pages, 'not-loaded')).toBe('b');
	});
});

// Dragging itself needs a real browser (`tests/queueDragDrop.e2e.ts`). These
// pin what the queue draws for a saved order, and what it offers around one.
describe('ReviewQueue reordering', () => {
	const pathsIn = (heading: string) =>
		[
			...(screen
				.getByText(heading)
				.closest('section')
				?.querySelectorAll<HTMLAnchorElement>('a[href]') ?? [])
		].map((a) => a.getAttribute('href')?.split('/').pop());

	beforeEach(() => {
		currentSlug = 'report-mold';
		currentDraftId = undefined;
		editsStore.set([]);
		pageStore.queueSectionOrder = null;
		pageStore.pages = [
			{ id: 'report-rats-or-mice', title: 'Report rats', type: 'Transaction', sections: [] },
			{ id: 'report-mold', title: 'Report mold', type: 'Transaction', sections: [] },
			{ id: 'rat-free-blocks', title: 'Rat-free blocks', type: 'Campaign', sections: [] }
		];
		pagesStore.set([
			row('report-rats-or-mice', 'needs-review'),
			row('report-mold', 'needs-review'),
			row('rat-free-blocks', 'needs-review')
		]);
	});

	it('draws the saved order, a moved page under its new heading', () => {
		pageStore.queueSectionOrder = {
			report: ['report-mold'],
			prevention: ['report-rats-or-mice', 'rat-free-blocks']
		};
		render(ReviewQueue);
		expect(pathsIn('Report a problem')).toEqual(['report-mold']);
		expect(pathsIn('Pests and prevention')).toEqual(['report-rats-or-mice', 'rat-free-blocks']);
	});

	it('offers Reset order only once there is an order to reset, and resetting restores the default', async () => {
		render(ReviewQueue);
		expect(screen.queryByRole('button', { name: 'Reset order' })).toBeNull();

		pageStore.setQueueSectionOrder({ report: ['report-mold', 'report-rats-or-mice'] });
		await fireEvent.click(await screen.findByRole('button', { name: 'Reset order' }));
		expect(pageStore.queueSectionOrder).toBeNull();
		expect(pathsIn('Report a problem')).toEqual(['report-rats-or-mice', 'report-mold']);
		localStorage.clear();
	});

	it('names each grip and says how to move it from the keyboard, and drops the grips while filtered', async () => {
		const { container } = render(ReviewQueue);
		expect(container.querySelectorAll('.queue-drag-handle')).toHaveLength(3);
		// The grip is the keyboard control, so it carries the name and the help.
		const grip = screen.getByRole('button', { name: 'Move “Report rats”' });
		expect(grip.classList.contains('queue-drag-handle')).toBe(true);
		expect(grip.getAttribute('aria-describedby')).toBe('queue-reorder-help');
		expect(document.getElementById('queue-reorder-help')?.textContent).toMatch(/Press Space/);

		const box = screen.getByRole('searchbox', { name: 'Filter pages' });
		await fireEvent.input(box, { target: { value: 'mold' } });
		expect(container.querySelectorAll('.queue-drag-handle')).toHaveLength(0);
	});

	it('shows no empty "drop here" sections when nothing is being dragged', () => {
		render(ReviewQueue);
		expect(screen.queryByText('Drop a page here')).toBeNull();
		expect(screen.queryByText('About HHVC')).toBeNull();
	});

	it('shows filtered count and returns focus when Clear filters is clicked', async () => {
		render(ReviewQueue);
		const box = screen.getByRole('searchbox', { name: 'Filter pages' }) as HTMLInputElement;
		await fireEvent.input(box, { target: { value: 'mold' } });
		expect(screen.getByText('1 of 3')).toBeTruthy();

		await fireEvent.input(box, { target: { value: 'zzzz-no-match' } });
		expect(screen.getByText('0 of 3')).toBeTruthy();

		const clearBtn = screen.getByRole('button', { name: 'Clear filters' });
		await fireEvent.click(clearBtn);

		expect(box.value).toBe('');
		expect(document.activeElement).toBe(box);
		expect(screen.queryByText(/of 3$/)).toBeNull();
	});
});
