# AGENTS.md

Repository guidance for AI coding agents (`agy` and other `AGENTS.md` readers).
The full architectural, Supabase, Karl schema, and deployment reference lives in [CLAUDE.md](CLAUDE.md) and the files it points to (`scripts/`, `supabase/`, `src/lib/review/` and `src/lib/server/ai/` each have a `CLAUDE.md`; deployment is `.claude/skills/hhvc-deploy/SKILL.md`) (~33 KB — read specific sections on demand; do not `@`-include it here, since `agy` caps rule files at 24 KB).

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

<!-- antislop:start -->

## antislop

For UI, copy, people, mobile layout, code comments, or a pixel clone from a reference, read these installed skill files directly (use these paths even if a same-named global skill exists):

- Core filter, UI, copy, or code comments: `antislop`: `.agents/skills/antislop/SKILL.md`
- UI / visual: `antislop-ui`: `.agents/skills/antislop-ui/SKILL.md`
- Copy & text: `antislop-copywriting`: `.agents/skills/antislop-copywriting/SKILL.md`
- People: `antislop-human`: `.agents/skills/antislop-human/SKILL.md`
- Mobile / responsive: `antislop-layoutmobile`: `.agents/skills/antislop-layoutmobile/SKILL.md`
- Code comments: `antislop-code`: `.agents/skills/antislop-code/SKILL.md`
  Before starting UI, web, copy, or code comment work, follow the core's "Two Usage Modes" section in strict order: explicit session instruction first, then global preference, then ask. A session instruction always wins. For a resolved mode, say `antislop active: <mode> (session override).` or `antislop active: <mode> (global preference).` once before presenting findings or making edits, using the actual mode and source. Acknowledging the user's request without naming the source does not replace this notice. For a task with no UI, copy, interface, or comment surface, do not load or apply antislop and do not ask the mode question.
  Only an explicit choice of antislop during or after selects a session mode. A request to review, audit, or avoid file edits does not select a mode; read the global preference in that case. Another skill's mode does not select antislop's mode.
  If the mode is unresolved, ask during/after and end the response; wait for the answer before any UI review, planning, or concept. For read-only tasks, put the active-mode notice only at the start of the final answer, never in progress messages. For editing tasks, announce before the first edit and omit it from the final answer.
  To update antislop later: `npx antislop-ai --update`, or run `npx antislop-ai` and pick Overwrite them.

<!-- antislop:end -->
