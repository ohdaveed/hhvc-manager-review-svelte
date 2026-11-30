/**
 * Present, in the real renderer: the page as SF.gov shows it.
 *
 * `presentMode.test.ts` pins what renders; this checks what a reviewer gets
 * when they press Present -- no edit targets, the accordion opening on a click
 * and on the keyboard, no WCAG 2.1 AA violation in the mockup with it open (new
 * markup: `<details>`, a `<summary>` holding an `<h2>`, anchors where there
 * were buttons), an external link set to open a new tab, an internal link
 * actually navigating, and leaving Present making the copy editable again.
 *
 * One test, one page load, on purpose: each `gotoSignedIn` is a full signed-in
 * render, and the steps share it.
 *
 * Screenshots go to `PRESENT_SHOTS` when it is set, so a person can look at
 * them; they assert nothing.
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';
import { gotoSignedIn } from './signedIn';

const RULES = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const SHOTS = process.env.PRESENT_SHOTS;

test('Present shows the page as SF.gov would: accordions and links work', async ({ page }) => {
	await gotoSignedIn(page, '/review/report-bed-bugs');
	const toggle = page.getByTestId('present-toggle');
	await toggle.click();
	await expect(toggle).toHaveAttribute('aria-pressed', 'true');
	await expect(page.locator('#mockPage button.edit-target')).toHaveCount(0);

	// The accordion: closed, open on click, closed again, open on Enter.
	const details = page.locator('#mockPage [data-component="supporting"] details').first();
	const summary = details.locator('summary');
	await expect(details).not.toHaveAttribute('open');
	if (SHOTS) await details.screenshot({ path: `${SHOTS}/present-closed.png` });
	await summary.click();
	await expect(details).toHaveAttribute('open');
	await summary.click();
	await expect(details).not.toHaveAttribute('open');
	await summary.focus();
	await page.keyboard.press('Enter');
	await expect(details).toHaveAttribute('open');
	if (SHOTS) await details.screenshot({ path: `${SHOTS}/present-open.png` });

	const results = await new AxeBuilder({ page }).include('#mockPage').withTags(RULES).analyze();
	expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);

	// External: off-site, new tab. Not clicked -- the test must not leave the app.
	const external = page.locator('#mockPage a', { hasText: 'Health Code' }).first();
	await expect(external).toHaveAttribute('href', /^https:\/\/codelibrary\.amlegal\.com\//);
	await expect(external).toHaveAttribute('target', '_blank');
	await expect(external).toHaveAttribute('rel', /noopener/);

	// Internal: opens that page's review.
	await details.locator('a', { hasText: 'Bed bugs: prevent them' }).click();
	await expect(page).toHaveURL(
		/\/review\/information-bed-bugs-prevent-find-and-prepare-for-treatment$/
	);

	// Leaving Present makes the copy editable and the accordion open chrome again.
	await toggle.click();
	await expect(page.locator('#mockPage button.edit-target').first()).toBeVisible();
	await expect(page.locator('#mockPage details')).toHaveCount(0);
});
