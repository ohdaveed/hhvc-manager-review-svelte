import { supabase } from '#lib/supabase.ts';

/**
 * Thrown when the proxy (or the backend it forwards to) answers with a
 * non-OK status. Carries the HTTP status so a caller can tell a usage cap from
 * a refusal from a caller-side problem (nothing branches on it today; the
 * Rethink provider fallback that did is gone), and carries the backend's own
 * message when the response body has
 * one: the bare `new Error('API Error')` this replaces discarded both, and
 * "API Error" is the literal string a reviewer saw during live verification
 * of the provider cap.
 */
export class GenerationError extends Error {
	readonly status: number;

	constructor(status: number, message: string) {
		super(message);
		this.name = 'GenerationError';
		this.status = status;
	}
}

/** What a reviewer reads when the proxy answers 401. */
export const SESSION_EXPIRED = 'Your sign-in has expired. Sign in again to use the assistant.';

/**
 * Calls the AI proxy on behalf of the signed-in user.
 *
 * The proxy attaches the backend token server-side and rejects callers without
 * a valid Supabase session, so the access token has to travel with the request.
 */
export async function requestGeneration(payload: Record<string, unknown>, signal?: AbortSignal) {
	const {
		data: { session }
	} = await supabase.auth.getSession();
	if (!session) throw new Error('You must be signed in to use AI assistance.');

	// This IS requestGeneration: the one sanctioned caller, and the function that
	// attaches the bearer token every other caller must go through. `.ast-grep/`
	// excluded this file by path; eslint marks it at the call site instead, which
	// is harder to widen by accident. The directive sits directly above the code
	// on purpose -- `disable-next-line` applies to the very next line, so a
	// comment between the two silently disables nothing.
	// eslint-disable-next-line no-restricted-syntax
	const res = await fetch('/api/ai/generate', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			Authorization: `Bearer ${session.access_token}`
		},
		body: JSON.stringify(payload),
		// Optional, so callers that pass none are unaffected. `RethinkPanel.svelte`
		// passes one: it offers Cancel and aborts a superseded request.
		signal
	});

	if (!res.ok) {
		const body: unknown = await res.json().catch(() => null);
		const backendMessage =
			body &&
			typeof body === 'object' &&
			typeof (body as { message?: unknown }).message === 'string'
				? (body as { message: string }).message
				: '';
		// A 401 is the proxy rejecting the session, and its body says only
		// "Unauthorized" -- which is what a reviewer saw, with nothing to do about
		// it. The fix is always the same, so say it.
		if (res.status === 401) throw new GenerationError(401, SESSION_EXPIRED);
		throw new GenerationError(
			res.status,
			backendMessage ||
				`The assistant couldn’t answer (status ${res.status}). Try again in a minute.`
		);
	}
	return res.json();
}
