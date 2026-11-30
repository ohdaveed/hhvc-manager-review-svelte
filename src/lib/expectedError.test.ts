import { describe, expect, it } from 'vitest';
import { isExpectedError } from './expectedError.ts';

describe('isExpectedError', () => {
	it('treats an error(4xx) from the app as expected: the 401s and the slug 404', () => {
		expect(isExpectedError({ kind: 'app', error: { status: 401, message: 'Unauthorized' } })).toBe(
			true
		);
		expect(
			isExpectedError({ kind: 'app', error: { status: 404, message: 'Not in the review' } })
		).toBe(true);
	});

	it("treats SvelteKit's own 4xx as expected", () => {
		expect(
			isExpectedError({ kind: 'framework', error: { status: 404, message: 'Not Found' } })
		).toBe(true);
	});

	it('leaves a 5xx for Sentry, even one thrown on purpose', () => {
		expect(isExpectedError({ kind: 'app', error: { status: 500, message: 'x' } })).toBe(false);
		expect(isExpectedError({ kind: 'framework', error: { status: 503, message: 'x' } })).toBe(
			false
		);
	});

	it('leaves anything that actually threw for Sentry', () => {
		expect(isExpectedError({ kind: 'unknown', error: new Error('boom') })).toBe(false);
		// An unknown error that happens to carry a 4xx status is still a crash.
		expect(isExpectedError({ kind: 'unknown', error: { status: 404 } })).toBe(false);
	});

	it('leaves an expected kind with no readable status for Sentry, rather than hiding it', () => {
		expect(isExpectedError({ kind: 'app', error: { message: 'no status' } })).toBe(false);
		expect(isExpectedError({ kind: 'app', error: null })).toBe(false);
	});
});
