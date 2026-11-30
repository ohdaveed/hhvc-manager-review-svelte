/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import { tick } from 'svelte';

// What `loadDrafts`' query answers, set per test.
let draftRows: { data: unknown; error: unknown } = { data: [], error: null };
vi.mock('#lib/supabase.ts', () => ({
	// `Page` reaches `reviewState` and the session store, which import these at
	// module scope; nothing here calls them.
	ensureDevSession: async () => {},
	supabase: {
		auth: {
			getSession: async () => ({ data: { session: null } }),
			onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } })
		},
		from: () => ({ select: () => ({ eq: async () => draftRows }) })
	}
}));
vi.mock('#lib/ai/generate.ts', () => ({ requestGeneration: vi.fn() }));

const { default: DraftRoute } = await import('../src/routes/review/draft/[id]/+page.svelte');
const { draftsLoaded, draftsStore, loadDrafts } = await import('../src/lib/stores/draftPages');
type DraftPage = import('../src/lib/stores/draftPages').DraftPage;

const ID = '9f1c2b3a-0000-4000-8000-000000000000';
const drafting: DraftPage = {
	id: ID,
	path: `draft:${ID}`,
	title: 'Rat bait',
	description: 'A page about rat bait stations',
	state: 'drafting',
	content: null,
	valid: null,
	issues: null,
	model: null,
	created_by: null,
	created_at: new Date().toISOString(),
	updated_at: new Date().toISOString()
};

const renderRoute = () => render(DraftRoute, { data: { id: ID } } as never);

beforeEach(() => {
	draftsStore.set([]);
	draftsLoaded.set(false);
	draftRows = { data: [], error: null };
});

afterEach(() => {
	vi.restoreAllMocks();
});

describe('/review/draft/[id] page', () => {
	it('says only "Loading draft…" while the drafts have not loaded', () => {
		renderRoute();
		expect(screen.getByText('Loading draft…')).toBeTruthy();
		expect(screen.queryByText(/doesn’t exist/)).toBeNull();
	});

	it('says the draft is gone, with a way back, once the drafts loaded without it', async () => {
		renderRoute();
		await loadDrafts('review-1');
		await tick();
		expect(screen.queryByText('Loading draft…')).toBeNull();
		expect(screen.getByText(/This draft doesn’t exist or was deleted\./)).toBeTruthy();
		const back = screen.getByRole('link', { name: 'Go back to All pages' });
		expect(back.getAttribute('href')).toBe('/');
	});

	it('shows the banner, not the not-found line, when the loaded drafts include it', async () => {
		draftRows = { data: [drafting], error: null };
		renderRoute();
		await loadDrafts('review-1');
		await tick();
		expect(screen.getByRole('complementary', { name: 'AI draft' })).toBeTruthy();
		expect(screen.getByRole('heading', { level: 1, name: 'Rat bait' })).toBeTruthy();
		expect(screen.queryByText(/doesn’t exist/)).toBeNull();
		expect(screen.queryByText('Loading draft…')).toBeNull();
	});

	it('does not call a draft missing when the drafts fetch failed', async () => {
		vi.spyOn(console, 'error').mockImplementation(() => {});
		draftRows = { data: null, error: { message: 'boom' } };
		renderRoute();
		await loadDrafts('review-1');
		await tick();
		expect(screen.getByText('Loading draft…')).toBeTruthy();
		expect(screen.queryByText(/doesn’t exist/)).toBeNull();
	});
});
