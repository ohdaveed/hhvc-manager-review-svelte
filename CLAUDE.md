# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A review tool for SF.gov Healthy Housing and Vector Control (HHVC) page mockups. Reviewers sign in with a Supabase magic link, land on a page that resumes their review, browse mockup pages rendered from static content modules, and edit copy inline with AI rewrite assistance. They can also describe a page that does not exist yet and have it drafted by AI. It is a port of a vanilla-JS app; parts of that app are still in the tree as porting reference.

## Commands

Package manager is **bun** (`bun.lock`). Prefer `bun run <script>`.

```sh
bun run dev              # vite dev, port 5173
bun run build            # production build (adapter-netlify)
bun run check            # svelte-check — see baseline note below
bun run lint             # prettier --check . && eslint .
bun run format           # prettier --write .

bun run test:unit -- --run                      # all unit tests, once
bun run test:unit -- --run path/to/file.test.ts # a single file
bun run test:unit                               # watch mode
bun run test:e2e                                # playwright (builds + previews on :4173)

bun run verify           # unit tests + production build, one PASS/FAIL line each
bun run verify:live      # also probes the deployed site (published commit, root 200, proxy 401s, bundle leak scan)
bun run audit:privileges # which functions in `public` an anon/authenticated caller can EXECUTE
bun run lint:ratchet     # asserts the eslint error count is exactly at baseline
bun run check:ratchet    # asserts the svelte-check error count is exactly at baseline

bun run env:status       # which Supabase target local development points at
bun run env:local        # point it at the local stack (values read from `supabase status`)
bun run env:hosted       # point it at the hosted project (values from Doppler, else `.env.hosted`)
```

### Supabase target and scripts

Run `bun run env:status` before assuming which database you are developing against: pointed at the wrong one, the app still renders its mockups and looks like it works. Before switching targets or running `corpus:import` or `audit:privileges`, read `scripts/CLAUDE.md`. Never "fix" a database TLS error with `rejectUnauthorized: false`.

`verify` writes full output to `$TMPDIR/hhvc-verify.log` and prints only a summary — read the log only when a line says FAIL. `SITE_URL=...` retargets the live probes.

The same gates run in CI on every PR (`.github/workflows/pr.yml`), and `main` requires them — see Branch protection below. Running `verify` locally is the fast check; it is not what decides whether a PR can merge.

### Vitest project split

`vite.config.ts` defines two projects, and the file's **location** decides which runs it:

- `src/**/*.{test,spec}.{js,ts}` → **server** project, node environment
- `tests/**/*.test.ts` → **client** project, jsdom with browser resolve conditions
- `tests/**/*.spec.ts` → **server** project, node environment. The server project's
  `include` covers `tests/**` too and excludes only `tests/**/*.test.ts`, so the
  extension — not just the directory — decides. A node-only test that needs `fs`
  belongs here (`tests/seedHosted.spec.ts`); a `.test.ts` alongside it gets jsdom.

A test placed in the wrong directory gets the wrong environment.

**The client project loads `tests/setup/jsdomStorage.ts`, and on Node 25+ it is load-bearing.** Node now defines its own global `localStorage`, which without `--localstorage-file` evaluates to `undefined` and hides jsdom's — so every test touching storage fails in `beforeEach` (`Cannot read properties of undefined (reading 'clear')`), measured as the 11 `rails`/`present` tests in `tests/pageData.test.ts` on Node 26. The setup file restores jsdom's `localStorage`/`sessionStorage` only when the global is unusable, so on older Node it does nothing. If a storage test fails only on one machine, `NODE_OPTIONS=--no-experimental-webstorage` is the quick confirmation. CI doesn't pin Node, so it can be green while a developer is red. E2E is separate: `**/*.e2e.{ts,js}`, matched by `playwright.config.ts`.

### Landing page and AI-drafted pages

`/` is a page, not a redirect: signed in, it leads with the reviewer's resume point, the progress denominator and the propose-a-page form, then lists every page; signed out, it explains the tool and offers sign-in. The old root redirect is gone, so nothing should assume `/` forwards anywhere.

