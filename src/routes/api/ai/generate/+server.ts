import { error } from '@sveltejs/kit';
import { isConfigured, ModelOutputError, ProviderHttpError } from '#lib/server/ai/gemini.ts';
import {
	generateContent,
	generatePageSuggestions,
	generateRewrite,
	pageSuggestionsRequestSchema
} from '#lib/server/ai/generate.ts';
import { ProviderTimeoutError, RefusalError } from '#lib/server/ai/vendor/errors.js';
import { generateRequestSchema } from '#lib/server/ai/vendor/schemas.js';
import { readJsonBody, requireUser } from '#lib/server/apiRequest.ts';

/**
 * Bounds the request before parsing -- the only cap that can apply to a body
 * not yet read. Field-level limits (8,000-char `fieldText`/`prompt`, 2,000-char
 * `instruction`, the grounding page's size and depth) are the vendored
 * `generateRequestSchema`'s, the same ones the Railway backend enforced.
 */
const MAX_BODY_BYTES = 64 * 1024;

/**
 * Only Rethink sends a whole page here, so only Rethink can pass the cap: a
 * field rewrite is bounded at 8,000 characters and a draft prompt at 16,000.
 * "Rethink section" sends the same whole page (the section is a focus hint),
 * so it is not offered as a way round this.
 */
const TOO_LARGE_MESSAGE =
	'This page is too long for Rethink to read at once. Select a field in the mockup and use Fields to rewrite it individually.';

/** No `GEMINI_API_KEY` in this deploy context: 501, and the reviewer can carry on by hand. */
const NOT_CONFIGURED =
	'AI suggestions aren’t available on this site right now. You can still edit the copy by hand.';

const TIMED_OUT = 'The assistant took too long to answer. Try again.';

/** Names the first schema issue, so the reviewer sees which field, not "Invalid request". */
function describeIssue(issue: { path: PropertyKey[]; message: string }): string {
	// zod 4 types path segments as PropertyKey, and joining a symbol throws.
	const field = issue.path.map(String).join('.') || 'request';
	return `Invalid ${field}: ${issue.message}`;
}

/**
 * Maps a generation failure to the status the Railway backend used, because
 * the Rethink panel and FieldsPanel already key their copy on these:
 * refusal 422, timeout 504, cancel 499, provider HTTP error or unusable
 * model output 502.
 */
function generationError(err: unknown, signal: AbortSignal): never {
	if (err instanceof RefusalError) throw error(422, (err as Error).message);
	if (err instanceof ProviderTimeoutError) throw error(504, TIMED_OUT);
	const name = (err as { name?: string } | null)?.name;
	if (signal.aborted || name === 'AbortError') throw error(499, 'Request cancelled');
	if (name === 'TimeoutError') throw error(504, TIMED_OUT);
	if (err instanceof ProviderHttpError) {
		console.error(`Gemini returned ${err.status}:`, err.message);
		throw error(
			502,
			`The assistant couldn’t answer (status ${err.status}). Try again in a minute.`
		);
	}
	if (err instanceof ModelOutputError) throw error(502, err.message);
	// Anything else -- a network failure, a bug -- can carry an internal
	// address or detail, so it is logged here and never echoed to the caller.
	// The message is a fixed literal for the same reason.
	console.error('AI generate error:', err);
	throw error(500, 'The assistant couldn’t answer (status 500). Try again in a minute.');
}

export async function POST({ request }) {
	// Outside any try, and first: without it the route is an open relay that
	// spends GEMINI_API_KEY on whatever it is handed.
	await requireUser(request);

	// Not `readJsonObject`: the request schemas below name what is wrong with a
	// body of any shape.
	const body = await readJsonBody(request, MAX_BODY_BYTES, TOO_LARGE_MESSAGE);

	if ((body as { task?: unknown } | null)?.task === 'page-suggestions') {
		const suggestionsParsed = pageSuggestionsRequestSchema.safeParse(body);
		if (!suggestionsParsed.success) {
			throw error(400, describeIssue(suggestionsParsed.error.issues[0]));
		}
		if (!isConfigured()) throw error(501, NOT_CONFIGURED);
		const signal = request.signal;
		try {
			return Response.json(
				await generatePageSuggestions({
					page: suggestionsParsed.data.page,
					sectionKey: suggestionsParsed.data.sectionKey,
					signal
				})
			);
		} catch (err) {
			generationError(err, signal);
		}
	}

	const parsed = generateRequestSchema.safeParse(body);
	if (!parsed.success) throw error(400, describeIssue(parsed.error.issues[0]));

	if (!isConfigured()) throw error(501, NOT_CONFIGURED);

	const signal = request.signal;
	const input = parsed.data;
	try {
		if (input.task === 'content') {
			return Response.json(
				await generateContent({ prompt: input.prompt, page: input.page, signal })
			);
		}
		if (input.task === 'rewrite-field') {
			return Response.json(
				await generateRewrite({
					fieldText: input.fieldText,
					instruction: input.instruction,
					page: input.page,
					signal
				})
			);
		}
	} catch (err) {
		generationError(err, signal);
	}
	// compliance-audit needs the backend's retrieval index, which did not move here.
	throw error(400, `Task "${input.task}" is not supported.`);
}
