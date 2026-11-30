import type { User } from '@supabase/supabase-js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const getUser = vi.fn();
const createClient = vi.fn<(...args: unknown[]) => unknown>(() => ({ auth: { getUser } }));
vi.mock('@supabase/supabase-js', () => ({ createClient }));

const privateEnv: Record<string, string | undefined> = {};
// Getters, not values: `$app/env/private` exports named bindings, and these
// tests set and clear a key between cases.
vi.mock('$app/env/private', () => ({
	get SUPABASE_SERVICE_ROLE_KEY() {
		return privateEnv.SUPABASE_SERVICE_ROLE_KEY;
	}
}));
vi.mock('$app/env/public', () => ({
	SVELTE_PUBLIC_SUPABASE_URL: 'https://placeholder.supabase.co',
	SVELTE_PUBLIC_SUPABASE_ANON_KEY: 'anon'
}));

const { readJsonBody, readJsonObject, requireUser, rethrowHttpError, serviceRoleClient } =
	await import('./apiRequest');

function request(body: string, headers: Record<string, string> = {}) {
	return new Request('https://example.test/api/anything', { method: 'POST', headers, body });
}

beforeEach(() => {
	createClient.mockClear();
	getUser.mockReset();
	getUser.mockResolvedValue({ data: { user: { id: 'u1' } }, error: null });
	privateEnv.SUPABASE_SERVICE_ROLE_KEY = 'service-key';
});

afterEach(() => {
	vi.restoreAllMocks();
});

describe('requireUser', () => {
	it('401s on a missing Authorization header without building any client', async () => {
		await expect(requireUser(request('{}'))).rejects.toMatchObject({
			status: 401,
			body: { message: 'Unauthorized' }
		});
		expect(createClient).not.toHaveBeenCalled();
	});

	it('401s on a header that is not a Bearer token', async () => {
		await expect(requireUser(request('{}', { Authorization: 'Basic abc' }))).rejects.toMatchObject({
			status: 401
		});
		expect(createClient).not.toHaveBeenCalled();
	});

	it('401s on a token Supabase does not recognise', async () => {
		getUser.mockResolvedValue({ data: { user: null }, error: { message: 'bad jwt' } });
		await expect(requireUser(request('{}', { Authorization: 'Bearer bad' }))).rejects.toMatchObject(
			{ status: 401, body: { message: 'Unauthorized' } }
		);
	});

	it('401s when Supabase answers no error and no user', async () => {
		getUser.mockResolvedValue({ data: { user: null }, error: null });
		await expect(requireUser(request('{}', { Authorization: 'Bearer odd' }))).rejects.toMatchObject(
			{ status: 401 }
		);
	});

	it('returns the user, verified with a per-request anon client that persists nothing', async () => {
		const user = await requireUser(request('{}', { Authorization: 'Bearer good' }));
		expect(user).toEqual({ id: 'u1' });
		expect(getUser).toHaveBeenCalledWith('good');
		expect(createClient).toHaveBeenCalledTimes(1);
		expect(createClient).toHaveBeenCalledWith('https://placeholder.supabase.co', 'anon', {
			auth: { persistSession: false, autoRefreshToken: false }
		});
	});

	/**
	 * Why the module tells a route to call it outside its try/catch: the 401 is
	 * not an `Error`, so a catch-all keyed on `instanceof Error` cannot tell it
	 * from a crash.
	 */
	it('throws an HttpError that is not an Error instance', async () => {
		const thrown = await requireUser(request('{}')).catch((err: unknown) => err);
		expect(thrown).not.toBeInstanceOf(Error);
	});
});

