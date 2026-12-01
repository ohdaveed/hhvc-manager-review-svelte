import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';
import { gotoSignedIn } from './signedIn';

async function gotoReady(page: Page, path: string) {
	await page.goto(path);
	await page.locator('figure.mockup-frame[data-measured="true"]').waitFor({ state: 'visible' });
}

/**
 * The workspace header band: the way back to `/`, previous / next in queue
 * order, and the decision kept on screen when the panel is not.
 *
 * Signed out -- most of these -- `pagesStore` is empty and the queue lists the
 * corpus, so previous / next step through corpus order. That is a real state of
 * the app (anonymous browsing is supported on purpose) and keeps the navigation
 * specs independent of Supabase. The decision specs need a review row, so they
 * run signed in through the stub.
 */
const FIRST = '/review/report-garbage-clutter-or-overgrown-plants';

test('keeps the way back to the landing page in the toolbar while the queue is open', async ({
	page
}) => {
	await gotoReady(page, FIRST);
	await page.getByRole('button', { name: /^Queue/ }).click();
	await expect(
		page.locator('#reviewQueueRail').getByRole('heading', { name: 'Pages' })
	).toBeVisible();
	// One place for it: the toolbar, whether or not the queue is open.
	await expect(page.locator('#reviewQueueRail').getByTestId('all-pages-link')).toHaveCount(0);
	const home = page.getByTestId('all-pages-link-toolbar');
	await expect(home).toBeVisible();
	await home.click();
	await page.waitForURL((url) => url.pathname === '/');
});

test('steps to the next page and back in queue order', async ({ page }) => {
	await page.goto(FIRST);

	// The first page has nothing before it: an inert placeholder, not a link.
	await expect(page.getByTestId('prev-page')).toHaveCount(0);
	const next = page.getByTestId('next-page');
	await expect(next).toHaveAttribute('aria-label', /^Next page: .+/);
	await next.click();
	await page.waitForURL((url) => url.pathname !== new URL(FIRST, url).pathname);

	// One step on, previous leads straight back.
	const prev = page.getByTestId('prev-page');
	await expect(prev).toHaveJSProperty('href', new URL(FIRST, page.url()).href);
	await prev.click();
	await page.waitForURL(`**${FIRST}`);
});

test('names the page in the toolbar, with the slug as its tooltip', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto(FIRST);
	const title = page.getByTestId('toolbar-title');
	await expect(title).toHaveText('Report garbage, clutter, or overgrown plants');
	await expect(title).toHaveAttribute('title', /report-garbage-clutter-or-overgrown-plants/);
});

// The decision is pinned under the review panel, so the toolbar repeats it
// only while that panel is folded away: on screen once, never twice.
test('shows the decision in the toolbar only while the panel is collapsed', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await gotoSignedIn(page, FIRST);

	await expect(page.getByTestId('toolbar-status')).toHaveCount(0);
	await page.getByRole('button', { name: 'Collapse review panel' }).click();
	await expect(page.getByTestId('toolbar-status')).toHaveText('Undecided');
	// The collapsed rail no longer repeats it as a dot.
	await expect(page.getByRole('img', { name: 'Decision: Undecided' })).toHaveCount(0);
});

test('carries the decision on the phone Review button', async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 812 });
	await gotoSignedIn(page, FIRST);
	await expect(page.getByRole('button', { name: 'Review (Undecided)' })).toBeVisible();
});

// When the queue grouped by status, a decision moved the row to another group
// and Next followed it, so approving a page sent Next to the next APPROVED page
// (or greyed it out at the end of the queue). The round trip is the point: Next
// goes on to the row below in the sidebar's themed order, and Prev comes back.
test('keeps stepping from where the reviewer was after a decision', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await gotoSignedIn(page, FIRST);

	const next = page.getByTestId('next-page');
	const before = await next.getAttribute('href');
	expect(before).toContain('step-by-step-report-a-pest-problem');

	await page.getByRole('radio', { name: 'Approved' }).click();
	await expect(page.getByRole('radio', { name: 'Approved' })).toHaveAttribute(
		'aria-checked',
		'true'
	);
	await expect(next).toHaveAttribute('href', before!);

	await next.click();
	await page.waitForURL('**/step-by-step-report-a-pest-problem');
	await expect(page.getByTestId('prev-page')).toHaveJSProperty(
		'href',
		new URL(FIRST, page.url()).href
	);
});

