import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

// Sentry's SERVER build, for this file and for hooks.server.ts as it imports
// it. Both Vitest projects resolve with the `browser` condition, which picks
// the client entry -- whose tracing module is chosen at build time by Sentry's
// Vite plugin (Kit 2's imports `$app/stores`), and that plugin does not run
// under Vitest. The server hook belongs on the server build anyway.
vi.mock(
	'@sentry/sveltekit',
	async () =>
		import(
			/* @vite-ignore */ new URL(
				'../node_modules/@sentry/sveltekit/build/esm/index.server.js',
				import.meta.url
			).href
		)
);
const Sentry = await import('@sentry/sveltekit');

/**
 * The server `handleError` against a real Sentry client, with a transport that
 * records what would have been sent instead of sending it.
 *
 * SvelteKit 3 passes expected errors to `handleError` too: an API route's
 * `error(401)` (`kind: 'app'`) and its own 404s (`kind: 'framework'`). Sentry 10
 * could not tell them from crashes in production, which is why the app wrapped
 * the hook in a guard (`isExpectedError`) until it moved to Sentry 11, which
 * reads `kind` itself. This pins that the guard is no longer needed: drop back
 * to a Sentry that does not, and these fail rather than Sentry filling up with
 * every unauthenticated request.
 */
const sent: unknown[] = [];

beforeAll(() => {
	Sentry.init({
		dsn: 'https://public@o0.ingest.sentry.io/0',
		defaultIntegrations: false,
		transport: () => ({
			send: async (envelope: unknown) => {
				sent.push(envelope);
				return {};
			},
			flush: async () => true
		})
	});
});

afterAll(() => Sentry.close());

const { handleError } = await import('./hooks.server.ts');

// The hook's declared input does not survive the module mock's typing, so the
// test states the shape SvelteKit 3 passes: `kind`, `error`, `event`.
type Input = { kind: 'app' | 'framework' | 'unknown'; error: unknown };
const event = { platform: undefined };

async function report(input: Input) {
	sent.length = 0;
	await handleError({ ...input, event } as never);
	await Sentry.flush(2000);
	return sent.length;
}

describe('server handleError on Sentry 11', () => {
	it("sends nothing for the app's own error(4xx): the API routes' 401s", async () => {
		expect(await report({ kind: 'app', error: { status: 401, message: 'Unauthorized' } })).toBe(0);
	});

	it("sends nothing for SvelteKit's own 404", async () => {
		expect(await report({ kind: 'framework', error: { status: 404, message: 'Not Found' } })).toBe(
			0
		);
	});

	it('sends a crash, exactly once', async () => {
		const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
		expect(await report({ kind: 'unknown', error: new Error('boom') })).toBe(1);
		quiet.mockRestore();
	});

	it('sends an error(5xx) thrown on purpose', async () => {
		expect(await report({ kind: 'app', error: { status: 503, message: 'Down' } })).toBe(1);
	});
});