A drafted page is not in the static corpus, so its content lives in `draft_pages` (`supabase/migrations/20261123100000_draft_pages.sql`): title, description, `content` jsonb, and a `state` of `drafting`, `ready` or `failed`. **The table has only a SELECT policy** (and only `GRANT SELECT`) — every write goes through `POST`/`PATCH /api/pages`, which verifies the caller's bearer token first and then writes with the service-role key. The review decision (status, manager notes, checks) stays on `pages`; the two rows share a `path`.

That `path` is the reserved form `draft:<uuid>`, not a derived slug, so a draft cannot collide with a corpus slug or with another draft. **`reviewHrefFor` in `#lib/corpus/draftPath` is the single place a `pages.path` becomes a link** — it sends `draft:<uuid>` to `/review/draft/<uuid>` and everything else to `/review/<slug>`. Build review links through it rather than interpolating a path, or a draft will 404 under `/review/[slug]`.

`/review/draft/[id]` is the **one route with `ssr = false`**, and it is only that one on purpose. A draft is `TO authenticated` and sessions live in the browser, so a server render has no session and would report a good draft as missing. Opting this single route out is what leaves `/review/[slug]`'s pure, static 404 guard — and `tests/reviewSlug404.spec.ts` — untouched for the thirty-five corpus pages; making `[slug]` fall back to a database read would have turned that guard into a network call. A draft renders under a provenance banner that says whether it is drafting, ready, stale or failed.

## Architecture

### Content pipeline

Page content lives as plain TypeScript modules in `src/lib/data/`, one per mockup page, aggregated by `src/lib/data/index.ts` into `allPages`. Each exports `{ slug, type, title, summary, sections[] }` (there is no page-level `audience` field: it was retired on 2026-11-26, and a "Who this information is for" list is an ordinary section), where sections carry `paragraphs`/`bullets` plus a `karl` field describing how that block maps to SF.gov's Karl/Wagtail CMS fields, and `editorStatus`/`editorNote` describing the mockup's provenance. Those notes are review material — treat them as content, not comments.

`src/lib/stores/pageData.svelte.ts` derives the routable id at construction time: `sf.gov/topic-x--about` becomes `topic-x--about` (strip `sf.gov/`, slashes to dashes). So `/review/[slug]` matches that derived id, **not** the `slug` field in the data module. Adding a page means adding the module and exporting it from `index.ts`; nothing else registers it.

**A section with `cards` carries a `cardClass`** — `'authored'`, `'title-only'` or `'inherits'` — saying whose words Karl publishes for those cards, and with it which Karl panel the section can land in. It is authored data: `classifySection` in `#lib/legacy-core/card-inheritance.js` reads that field and nothing else, and a card section without one is undecided, which the transcript flags. It used to be inferred by regex from the `karl` note, so rewording a note could move a placement; `src/lib/karl/cardClassMigration.test.ts` guards every class those regexes had decided when they were removed (2026-11-28): changing one on purpose means editing `__fixtures__/cardClassOracle.json` with it, while new pages, new sections and a newly decided `unknown` pass untouched. An AI-drafted page is the one exception: the drafting schema has no `cardClass`, so `classifyDraftSection` in `#lib/karl/cardClass` still reads a draft's card class from its note. Changing a `cardClass` moves no `content_hash`, so it needs no `corpus:lock`.

**An internal card in an `inherits` or `title-only` section is an inherited card, and is not a field of the page it sits on** (decision D2). `#lib/karl/inheritedCards` is the one definition. The mockup draws it with the linked page's title (and, for `inherits`, its summary) as recorded, read-only, under a "From the linked page" link. `pageStore` leaves its fields out of the review's field map, so an edit saved against one reads as orphaned. Reading level and plain language skip it, because it is judged on the page it links to. **`extractCopy` keeps those fields on purpose**: the corpus lock hashes it, and dropping them there would move a `content_hash` every time a `cardClass` changed.

