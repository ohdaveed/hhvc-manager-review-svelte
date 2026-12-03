/**
 * The workspace's keyboard shortcuts and the toolbar's Queue button, in the
 * real renderer and signed in through the stub.
 *
 * A key here records a review decision, so the tests that matter most are the
 * ones where it must NOT: while typing, on another tab, and switched off.
 */
import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';
import { gotoSignedIn } from './signedIn';

// Undecided in the stub, and first in its section, so there is a next page.
const PAGE = '/review/report-garbage-clutter-or-overgrown-plants';

// Scoped to the pinned decision: the panel's tabs are not radios, but keep the scope.
const chosen = (page: Page) =>
	page.locator('#reviewPanel footer [role="radio"][aria-checked="true"]');
/** The decision as the panel shows it: Undecided presses none of the three. */
const expectDecision = async (page: Page, label: string) =>
	label === 'Undecided'
		? expect(chosen(page)).toHaveCount(0)
		: expect(chosen(page)).toHaveAccessibleName(label);
const shortcutsSwitch = (page: Page) => page.getByRole('checkbox', { name: /^Keyboard shortcuts/ });
/** Put focus on the page itself, where a reviewer's keys land after a click. */
const blur = (page: Page) =>
	page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());

test.beforeEach(async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await gotoSignedIn(page, PAGE);
	await expectDecision(page, 'Undecided');
	await blur(page);
});

test('Shift+A, R, B and U record the decision, shown in the panel', async ({ page }) => {
	for (const [key, label] of [
		['Shift+A', 'Approved'],
		['Shift+R', 'Needs revision'],
		['Shift+B', 'Blocked']
	] as const) {
		await page.keyboard.press(key);
		await expect(chosen(page)).toHaveAccessibleName(label);
	}

	// Undecided presses nothing: the control has three options, not four.
	await page.keyboard.press('Shift+U');
	await expect(chosen(page)).toHaveCount(0);
});

// A bare letter used to decide: one stray key while showing a page recorded
// "Blocked". Undo puts back what the decision replaced, not Undecided.
test('a bare letter decides nothing, and Undo restores the previous decision', async ({ page }) => {
	for (const k of ['a', 'r', 'b']) await page.keyboard.press(k);
	await expectDecision(page, 'Undecided');

	await page.keyboard.press('Shift+A');
	await expectDecision(page, 'Approved');
	await blur(page);
	await page.keyboard.press('Shift+B');
	await expectDecision(page, 'Blocked');

	await page.getByTestId('decision-undo').click();
	await expectDecision(page, 'Approved');
	// An undo is not itself undoable: no ping-pong.
	await expect(page.getByTestId('decision-undo')).toHaveCount(0);
});

test('typing, and keys meant for the browser, never record a decision', async ({ page }) => {
	await page.getByText('Note', { exact: true }).click();
	const notes = page.getByRole('textbox', { name: 'Notes' });
	await notes.click();
	await page.keyboard.type('a bar');
	await expect(notes).toHaveValue('a bar');
	await expectDecision(page, 'Undecided');

	await blur(page);
	await page.keyboard.press('Control+a');
	await expectDecision(page, 'Undecided');
});

// The decision is pinned under every tab, so it leaves the screen only when
// the panel's rail is collapsed.
test('the keys work only while the decision is on screen', async ({ page }) => {
	await page.getByRole('button', { name: 'Collapse review panel' }).click();
	await blur(page);
	await page.keyboard.press('Shift+A');
	// Collapsed, the toolbar carries the decision.
	await expect(page.getByTestId('toolbar-status')).toHaveText('Undecided');

	await page.getByRole('button', { name: 'Expand review panel' }).click();
	await blur(page);
	await page.keyboard.press('Shift+A');
	await expectDecision(page, 'Approved');
});

// The switch lives in the More menu, with every key listed under it.
test('the keys can be turned off, and stay off after a reload', async ({ page }) => {
	await page.getByTestId('toolbar-more').click();
	const keys = shortcutsSwitch(page);
	await expect(keys).toBeChecked();
	await keys.uncheck();
	await page.keyboard.press('Escape');
	await blur(page);
	for (const k of ['Shift+A', ']', 'k', 'e']) await page.keyboard.press(k);
	await expectDecision(page, 'Undecided');
	await expect(page).toHaveURL(new RegExp(`${PAGE}$`));
	await expect(page.getByTestId('mode-switch').locator('[aria-current="page"]')).toHaveText(
		'Review'
	);

	await page.reload();
	await page.getByTestId('toolbar-more').click();
	await expect(shortcutsSwitch(page)).not.toBeChecked();
});

