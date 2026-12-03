# AGENTS.md

Repository guidance for AI coding agents (`agy` and other `AGENTS.md` readers).
The full architectural, Supabase, Karl schema, and deployment reference lives in [CLAUDE.md](CLAUDE.md) (~55 KB — read specific sections on demand; do not `@`-include it here, since `agy` caps rule files at 24 KB).

## Package Manager & Commands

Use **Bun** (`bun.lock`, Bun pinned in `.bun-version`). Prefer `bun run <script>` (never `bun test` — unit tests run via Vitest).

```sh
bun run dev              # vite dev on :5173
bun run build            # production build (adapter-netlify)
bun run test:unit -- --run
bun run test:e2e         # playwright (builds + previews on :4173)
bun run check:ratchet    # svelte-check errors & warnings (strictly 0)
bun run lint:ratchet     # eslint error count (strictly at baseline)
bun run format:ratchet   # prettier unformatted tracked-file count (strictly at baseline)
bun run verify           # unit tests + production build + bundle & config checks
bun run verify:live      # also probes https://redline-desk.netlify.app
bun run env:status       # check active Supabase target (.env.local)
bun run env:local        # switch .env.local to local supabase stack
bun run env:hosted       # switch .env.local to hosted project (via Doppler)
bun run corpus:lock      # regenerate corpus.lock after src/lib/data/ edits
bun run audit:privileges # check public schema RPC EXECUTE privileges
```

## Critical Guardrails

- **Ratchets fail in BOTH directions (up and down).** Run `bunx prettier --write <files>` ONLY on files you added or modified — never reformat the tree, and never run `prettier` on `PLAN.md` (`.prettierignore` excludes it).
- **SvelteKit 3 configuration:** There is **no `svelte.config.js`** (ignored in SvelteKit 3). SvelteKit config lives in `vite.config.ts`. Environment variables are declared by name in `src/env.ts` and imported from `$app/env/public` or `$app/env/private` (`$env/*` and `$app/environment` are disallowed).
- **Vitest project split (`vite.config.ts`):** `src/**/*.{test,spec}.{js,ts}` and `tests/**/*.spec.ts` run in Node; `tests/**/*.test.ts` run in jsdom.
- **No direct pushes to `main`:** Branch protection (`main: require CI`) requires `test & build` and `e2e` via PR.
- **Deployments & migrations:** Netlify (`https://redline-desk.netlify.app`) deploys automatically on merge to `main`, and deploy previews share the production Supabase project (`kiynekyzqxneepjipqhg`). The Supabase GitHub App applies pending `supabase/migrations/` to production on merge to `main`.
