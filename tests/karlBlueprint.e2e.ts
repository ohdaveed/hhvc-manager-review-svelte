/**
 * The Blueprint view, in the real renderer: the page as its Karl form, empty
 * panels shown as empty, everything unplaced in one tray, and "Show on page"
 * landing on the right element with the outline on. axe runs in the view at a
 * desktop and a phone width. Screenshots go to `KARL_SHOTS` when set.
 */
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';
import { gotoSignedIn } from './signedIn';

const RULES = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

const noViolations = async (page: Page) => {
	const { violations } = await new AxeBuilder({ page }).withTags(RULES).analyze();
	expect(
		violations,
		violations.map((v) => `${v.id} (${v.impact}) x${v.nodes.length}: ${v.help}`).join('\n')
	).toEqual([]);
};

const shoot = async (page: Page, name: string) => {
	const dir = process.env.KARL_SHOTS;
	if (dir) await page.screenshot({ path: `${dir}/${name}.png`, fullPage: true });
};

const shootViewport = async (page: Page, name: string) => {
	const dir = process.env.KARL_SHOTS;
	if (dir) await page.screenshot({ path: `${dir}/${name}.png` });
};

async function openBlueprint(page: Page) {
	await page
		.locator('nav.review-toolbar')
		.getByRole('navigation', { name: 'Mode' })
		.getByRole('button', { name: 'Build in Karl' })
		.click();
	await expect(page.getByRole('heading', { name: 'Build in Karl', level: 2 })).toBeVisible();
}

const panelOrder = (page: Page) =>
	page
		.locator('[data-karl-panel]')
		.evaluateAll((els) => els.map((e) => e.getAttribute('data-karl-panel')));

const PILOTS = [
	{
		slug: 'report-rats-or-mice',
		first: ['title', 'description', 'primary_agency', 'cost', 'things_to_know', 'what_to_do'],
		empty: ['Cost (empty)', 'Topics (empty)'],
		tray: 0
	},
	{
		slug: 'what-happens-after-you-report-housing-pest-problem',
		first: ['title', 'description', 'primary_agency', 'part_of', 'information_section'],
		empty: ['Primary agency (empty)', 'Part of (empty)'],
		tray: 0
	},
	{
		slug: 'property-owner-responsibilities-hhvc',
		first: [
			'title',
			'description',
			'primary_agency',
			'data_dashboard',
			'introductory_text',
			'body'
		],
		empty: ['Data dashboard (empty)', 'Custom section (empty)'],
		tray: 0
	},
	{
		slug: 'report-a-pest-problem',
		first: ['title', 'primary_agency', 'description', 'intro', 'steps'],
		empty: ['Primary agency (empty)', 'Topics (empty)'],
		tray: 0
	},
	{
		slug: 'topics--healthy-housing-conditions',
		first: ['title', 'primary_agency', 'description', 'top_level_topic', 'content_fields'],
		empty: ['Primary agency (empty)', 'Set top-level? (empty)'],
		tray: 0
	},
	{
		slug: 'rat-free-blocks',
		first: ['title', 'primary_agency', 'logo', 'background_header_image', 'theme', 'spotlight_1'],
		empty: ['Logo (empty)', 'Color theme (empty)'],
		tray: 0
	},
	{
		slug: 'health-code-article-11-plain-language',
		first: ['title', 'date', 'primary_agency', 'spotlight', 'content'],
		empty: ['Primary agency (empty)', 'Print version (empty)'],
		tray: 0
	},
	{
		slug: 'departments--healthy-housing-and-vector-control',
		first: ['title', 'show_agency_list', 'description', 'logo', 'main_image'],
		// Public records was the second until 2026-12-13, when the Agency gained
		// the section that fills it.
		empty: ['Logo (empty)', 'Main image (empty)'],
		tray: 0
	},
	{
		slug: 'environmental-health-office',
		first: ['title', 'primary_agency', 'description', 'alert', 'image', 'body', 'intro'],
		empty: ['Primary agency (empty)', 'Alert (empty)'],
		tray: 0
	},
	{
		slug: 'departments--healthy-housing-and-vector-control--about',
		first: ['title', 'primary_agency', 'about_info', 'resources'],
		empty: ['Primary agency (empty)'],
		tray: 0
	}
] as const;

