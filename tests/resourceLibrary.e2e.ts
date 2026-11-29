import { expect, test } from './fixtures';

test('navigates from landing page to resource library and serves downloadable PDF', async ({
	page,
	request
}) => {
	await page.goto('/');
	const link = page.getByRole('link', { name: 'Resource library' });
	await expect(link).toHaveAttribute('href', '/resources');
	await link.click();

	await expect(page).toHaveURL(/\/resources$/);
	await expect(page.getByRole('heading', { level: 1, name: 'Resource library' })).toBeVisible();

	const downloadLink = page.getByRole('link', { name: /Download PDF \(9\.9 MB\)/ });
	await expect(downloadLink).toBeVisible();
	const href = await downloadLink.getAttribute('href');
	expect(href).toBe('/resources/neha-responding-to-indoor-mold-concerns-2025.pdf');

	const res = await request.get(href!);
	expect(res.status()).toBe(200);
	expect(res.headers()['content-type']).toContain('application/pdf');
});