describe('readJsonBody / readJsonObject', () => {
	it('413s on a body over the cap, measured in bytes rather than characters', async () => {
		// Four characters, eight UTF-8 bytes.
		await expect(readJsonObject(request('"éééé"'), 9)).rejects.toMatchObject({
			status: 413,
			body: { message: 'Request body too large' }
		});
	});

	it('413s with the route’s own message when one is given', async () => {
		await expect(
			readJsonBody(request('"éééé"'), 9, 'Too long for this route.')
		).rejects.toMatchObject({ status: 413, body: { message: 'Too long for this route.' } });
	});

	it('accepts a body of exactly the cap', async () => {
		const body = '{"a":1}';
		await expect(readJsonObject(request(body), body.length)).resolves.toEqual({ a: 1 });
	});

	it('caps before parsing: an oversized body that is not JSON is 413, not 400', async () => {
		await expect(readJsonObject(request('x'.repeat(50)), 10)).rejects.toMatchObject({
			status: 413
		});
	});

	it('400s on a body that is not JSON', async () => {
		await expect(readJsonObject(request('{nope'), 1024)).rejects.toMatchObject({
			status: 400,
			body: { message: 'Invalid JSON body' }
		});
	});

	it.each([
		['null', 'null'],
		['an array', '[1,2]'],
		['a string', '"hello"'],
		['a number', '42']
	])('readJsonObject 400s on %s', async (_label, body) => {
		await expect(readJsonObject(request(body), 1024)).rejects.toMatchObject({
			status: 400,
			body: { message: 'Body must be a JSON object' }
		});
	});

	it('readJsonBody hands back any JSON value for the route to validate', async () => {
		await expect(readJsonBody(request('[1,2]'), 1024)).resolves.toEqual([1, 2]);
		await expect(readJsonBody(request('null'), 1024)).resolves.toBeNull();
	});
});

describe('serviceRoleClient', () => {
	it('refuses to build the client without a verified caller', () => {
		privateEnv.SUPABASE_SERVICE_ROLE_KEY = 'service-key';
		expect(() => serviceRoleClient({} as User)).toThrow(expect.objectContaining({ status: 401 }));
		expect(createClient).not.toHaveBeenCalled();
	});

	it('500s naming the variable when the key is not set, without building a client', () => {
		delete privateEnv.SUPABASE_SERVICE_ROLE_KEY;
		let thrown: unknown;
		try {
			serviceRoleClient({ id: 'user-1' } as User);
		} catch (err) {
			thrown = err;
		}
		expect(thrown).toMatchObject({
			status: 500,
			body: { message: 'SUPABASE_SERVICE_ROLE_KEY is not set for this deploy context' }
		});
		expect(createClient).not.toHaveBeenCalled();
	});

	it('builds a client with the service-role key that persists nothing', () => {
		serviceRoleClient({ id: 'user-1' } as User);
		expect(createClient).toHaveBeenCalledWith('https://placeholder.supabase.co', 'service-key', {
			auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
		});
	});
});

describe('rethrowHttpError', () => {
	function caught(fn: () => never): unknown {
		try {
			fn();
		} catch (err) {
			return err;
		}
	}

	it('passes a deliberate HTTP error through untouched', () => {
		const original = caught(() => {
			throw { status: 409, body: { message: 'There is no review to add a page to' } };
		});
		expect(caught(() => rethrowHttpError(original, 'Label'))).toBe(original);
	});

	it('answers a generic 500 for anything else, logging the cause and never echoing it', () => {
		const log = vi.spyOn(console, 'error').mockImplementation(() => {});
		const cause = new Error('connect ECONNREFUSED 10.0.0.5:5432');

		const thrown = caught(() => rethrowHttpError(cause, 'Draft create failed'));

		expect(thrown).toMatchObject({
			status: 500,
			body: { message: 'Could not complete the request' }
		});
		expect(JSON.stringify(thrown)).not.toContain('10.0.0.5');
		expect(log).toHaveBeenCalledWith('Draft create failed:', cause);
	});

	it('uses the route’s own wording for the 500 when given one', () => {
		vi.spyOn(console, 'error').mockImplementation(() => {});
		expect(
			caught(() => rethrowHttpError(new Error('boom'), 'Invite failed', 'Could not create it'))
		).toMatchObject({ status: 500, body: { message: 'Could not create it' } });
	});

	it('treats a thrown non-object as unexpected', () => {
		vi.spyOn(console, 'error').mockImplementation(() => {});
		expect(caught(() => rethrowHttpError('boom', 'Label'))).toMatchObject({ status: 500 });
	});
});
