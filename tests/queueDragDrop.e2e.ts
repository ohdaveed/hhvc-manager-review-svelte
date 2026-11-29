import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';

const AXE_RULES = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

test.describe('ReviewQueue drag-and-drop', () => {
	test('reorders within a section, moves across sections, updates Prev/Next, persists, and resets', async ({
		page
	}) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto('/review/report-rats-or-mice');
		await page.waitForLoadState('networkidle');

		await page.getByTestId('open-queue').click();
		const rail = page.locator('#reviewQueueRail');
		await expect(rail).toBeVisible();

		const { violations } = await new AxeBuilder({ page }).withTags(AXE_RULES).analyze();
		expect(
			violations,
			violations.map((v) => `${v.id} (${v.impact}) x${v.nodes.length}: ${v.help}`).join('\n')
		).toEqual([]);

		const reportSection = rail.locator('section', { hasText: 'Report a problem' });
		const inspectionsSection = rail.locator('section', { hasText: 'Inspections and violations' });

		// 1. Same-section reorder: drag the 1st row below the 2nd row.
		const firstHref = await reportSection.locator('li').nth(0).locator('a').getAttribute('href');
		const secondHref = await reportSection.locator('li').nth(1).locator('a').getAttribute('href');
		expect(firstHref).toBeTruthy();
		expect(secondHref).toBeTruthy();

		const firstHandle = reportSection.locator('li').nth(0).locator('.queue-drag-handle');
		const secondRow = reportSection.locator('li').nth(1);
		const secondBox = await secondRow.boundingBox();
		expect(secondBox).toBeTruthy();

		await firstHandle.dragTo(secondRow, {
			targetPosition: { x: 40, y: Math.max(4, Math.floor(secondBox!.height - 4)) }
		});

		await expect(reportSection.locator('li').nth(0).locator('a')).toHaveAttribute(
			'href',
			secondHref!
		);
		await expect(reportSection.locator('li').nth(1).locator('a')).toHaveAttribute(
			'href',
			firstHref!
		);

		// Toolbar Prev/Next reflects the reordered queue (now 2nd item's previous is 2nd-originally).
		await expect(page.getByTestId('prev-page')).toHaveAttribute('href', secondHref!);

		// 2. Cross-section move: drag the last row of Report a problem onto the first row of Inspections.
		const movedHref = await reportSection.locator('li').last().locator('a').getAttribute('href');
		expect(movedHref).toBeTruthy();

		const lastHandle = reportSection.locator('li').last().locator('.queue-drag-handle');
		const targetRow = inspectionsSection.locator('li').first();
		await targetRow.scrollIntoViewIfNeeded();
		await lastHandle.scrollIntoViewIfNeeded();

		await lastHandle.dragTo(targetRow, { targetPosition: { x: 40, y: 4 } });

		await expect(inspectionsSection.locator(`a[href="${movedHref}"]`)).toBeVisible();
		await expect(reportSection.locator(`a[href="${movedHref}"]`)).toHaveCount(0);
		await expect(rail.getByRole('button', { name: 'Reset order' })).toBeVisible();

		// 3. Filtering disables drag handles without losing the custom order.
		const filterBox = rail.getByRole('searchbox', { name: 'Filter pages' });
		await filterBox.fill('mold');
		await expect(rail.locator('.queue-drag-handle')).toHaveCount(0);
		await filterBox.fill('');
		await expect(inspectionsSection.locator(`a[href="${movedHref}"]`)).toBeVisible();

		// 4. Clicking a link still navigates normally.
		await inspectionsSection.locator(`a[href="${movedHref}"]`).click();
		await expect(page).toHaveURL(new RegExp(`${movedHref}$`));

		// 5. Persists across full reload.
		await page.reload();
		await page.waitForLoadState('networkidle');
		await expect(inspectionsSection.locator(`a[href="${movedHref}"]`)).toBeVisible();
		await expect(reportSection.locator(`a[href="${movedHref}"]`)).toHaveCount(0);

		// 6. Reset order restores the original themed placement.
		await rail.getByRole('button', { name: 'Reset order' }).click();
		await expect(reportSection.locator(`a[href="${movedHref}"]`)).toBeVisible();
		await expect(inspectionsSection.locator(`a[href="${movedHref}"]`)).toHaveCount(0);
		await expect(rail.getByRole('button', { name: 'Reset order' })).toHaveCount(0);
	});

	test('supports keyboard reordering in the browser', async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto('/review/report-rats-or-mice');
		await page.waitForLoadState('networkidle');

		await page.getByTestId('open-queue').click();
		const rail = page.locator('#reviewQueueRail');
		const reportSection = rail.locator('section', { hasText: 'Report a problem' });

		const firstHref = await reportSection.locator('li').nth(0).locator('a').getAttribute('href');
		const secondHref = await reportSection.locator('li').nth(1).locator('a').getAttribute('href');

		const firstItem = reportSection.locator('li').nth(0);
		await firstItem.focus();
		await page.keyboard.press('Space');
		await page.keyboard.press('ArrowDown');
		await page.keyboard.press('Space');

		await expect(reportSection.locator('li').nth(0).locator('a')).toHaveAttribute(
			'href',
			secondHref!
		);
		await expect(reportSection.locator('li').nth(1).locator('a')).toHaveAttribute(
			'href',
			firstHref!
		);
		await expect(rail.getByRole('button', { name: 'Reset order' })).toBeVisible();
	});
});
