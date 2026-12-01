/**
 * Reordering the review queue by dragging, in a real browser: pointer drags
 * within and across sections, the keyboard path, and -- the part a unit test
 * cannot see -- that previous/next follow the order on screen afterwards.
 *
 * Signed in through the fixture (`gotoSignedIn`), because only the signed-in
 * queue is the review's order. Its rows, by section: Report a problem has the
 * garbage page then the pest step-by-step; Inspections has the inspector
 * finder then the violation step-by-step; Records has one page.
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';
import { gotoSignedIn } from './signedIn';

const AXE_RULES = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const GARBAGE = 'report-garbage-clutter-or-overgrown-plants';
const PEST_STEPS = 'step-by-step-report-a-pest-problem';
const RECORDS = 'find-complaints-and-inspection-records';

test.describe('review queue drag and drop', () => {
	test.beforeEach(async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await gotoSignedIn(page, `/review/${GARBAGE}`, { rail: 'queue' });
	});

	const queue = (page: import('@playwright/test').Page) =>
		page.locator('nav[aria-label="Pages in this review"]');
	const section = (page: import('@playwright/test').Page, heading: string) =>
		queue(page).locator('section', { has: page.getByRole('heading', { name: heading }) });
	const slugs = async (page: import('@playwright/test').Page, heading: string) =>
		(await section(page, heading)
			.locator('a[href]')
			.evaluateAll((as) => as.map((a) => a.getAttribute('href')?.split('/').pop()))) as string[];

	test('reorders, moves across sections, keeps Prev/Next with it, persists, and resets', async ({
		page
	}) => {
		const { violations } = await new AxeBuilder({ page })
			.include('nav[aria-label="Pages in this review"]')
			.withTags(AXE_RULES)
			.analyze();
		expect(
			violations,
			violations.map((v) => `${v.id} (${v.impact}) x${v.nodes.length}: ${v.help}`).join('\n')
		).toEqual([]);

		expect(await slugs(page, 'Report a problem')).toEqual([GARBAGE, PEST_STEPS]);

		// 1. Within a section: the pest step-by-step dragged above the garbage page.
		const report = section(page, 'Report a problem');
		await report
			.locator('li', { has: page.locator(`a[href$="/${PEST_STEPS}"]`) })
			.locator('.queue-drag-handle')
			.dragTo(report.locator('li').first(), { targetPosition: { x: 40, y: 3 } });
		await expect.poll(() => slugs(page, 'Report a problem')).toEqual([PEST_STEPS, GARBAGE]);

		// The current page (garbage) is now second, so Previous is the page above it.
		await expect(page.getByTestId('prev-page')).toHaveAttribute(
			'href',
			new RegExp(`/${PEST_STEPS}$`)
		);

		// 2. Across sections: the Records page dropped onto the first Inspections row.
		const inspections = section(page, 'Inspections and violations');
		await queue(page)
			.locator('li', { has: page.locator(`a[href$="/${RECORDS}"]`) })
			.locator('.queue-drag-handle')
			.dragTo(inspections.locator('li').first(), { targetPosition: { x: 40, y: 3 } });
		await expect.poll(() => slugs(page, 'Inspections and violations')).toContain(RECORDS);
		await expect(section(page, 'Records, fees and payments')).toHaveCount(0);
		const reset = queue(page).getByRole('button', { name: 'Reset order' });
		await expect(reset).toBeVisible();

		// 3. Filtering turns dragging off without losing the order.
		const filter = queue(page).getByRole('searchbox', { name: 'Filter pages' });
		await filter.fill('pest');
		await expect(queue(page).locator('.queue-drag-handle')).toHaveCount(0);
		await filter.fill('');
		await expect.poll(() => slugs(page, 'Report a problem')).toEqual([PEST_STEPS, GARBAGE]);

		// 4. The order is this device's: it survives a reload.
		await page.reload();
		await page.waitForLoadState('networkidle');
		await expect.poll(() => slugs(page, 'Report a problem')).toEqual([PEST_STEPS, GARBAGE]);
		await expect.poll(() => slugs(page, 'Inspections and violations')).toContain(RECORDS);

		// 5. Reset order puts every page back in its default place.
		await queue(page).getByRole('button', { name: 'Reset order' }).click();
		await expect.poll(() => slugs(page, 'Report a problem')).toEqual([GARBAGE, PEST_STEPS]);
		await expect.poll(() => slugs(page, 'Records, fees and payments')).toEqual([RECORDS]);
		await expect(queue(page).getByRole('button', { name: 'Reset order' })).toHaveCount(0);
	});

	const opacity = (loc: import('@playwright/test').Locator) =>
		loc.evaluate((el) => getComputedStyle(el).opacity);

	test('shows a row’s grip on hover only', async ({ page }) => {
		// Away from the queue first: the pointer must not start over a row.
		await page.mouse.move(900, 450);
		const row = section(page, 'Report a problem').locator('li').first();
		const grip = row.locator('.queue-drag-handle');
		await expect.poll(() => opacity(grip)).toBe('0');
		await row.hover();
		await expect.poll(() => opacity(grip)).toBe('1');
	});

	test('does not fade the grip under reduced motion', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		const grip = section(page, 'Report a problem').locator('.queue-drag-handle').first();
		await expect
			.poll(() => grip.evaluate((el) => getComputedStyle(el).transitionDuration))
			.toBe('0s');
	});

	test.describe('on a device that can touch', () => {
		// A touchscreen laptop: the mouse is still the primary pointer, so
		// `hover: none` does not match, but there is no hover for a finger.
		test.use({ hasTouch: true });

		test('shows grips without a hover', async ({ page }) => {
			await page.mouse.move(900, 450);
			const grip = section(page, 'Report a problem').locator('.queue-drag-handle').first();
			await expect.poll(() => opacity(grip)).toBe('1');
		});
	});

	test('shows a grip that has keyboard focus', async ({ page }) => {
		await page.mouse.move(900, 450);
		const grip = section(page, 'Report a problem')
			.getByRole('button', { name: /^Move / })
			.first();
		await grip.focus();
		await expect.poll(() => opacity(grip)).toBe('1');
	});

	test('moves a row from the keyboard', async ({ page }) => {
		// With a drag handle, the grip is what takes focus and Space.
		const grip = section(page, 'Report a problem')
			.getByRole('button', { name: /^Move / })
			.first();
		await grip.focus();
		await page.keyboard.press('Space');
		await page.keyboard.press('ArrowDown');
		await page.keyboard.press('Space');
		await expect.poll(() => slugs(page, 'Report a problem')).toEqual([PEST_STEPS, GARBAGE]);
		await expect(queue(page).getByRole('button', { name: 'Reset order' })).toBeVisible();
	});
});