**A section can carry an `image`** (`{ src, alt, width, height, credit }`), with the file under `static/images/mockup/`. Karl has a verified home for one in only two places — an Information section's `Image` block and a Campaign Spotlight's image — and `findImageIssues` in `#lib/corpus/sectionImage` enforces Karl's image rules against the real files (minimum size per placement, alt text, attribution). Two rules it cannot check were checked by eye when each photo was chosen: no text in the image, and no abstract or posed-stock photography. A watermark counts as text, which is why no photo comes from the NYSIPM gallery.

### Two parallel state systems

These are separate and easy to confuse:

- **`#lib/stores/pageData.svelte.ts`** — Svelte 5 runes class (`pageStore`). Holds the mockup pages as shown (base copy, with saved edits hydrated in and unsaved changes typed on top), each page's base copy, the selection and the unsaved changes. None of that review data is persisted from here; what it does keep in `localStorage` is per-device chrome and progress: collapsed rails, shortcuts on/off, preview width, the Karl outline switch, and Build in Karl progress.
- **`#lib/stores/reviewState.ts`** — Svelte 4 `writable` stores (`pagesStore`, `editsStore`) backed by Supabase, with realtime channels and optimistic-update-then-rollback. This is the persistent side.

**The join between them lives in `#lib/review/fieldCopy`**, and nowhere else. "What does this field show and why" and "what does the saved review say this page reads" need both systems, and each component used to assemble the answer itself from `$pagesStore` and `$editsStore`. Ask `fieldCopy` (`#lib/review/fieldCopy.svelte.ts`, the reactive face) by page id and field id instead: `liveRow`, `recordedPage` (the copy as recorded), `statusOf` (unedited, current, expired, orphaned or in flight), `staleEditsOn`, `savedEditsOn`, `reviewRecord` (what the transcript takes) and `syncStatus`. The rules are the pure functions in `#lib/review/fieldCopy.ts`, built on the primitives in `#lib/corpus/overlay.ts`: one key (`pageFieldKey`), one live-row lookup (`liveRowFor`) and one newest-edit-per-field fold (`latestEdits`). Do not pass the two stores into a helper from a component, and do not write a second key or fold.

**Writing goes through `#lib/review/unsavedChange`**, the other half of that join. Everything a reviewer does to a field — type, accept or reject a suggestion, undo, cancel, save, ask the assistant — is a rule in `#lib/review/unsavedChange.ts` (`createUnsavedChanges`, with the book of changes, the insert, the hash and the assistant call handed in), and `unsavedChange` in `#lib/review/unsavedChange.svelte.ts` is the face components call. `pageStore` keeps the unsaved changes and suggestions; no component assigns to `pageStore.unsavedChanges`, `pageStore.suggestions` or `pageStore.agentRec`. Saving is the only step that records an edit, and `saveInlineEdit` has exactly one caller, that module.

**Before editing anything in `src/lib/review/`, `src/routes/review/+layout.svelte` or `src/routes/+page.svelte`, read `src/lib/review/CLAUDE.md`**: which module owns what, and what the stores hold during a save. Three rules from it: do not reorder the layout's three effects, do not reload a review that is `ready`, and do not count or export `$editsStore` rows directly (`fieldCopy.savedEditsOn` is the fold).

### AI proxy

The browser never holds the model key. Call `/api/ai/generate` through `requestGeneration()` in `#lib/ai/generate`; a bare `fetch` will 401. The route calls Gemini directly and there is no Railway backend any more. Before changing the route, the prompts, the model, the thinking level or the 55s budget, read `src/lib/server/ai/CLAUDE.md`.

### Supabase

Before writing a migration, policy or database function, read `supabase/CLAUDE.md`. RLS is on for all five tables: everyone signed in reads everything, `edits` is append-only, and `reviews` and `draft_pages` have no client write policy. `import_corpus_version` lives in the `private` schema on purpose; a new function in `public` is callable by `anon` unless revoked.

Client-side only. Sessions live in the browser and there is no `event.locals`; each API route verifies the bearer token itself through `requireUser` in `src/lib/server/apiRequest.ts`, which the three routes share and which uses a per-request client (`persistSession: false`). Schema is `supabase/migrations/`: `reviews`, `pages`, `comments`, `edits`, `draft_pages`.

