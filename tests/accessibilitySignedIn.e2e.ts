import AxeBuilder from '@axe-core/playwright';
// Type-only, which the tests/e2eFixtureImports guard allows: it binds nothing
// at runtime, so it cannot bypass the fixture that `test` carries.
import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';
import { DRAFT_IDS, gotoSignedIn } from './signedIn';

/**
 * The axe gate, over the surfaces only a signed-in reviewer sees.
 *
 * `tests/accessibility.e2e.ts` scans the mockups, which render from the static
 * corpus and therefore render signed out. Everything the TOOL puts around them
 * -- the queue, the decision controls, the checks list, the fields panel --
 * needs review data, so none of it was ever in a page axe looked at. That gap
 * had already cost us a real WCAG AA failure: `--color-sfds-slate-l2` measured
 * 4.08:1 on the selected queue row against its `#edf4f7` tint, below the 4.5
 * floor, while this gate reported green.
 *
 * `tests/signedIn.ts` explains why the state is stubbed at the HTTP boundary
 * rather than signed in for real. The short version: e2e runs a production
 * build, where `ensureDevSession` is dead code by design, and CI has no
 * Supabase project to sign in to.
 *
 * Each test proves the surface RENDERED before it scans. A panel that silently
 * showed its empty state would scan clean and reinstate the blind spot under a
 * new name, which is the one failure mode this file exists to prevent.
 */
const RULES = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

/** The row `signedIn.ts` gives `page_checks` and an edit. */
const PAGE = '/review/report-garbage-clutter-or-overgrown-plants';

const noViolations = async (page: Page) => {
	// Let running CSS transitions finish first. The toggle primitive is
	// `transition-all`, so a scan straight after selecting a filter chip caught
	// it mid-way from white to `sfds-action` -- #e9eaec on #576ad7, 3.92:1 --
	// and failed 2 of 12 repeats on main. The settled colours pass.
	// Transitions only: the landing page also runs an infinite animation, whose
	// `finished` never settles and timed the scan out.
	await page.evaluate(() =>
		Promise.all(
			document
				.getAnimations()
				.filter((a) => a instanceof CSSTransition)
				.map((a) => a.finished.catch(() => undefined))
		)
	);
	const { violations } = await new AxeBuilder({ page }).withTags(RULES).analyze();
	expect(
		violations,
		violations.map((v) => `${v.id} (${v.impact}) x${v.nodes.length}: ${v.help}`).join('\n')
	).toEqual([]);
};

test('no WCAG 2.1 AA violations in the signed-in queue and decision panel', async ({ page }) => {
	await gotoSignedIn(page, PAGE);

	// The queue's four status groups and the decision controls, which only
	// exist for a signed-in reviewer.
	await expect(page.getByRole('heading', { name: 'Decision' })).toBeAttached();
	// Radios, not buttons: the decision is a single choice, and `ReviewPanel`
	// models it as a radiogroup. Asserting the wrong role here failed loudly,
	// which is the point of asserting the surface rendered at all.
	await expect(page.getByRole('radio', { name: 'Approve' })).toBeEnabled();
	await noViolations(page);

	// The two rails are exclusive, so the queue is scanned on its own: opening
	// it closes the panel just scanned.
	await page.getByRole('button', { name: /^Queue/ }).click();
	// The stub's four decided rows. Not a percentage: the denominator is every
	// corpus page now, not the six rows, so it moves whenever the corpus does.
	// Scoped to the queue's progress block: the toolbar's Queue button says the
	// same count to a screen reader.
	await expect(page.getByLabel('Review progress').getByText(/^4 of \d+ decided$/)).toBeVisible();

	await noViolations(page);
});

test('no WCAG 2.1 AA violations in the page checks under the decision', async ({ page }) => {
	await gotoSignedIn(page, PAGE);

	// No click: the page checks sit under the analysis findings, in the Checks
	// tool of the Fix tab, which is what the panel opens on.
	await expect(page.getByRole('tab', { name: /^Fix/ })).toHaveAttribute('data-state', 'active');

	// `page_checks` rows, which exist on this page only in the fixture.
	await expect(page.getByRole('tabpanel')).toContainText('2 images have no alt text.');

	await noViolations(page);
});

test('no WCAG 2.1 AA violations in the Fields panel with a field selected', async ({ page }) => {
	await gotoSignedIn(page, PAGE);

	// Selecting copy in the mockup is what opens this panel; signed out the
	// same click yields a panel that cannot offer to save anything.
	await page.locator('[data-rewrite-field]').first().click();
	await expect(page.getByRole('radio', { name: /Fields/ })).toHaveAttribute('data-state', 'on');

	await noViolations(page);
});

test('no WCAG 2.1 AA violations in the Analysis panel', async ({ page }) => {
	await gotoSignedIn(page, PAGE);
	await page.getByRole('radio', { name: 'Checks' }).click();
	await expect(page.getByRole('tabpanel')).toContainText(/Reading Level/i);
	await expect(page.getByRole('tabpanel')).toContainText(/Plain language/i);

	await noViolations(page);
});