test.describe('Blueprint', () => {
	test('Location: Karl’s groups name the fields, and both page notes lead', async ({ page }) => {
		await gotoSignedIn(page, '/review/environmental-health-office');
		await openBlueprint(page);
		await expect(page.locator('.bp-page-caveat')).toHaveCount(2);
		await expect(
			page.locator('[data-karl-panel="body"]').getByRole('heading', { level: 3 })
		).toHaveText('Essential information · Body');
		await expect(
			page.locator('[data-karl-panel="intro"]').getByRole('heading', { level: 3 })
		).toHaveText('Getting here · Intro');
	});

	test('Agency: the two Subsection panels are named by their section, titles keep their pre-fill', async ({
		page
	}) => {
		await gotoSignedIn(page, '/review/departments--healthy-housing-and-vector-control');
		await openBlueprint(page);
		await expect(
			page.locator('[data-karl-panel="services"]').getByRole('heading', { level: 3 })
		).toHaveText('Services · Subsection');
		await expect(
			page.locator('[data-karl-panel="resources"]').getByRole('heading', { level: 3 })
		).toHaveText('Resources · Subsection');
		await expect(page.locator('[data-karl-panel="resources_title"]')).toContainText('Resources');
		await expect(page.locator('[data-karl-panel="resources"] .bp-caveat')).toHaveCount(1);
	});

	test('Report: tables are named, and table text not being translated is Good to know', async ({
		page
	}) => {
		await gotoSignedIn(page, '/review/health-code-article-11-plain-language');
		await openBlueprint(page);
		const content = page.locator('[data-karl-panel="content"]');
		await expect(content.locator('.bp-note')).toHaveText(
			'Good to know: Text in tables is not machine translated into SF.gov’s other languages.'
		);
		await expect(content.locator('.bp-caveat')).toHaveCount(0);
	});

	test('Topic: who can create it, the stream named as the form names it, and its caveats', async ({
		page
	}) => {
		await gotoSignedIn(page, '/review/topics--healthy-housing-conditions');
		await openBlueprint(page);
		await expect(page.locator('.bp-page-caveat')).toContainText(
			'Only SF.gov Digital Services can create a new Topic page.'
		);
		const stream = page.locator('[data-karl-panel="content_fields"]');
		await expect(stream.getByRole('heading', { level: 3 })).toHaveText('Child topics');
		await expect(stream).not.toContainText('outer StreamField');
		await expect(stream.locator('.bp-caveat')).toHaveCount(2);
	});

	test('Step by step: steps are Step blocks, with Karl’s advice and the Topics caveat', async ({
		page
	}) => {
		await gotoSignedIn(page, '/review/report-a-pest-problem');
		await openBlueprint(page);
		const steps = page.locator('[data-karl-panel="steps"]');
		await expect(steps).toContainText('Step 1 — Title');
		await expect(steps).not.toContainText('Section specifics');
		await expect(steps).toContainText('Karl suggests aiming for no more than 5');
		await expect(page.locator('[data-karl-panel="topics"]')).toContainText(
			'Karl’s rule unconfirmed'
		);
	});

	for (const pilot of PILOTS) {
		test(`${pilot.slug}: Karl order, empty panels, tray, AA at 1280 and 375`, async ({ page }) => {
			await page.setViewportSize({ width: 1280, height: 900 });
			await gotoSignedIn(page, `/review/${pilot.slug}`);
			await openBlueprint(page);

			expect((await panelOrder(page)).slice(0, pilot.first.length)).toEqual(pilot.first);
			// Disabled-by-design panels get no slot.
			expect(await panelOrder(page)).not.toContain('redirect_url');
			for (const empty of pilot.empty) {
				await expect(page.getByRole('heading', { name: empty, level: 3 })).toBeVisible();
			}
			await expect(page.locator('.bp-tray-item')).toHaveCount(pilot.tray);

			await noViolations(page);
			await shoot(page, `karl-blueprint-${pilot.slug}-1280`);
			await page.setViewportSize({ width: 375, height: 812 });
			await noViolations(page);
			await shoot(page, `karl-blueprint-${pilot.slug}-375`);
		});
	}

	// The Karl views were a strip under the tabs, then three cards in the Karl
	// tab -- which the queue rail hid, since the rails are exclusive. They are on
	// the toolbar now, on every tab: the mode switch and the overlay toggle. The
	// Karl tab keeps what only it has, Karl Readiness.
	test('the Karl views are on the toolbar, and the Karl tab does not repeat them', async ({
		page
	}) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await gotoSignedIn(page, '/review/report-rats-or-mice');

		const bar = page.locator('nav.review-toolbar');
		await expect(bar.getByRole('button', { name: 'Build in Karl' })).toBeVisible();
		await expect(bar.getByRole('button', { name: 'Karl overlay' })).toBeVisible();

		await page.getByRole('tab', { name: 'Karl' }).click();
		const karl = page.getByRole('tabpanel', { name: 'Karl' });
		await expect(bar.getByRole('button', { name: 'Walkthrough' })).toHaveCount(0);
		await expect(karl.getByRole('heading', { name: 'Karl Readiness' })).toBeVisible();
		await expect(karl.getByRole('button', { name: 'Build in Karl' })).toHaveCount(0);
		await expect(page.getByRole('group', { name: 'Karl views' })).toHaveCount(0);

		// Fields is for editing copy: it has no second set of Karl controls.
		await page.getByRole('tab', { name: /^Edit/ }).click();
		await expect(page.getByRole('switch', { name: 'Show Karl fields' })).toHaveCount(0);
		await expect(page.getByRole('heading', { name: 'Karl Readiness' })).toHaveCount(0);
	});

	test('the top bar steps between pages without leaving the view, and Review leaves it', async ({
		page
	}) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await gotoSignedIn(page, '/review/report-rats-or-mice');
		await openBlueprint(page);

		// Neither rail is drawn, not even collapsed: the queue is the stepper.
		await expect(page.locator('#reviewQueueRail')).toBeHidden();
		await expect(page.locator('#reviewPanel')).toBeHidden();
		const picker = page.getByLabel('Page', { exact: true });
		await expect(picker.locator('option:checked')).toHaveText(
			/^Report rats or mice \(Report a problem · \d+ of \d+\)$/
		);

		// Next is a link to the next page, and the view survives the navigation.
		await page.getByRole('link', { name: /^Next page: / }).click();
		await expect(page).not.toHaveURL(/\/review\/report-rats-or-mice$/);
		await expect(page.getByRole('heading', { name: 'Build in Karl', level: 2 })).toBeVisible();
		await expect(picker.locator('option:checked')).not.toHaveText(/^Report rats or mice \(/);

		// The picker jumps anywhere in the queue.
		await picker.selectOption('report-rats-or-mice');
		await expect(page).toHaveURL(/\/review\/report-rats-or-mice\?view=build$/);
		await expect(page.getByRole('heading', { name: 'Build in Karl', level: 2 })).toBeVisible();

		// Review is the other half of the mode switch, and brings the rails back.
		await page
			.getByRole('navigation', { name: 'Mode' })
			.getByRole('button', { name: 'Review' })
			.click();
		await expect(page.getByRole('heading', { name: 'Build in Karl', level: 2 })).toHaveCount(0);
		await expect(page.locator('#reviewPanel')).toBeVisible();
	});

	test('a required empty panel says Karl will not save without it', async ({ page }) => {
		await gotoSignedIn(page, '/review/what-happens-after-you-report-housing-pest-problem');
		await openBlueprint(page);
		await expect(
			page.locator('[data-karl-panel="primary_agency"]').getByText(/Karl won’t save the page/)
		).toBeVisible();
	});

	test('"Show on page" lands on the field, focused, with the outline on', async ({ page }) => {
		// The Step by step intro: no report page keeps an inferred Custom Section
		// since each folded its Health Code line into its steps (2026-11-26).
		await gotoSignedIn(page, '/review/report-a-pest-problem');
		await openBlueprint(page);
		// A slot, not a tray item: the tray is empty on every corpus page since
		// the 2026-11-26 audit.
		await page
			.getByRole('button', { name: /^Show on page: .+, unconfirmed$/ })
			.first()
			.click();

		await expect(page.getByRole('heading', { name: 'Build in Karl', level: 2 })).toHaveCount(0);
		await expect(page.locator('.karl-outline-summary')).toBeVisible();
		const field = page.locator(
			'[data-rewrite-field="sections.who-this-information-is-for.heading"]'
		);
		await expect(field).toBeFocused();
		await expect(field).toBeInViewport();
	});

	test('picking a panel outlines its copy in the read-only mockup, and back', async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await gotoSignedIn(page, '/review/report-rats-or-mice');
		await openBlueprint(page);
		const mock = page.getByRole('region', { name: 'What the public sees' });
		// Read-only: the copy renders, with no edit buttons.
		await expect(mock.locator('[data-rewrite-field="title"]')).toBeVisible();
		await expect(mock.locator('button[data-rewrite-field]')).toHaveCount(0);
		// The first panel with copy is picked to start, and numbered in the mockup.
		await expect(mock.locator('[data-rewrite-field="title"]')).toHaveAttribute('data-bp-active');
		await expect(mock.locator('[data-rewrite-field="title"]')).toHaveAttribute('data-bp-n', '1');

		const desc = page.locator('[data-karl-panel="description"]');
		await desc.getByRole('button', { name: 'Description', exact: true }).click();
		await expect(desc.getByRole('button', { name: 'Description', exact: true })).toHaveAttribute(
			'aria-pressed',
			'true'
		);
		await expect(mock.locator('[data-rewrite-field="summary"]')).toHaveAttribute('data-bp-active');
		await expect(mock.locator('[data-rewrite-field="title"]')).not.toHaveAttribute(
			'data-bp-active'
		);

		// Clicking copy in the mockup picks its panel.
		await mock.locator('[data-rewrite-field="title"]').click();
		await expect(page.locator('[data-karl-panel="title"]')).toHaveAttribute('data-active');
		await shootViewport(page, 'karl-blueprint-split-1440');
	});

	test('picking a panel scrolls its section to the top of the mockup, every time', async ({
		page
	}) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await gotoSignedIn(page, '/review/report-rats-or-mice');
		await openBlueprint(page);
		const pane = page.locator('.bp-col-mock');
		const field = pane.locator('[data-rewrite-field="whatToKnow.thingsToKnow.0.label"]');
		const pick = page
			.locator('[data-karl-panel="things_to_know"]')
			.getByRole('button', { name: 'Things to Know', exact: true });
		// How far the field sits below the pane's top edge, in CSS pixels.
		const offset = () =>
			field.evaluate((el) => {
				const box = el.closest('.bp-col-mock')!.getBoundingClientRect();
				return el.getBoundingClientRect().top - box.top;
			});

		await pick.click();
		await expect(field).toHaveAttribute('data-bp-active');
		await expect.poll(offset).toBeLessThan(120);

		// Picked again after scrolling away: the panel is unchanged, the mockup still comes back.
		await pane.evaluate((el) => (el.scrollTop = el.scrollHeight));
		await expect.poll(offset).toBeLessThan(0);
		await pick.click();
		await expect.poll(offset).toBeLessThan(120);
		await expect.poll(offset).toBeGreaterThanOrEqual(0);
	});

	test('copy, check off every panel, then mark the page built; it survives a reload', async ({
		page,
		context
	}) => {
		await context.grantPermissions(['clipboard-read', 'clipboard-write']);
		await page.setViewportSize({ width: 1440, height: 900 });
		await gotoSignedIn(page, '/review/report-rats-or-mice');
		await openBlueprint(page);

		const title = page.locator('[data-karl-panel="title"]');
		await title.getByRole('button', { name: /^Copy Page title/ }).click();
		await expect(title.getByRole('button', { name: /^Copy Page title/ })).toHaveText('Copied');
		expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
			await title.locator('.bp-value-text').first().innerText()
		);
		await expect(page.getByRole('status').filter({ hasText: /^Copied Page title/ })).toBeVisible();

		// A formatted value is shown, and copied, as the text it stands for: no
		// markdown brackets or asterisks on screen or on the clipboard. The
		// clipboard carries bare HTML too, with the outside link as a real link.
		// Since 2026-12-13 the Health Code line sits in "Start your report"
		// (What to do), and no value on the page carries both kinds of link, so
		// the internal one is read from the "While you wait" accordion.
		const rich = page
			.locator('[data-karl-panel="what_to_do"] .bp-value')
			.filter({ hasText: 'The Health Code requires' })
			.first();
		await expect(rich.locator('.bp-value-text')).toContainText('The Health Code requires');
		await expect(rich.locator('.bp-value-text')).not.toContainText('](');
		await expect(rich.getByRole('list', { name: /^Links in / })).toContainText(/External link/);
		const internal = page
			.locator('[data-karl-panel="supporting_information"] .bp-value')
			.filter({ hasText: 'Report animal waste on a property' })
			.first();
		await expect(internal.getByRole('list', { name: /^Links in / })).toContainText(
			/Internal link\s*choose the page/
		);
		await rich.getByRole('button', { name: /^Copy / }).click();
		// The write is asynchronous: read only once the button says it landed, or
		// the read races it ("Clipboard data has changed").
		await expect(rich.getByRole('button', { name: /^Copy / })).toHaveText('Copied');
		const clip = await page.evaluate(async () => {
			const [item] = await navigator.clipboard.read();
			const read = async (type: string) => (await item.getType(type)).text();
			return { plain: await read('text/plain'), html: await read('text/html') };
		});
		expect(clip.plain).toContain('The Health Code requires');
		expect(clip.plain).not.toMatch(/\]\(|\*\*/);
		expect(clip.html).toContain('<a href="https://codelibrary.amlegal.com/');
		// The SF.gov page is chosen in Karl: its words travel, a link does not.
		expect(clip.html).not.toContain('/review/');

		const mark = page.getByRole('button', { name: 'Mark page as built in Karl' });
		await expect(mark).toBeDisabled();
		const boxes = page.getByRole('checkbox', { name: 'Entered in Karl' });
		const total = await boxes.count();
		expect(total).toBeGreaterThan(0);
		await expect(page.getByText(`0 of ${total} panels with copy entered in Karl`)).toBeVisible();
		for (let i = 0; i < total; i++) await boxes.nth(i).check();
		await expect(
			page.getByText(`${total} of ${total} panels with copy entered in Karl`)
		).toBeVisible();
		await mark.click();
		await expect(page.getByText('Built in Karl. Marked on this device.')).toBeVisible();
		await shootViewport(page, 'karl-blueprint-built-1440');

		// Wait for the reload to hydrate: `?view=build` keeps Build in Karl open.
		await page.reload({ waitUntil: 'networkidle' });
		await expect(page.getByRole('heading', { name: 'Build in Karl', level: 2 })).toBeVisible();
		await expect(page.getByText('Built in Karl. Marked on this device.')).toBeVisible();
		// Unchecking a panel unmarks the page.
		await boxes.first().uncheck();
		await expect(page.getByRole('button', { name: 'Mark page as built in Karl' })).toBeDisabled();
	});

	test('only an approved page builds without a "not approved yet" warning', async ({ page }) => {
		await gotoSignedIn(page, '/review/property-owner-responsibilities-hhvc');
		await openBlueprint(page);
		await expect(page.getByRole('note')).toContainText(
			'Not approved yet This page is marked “Needs revision” in the review'
		);
		await gotoSignedIn(page, '/review/report-a-pest-problem');
		await openBlueprint(page);
		await expect(page.getByRole('note')).toHaveCount(0);
	});

	const reviewTab = (page: Page) =>
		page.getByRole('navigation', { name: 'Mode' }).getByRole('button', { name: 'Review' });

	test('the view takes both rails and gives them back as they were', async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await gotoSignedIn(page, '/review/report-rats-or-mice');
		await openBlueprint(page);
		// Gone with the toolbar that carries it: no Queue button to reopen.
		await expect(page.getByRole('button', { name: /^Queue/ })).toHaveCount(0);
		await expect(page.locator('#reviewQueueRail')).toBeHidden();
		await reviewTab(page).click();
		// As the helper left them, which is as the workspace opens at 1440px:
		// both rails expanded.
		await expect(page.getByRole('button', { name: 'Collapse review panel' })).toBeVisible();
		await expect(page.locator('#reviewQueueRail')).toBeVisible();
		await expect(
			page.locator('#reviewQueueRail').getByRole('button', { name: 'Collapse queue' })
		).toBeVisible();
	});

	test('Edit with AI leaves the view for Edit', async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await gotoSignedIn(page, '/review/report-rats-or-mice');
		await openBlueprint(page);
		await page.getByTestId('bp-edit-with-ai').click();
		await expect(page.getByRole('heading', { name: 'Build in Karl', level: 2 })).toHaveCount(0);
		await expect(page.locator('#fields-empty')).toBeFocused();
	});

	test('Analysis leaves the view for Checks, at the reading level', async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await gotoSignedIn(page, '/review/report-rats-or-mice');
		await openBlueprint(page);
		await page.getByTestId('bp-analysis').click();
		await expect(page.getByRole('heading', { name: 'Build in Karl', level: 2 })).toHaveCount(0);
		await expect(page.getByRole('heading', { name: 'Reading level', level: 2 })).toBeInViewport();
		await noViolations(page);
	});

	test('the header tools say they open the review', async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await gotoSignedIn(page, '/review/report-rats-or-mice');
		await openBlueprint(page);
		await expect(page.getByRole('button', { name: 'Edit with AI, in review' })).toBeVisible();
		await expect(page.getByRole('button', { name: 'Analysis, in review' })).toBeVisible();
	});

	test('the header tools share the stepper’s quiet outline', async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await gotoSignedIn(page, '/review/report-rats-or-mice');
		await openBlueprint(page);
		const border = (el: Element) => getComputedStyle(el).borderTopColor;
		const step = await page.getByRole('link', { name: /^Next page: / }).evaluate(border);
		expect(await page.getByTestId('bp-edit-with-ai').evaluate(border)).toBe(step);
	});

	test('Export says what it exports and is a full-size button', async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await gotoSignedIn(page, '/review/report-rats-or-mice');
		await openBlueprint(page);
		const exp = page.locator('.bp-header').getByRole('button', { name: 'Export review data' });
		await expect(exp).toBeVisible();
		const box = await exp.boundingBox();
		expect(box?.width).toBeGreaterThanOrEqual(44);
		expect(box?.height).toBeGreaterThanOrEqual(44);
	});

	test('Analysis opens the review sheet on a narrow window', async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 });
		await gotoSignedIn(page, '/review/report-rats-or-mice');
		await page
			.getByRole('navigation', { name: 'Mode' })
			.getByRole('button', { name: 'Build in Karl' })
			.click();
		// At this width the header actions are in the More actions menu.
		await page.getByRole('button', { name: 'More actions' }).click();
		await page.getByTestId('bp-analysis').click();
		await expect(page.getByRole('heading', { name: 'Reading level', level: 2 })).toBeVisible();
	});

	const openBlueprintOnPhone = async (page: Page) => {
		await page.setViewportSize({ width: 375, height: 812 });
		await gotoSignedIn(page, '/review/report-rats-or-mice');
		await page
			.getByRole('navigation', { name: 'Mode' })
			.getByRole('button', { name: 'Build in Karl' })
			.click();
		await expect(page.getByRole('heading', { name: 'Build in Karl', level: 2 })).toBeVisible();
	};

	test('on a phone the header actions fold into one menu', async ({ page }) => {
		await openBlueprintOnPhone(page);
		const header = await page.locator('.bp-header').boundingBox();
		console.log(`.bp-header height at 375x812: ${header?.height}px`);
		expect(header?.height).toBeLessThanOrEqual(170);

		const more = page.getByRole('button', { name: 'More actions' });
		const box = await more.boundingBox();
		expect(box?.width).toBeGreaterThanOrEqual(44);
		expect(box?.height).toBeGreaterThanOrEqual(44);
		await expect(page.getByRole('button', { name: 'Analysis, in review' })).toBeHidden();

		await more.click();
		await expect(page.getByRole('button', { name: 'Edit with AI, in review' })).toBeVisible();
		await expect(page.getByRole('button', { name: 'Analysis, in review' })).toBeVisible();
		const exp = page.getByRole('button', { name: 'Export review data' });
		await expect(exp).toBeVisible();
		await noViolations(page);
		await shootViewport(page, 'karl-blueprint-more-actions-375');

		await exp.click();
		await expect(exp).toBeHidden();
		await expect(more).toBeFocused();
	});

	test('the header is one row at 1440 and no taller than before at 768', async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await gotoSignedIn(page, '/review/report-rats-or-mice');
		await openBlueprint(page);
		const header = page.locator('.bp-header');
		const wide = (await header.boundingBox())?.height;
		console.log(`.bp-header height at 1440x900: ${wide}px`);
		expect(wide).toBeLessThanOrEqual(80);
		await page.setViewportSize({ width: 768, height: 1024 });
		await expect(page.getByRole('button', { name: 'More actions' })).toBeHidden();
		const mid = (await header.boundingBox())?.height;
		console.log(`.bp-header height at 768x1024: ${mid}px`);
		expect(mid).toBeLessThanOrEqual(133);
	});

	test('widening the window closes the More actions menu', async ({ page }) => {
		await openBlueprintOnPhone(page);
		await page.getByRole('button', { name: 'More actions' }).click();
		const menu = page.locator('#bpActions');
		const isOpen = () => menu.evaluate((el) => el.matches(':popover-open'));
		await expect.poll(isOpen).toBe(true);
		await page.setViewportSize({ width: 1440, height: 900 });
		await expect.poll(isOpen).toBe(false);
	});

	test('on a phone, Analysis from the menu leaves the view at the reading level', async ({
		page
	}) => {
		await openBlueprintOnPhone(page);
		await page.getByRole('button', { name: 'More actions' }).click();
		await page.getByRole('button', { name: 'Analysis, in review' }).click();
		await expect(page.getByRole('heading', { name: 'Build in Karl', level: 2 })).toHaveCount(0);
		await expect(page.getByRole('heading', { name: 'Reading level', level: 2 })).toBeVisible();
	});

	test('Review returns to the mockup', async ({ page }) => {
		await gotoSignedIn(page, '/review/property-owner-responsibilities-hhvc');
		await openBlueprint(page);
		await reviewTab(page).click();
		await expect(page.getByRole('region', { name: 'Mockup preview' })).toBeVisible();
	});

	test('handoff bar: Open Karl add-page form, Copy markdown, Download .md, and chooser UX', async ({
		page,
		context
	}) => {
		await context.grantPermissions(['clipboard-read', 'clipboard-write']);
		await page.setViewportSize({ width: 1440, height: 900 });
		await gotoSignedIn(page, '/review/report-rats-or-mice');
		await openBlueprint(page);

		const addLink = page.getByRole('link', { name: /Open Karl add-page form/ });
		await expect(addLink).toHaveAttribute(
			'href',
			'https://api.sf.gov/admin/pages/add/sf/transaction/2/'
		);

		const copyMd = page.getByRole('button', { name: 'Copy markdown' });
		await copyMd.click();
		await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
		const clip = await page.evaluate(() => navigator.clipboard.readText());
		expect(clip).toContain('Karl transcript');

		const [download] = await Promise.all([
			page.waitForEvent('download'),
			page.getByRole('button', { name: 'Download .md' }).click()
		]);
		expect(download.suggestedFilename()).toBe('report-rats-or-mice-karl-transcript.md');

		// Primary agency is rendered as a chooser rather than a plain Copy box.
		const agency = page.locator('[data-karl-panel="primary_agency"]');
		await expect(agency.locator('.bp-choices')).toBeVisible();
		await expect(agency.getByRole('button', { name: /^Copy / })).toHaveCount(0);
	});

	test('checking Entered in Karl advances selection to the next unentered panel', async ({
		page
	}) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await gotoSignedIn(page, '/review/report-rats-or-mice');
		await openBlueprint(page);

		const title = page.locator('[data-karl-panel="title"]');
		await title.getByRole('checkbox', { name: 'Entered in Karl' }).check();
		await expect(page.locator('[data-karl-panel="description"]')).toHaveAttribute(
			'data-active',
			''
		);
	});

	test('unsaved edits in Review show a warning and are left out of Build in Karl', async ({
		page
	}) => {
		await page.setViewportSize({ width: 1440, height: 900 });
		await gotoSignedIn(page, '/review/report-rats-or-mice');

		const titleField = page.locator('#mockPage [data-rewrite-field="title"]');
		await titleField.click();
		const input = page.getByRole('list', { name: 'Selected fields' }).getByRole('textbox').first();
		await input.fill('Unsaved draft title');

		await openBlueprint(page);
		await expect(
			page.getByRole('note').filter({ hasText: 'Unsaved changes in Review' })
		).toContainText('1 unsaved change in Review isn’t included here');
		await expect(page.locator('[data-karl-panel="title"]')).not.toContainText(
			'Unsaved draft title'
		);
		await expect(page.locator('#mockPage')).not.toContainText('Unsaved draft title');
	});
});
