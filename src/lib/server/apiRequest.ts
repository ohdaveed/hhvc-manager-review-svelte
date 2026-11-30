import { SUPABASE_SERVICE_ROLE_KEY } from '$app/env/private';
// svelte-doctor-ignore-next-line no-public-env-secrets -- Supabase anon key is intentionally public (RLS-protected)
import { SVELTE_PUBLIC_SUPABASE_ANON_KEY, SVELTE_PUBLIC_SUPABASE_URL } from '$app/env/public';
import { error } from '@sveltejs/kit';
import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';

/**
 * The preamble every authenticated API route runs: who is calling, what they
 * sent, and -- where a route writes past RLS -- the client to write with.
 *
 * Sessions live in the browser and there is no `event.locals`, so each route
 * verifies the caller's bearer token itself. A route calls these in this order,
 * and the order is the contract:
 *
 * 1. `requireUser(request)` -- 401. **Call it OUTSIDE the route's try/catch.**
 *    A SvelteKit `HttpError` is not an `Error` instance, so a catch-all that
 *    answers a generic 500 would flatten this 401 into one.
 * 2. `readJsonObject(request, maxBytes)` (or `readJsonBody`) -- 413, then 400.
 * 3. `serviceRoleClient(caller)` -- only after the caller is verified. It bypasses
 *    RLS, so building it for an unverified caller is the escalation.
 * 4. `rethrowHttpError(err, label)` in the catch -- deliberate statuses
 *    survive, everything else is a generic 500.
 */

/**
 * Verifies the caller's Supabase session and returns the user, or throws 401.
 *
 * A missing or non-Bearer header short-circuits before any client is built.
 * Not safe inside a catch-all: see the module comment.
 */
export async function requireUser(request: Request): Promise<User> {
	const header = request.headers.get('Authorization');
	const token = header?.startsWith('Bearer ') ? header.slice('Bearer '.length) : null;
	if (!token) throw error(401, 'Unauthorized');

	// Per-request client: no session is persisted or refreshed on the server.
	const supabase = createClient(SVELTE_PUBLIC_SUPABASE_URL, SVELTE_PUBLIC_SUPABASE_ANON_KEY, {
		auth: { persistSession: false, autoRefreshToken: false }
	});

	const {
		data: { user },
		error: authError
	} = await supabase.auth.getUser(token);
	if (authError || !user) throw error(401, 'Unauthorized');

	return user;
}

/**
 * Reads the body, bounded BEFORE it is parsed -- the only cap that can apply
 * to a body not yet read. Over `maxBytes` is 413; a body that is not JSON is 400.
 *
 * Returns whatever JSON value was sent. A route that validates the whole body
 * against its own schema wants this; every other route wants `readJsonObject`.
 *
 * `tooLargeMessage` lets a route say what is too large in its own terms. It
 * defaults to generic wording because this helper serves every API route, and
 * one route's explanation would be wrong on the others.
 */
export async function readJsonBody(
	request: Request,
	maxBytes: number,
	tooLargeMessage = 'Request body too large'
): Promise<unknown> {
	const raw = await request.text();
	if (new TextEncoder().encode(raw).length > maxBytes) {
		throw error(413, tooLargeMessage);
	}
	try {
		return JSON.parse(raw);
	} catch {
		throw error(400, 'Invalid JSON body');
	}
}

/** `readJsonBody`, plus a 400 for anything that is not a plain JSON object. */
export async function readJsonObject(
	request: Request,
	maxBytes: number
): Promise<Record<string, unknown>> {
	const payload = await readJsonBody(request, maxBytes);
	if (!isPlainObject(payload)) {
		throw error(400, 'Body must be a JSON object');
	}
	return payload;
}

export function isPlainObject(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * The service-role client, which bypasses RLS. It takes the verified caller, so
 * the only way to obtain it is to hold what `requireUser` returned.
 *
 * The key is checked before the client is built, so an unset variable reads as
 * what it is. Without that the client is constructed with `undefined`, Supabase
 * answers 401, and it reaches the caller as THEIR session being bad -- a
 * misdiagnosis that points at the wrong half of the system.
 */
export function serviceRoleClient(caller: User): SupabaseClient {
	if (!caller?.id) throw error(401, 'Unauthorized');
	const serviceRoleKey = SUPABASE_SERVICE_ROLE_KEY;
	if (!serviceRoleKey) {
		throw error(500, 'SUPABASE_SERVICE_ROLE_KEY is not set for this deploy context');
	}
	return createClient(SVELTE_PUBLIC_SUPABASE_URL, serviceRoleKey, {
		auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
	});
}

/**
 * For a route's catch block. A deliberate HTTP error is rethrown so its status
 * survives; anything else is logged under `label` and answered as a 500 that
 * carries `message` and nothing of the cause, because echoing `err.message`
 * could leak a network address.
 */
export function rethrowHttpError(
	err: unknown,
	label: string,
	message = 'Could not complete the request'
): never {
	if (typeof err === 'object' && err !== null && 'status' in err) throw err;
	console.error(`${label}:`, err);
	throw error(500, message);
}