test('no WCAG 2.1 AA violations in the Rethink panel', async ({ page }) => {
	await page.route('**/api/ai/generate', (route) =>
		route.fulfill({
			status: 200,
			contentType: 'application/json',
			body: JSON.stringify({
				task: 'page-suggestions',
				model: 'gemini-3.1-flash-lite',
				disclosure: 'AI-assisted draft.',
				result: {
					plainLanguage: 'Shorten sentences in the opening summary.',
					structure: 'Move steps above background details.',
					codeAndScope: 'Map this section to an Information block in Karl.'
				}
			})
		})
	);
	await gotoSignedIn(page, PAGE);
	await page.getByRole('radio', { name: 'Rethink' }).click();
	await page.getByRole('button', { name: 'Suggest changes for this page' }).click();
	await expect(
		page.getByRole('tabpanel').getByText('Plain language', { exact: true })
	).toBeVisible();

	await noViolations(page);
});

test('no WCAG 2.1 AA violations in the signed-in Karl walkthrough', async ({ page }) => {
	await gotoSignedIn(page, PAGE);
	await page.getByRole('tab', { name: 'Karl' }).click();
	await page.getByRole('button', { name: /^(Start|Resume) the Karl walkthrough$/ }).click();
	await page.waitForSelector('.drawer');

	// Signed in the steps carry the reviewer's edits, so this is not the same
	// render the signed-out walkthrough test covers.
	await expect(page.locator('.drawer')).toBeVisible();

	await noViolations(page);
});

test('no WCAG 2.1 AA violations on the signed-in landing page', async ({ page }) => {
	await gotoSignedIn(page, '/', { drafts: true });

	// The progress line and Continue link only exist once the review loaded,
	// and the list only names drafts once `draft_pages` did.
	await expect(page.getByRole('link', { name: /^Continue: / })).toBeVisible();
	await expect(
		page
			.getByRole('region', { name: 'All pages' })
			.getByRole('link', { name: 'Report a leaking roof' })
	).toBeVisible();

	// The proof above is NOT sufficient on its own any more, and that is the
	// point of these three blocks. A badgeless list under an all-grey bar would
	// satisfy a Continue link and a draft row and still scan perfectly clean --
	// the blind spot wearing a new name. What this file exists to measure is now
	// colour-coded: a badge per row and a bar whose segments carry meaning. So
	// each of those elements has to be ON the page before axe looks at it.
	//
	// The bar is proven by its segments rather than its container: `needs-review`
	// has no segment by design, so these three are all there are to find.
	const bar = page.getByRole('img', { name: /pages decided/ }).first();
	for (const status of ['approved', 'revise', 'blocked']) {
		await expect(bar.locator(`[data-status="${status}"]`)).toHaveCount(1);
	}

	// One badge of every status the fixture records -- it carries all four on
	// purpose -- so every badge colour pair is in the page axe measures.
	// Undecided is not among them: its decision cell is blank by design
	// (2026-12-01), so it has no colour pair in the list to measure.
	for (const label of ['Approved', 'Needs revision', 'Blocked']) {
		await expect(page.getByText(label, { exact: true }).first()).toBeVisible();
	}

	// A themed section, so the disclosure summaries are scanned too. In the list,
	// since the theme rail beside it names the same themes.
	await expect(
		page.getByRole('region', { name: 'All pages' }).getByText('Report a problem', { exact: true })
	).toBeVisible();

	await noViolations(page);
});

// One scan per banner state: each renders different copy and colours, so the
// `ready` banner passing says nothing about the failure alert or stale notice.
const DRAFT_STATES = [
	['ready', 'requested by you'],
	['drafting', 'Drafting this page…'],
	['stale', 'This draft stopped before finishing.'],
	['failed', 'The draft could not be generated.']
] as const;

for (const [state, proof] of DRAFT_STATES) {
	test(`no WCAG 2.1 AA violations on a ${state} draft page`, async ({ page }) => {
		await gotoSignedIn(page, `/review/draft/${DRAFT_IDS[state]}`, { drafts: true });

		await expect(page.getByRole('complementary', { name: 'AI draft' })).toContainText(proof);
		if (state === 'ready') await expect(page.getByText('Before you report').first()).toBeVisible();

		await noViolations(page);
	});
}

// Pinned by rule, not by enabling best-practice tags wholesale: that would also
// surface `aria-allowed-role` on a pre-existing element. A draft with no page
// to render has no content of its own, so the route must supply the heading.
for (const state of ['drafting', 'stale', 'failed'] as const) {
	test(`a ${state} draft page has a level-one heading`, async ({ page }) => {
		await gotoSignedIn(page, `/review/draft/${DRAFT_IDS[state]}`, { drafts: true });
		await expect(page.getByRole('complementary', { name: 'AI draft' })).toBeVisible();

		const { violations } = await new AxeBuilder({ page })
			.withRules(['page-has-heading-one'])
			.analyze();
		expect(violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
		await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
	});
}

test('the landing page filter and search stay accessible once used', async ({ page }) => {
	await gotoSignedIn(page, '/', { drafts: true });

	// Scanning the FILTERED state too: the toggle's selected item carries its own
	// colours, and `aria-live` regions only exist once something has changed.
	await page.getByRole('radio', { name: /^Approved/ }).click();
	await expect(page.getByText(/of \d+ pages$/)).toBeVisible();
	await noViolations(page);

	await page.getByLabel('Search pages').fill('inspection');
	await expect(page.getByText(/of \d+ pages$/)).toBeVisible();
	await noViolations(page);
});