`src/hooks.server.ts` does exist, but it is Sentry's and nothing else — `sequence(sentryHandle())` plus `handleErrorWithSentry()`. It establishes no session and populates no `locals`, so it is not a place to reach for auth: adding one there would put a server-side session beside the browser-side one and give two answers to who the caller is.

**Sentry is on v11, and two things in its setup are load-bearing.** First, SvelteKit 3 passes every error to `handleError`, including your own `error(4xx)` (`kind: 'app'`) and its 404s (`kind: 'framework'`), which SvelteKit 2 never did; Sentry 11 reads `kind` and neither reports nor logs those, so only `'unknown'` errors and 5xx reach it. Sentry 10 could not tell (it read a top-level `status` SvelteKit 3 sets only in dev), which is why `isExpectedError` wrapped both hooks until the upgrade; do not drop back to 10 without it. Second, **Sentry 11 collects every `dataCollection` category by default** -- cookies, headers, bodies, gen-AI inputs and outputs -- where Sentry 10 collected almost none. `#lib/sentryDataCollection.ts` states all of them at Sentry 10's level and both inits import it. A category left out of it would be collected, so the object `satisfies` a type that requires every category but three left at the default on purpose: a category a later Sentry adds fails `svelte-check` there until someone decides. `src/hooks.server.test.ts` pins the first half against a real Sentry client.

### Legacy port

`src/lib/legacy-core/` holds ported vanilla-JS modules still in use (`karl-transcript.js` drives Build in Karl and the Markdown transcript via `#lib/karl/placement` and `#lib/karl/handoff`, `karl-blocks.js` the Karl field mapping, `card-inheritance.js` the card classifier). The old entry point `src/legacy_main.js` is **gone** — it was imported by nothing and its unresolved `./review/*.js` imports were 52 of the 76 `bun run check` errors. The CSS half of that port is gone too: the legacy component stylesheets, `src/routes/layout.css` and the `@sfgov/design-system` dependency were deleted. What remains in `src/css/` is `sfds.css` and `theme.css`, the live SFDS token layer `src/app.css` imports.

## Configuration gotchas

**There is no `svelte.config.js`, and SvelteKit 3 does not read one.** All SvelteKit config lives in the `sveltekit({ ... })` plugin options in `vite.config.ts` — adapter, `compilerOptions` and `version` together. Older documentation and snippets will tell you to create `svelte.config.js`; on SvelteKit 3 it is simply ignored.

**Every environment variable is declared by name in `src/env.ts`** and imported from `$app/env/public` or `$app/env/private` (SvelteKit 3). There is no prefix rule any more: a variable is public because `env.ts` says `public: true`, and importing one it does not declare is a type error. The names kept their `SVELTE_PUBLIC_` prefix so Netlify, Doppler, `pr.yml` and `scripts/env-target.ts` needed no change. The two Supabase values are `static`, so they are inlined at build time and must exist before the build runs, not just at runtime; the private ones are dynamic and accept a missing value, which the code using them turns into a 500 or 501. `$env/*` and `$app/environment` are deprecated (removed in SvelteKit 4), and `eslint.config.js` refuses them everywhere, alongside its older rule that private env stays in `src/routes/api/**` and `src/lib/server/**`.

**Under Vitest, `$app/env/public` needs `tests/setup/sveltekitGlobals.ts`.** Its dev module reads `globalThis.__sveltekit_dev`, which the dev server defines and Vitest does not; both Vitest projects load the setup file. Kit's own source notes it may define the global under Vitest one day, at which point the file can go.

Locally they come from `.env.local` (untracked). **CI has no `.env.local`, so `pr.yml` sets placeholders** — `SVELTE_PUBLIC_SUPABASE_URL=https://placeholder.supabase.co` and `SVELTE_PUBLIC_SUPABASE_ANON_KEY=ci-placeholder-anon-key`. They are deliberately not secrets: the build fails without _some_ value because `src/lib/supabase.ts` calls `createClient` at module scope, but CI is checking that the app builds, not that it reaches Supabase, and placeholders keep the workflow working on fork PRs where secrets are not injected. `GEMINI_API_KEY` is a dynamic private variable and is not needed to build. A CI job that genuinely needs to talk to Supabase would need real values added as repo secrets first — no job does today.

