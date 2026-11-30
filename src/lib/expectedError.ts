/**
 * Whether an error reaching `handleError` is an expected one: thrown on purpose
 * with `error(...)` (`kind: 'app'`) or produced by SvelteKit (`kind: 'framework'`,
 * a 404 or 405), with a status below 500.
 *
 * SvelteKit 2 never passed those to `handleError`; SvelteKit 3 passes every
 * error. Both hooks wrap Sentry's handler with this so expected errors are
 * neither reported nor logged, as before: a 401 from an API route called
 * without a session, the deliberate 404 from `/review/[slug]`. Sentry 10 cannot
 * tell them apart on the server, because SvelteKit 3 no longer puts `status` on
 * the hook's input in production (only in dev, as a deprecated shim) and Sentry
 * 10 reads it from there. Sentry 11 reads `kind` itself; once the app is on it,
 * this guard is redundant and can go.
 *
 * Only `'unknown'` errors (something actually threw) and 5xx are left for
 * Sentry, which is what it saw under SvelteKit 2.
 */
export function isExpectedError(input: { kind: string; error: unknown }): boolean {
	if (input.kind !== 'app' && input.kind !== 'framework') return false;
	const status =
		input.error && typeof input.error === 'object' && 'status' in input.error
			? (input.error as { status: unknown }).status
			: undefined;
	return typeof status === 'number' && status < 500;
}
