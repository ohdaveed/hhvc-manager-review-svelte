import { expect, test } from './fixtures';
import { gotoSignedIn } from './signedIn';

/**
 * An inherited card draws the linked page's words, read-only (decision D2).
 * The Agency page's first Services subsection is `inherits`: its "Report rats
 * or mice" card is an internal link, and its 311 card is external.
 *
 * Signed in, because signed out nothing on the mockup is editable, and "has no
 * edit affordance" would pass for every card.
 */
const PAGE = '/review/departments--healthy-housing-and-vector-control';
const SUMMARY =
	'Report rats, mice, or signs of them, like droppings or gnaw marks, in a home, building, or yard.';

test('an inherited Services card shows its linked page’s summary and cannot be edited', async ({
	page
}) => {
	await gotoSignedIn(page, PAGE);
	const mock = page.locator('#mockPage');
	const card = mock.locator('.cards-block-item', { hasText: 'Report rats or mice' });

	await expect(card).toHaveCount(1);
	await expect(card).toContainText(SUMMARY);
	await expect(card.locator('[data-rewrite-field]')).toHaveCount(0);
	await expect(card.getByRole('link', { name: 'From the linked page' })).toHaveAttribute(
		'href',
		'/review/report-rats-or-mice'
	);

	// The external card in the same subsection keeps its own words, editable.
	const external = mock.locator('.cards-block-item', {
		hasText: 'Get help with pests, mold, or trash through 311'
	});
	await expect(external.locator('[data-rewrite-field$=".cards.0.title"]')).toHaveCount(1);
});