**`bun run lint` is red on the current tree**, both halves: `prettier --check .` on 37 tracked files and `eslint .` on **1** error. Because the script is `prettier && eslint`, a prettier failure means eslint never runs — so anything that needs eslint must invoke it directly. This is why CI reports lint without blocking on it. Do not "fix" it by reformatting the tree as a side effect of unrelated work.

**The eslint count is ratcheted, and the number it ratchets is not the one you get by running eslint yourself unless your ignores are current.** `bun run lint:ratchet` asserts 1 and fails in both directions — up, because new errors are not accepted; down, because a baseline nobody tightens only rots. It runs as a blocking step inside `test & build`, not in the non-blocking `review` job, since a ratchet that cannot fail the merge is a report.

**A drop in the eslint count can be a rule switching itself off, not a fix.** `eslint-plugin-svelte` rules declare the SvelteKit majors they run on, and before 3.24 `svelte/no-navigation-without-resolve` listed only 1 and 2. On the SvelteKit 3 upgrade the count fell from 2 to 1 with nothing fixed: that rule had gone inert everywhere, and a probe with a bare `goto('/review/abc')` and `href="/login"` passed clean. Before banking a lower baseline, check the error that disappeared still fires on code that should fail.

The 1 (2 until `env-target.ts`'s unread `listening = false` was dropped, 2026-12-01; 3 until `card-inheritance.js`'s `@ts-nocheck` was waived inline, 2026-11-26; 4 until `karl-transcript.js`'s, 2026-11-23; 5 until `karl-blocks.js`'s, 2026-11-21) replaces the 11 recorded at `d2b1f5f`, but the gap that mattered was neither figure: **a machine that had run `supabase start` counted 213.** `eslint.config.js` derives its ignores from `includeIgnoreFile(.gitignore)`, which reads only the file it is handed — so `supabase/.temp/`, ignored by the Supabase CLI's own nested `supabase/.gitignore`, was invisible to it, and eslint walked into the running stack's edge-runtime scratch code for 208 of those errors. That tree also holds `start-secrets/`, which is not somewhere a linter should be reading. It now carries an explicit `{ ignores: ['supabase/.temp/**'] }`; without it the ratchet would compare a number that depends on whether your local stack is up.

**The prettier count is ratcheted too, and it counts TRACKED files, not `.`.** `bun run format:ratchet` asserts 37 and fails in both directions, as a blocking step in `test & build` beside the other two. **The denominator is deliberately not recorded**: the tracked-file total moves with every PR, so writing it down here only guarantees it goes stale, while the 37 cannot drift silently because the ratchet enforces it. It does not make formatting blocking — the pre-existing drift stays, and reformatting the tree as a side effect of unrelated work is still the thing not to do — it asserts the count cannot rise, which nothing did before: `bun run lint`'s prettier half is red, the `&&` short-circuits, and a PR adding newly unformatted files failed no gate.

It enumerates `git ls-files` because a tree-wide count is **machine-dependent**, the same defect that had eslint reading 213 on one machine. Measured 2026-11-24 with agent scratch present: `prettier --list-different .` reported **78** files, of which 28 were in `.superpowers/` and `.impeccable/` — untracked but **not gitignored**, so `.prettierignore` does not exclude them and prettier walks in. Tracked files are what CI and a fresh clone have. The 98 this section used to record was such a count. Note `--ignore-unknown` is required, since `git ls-files` includes `.png` and `.sql` that prettier has no parser for.

**`bun run check` is at zero errors**, as of 2026-11-22. It was 23 that morning and 76 before `legacy_main.js` was removed. Expect zero and treat anything else as a regression in your own branch — the long-lived baseline this section used to describe is gone, along with the habit of reading a non-zero number as normal.

