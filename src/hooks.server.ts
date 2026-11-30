import { sequence } from '@sveltejs/kit/hooks';
import { handleErrorWithSentry, sentryHandle } from '@sentry/sveltekit';
import type { HandleServerError } from '@sveltejs/kit/hooks';
import { isExpectedError } from '#lib/expectedError.ts';

// If you have custom handlers, make sure to place them after `sentryHandle()` in the `sequence` function.
export const handle = sequence(sentryHandle());

const sentryHandleError = handleErrorWithSentry();

// SvelteKit 3 sends expected errors here too; see `isExpectedError`.
export const handleError: HandleServerError = (input) => {
	if (isExpectedError(input)) return;
	return sentryHandleError(input as Parameters<typeof sentryHandleError>[0]);
};
