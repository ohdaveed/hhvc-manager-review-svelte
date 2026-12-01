import { describe, expect, it } from 'vitest';
import { pageTypeLabel } from './pageTypeLabel.ts';

describe('pageTypeLabel', () => {
	it('uses the label live sf.gov prints', () => {
		expect(pageTypeLabel('Information')).toBe('Info Page');
		expect(pageTypeLabel('Transaction')).toBe('Service');
		expect(pageTypeLabel('Step by step')).toBe('Step-by-step');
	});

	it('keeps the corpus name where sf.gov had no example', () => {
		expect(pageTypeLabel('Campaign')).toBe('Campaign');
	});

	it('says nothing for a page with no type', () => {
		expect(pageTypeLabel(undefined)).toBeUndefined();
		expect(pageTypeLabel(null)).toBeUndefined();
		expect(pageTypeLabel('')).toBeUndefined();
	});
});
