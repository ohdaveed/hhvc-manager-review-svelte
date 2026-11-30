import { beforeEach, describe, expect, it, vi } from 'vitest';

const getSession = vi.fn();

vi.mock('#lib/supabase.ts', () => ({
	supabase: { auth: { getSession } }
}));

const { requestGeneration, GenerationError } = await import('./generate');

describe('requestGeneration', () => {
	beforeEach(() => {
		getSession.mockReset();
		vi.unstubAllGlobals();
	});

	it('sends the signed-in user access token to the endpoint', async () => {
		getSession.mockResolvedValue({ data: { session: { access_token: 'token-abc' } } });
		// The signature goes on `vi.fn`'s type parameter rather than on the
		// implementation. `mock.calls[0]` is then typed `[string, RequestInit]`
		// instead of `[]` -- which is what made the assertion below need a cast
		// TypeScript rejected for having no overlap with the empty tuple -- and
		// the implementation declares no parameters it does not use, which
		// eslint's no-unused-vars would flag (it has no argsIgnorePattern here).
		const fetchSpy = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(
			async () =>
				new Response(JSON.stringify({ result: { rewrittenText: 'tidy' } }), { status: 200 })
		);
		vi.stubGlobal('fetch', fetchSpy);

		const data = await requestGeneration({ task: 'rewrite-field', fieldText: 'hello' });

		expect(data).toEqual({ result: { rewrittenText: 'tidy' } });
		const [url, init] = fetchSpy.mock.calls[0];
		expect(url).toBe('/api/ai/generate');
		expect((init.headers as Record<string, string>).Authorization).toBe('Bearer token-abc');
	});

	it('does not call the endpoint when there is no session', async () => {
		getSession.mockResolvedValue({ data: { session: null } });
		const fetchSpy = vi.fn();
		vi.stubGlobal('fetch', fetchSpy);

		await expect(requestGeneration({ task: 'rewrite-field' })).rejects.toThrow(/signed in/i);
		expect(fetchSpy).not.toHaveBeenCalled();
	});

	it('passes an abort signal to fetch when one is given', async () => {
		getSession.mockResolvedValue({ data: { session: { access_token: 'token-abc' } } });
		const fetchSpy = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(
			async () => new Response('{}', { status: 200 })
		);
		vi.stubGlobal('fetch', fetchSpy);
		const controller = new AbortController();

		await requestGeneration({ task: 'rewrite-field', fieldText: 'hi' }, controller.signal);

		const [, init] = fetchSpy.mock.calls[0];
		expect(init.signal).toBe(controller.signal);
	});

	it('throws a GenerationError carrying the status and the backend message on a non-OK response', async () => {
		getSession.mockResolvedValue({ data: { session: { access_token: 'token-abc' } } });
		const fetchSpy = vi.fn(
			async () =>
				new Response(
					JSON.stringify({
						message:
							'You have reached your specified API usage limits. You will regain access on 2026-09-01.'
					}),
					{ status: 400 }
				)
		);
		vi.stubGlobal('fetch', fetchSpy);

		const err = await requestGeneration({ task: 'content', provider: 'claude' }).catch((e) => e);

		expect(err).toBeInstanceOf(GenerationError);
		expect(err.status).toBe(400);
		expect(err.message).toBe(
			'You have reached your specified API usage limits. You will regain access on 2026-09-01.'
		);
	});

	it('falls back to a generic message naming the status when the response body has none', async () => {
		getSession.mockResolvedValue({ data: { session: { access_token: 'token-abc' } } });
		const fetchSpy = vi.fn(async () => new Response('{}', { status: 503 }));
		vi.stubGlobal('fetch', fetchSpy);

		const err = await requestGeneration({ task: 'content', provider: 'claude' }).catch((e) => e);

		expect(err).toBeInstanceOf(GenerationError);
		expect(err.status).toBe(503);
		expect(err.message).toMatch(/503/);
	});

	it('falls back to a generic message when the response body is not JSON at all', async () => {
		getSession.mockResolvedValue({ data: { session: { access_token: 'token-abc' } } });
		const fetchSpy = vi.fn(async () => new Response('not json', { status: 500 }));
		vi.stubGlobal('fetch', fetchSpy);

		const err = await requestGeneration({ task: 'content', provider: 'claude' }).catch((e) => e);

		expect(err).toBeInstanceOf(GenerationError);
		expect(err.status).toBe(500);
	});
});
