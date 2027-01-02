# scripts/CLAUDE.md

Loads when working under `scripts/`. The command list is in the root `CLAUDE.md`.

## Choosing a Supabase target

`scripts/env-target.ts` rewrites the three target variables in `.env.local` and reports what is active. Run `env:status` before assuming which database you are developing against — the failure it exists for is silent.

Pointed at the hosted project, `ensureDevSession()` signs in with the local seed's password, the hosted project rejects it (`captcha protection: request disallowed`), and with no session every `TO authenticated` policy denies every read. `loadReview()` then finds nothing, so the queue, decisions, notes and checks are all inert **while the mockups still render from the static corpus** — the app looks like it is working. The only symptom is `No review found: null` in the console.

Four properties worth keeping if this script is ever changed:

- **Local values come from `supabase status` at switch time, never stored.** They change when the stack is recreated, and a stored copy goes stale silently.
- **Hosted values come from Doppler (`hhvc-svelte/prd`), and `.env.hosted` is only the fallback.** `doppler secrets get <the four keys> --json` is tried first — by name, because `secrets download` fails outright when any secret in the config is restricted, and `hhvc-svelte/prd` holds one unrelated to these four; the gitignored profile is read when Doppler cannot answer — not installed, not logged in, offline, project or config renamed — or when Doppler is missing any of the four keys, and the switch fails outright when neither source has them. The script prints which source supplied the values, because "it worked" and "it worked from the file you meant to retire" are different outcomes. `SUPABASE_DB_URL` is why Doppler owns these: the service-role key bypasses RLS through the API, but the connection string is DDL, so keeping it out of a plaintext file in the working tree is the point.
- **Two script credentials switch with the two `SVELTE_PUBLIC_*` vars — four variables in all.** `SUPABASE_SERVICE_ROLE_KEY` is what `scripts/sync-checks.ts` authenticates with, and it bypasses RLS. `SUPABASE_DB_URL` is the direct Postgres connection `corpus:import` uses, since `import_corpus_version` moved to the `private` schema where PostgREST cannot reach it — that script no longer uses the service-role key at all. Moving only some of them leaves the app reading local while those scripts write to production — `env:status` reports that state as `SPLIT TARGET`, and it is the state this repo was in before the script existed. `credentialsAgree` reads the project ref out of the connection string's host (`db.<ref>.supabase.co`) or its username (`postgres.<ref>@…pooler…`), so a mismatched connection string is caught rather than merely carried along; the string itself is never printed, because unlike the API URL it carries the database password.
- **No key is printed.** Targets are named by URL and project ref.

`SVELTE_PUBLIC_*` are `static` public variables in `src/env.ts`, inlined at build time, so **a running dev server keeps serving the old target until restarted**. The script says so when it sees something on :5173.

## `audit:privileges`

`bun run audit:privileges --local` audits the local stack; without `--local` it
reads `SUPABASE_DB_URL` and audits whatever that points at. It needs a **direct
Postgres connection** because `pg_proc.proacl` is not reachable through
PostgREST, and it names the target by hostname only — the connection string
carries the database password.

**Both direct-Postgres scripts (`audit:privileges`, `corpus:import`) need Supabase's
root CA to reach a hosted project.** The database and pooler hosts present a chain
ending at "Supabase Root 2021 CA", which no public trust store holds, so strict
verification with no `ca` fails every time with `SELF_SIGNED_CERT_IN_CHAIN`
(measured 2026-12-16). `scripts/dbSsl.ts` reads the root from `SUPABASE_DB_CA_CERT`
(a path), else `supabase/prod-ca-2021.crt`, and refuses to connect without it.
Download it from the dashboard (Project Settings → Database → SSL Configuration),
not from a server's own chain. Do not "fix" a TLS error with
`rejectUnauthorized: false`: that accepts any certificate and hands the database
password to whoever answers.

It exists because `20260823130000` closed the anon-EXECUTE hole **for one
function**, and the hosted projects' `ALTER DEFAULT PRIVILEGES` grant EXECUTE to
`anon` and `authenticated` by name, so every new function arrives
anon-executable and reachable at `/rest/v1/rpc/<name>`. Prevention was rejected
twice: a `DO` block in a migration runs once and cannot see a function added two
migrations later, and a schema-wide default revoke would 403 the first RPC
someone genuinely wants callable. It also flags any `SECURITY DEFINER` function
with no pinned `search_path`. The allowlist in the script is empty and a test
asserts it stays that way — adding a name is meant to need a justification, not
a drive-by edit.
