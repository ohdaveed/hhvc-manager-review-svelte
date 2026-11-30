/**
 * `ReviewLoad` and `WalkthroughDeepLink` -- the two per-mount pieces the
 * review layout (and, for the load, the landing page) make in their script.
 * The rules have their own tests beside them in `src/lib/review/`; these pin
 * the wiring: `loadReview` is what gets called, once, and the state the pages
 * read follows it.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const loadReview = vi.fn<() => Promise<() => void>>();
vi.mock('#lib/stores/reviewState.ts', () => ({ loadReview: () => loadReview() }));

const { ReviewLoad } = await import('#lib/review/reviewLoad.svelte.ts');
const { WalkthroughDeepLink } = await import('#lib/review/walkthroughDeepLink.svelte.ts');

const settle = () => new Promise((r) => setTimeout(r, 0));

describe('ReviewLoad', () => {
	let warn: ReturnType<typeof vi.spyOn>;
	beforeEach(() => {
		loadReview.mockReset();
		warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
	});
	afterEach(() => {
		warn.mockRestore();
	});

	it('reads loading before it is started, then ready, and hands back the teardown', async () => {
		const cleanup = vi.fn();
		loadReview.mockResolvedValue(cleanup);
		const load = new ReviewLoad('Test page: could not load:');
		expect(load.state).toBe('loading');
		expect(loadReview).not.toHaveBeenCalled();

		const teardown = load.start();
		expect(load.state).toBe('loading');
		await settle();
		expect(load.state).toBe('ready');
		expect(loadReview).toHaveBeenCalledTimes(1);

		teardown();
		expect(cleanup).toHaveBeenCalledTimes(1);
		expect(warn).not.toHaveBeenCalled();
	});

	it('loads once however often a page starts it', async () => {
		loadReview.mockResolvedValue(() => {});
		const load = new ReviewLoad('Test page: could not load:');
		load.start();
		load.start();
		await settle();
		load.start();
		await load.retry();
		expect(loadReview).toHaveBeenCalledTimes(1);
	});

	it('warns with the page’s own line on a failure, and retries only when asked', async () => {
		const boom = new Error('query failed');
		loadReview.mockRejectedValueOnce(boom).mockResolvedValueOnce(() => {});
		const load = new ReviewLoad('Test page: could not load:');
		load.start();
		await settle();
		expect(load.state).toBe('failed');
		expect(warn).toHaveBeenCalledWith('Test page: could not load:', boom);
		expect(loadReview).toHaveBeenCalledTimes(1);

		const retried = load.retry();
		expect(load.state).toBe('retrying');
		await retried;
		expect(load.state).toBe('ready');
		expect(loadReview).toHaveBeenCalledTimes(2);
	});

	it('releases a load that resolves after the page is gone, without changing state', async () => {
		const cleanup = vi.fn();
		let resolve: (fn: () => void) => void = () => {};
		loadReview.mockReturnValue(new Promise((r) => (resolve = r)));
		const load = new ReviewLoad('Test page: could not load:');
		load.start();
		load.teardown();
		resolve(cleanup);
		await settle();
		expect(cleanup).toHaveBeenCalledTimes(1);
		expect(load.state).toBe('loading');
	});
});

describe('WalkthroughDeepLink', () => {
	it('opens once, after the layout has armed it and the page exists', () => {
		const link = new WalkthroughDeepLink();
		link.navigated(true);
		expect(link.takeOpen(true)).toBe(false);
		link.arm();
		expect(link.takeOpen(false)).toBe(false);
		expect(link.takeOpen(true)).toBe(true);
		expect(link.takeOpen(true)).toBe(false);
	});

	it('lets the URL be corrected only after the first navigation', () => {
		const link = new WalkthroughDeepLink();
		expect(link.urlIsStale(true, false)).toBe(false);
		link.navigated(false);
		expect(link.urlIsStale(true, false)).toBe(true);
		expect(link.urlIsStale(false, false)).toBe(false);
	});
});
