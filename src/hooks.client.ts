import { dev } from '$app/env';
import * as Sentry from '@sentry/sveltekit';
import { handleErrorWithSentry, replayIntegration } from '@sentry/sveltekit';
import { SENTRY_DATA_COLLECTION } from '#lib/sentryDataCollection.ts';

Sentry.init({
	dsn: 'https://e4c7ea0261da54a48a483333866a05cd@o4511996254093312.ingest.us.sentry.io/4511996261629952',

	// One Sentry project serves every deploy, so this is the only thing telling
	// a preview's errors apart from production's. Stamped at build time by
	// `deployContext()` in vite.config.ts.
	environment: __SENTRY_ENVIRONMENT__,

	// The wizard ships 1.0 -- every transaction, forever. That is a quota
	// decision nobody makes deliberately, so production samples at 10% and
	// development keeps the full picture where the volume is a handful of
	// requests and the detail is what you want.
	tracesSampleRate: dev ? 1.0 : 0.1,

	// Session replay records what a reviewer does on the page, and what they do
	// here is type copy for SF.gov. Recording a routine editing session is not
	// something to enable by default, so no session is sampled for its own sake
	// -- replay is kept only where it pays for itself, around an actual error.
	replaysSessionSampleRate: 0,
	replaysOnErrorSampleRate: dev ? 0 : 1.0,
	integrations: [replayIntegration()],

	// Shared with the server's init, and stated in full: see the module.
	dataCollection: SENTRY_DATA_COLLECTION
});

// SvelteKit 3 passes expected errors (your own `error(4xx)`, its 404s) to this
// hook too. Sentry 11 reads their `kind` and neither reports nor logs them, so
// only real crashes and 5xx reach Sentry, as under SvelteKit 2.
export const handleError = handleErrorWithSentry();