test('K switches to Build in Karl and back, from the toolbar switch too', async ({ page }) => {
	const mode = page.getByRole('navigation', { name: 'Mode' });
	await page.keyboard.press('k');
	await expect(mode.locator('[aria-current="page"]')).toHaveText('Build in Karl');
	await blur(page);
	await page.keyboard.press('k');
	await expect(mode.locator('[aria-current="page"]')).toHaveText('Review');

	await mode.getByRole('button', { name: 'Build in Karl' }).click();
	await expect(mode.locator('[aria-current="page"]')).toHaveText('Build in Karl');
	await mode.getByRole('button', { name: 'Review' }).click();
	await expect(page.getByTestId('edit-with-ai')).toBeVisible();
});

test('O turns the Karl overlay on and off, as the toolbar toggle does', async ({ page }) => {
	const toggle = page.getByRole('button', { name: 'Karl overlay' });
	await expect(toggle).toHaveAttribute('aria-pressed', 'false');
	await page.keyboard.press('o');
	await expect(toggle).toHaveAttribute('aria-pressed', 'true');
	await expect(page.locator('#mockPage [data-karl-status]').first()).toBeAttached();
	await toggle.click();
	await expect(toggle).toHaveAttribute('aria-pressed', 'false');
});

test('E and Edit with AI open the Edit tab, ready for a selection', async ({ page }) => {
	await page.getByRole('tab', { name: 'Karl' }).click();
	await blur(page);
	await page.keyboard.press('e');
	await expect(page.getByRole('tab', { name: /^Edit/ })).toHaveAttribute('data-state', 'active');
	await expect(page.locator('#fields-empty')).toBeFocused();

	// From a folded panel too: the panel that mounts answers the request.
	await page.getByRole('button', { name: 'Collapse review panel' }).click();
	await page.locator('#mockPage button[data-rewrite-field="title"]').click();
	await page.getByTestId('edit-with-ai').click();
	await expect(page.getByRole('textbox', { name: 'Rewrite instruction' })).toBeFocused();
});

test('Ctrl+K opens the palette: a page by title, or a command', async ({ page }) => {
	await page.keyboard.press('Control+k');
	const box = page.getByRole('combobox', { name: 'Go to a page or command' });
	await expect(box).toBeFocused();
	await box.fill('build in karl');
	await page.keyboard.press('Enter');
	await expect(
		page.getByRole('navigation', { name: 'Mode' }).locator('[aria-current="page"]')
	).toHaveText('Build in Karl');

	await page.keyboard.press('Control+k');
	await box.fill('pest problem start');
	await page.keyboard.press('Enter');
	await page.waitForURL('**/report-a-pest-problem');
});

test('] opens the next undecided page', async ({ page }) => {
	// Undecided, the link to the next undecided page reads "Skip for now".
	const next = page.getByRole('link', { name: /^Skip for now:/ });
	const href = await next.getAttribute('href');
	expect(href).toBeTruthy();
	await page.keyboard.press(']');
	await expect(page).toHaveURL(new RegExp(`${href}$`));
});

test('the Queue button says how far the review is, and \\ opens and closes the queue', async ({
	page
}) => {
	// At 1440px the queue opens expanded; its toolbar button steps aside until collapsed.
	const queue = page.getByRole('button', { name: /^Queue/ });
	await expect(page.locator('nav[aria-label="Pages in this review"]')).toBeVisible();
	await expect(queue).toHaveCount(0);

	await blur(page);
	await page.keyboard.press('\\');
	await expect(page.locator('#reviewQueueRail')).toBeHidden();
	// The stub's four decided rows, over every page a reviewer can open.
	await expect(queue).toBeVisible();
	await expect(queue).toHaveAccessibleName(/^Queue 4 of \d+ decided$/);
	await expect(queue).toContainText(/4\/\d+/);

	await queue.click();
	await expect(page.locator('nav[aria-label="Pages in this review"]')).toBeVisible();
	await expect(queue).toHaveCount(0);

	await blur(page);
	await page.keyboard.press('\\');
	await expect(page.locator('#reviewQueueRail')).toBeHidden();
	await expect(queue).toBeVisible();
	await page.keyboard.press('\\');
	await expect(page.locator('nav[aria-label="Pages in this review"]')).toBeVisible();
});

test('a narrow toolbar keeps the Queue button as an icon, still named', async ({ page }) => {
	// 1100px leaves the bar 720px: measured, the labelled button wrapped it.
	await page.setViewportSize({ width: 1100, height: 800 });
	const queue = page.getByRole('button', { name: /^Queue/ });
	await expect(queue).toBeVisible();
	expect((await queue.boundingBox())!.width).toBeLessThan(40);
	const bar = await page.locator('nav.review-toolbar').boundingBox();
	expect(bar!.height).toBeLessThanOrEqual(48);
});
