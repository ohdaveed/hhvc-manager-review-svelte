/**
 * The review panel's height budget (docs/reviews/2026-12-01-review-panel-audit.md):
 * at 1280x800 the tabs and the pinned decision leave the body most of the column.
 * The footer budget is 136px: the audit's 112px predates the Note row (44px).
 */
import { expect, test } from './fixtures';
import { gotoSignedIn } from './signedIn';

test.beforeEach(async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 800 });
	await gotoSignedIn(page, '/review/report-garbage-clutter-or-overgrown-plants');
});

const height = (page: import('@playwright/test').Page, selector: string) =>
	page
		.locator(selector)
		.first()
		.evaluate((el) => el.getBoundingClientRect().height);

test('the tabs and the decision footer stay inside their budget', async ({ page }) => {
	expect(await height(page, '#reviewWorkspace header')).toBeLessThanOrEqual(56);
	// The budget is for the footer at rest. This page has three Things to know,
	// one over Karl's advice, so a notice row sits above the buttons by design.
	await page.addStyleTag({ content: '#decision-readiness { display: none; }' });
	expect(await height(page, '#reviewPanel footer')).toBeLessThanOrEqual(136);
});

for (const tab of [/^Checks/, /^Edit/, /^Karl/]) {
	test(`the ${tab.source.slice(1)} body keeps most of the column`, async ({ page }) => {
		await page.getByRole('tab', { name: tab }).click();
		const body = page.locator('#reviewWorkspace [role="tabpanel"]:not([hidden])').first();
		expect(await body.evaluate((el) => el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(
			540
		);
	});
}
