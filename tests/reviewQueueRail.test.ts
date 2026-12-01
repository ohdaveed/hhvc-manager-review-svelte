/**
 * @vitest-environment jsdom
 *
 * The rail around the queue: its header and its footer. Docked, the header
 * names the rail ("Pages") and leaves "All pages" to the toolbar; as a sheet,
 * which covers the toolbar, it carries "All pages" itself. "Propose a page"
 * sits in a footer below the queue and is not offered signed out.
 *
 * Mocks as in `reviewQueue.test.ts`: `#lib/supabase` calls `createClient` at
 * module scope, and `$app/state` supplies the route.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/svelte';
import ReviewQueueRail from '../src/lib/components/workspace/ReviewQueueRail.svelte';
import { sessionStore } from '../src/lib/stores/session.svelte.js';

vi.mock('#lib/supabase.ts', () => ({
	ensureDevSession: async () => {},
	supabase: {
		auth: {
			getSession: async () => ({ data: { session: null } }),
			onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } })
		},
		from: () => ({}),
		channel: () => ({ on: () => ({ subscribe: () => ({}) }) })
	}
}));

vi.mock('$app/state', () => ({ page: { params: { slug: 'topic-x--about' } } }));

// The rail's ScrollArea (bits-ui) observes its size; jsdom has no
// ResizeObserver, and nothing here depends on what it would report.
vi.stubGlobal(
	'ResizeObserver',
	class {
		observe() {}
		unobserve() {}
		disconnect() {}
	}
);

const props = (over: { isSheetOpen?: boolean } = {}) => ({
	queueCollapsed: false,
	isSheetOpen: false,
	isInert: false,
	queueLoad: 'ready' as const,
	onRetry: vi.fn(),
	onCollapseOrClose: vi.fn(),
	...over
});

describe('ReviewQueueRail', () => {
	afterEach(() => {
		sessionStore.signedIn = undefined;
	});

	it('puts Propose a page in a footer below the queue', () => {
		sessionStore.signedIn = true;
		render(ReviewQueueRail, props());
		const link = screen.getByTestId('propose-page-link');
		const queue = screen.getByRole('navigation', { name: 'Pages in this review' });
		expect(queue.compareDocumentPosition(link) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
	});

	it('does not offer Propose a page when signed out', () => {
		sessionStore.signedIn = false;
		render(ReviewQueueRail, props());
		expect(screen.queryByTestId('propose-page-link')).toBeNull();
	});

	it('docked, names the rail and leaves All pages to the toolbar', () => {
		render(ReviewQueueRail, props());
		expect(screen.getByRole('heading', { level: 2, name: 'Pages' })).toBeTruthy();
		expect(screen.queryByTestId('all-pages-link')).toBeNull();
	});

	it('as a sheet over the toolbar, carries All pages itself', () => {
		render(ReviewQueueRail, props({ isSheetOpen: true }));
		expect(screen.getByTestId('all-pages-link').getAttribute('href')).toBe('/');
		expect(screen.queryByRole('heading', { level: 2, name: 'Pages' })).toBeNull();
	});
});
