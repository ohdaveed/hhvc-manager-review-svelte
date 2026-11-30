import { defineEnvVars } from '@sveltejs/kit/env';

/**
 * Every environment variable the app reads through SvelteKit, declared by name
 * (SvelteKit 3; `$env/*` and the `SVELTE_PUBLIC_` prefix rule it relied on are
 * deprecated). Import them from `$app/env/public` and `$app/env/private`.
 *
 * The names are unchanged on purpose: Netlify's per-context settings, Doppler,
 * `pr.yml`'s placeholders and `scripts/env-target.ts` all use them.
 *
 * - The two Supabase values are `static`, so they are inlined at build time
 *   exactly as `$env/static/public` did -- which is why a deploy's target is
 *   fixed when it builds, and why `verify:live` can read it out of the bundle.
 * - The private ones are dynamic (read at request time) and accept a missing
 *   value, as `$env/dynamic/private` did. A missing one is handled where it is
 *   used, with a status the panels key on: no `GEMINI_API_KEY` is 501, no
 *   service-role key is 500. A stricter schema here would instead stop the
 *   server from starting, taking every page down with the one feature.
 *
 * `GEMINI_DEADLINE_MS`, `GEMINI_MAX_ATTEMPTS` and `GEMINI_TIMEOUT_MS` are not
 * here: the vendored `numberFromEnv` reads `process.env` directly, as upstream.
 */
const optional = (input: string | undefined) => input;

export const variables = defineEnvVars({
	SVELTE_PUBLIC_SUPABASE_URL: { public: true, static: true },
	SVELTE_PUBLIC_SUPABASE_ANON_KEY: { public: true, static: true },
	SUPABASE_SERVICE_ROLE_KEY: { schema: optional },
	GEMINI_API_KEY: { schema: optional },
	GEMINI_MODEL: { schema: optional },
	GEMINI_BASE_URL: { schema: optional },
	GEMINI_THINKING_LEVEL: { schema: optional }
});
