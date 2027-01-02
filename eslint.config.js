import prettier from 'eslint-config-prettier';
import path from 'node:path';
import js from '@eslint/js';
import svelte from 'eslint-plugin-svelte';
import { defineConfig, includeIgnoreFile } from 'eslint/config';
import globals from 'globals';
import ts from 'typescript-eslint';

const gitignorePath = path.resolve(import.meta.dirname, '.gitignore');

const PRIVATE_SECRET_MESSAGE =
	'Private env is server-only; outside src/routes/api and src/lib/server this ships a secret to the browser.';
const PRIVATE_ENV_PATHS = ['$app/env/private', '$env/dynamic/private', '$env/static/private'].map(
	(name) => ({ name, message: PRIVATE_SECRET_MESSAGE })
);
// Deprecated in SvelteKit 3 and removed in 4. Declare the variable in src/env.ts
// and import it from `$app/env/public` or `$app/env/private` instead.
const DEPRECATED_ENV_PATHS = [
	'$env/dynamic/private',
	'$env/static/private',
	'$env/dynamic/public',
	'$env/static/public',
	'$app/environment'
].map((name) => ({
	name,
	message:
		name === '$app/environment'
			? '$app/environment is $app/env in SvelteKit 3.'
			: 'Deprecated in SvelteKit 3: declare the variable in src/env.ts and import it from $app/env/public or $app/env/private.'
}));

export default defineConfig(
	includeIgnoreFile(gitignorePath),

	// `includeIgnoreFile` reads ONLY the file it is handed — the root
	// `.gitignore`. Nested ignore files are invisible to it, and
	// `supabase/.temp/` is ignored by the CLI's own `supabase/.gitignore`
	// template rather than by the root one. So eslint walked into the running
	// stack's edge-runtime scratch code and reported 208 errors from it: the
	// count was 213 on a machine that had run `supabase start` and 5 on one
	// that had not, which makes any ratchet on it meaningless. That tree also
	// holds `start-secrets/`, which is not somewhere a linter should be
	// reading at all.
	{ ignores: ['supabase/.temp/**'] },
	// Third-party code the Impeccable installer writes. It is not ours to fix.
	{ ignores: ['.claude/skills/impeccable/**'] },
	js.configs.recommended,
	ts.configs.recommended,
	svelte.configs.recommended,
	prettier,
	svelte.configs.prettier,
	{
		languageOptions: { globals: { ...globals.browser, ...globals.node } },
		rules: {
			// typescript-eslint strongly recommend that you do not use the no-undef lint rule on TypeScript projects.
			// see: https://typescript-eslint.io/troubleshooting/faqs/eslint/#i-get-errors-from-the-no-undef-rule-about-global-variables-not-being-defined-even-though-there-are-no-typescript-errors
			'no-undef': 'off'
		}
	},
	{
		files: ['**/*.svelte', '**/*.svelte.ts', '**/*.svelte.js'],
		languageOptions: {
			parserOptions: {
				projectService: true,
				extraFileExtensions: ['.svelte'],
				parser: ts.parser
			}
		}
	},
	// The three guards that used to live in `.ast-grep/rules/`. They encode
	// RUNTIME failures nothing else catches -- a 401 from an unauthenticated
	// fetch, a silently-undefined env var, a server secret in a client bundle --
	// so they are errors, and `lefthook.yml` runs eslint at pre-commit to keep
	// them firing before a commit exists rather than after it is pushed.
	{
		files: ['src/**/*.ts', 'src/**/*.js', 'src/**/*.svelte'],
		ignores: ['src/routes/api/**', 'src/lib/server/**'],
		rules: {
			// Private env is server-only. This app has no `hooks.server.ts` doing
			// auth and no `event.locals`; the server surfaces are
			// `src/routes/api/**` and `src/lib/server/**`, both ignored above --
			// SvelteKit itself fails the build if client code imports the
			// latter. `GEMINI_API_KEY` is read there via `$app/env/private`
			// and must never reach a client bundle.
			'no-restricted-imports': [
				'error',
				{
					paths: [
						...PRIVATE_ENV_PATHS,
						// The private ones already carry the sharper message.
						...DEPRECATED_ENV_PATHS.filter((p) => !PRIVATE_ENV_PATHS.some((q) => q.name === p.name))
					]
				}
			]
		}
	},
	{
		// The server surfaces may read private env, but not through the
		// deprecated modules either.
		files: ['src/routes/api/**', 'src/lib/server/**'],
		rules: {
			'no-restricted-imports': ['error', { paths: DEPRECATED_ENV_PATHS }]
		}
	},
	{
		files: ['src/**/*.ts', 'src/**/*.js', 'src/**/*.svelte'],
		rules: {
			// A check that needs a syntax selector rather than a rule option.
			//
			// There used to be a second, against importing a `PUBLIC_`-prefixed name
			// (this app's prefix was `SVELTE_PUBLIC_`, and anything else resolved to
			// a silent `undefined`). SvelteKit 3 has no prefix rule: a variable is
			// public because src/env.ts declares it so, and importing one it does
			// not declare is a type error, so that failure no longer exists.
			'no-restricted-syntax': [
				'error',
				{
					selector: "CallExpression[callee.name='fetch'] > Literal[value='/api/ai/generate']",
					message:
						'Call requestGeneration() instead of fetching /api/ai/generate directly. The endpoint verifies a Supabase bearer token that requestGeneration() attaches; a bare fetch sends no Authorization header and 401s at runtime.'
				}
			]
		}
	},
	{
		// Override or add rule settings here, such as:
		// 'svelte/button-has-type': 'error'
		rules: {}
	}
);
