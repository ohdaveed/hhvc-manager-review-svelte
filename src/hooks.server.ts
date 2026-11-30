import { sequence } from '@sveltejs/kit/hooks';
import { handleErrorWithSentry, sentryHandle } from '@sentry/sveltekit';

// If you have custom handlers, make sure to place them after `sentryHandle()` in the `sequence` function.
export const handle = sequence(sentryHandle());

// SvelteKit 3 passes expected errors (an API route's 401, the slug 404) to this
// hook too. Sentry 11 reads their `kind` and neither reports nor logs them.
export const handleError = handleErrorWithSentry();
