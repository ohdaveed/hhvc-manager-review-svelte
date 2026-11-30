/**
 * The global SvelteKit 3's dev modules read at import time, for Vitest.
 *
 * `$app/env/public` compiles in dev to a module that opens with
 * `const { env } = globalThis.__sveltekit_dev;`. The dev server defines that
 * global; Vitest does not, and Kit says so in its own Vite plugin ("`kit_global`
 * isn't JSON ... We may one day need to define it in Vitest somehow"). Without
 * this, every suite that imports `#lib/supabase.ts`, directly or through a
 * component, fails to load (`Cannot destructure property 'env' of
 * 'globalThis.__sveltekit_dev'`) -- 13 suites, measured on the upgrade.
 *
 * `env` is empty on purpose: it holds DYNAMIC public variables, and this app has
 * none. Both Supabase values are `static` in src/env.ts, so they are inlined
 * into that module and never read from here. A dynamic public variable added
 * later would read `undefined` in tests until it is set here.
 *
 * Remove this once Kit defines the global under Vitest itself.
 */
const g = globalThis as typeof globalThis & { __sveltekit_dev?: { env: Record<string, string> } };
g.__sveltekit_dev ??= { env: {} };
