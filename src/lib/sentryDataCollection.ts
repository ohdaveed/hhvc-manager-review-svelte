/**
 * What Sentry may collect, for both `Sentry.init`s: the browser's in
 * hooks.client.ts and the server's in instrumentation.server.ts. One object, so
 * the two cannot drift apart; they used to be kept in step by hand.
 *
 * Sentry 11 turned every category ON by default: an unset `dataCollection`
 * now sends cookies, request and response headers, bodies, gen-AI inputs and
 * outputs and database query data. Sentry 10 sent almost none of that, and this
 * app only ever said so for two of them. Everything is therefore stated here,
 * at Sentry 10's level (the baseline from Sentry's own v10-to-v11 guide), so
 * the upgrade changed nothing about what leaves a reviewer's browser.
 *
 * The two the app cared about before, and why:
 * - `userInfo`: the signed-in reviewer's identity.
 * - `httpBodies`: request payloads, which here are the very copy edits under
 *   review and whatever is in flight to the AI proxy -- on the server, a
 *   reviewer's field text on its way to Gemini.
 * Neither is needed to diagnose an error, and the safe setting is the one that
 * does not have to be remembered.
 *
 * Headers are kept, minus the ones that identify a person or a network path:
 * Sentry 10 scrubbed those, and its denylist is repeated here. The bearer token
 * the AI proxy needs travels in `Authorization`, which Sentry scrubs by key
 * name in either version.
 */
import type { init } from '@sentry/sveltekit';

type DataCollection = NonNullable<NonNullable<Parameters<typeof init>[0]>['dataCollection']>;

/**
 * Every category must be stated, so a category a later Sentry adds -- which
 * would be collected by default -- fails `svelte-check` here until someone
 * decides. Three are left at Sentry's default on purpose: stack-frame
 * variables and context lines were collected under Sentry 10 too, and this app
 * uses no message queues.
 */
type EveryCategoryStated = Required<
	Omit<DataCollection, 'queues' | 'stackFrameVariables' | 'frameContextLines'>
>;

const DENY_IDENTIFYING = { deny: ['forwarded', '-ip', 'remote-', 'via', '-user'] };

export const SENTRY_DATA_COLLECTION = {
	userInfo: false,
	cookies: false,
	httpHeaders: { request: DENY_IDENTIFYING, response: DENY_IDENTIFYING },
	httpBodies: [],
	urlQueryParams: DENY_IDENTIFYING,
	genAI: { inputs: false, outputs: false },
	mcp: { inputs: false, outputs: false },
	databaseQueryData: false,
	graphQL: { document: false, variables: false }
} satisfies EveryCategoryStated;