// One home, whatever the rails are doing: they used to be in the queue's
// footer while it was open and in this menu while it was not.
test('offers the site map, the export and sign out in the More menu', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await gotoSignedIn(page, FIRST);

	await expect(page.getByTestId('export-review-data')).toBeHidden();
	await page.getByTestId('toolbar-more').click();
	const menu = page.locator('#toolbarMore');
	await expect(menu.getByRole('button', { name: 'Export review data' })).toBeVisible();
	await expect(menu.getByRole('button', { name: 'Sign out' })).toBeVisible();

	await menu.getByRole('button', { name: 'Site map' }).click();
	await expect(menu).toBeHidden();
	await expect(page.getByRole('heading', { name: 'Site map' })).toBeVisible();
});

test('keeps the More menu once the queue is open, and export stays out of the rail', async ({
	page
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await gotoReady(page, FIRST);
	await page.getByTestId('open-queue').click();
	await expect(page.locator('.queue-rail')).toBeVisible();
	await expect(page.getByTestId('toolbar-more')).toBeVisible();
	await expect(page.locator('.queue-rail').getByTestId('export-review-data')).toHaveCount(0);
});

test('the rail toggles match the toolbar buttons at 40px', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await gotoReady(page, FIRST);
	await page.getByTestId('open-queue').click();
	const box = await page
		.locator('#reviewQueueRail')
		.getByRole('button', { name: 'Collapse queue' })
		.boundingBox();
	expect(box?.width).toBe(40);
	expect(box?.height).toBe(40);
});

test('keeps a visible way back to the landing page with the queue open on a narrow window', async ({
	page
}) => {
	// The toolbar is narrowest here: a 1100px window less the open queue.
	await page.setViewportSize({ width: 1100, height: 800 });
	await gotoReady(page, FIRST);
	await page.getByTestId('open-queue').click();
	await expect(
		page.locator('#reviewQueueRail').getByRole('heading', { name: 'Pages' })
	).toBeVisible();
	await expect(page.getByTestId('all-pages-link-toolbar')).toBeVisible();
});

test('a pressed filter chip looks different from an unpressed one', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await gotoReady(page, FIRST);
	await page.getByTestId('open-queue').click();
	const chip = page.locator('#reviewQueueRail').getByRole('button', { name: 'Proposed' });
	// At rest: no hover and no focus, so only the pressed state can differ.
	const look = async () => {
		await page.mouse.move(900, 600);
		await chip.evaluate((el) => (el as HTMLElement).blur());
		return chip.evaluate((el) => {
			const s = getComputedStyle(el);
			return `${s.borderColor}|${s.color}|${s.fontWeight}`;
		});
	};
	const off = await look();
	await chip.click();
	await expect(chip).toHaveAttribute('aria-pressed', 'true');
	// Not the background alone: border, text colour or weight must change too.
	expect(await look()).not.toBe(off);
});

test('opens the preview-width menu beside its button even before the page has hydrated', async ({
	page
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	// Hold the app's scripts back, so the server-rendered button is clickable
	// while Svelte has not attached anything to it yet.
	await page.route('**/_app/immutable/**', async (route) => {
		await new Promise((r) => setTimeout(r, 1500));
		await route.continue();
	});
	await page.goto(FIRST, { waitUntil: 'commit' });
	const button = page.locator('#previewWidthButton');
	await button.click();
	const menu = page.locator('#previewWidthMenu');
	await expect(menu).toBeVisible();
	const b = await button.boundingBox();
	const m = await menu.boundingBox();
	expect(Math.abs((m?.x ?? 0) - (b?.x ?? 0))).toBeLessThan(300);
	expect(Math.abs((m?.y ?? 0) - ((b?.y ?? 0) + (b?.height ?? 0)))).toBeLessThan(40);
});

test('opens the More menu under its button even before the page has hydrated', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.route('**/_app/immutable/**', async (route) => {
		await new Promise((r) => setTimeout(r, 1500));
		await route.continue();
	});
	await page.goto(FIRST, { waitUntil: 'commit' });
	const button = page.getByTestId('toolbar-more');
	await button.click();
	const menu = page.locator('#toolbarMore');
	await expect(menu).toBeVisible();
	const b = await button.boundingBox();
	const m = await menu.boundingBox();
	// Right-aligned to the button, just below it.
	expect(Math.abs((m?.x ?? 0) + (m?.width ?? 0) - ((b?.x ?? 0) + (b?.width ?? 0)))).toBeLessThan(
		40
	);
	expect(Math.abs((m?.y ?? 0) - ((b?.y ?? 0) + (b?.height ?? 0)))).toBeLessThan(40);
});