**`bun run check:ratchet` enforces zero**, as a blocking step inside `test & build` beside `lint:ratchet`. It fails in both directions, so a fixed error has to be banked by lowering the baseline rather than left as slack. The non-blocking `check` in the `review` job stays, for the annotations and the summary table. Raising the baseline is a decision, not a fix.

**Warnings are at zero and gated too**, as of 2026-11-22 (eight that morning). Five were `state_referenced_locally` on a field id that must be evaluated once -- `nextFieldId` increments a module counter, so reading the prop reactively would mint a new id on every change and break label/input pairing and hydration; `untrack` states that. One was a real a11y defect: `aria-invalid` on a bare `<fieldset>`, implicitly `role="group"`, which does not support the attribute -- so an errored choice group's state was announced by nothing. ARIA models the two types differently, so it now sits on the `radiogroup` for radios and on each input for checkboxes.

The last two are **suppressed, not fixed, and deliberately so.** Svelte's `a11y_no_noninteractive_tabindex` and axe's `scrollable-region-focusable` contradict each other on a focusable scroll container: deleting `tabindex="0"` from the mockup container to satisfy Svelte fails 5 of the 7 specs in `tests/accessibility.e2e.ts` (`scrollable-region-focusable (serious): Scrollable region must have keyboard access`), measured. axe gates CI, so axe wins, and each `svelte-ignore` carries that reasoning inline. **Do not "fix" either warning by removing the attribute.** Raising `WARNING_BASELINE` is allowed where a suppression carries a justification a later reader can check -- not merely silence.

The ratchet passes `--tsconfig`, which bounds svelte-check to `tsconfig.json`'s `include` allowlist (`src`, `tests`, `vite.config.ts`, `playwright.config.ts`; since SvelteKit 3 the generated `$app/tsconfig` it extends sets none). That is load-bearing: without it svelte-check walks every subdirectory but `node_modules`, which would pull in `supabase/.temp` and make the count depend on whether `supabase start` has been run — the defect that had eslint counting 213 on one machine and 5 on another. `--ignore` is not an alternative; it only applies with `--no-tsconfig`.

