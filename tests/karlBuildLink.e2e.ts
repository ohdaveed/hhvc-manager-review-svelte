import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';
import { gotoSignedIn } from './signedIn';

/**
 * Load a review page and wait for hydration before clicking the Mode switch.
 */
async function gotoReady(page: Page, path: string) {
	await page.goto(path);
	await page.locator('figure.mockup-frame[data-measured="true"]').waitFor({ state: 'visible' });
}

/**
 * `?view=build` opens a review page in Build in Karl, and the URL follows the
 * view both ways. Legacy `?view=walkthrough` links also open Build in Karl and
 * normalize to `?view=build`.
 */
const PAGE = '/review/report-garbage-clutter-or-overgrown-plants';

test('the deep link opens Build in Karl, and Review takes the parameter away', async ({ page }) => {
	await page.goto(`${PAGE}?view=build`);
	await expect(page.locator('.blueprint')).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Build in Karl', level: 2 })).toBeVisible();

	await page.getByRole('button', { name: 'Review', exact: true }).click();
	await expect(page.locator('.blueprint')).toHaveCount(0);
	await expect(page).toHaveURL(new RegExp(`${PAGE}$`));

	await page.reload();
	await page.locator('figure.mockup-frame[data-measured="true"]').waitFor({ state: 'visible' });
	await expect(page.getByRole('button', { name: 'Build in Karl' })).toBeVisible();
	await expect(page.locator('.blueprint')).toHaveCount(0);
});

test('legacy ?view=walkthrough opens Build in Karl and normalizes to ?view=build', async ({
	page
}) => {
	await page.goto(`${PAGE}?view=walkthrough`);
	await expect(page.locator('.blueprint')).toBeVisible();
	await expect(page).toHaveURL(new RegExp(`${PAGE}\\?view=build$`));
});

test('opening Build in Karl puts it in the URL, and a reload keeps it', async ({ page }) => {
	await gotoReady(page, PAGE);
	await page.getByRole('button', { name: 'Build in Karl' }).click();
	await expect(page.locator('.blueprint')).toBeVisible();
	await expect(page).toHaveURL(new RegExp(`${PAGE}\\?view=build$`));

	await page.reload();
	await expect(page.locator('.blueprint')).toBeVisible();
});

test('any other view value is ignored', async ({ page }) => {
	await gotoReady(page, `${PAGE}?view=nonsense`);
	await expect(page.getByRole('button', { name: 'Build in Karl' })).toBeVisible();
	await expect(page.locator('.blueprint')).toHaveCount(0);
});

test('the home page links an approved page straight into Build in Karl', async ({ page }) => {
	// `decidedFirst`: the default fixture has no approved pages to link.
	await gotoSignedIn(page, '/', { decidedFirst: true });
	const list = page.getByRole('region', { name: 'All pages' });
	const first = list.getByRole('link', { name: /^Karl build: / }).first();
	await expect(first).toBeVisible();
	await first.click();
	await expect(page).toHaveURL(/\/review\/.+\?view=build$/);
	await expect(page.locator('.blueprint')).toBeVisible();
});
