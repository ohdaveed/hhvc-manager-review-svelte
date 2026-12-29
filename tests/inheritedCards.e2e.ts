import { expect, test } from './fixtures';
import { gotoSignedIn } from './signedIn';

/**
 * An inherited card draws the linked page's words, read-only (decision D2).
 * The Agency page's Services subsections are `inherits`: "If you own
 * or manage a building" links "Fees and penalties for property owners" as an
 * internal page, and "Problems other City teams handle" opens with an external link. Its Quick
 * links are `authored`: each one's Title and Description are its own words.
 *
 * Signed in, because signed out nothing on the mockup is editable, and "has no
 * edit affordance" would pass for every card.
 */
const PAGE = '/review/departments--healthy-housing-and-vector-control';
const SUMMARY =
	'For owners and managers. See what you pay for reinspections, late bills, and violations that are not fixed.';

test('an inherited Services card shows its linked page’s summary and cannot be edited', async ({
	page
}) => {
	await gotoSignedIn(page, PAGE);
	const mock = page.locator('#mockPage');
	const card = mock.locator('.cards-block-item', {
		hasText: 'Fees and penalties for property owners'
	});

	await expect(card).toHaveCount(1);
	await expect(card).toContainText(SUMMARY);
	await expect(card.locator('[data-rewrite-field]')).toHaveCount(0);
	await expect(card.getByRole('link', { name: 'From the linked page' })).toHaveAttribute(
		'href',
		'/review/article-11-compliance-for-property-owners'
	);

	// An external card keeps its own words, editable.
	const external = mock.locator('.cards-block-item', {
		hasText: 'Report a health nuisance or hazard'
	});
	await expect(external.locator('[data-rewrite-field$=".cards.0.title"]')).toHaveCount(1);
});

test('a Quick link renders at the top with its own words, editable', async ({ page }) => {
	await gotoSignedIn(page, PAGE);
	const mock = page.locator('#mockPage');
	await expect(mock.locator('.page-section').first()).toHaveAttribute(
		'data-component',
		'quicklinks'
	);
	const quick = mock.locator('[data-component="quicklinks"] .cards-block-item');
	await expect(quick).toHaveCount(4);
	const fix = quick.filter({ hasText: 'Fix a violation' });
	await expect(fix).toContainText(
		'See the steps from a Notice of Violation to a closed case, and who does each one.'
	);
	await expect(fix.locator('[data-rewrite-field$=".cards.1.title"]')).toHaveCount(1);
	await expect(fix.locator('[data-rewrite-field$=".cards.1.text"]')).toHaveCount(1);
});