**Reading level and plain-language errors are ratcheted per page**, by `src/lib/analysis/corpusComprehension.test.ts` against `__fixtures__/comprehensionBaseline.json`. axe cannot test cognitive accessibility (#51), so this is the automated guardrail on whether the public can understand a page. It runs in the unit suite, so it gates `test & build`. It fails both ways: a page that reads harder than recorded, newly exceeds its declared `reading` target, or gains an error-severity plain-language finding fails; so does a page that improved without the fixture being lowered. A failing run prints the fixture it expects, so update it by copying that, never by hand. Plain-language warnings are advice and never gate. A range target such as `Grade 4–6` is judged against its upper bound. **It guards the corpus only.** Saved edits live in the database, which CI cannot read, so an edit that makes a page harder to read fails nothing here; the Analysis panel, which judges the copy as shown, is where that is caught.

**A green test suite does not mean the build passes.** Unit tests don't import the legacy modules, so a broken one there (e.g. duplicate `export { ... }` blocks in `karl-blocks.js`, which rolldown rejects) fails only at build. Run `bun run verify` before claiming a change is good.

## Deployment

Netlify site `redline-desk` (`https://redline-desk.netlify.app`) deploys automatically: merging to `main` publishes production and every PR gets a preview. Read the `hhvc-deploy` skill (`.claude/skills/hhvc-deploy/SKILL.md`) before any deploy, environment variable, auth URL or migration work. What to know even without it:

- **A deploy preview reads and writes the production database**, and its AI rewrites spend the production `GEMINI_API_KEY`.
- **Merging to `main` applies pending migrations to production.** Check what is pending before merging, not after.
- **`supabase db push` targets whichever project was linked last.** Check `supabase/.temp/project-ref` first.
- **Never leave a released `*.netlify.app` host in the Supabase auth allow-lists.** Anyone can claim the name, and magic-link redirects carry the session.
- **A `ready` deploy is not proof that it is being served.** `bun run verify:live` checks the published commit.

## Branch protection

`main` is governed by repository ruleset **`main: require CI`** (id `21203092`), scoped to `~DEFAULT_BRANCH` so it follows a rename. It is `active` with **no bypass actors** — the repo owner is subject to it too, and `current_user_can_bypass` reads `never`.

| Rule                     | Effect                                                                                                       |
| ------------------------ | ------------------------------------------------------------------------------------------------------------ |
| `required_status_checks` | `test & build` and `e2e` must pass; not `strict` (since 2026-11-29), so a PR need not be current with `main` |
| `pull_request`           | changes must arrive via a PR (0 approvals — it gates the path, not review)                                   |
| `non_fast_forward`       | force-pushes to `main` are refused                                                                           |

The contexts are matched against the **job names** in `pr.yml`. Renaming a job there without updating the ruleset silently drops that gate — the check simply stops being reported under the required name.

**Both required checks are aggregator jobs**, so the work can run in parallel under one required name: `test & build` passes only when `lint & ratchets`, `unit tests` and `build` all succeeded, and `e2e` only when all four shards did. A new blocking step goes in one of the jobs an aggregator `needs`; a step in a job outside that list blocks nothing. **The ruleset is not `strict`**, turned off on 2026-11-29 because every PR that landed first sent the others back to merge `main` in and re-run CI. The cost is that two PRs green on their own can break `main` together, so `pr.yml` also runs on push to `main`: that run gates nothing (the merge already happened) and is how a broken `main` shows up. It is also what saves the caches PRs restore (a PR can read caches from its own ref and from `main`, nothing else). Turning `strict` back on makes that post-merge run redundant again.

Consequences worth knowing before working here:

- There is no direct push to `main`, for anyone. A `git push origin main` is rejected with `GH013: Repository rule violations found`.
- A red PR cannot be merged, including by the owner, so the workflow is a gate rather than a report.
- The escape hatch is editing or disabling the ruleset at `github.com/ohdaveed/hhvc-manager-review-svelte/rules` — a deliberate, visible act. Prefer fixing the build.
- Stacked PRs targeting another branch are unaffected; the ruleset only covers the default branch. Note that GitHub requires the async merge endpoint (`PUT /repos/{owner}/{repo}/pulls/{n}/merge-async`) for a PR that is part of a stack — `gh pr merge` fails on those with a stack error.

<!-- antislop:start -->

## antislop

For UI, copy, people, mobile layout, code comments, or a pixel clone from a reference, read these installed skill files directly (use these paths even if a same-named global skill exists):

- Core filter, UI, copy, or code comments: `antislop`: `.claude/skills/antislop/SKILL.md`
- UI / visual: `antislop-ui`: `.claude/skills/antislop-ui/SKILL.md`
- Copy & text: `antislop-copywriting`: `.claude/skills/antislop-copywriting/SKILL.md`
- People: `antislop-human`: `.claude/skills/antislop-human/SKILL.md`
- Mobile / responsive: `antislop-layoutmobile`: `.claude/skills/antislop-layoutmobile/SKILL.md`
- Code comments: `antislop-code`: `.claude/skills/antislop-code/SKILL.md`
  Before starting UI, web, copy, or code comment work, follow the core's "Two Usage Modes" section in strict order: explicit session instruction first, then global preference, then ask. A session instruction always wins. For a resolved mode, say `antislop active: <mode> (session override).` or `antislop active: <mode> (global preference).` once before presenting findings or making edits, using the actual mode and source. Acknowledging the user's request without naming the source does not replace this notice. For a task with no UI, copy, interface, or comment surface, do not load or apply antislop and do not ask the mode question.
  Only an explicit choice of antislop during or after selects a session mode. A request to review, audit, or avoid file edits does not select a mode; read the global preference in that case. Another skill's mode does not select antislop's mode.
  If the mode is unresolved, ask during/after and end the response; wait for the answer before any UI review, planning, or concept. For read-only tasks, put the active-mode notice only at the start of the final answer, never in progress messages. For editing tasks, announce before the first edit and omit it from the final answer.
  To update antislop later: `npx antislop-ai --update`, or run `npx antislop-ai` and pick Overwrite them.

<!-- antislop:end -->
