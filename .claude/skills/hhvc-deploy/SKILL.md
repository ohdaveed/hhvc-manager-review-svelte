---
name: hhvc-deploy
description: How this site deploys on Netlify and Supabase. Use when deploying, diagnosing a missing, stale or locked deploy, changing Netlify or Supabase environment variables or auth URLs, renaming the site, or merging a PR that contains a migration.
---

# Deployment reference

Netlify, site `redline-desk` (production `https://redline-desk.netlify.app`), **Git-connected and deploying automatically**. Merging to `main` publishes production, and every PR gets a deploy preview at `deploy-preview-<n>--redline-desk.netlify.app` — both build on Netlify, so builds do consume Netlify minutes. Netlify's build settings are overridden by `netlify.toml` in this repo, which is where the command and publish directory actually come from. Env vars are set on the Netlify site; `GEMINI_API_KEY` belongs there as a secret.

`netlify deploy --build --prod` still works and builds locally, but it is a manual override, not the normal path: the deploy it uploads carries no `commit_ref`, so it supersedes the commit-linked release and the published deploy can no longer be traced to a SHA. Reach for it only when Netlify's own build is unavailable.

**A deploy being `ready` at your commit does not mean it is the one being served.** A locked or pinned deploy keeps the published one fixed while new merges keep building green behind it — `getSite.published_deploy.locked` is the field that says so, and `listSiteDeploys` will happily show a `ready` production deploy at the right SHA while an older one is what visitors get. This state held for three merges (#49, #53, #54) between 2026-08-24 and 2026-08-25 without a single status code changing; it was unlocked and `54160a5` published with `netlify api unlockDeploy` then `netlify api restoreSiteDeploy`.

**Builds can also be switched off, and that looks like a stall.** With the site's `build_settings.stop_builds` true, pushes and PRs trigger nothing -- no production build, no deploy preview -- while the site keeps serving its last deploy. It was set on 2026-11-30 at 03:34Z, the day after a 50%-of-credits alert, and for the next fourteen hours production moved only by manual CLI deploys titled "Git builds stalled", with no deploy previews at all, until it was turned back off. Stopping builds saves no credits: a manual production deploy costs the same as a Git one, and it skips `scripts/netlify-ignore.sh`, which is what actually avoids spending them. Read the setting before diagnosing a missing build: `GET /api/v1/sites/<id>` → `build_settings.stop_builds`; the team audit log names who changed it.

That is why `verify:live` asserts the **published commit** first. `vite.config.ts` stamps the build's commit into SvelteKit's `version.name` — Netlify's `COMMIT_REF`, else Actions' `GITHUB_SHA`, else `git rev-parse HEAD` — so it is served at `/_app/version.json`, and the check reads it back out of the artifact rather than trusting the control plane. The expected side comes from `git ls-remote origin refs/heads/main`, not `git rev-parse origin/main` — the local tracking ref is only as fresh as your last fetch, and a clone that is behind would agree with a stale deploy and report PASS. Against a preview, set `EXPECT_COMMIT` too, or the gate compares that deploy against `main` and correctly reports a mismatch.

CI runs separately in `.github/workflows/pr.yml` — unit tests, build and e2e block, while prettier/eslint/svelte-check report without blocking. A green Netlify preview says the site built; it does not say the tests passed.

`supabase/.temp/` is CLI scratch state and is **not tracked** — that is the
CLI's own `supabase/.gitignore` template, added because `supabase start` writes
`start-secrets/.../env/docker.env` (service-role key, DB URL, JWT secret) into
that directory. The consequence: a fresh clone has no `project-ref`, so
hosted-project commands need `supabase link --project-ref <ref>` first. Local
development (`supabase start`, `db reset`) needs no link — `config.toml` is
enough.

Supabase auth URLs must include any new origin, or magic links redirect to a dead URL. The hosted allow-list covers production, `localhost:5173`, and Netlify preview hostnames; `supabase/config.toml` covers the local stack.

**Renaming the Netlify site is a new origin.** The site was renamed from `hhvc-manager-review` to `sfhealthyhousing` on 2026-11-22, in the Netlify dashboard, and again to `redline-desk` on 2026-12-02, so the address no longer names the program (done through the Netlify API, with `site_url` and the allow-list switched in the same sitting: the new host added first, the old host and its preview wildcard removed after the rename). Netlify does not redirect a renamed site, so `hhvc-manager-review.netlify.app` and `sfhealthyhousing.netlify.app` both return 404. After the first rename, production's `site_url` and both projects' `uri_allow_list` still named the old host, so a magic link would have fallen back to a dead URL. Two consequences if it is ever renamed again:

- **Update `site_url` and `uri_allow_list` on both Supabase projects** (Dashboard → Authentication → URL Configuration, or `PATCH /v1/projects/<ref>/config/auth`), plus `SITE_URL` in `scripts/verify.sh`. `verify:live` is the one that notices: it probes the old host and gets a 404.
- **Remove the old host from the allow-lists. Do not just add the new one.** A released `*.netlify.app` name can be claimed by anyone, and magic-link redirects carry the session in the URL fragment, so a stale entry would hand sign-in tokens to whoever registers it.

## One hosted Supabase project, shared by every deploy context

Every Netlify deploy context talks to the production project:

| Context                    | Supabase project             | Ref                    |
| -------------------------- | ---------------------------- | ---------------------- |
| `production`               | `hhvc-manager-review-svelte` | `kiynekyzqxneepjipqhg` |
| `deploy-preview`           | `hhvc-manager-review-svelte` | `kiynekyzqxneepjipqhg` |
| `branch-deploy`            | `hhvc-manager-review-svelte` | `kiynekyzqxneepjipqhg` |
| `dev` (`netlify dev` only) | `hhvc-manager-review-svelte` | `kiynekyzqxneepjipqhg` |

**A deploy preview reads and writes the production database.** A reviewer editing copy on a PR preview is editing the real review. That is accepted, not overlooked: the production database still holds only mockup review data, so a separate preview database buys little. Revisit this if production ever holds data that matters.

There used to be a staging project, `hhvc-manager-review-staging` (`aplbsgacqnxhzjuquvft`), that previews and branch deploys read. **It is gone**: measured 2026-11-26, it was absent from `supabase projects list`, its API host answered nothing, and `db.aplbsgacqnxhzjuquvft.supabase.co` no longer resolved. So every preview was building against a database that did not exist. The `deploy-preview` and `branch-deploy` values of `SVELTE_PUBLIC_SUPABASE_URL`, `SVELTE_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` were then pointed at production on the Netlify site. To split them again, create a project, run `supabase db push`, `supabase/seed.hosted.sql` and `bun run corpus:import` against it, and set those three variables per context.

`SVELTE_PUBLIC_*` are inlined at **build time**, so the context is fixed when the build runs. You cannot tell which database a deploy uses by looking at it at runtime, and a preview built before a variable changed keeps the old target until it is rebuilt. To check, build under a context and read the bundle:

```sh
netlify build --context deploy-preview
grep -rhoE 'https://[a-z0-9]+\.supabase\.co' build/   # expect kiynekyz…
```

**Magic links from a preview need production's allow-list to cover preview hosts** (`https://*--redline-desk.netlify.app/**`), since previews now sign in against production's `auth.users`.

**`GEMINI_API_KEY` is shared across every context**, so a preview's AI rewrites spend the production key.

## Merging to `main` applies migrations to production

A merge to `main` does not only deploy the frontend. The **Supabase GitHub App**
(`app.slug` is `supabase`) applies pending migrations to the **production**
project on the merge commit. Nothing in `.github/` does this — `grep -rn supabase
.github/` finds only `pr.yml`'s placeholder env vars — so the only visible trace
is the `Supabase Preview` check, which behaves differently on the two commits:

| Commit                 | Conclusion | Check target                                |
| ---------------------- | ---------- | ------------------------------------------- |
| PR head                | `skipped`  | `.../project/kiynekyzqxneepjipqhg/branches` |
| merge commit on `main` | `success`  | `.../project/kiynekyzqxneepjipqhg`          |

Measured on PR #64: `20260827110000_latest_edits_view.sql` was pushed by hand
**only** to the local stack, and appeared in production's
`supabase_migrations.schema_migrations` immediately after the merge.

Two consequences worth knowing before merging anything with a migration in it:

- **The merge is the apply.** Check what is pending against production _before_
  merging rather than after, because the merge changes the production schema
  with nobody running a command — a wider blast radius than the Netlify deploy
  it arrives alongside.
- **Previews see the migration only after the merge.** They read production,
  so a PR's preview runs its new frontend against a schema that does not yet
  have that PR's migrations. A preview that depends on a new table, column or
  view will fail to read until the merge applies it.

`verify:live` cannot see any of this. Its gates passed against a frontend
querying `latest_edits`, and would have passed identically had the view been
missing from the database, because a failed edits hydration logs to the console
and leaves the app rendering.

Note that `supabase link` sets `supabase/.temp/project-ref` for the whole checkout, so whichever project you linked last is what `supabase db push` targets — there is no per-command project flag in that path. Check it before pushing.
