# supabase/CLAUDE.md

Loads when working under `supabase/`. Merging a migration applies it to production: read the `hhvc-deploy` skill first. Auth and Sentry notes are in the root `CLAUDE.md`.

**`import_corpus_version` lives in the `private` schema, not `public`.** PostgREST serves only the schemas in `[api] schemas` (`supabase/config.toml`: `public`, `graphql_public`), so nothing in `private` is reachable over the Data API at any grant level — verified against the local stack: an anon `POST /rest/v1/rpc/import_corpus_version` returns **404**, and forcing it with `Content-Profile: private` returns **406**, while an anon read of the exposed `corpus_versions` returns 401 (the control that says the key and request path are fine). That is why `scripts/corpus-import.ts` connects with `pg` rather than `supabase.rpc()`. The alternative — leaving it in `public` and revoking per function — is what `20260823130000` had to do, and it has to be remembered on every new function; this removes the category instead. `bun run audit:privileges` still guards `public`, which now holds no functions at all.

The local stack is usable from a clean `supabase start` + `supabase db reset`
with no hand-patching. Two things had to be fixed for that and are worth knowing
if either regresses: the seed writes `''` into the eight `auth.users` token
columns GoTrue scans as Go `string` rather than `*string` (a NULL there is a 500
`Database error querying schema`, not "no token"), and
`20260823140000_grant_table_privileges.sql` states the table privileges instead
of inheriting them. The hosted project gets those grants from Supabase's own
`ALTER DEFAULT PRIVILEGES`; a local Postgres does not, so before that migration
the app worked against the hosted database and could not work against a local
one.

RLS is enabled on all five tables (`reviews`, `pages`, `edits`, `comments`, `draft_pages`) and the policies are **scoped per operation**, not blanket. `20260822030000_scope_rls_policies.sql` replaced the original `FOR ALL TO authenticated USING (true)` set; the model is read-everything, write-only-your-own:

| Table         | SELECT | INSERT | UPDATE | DELETE |
| ------------- | ------ | ------ | ------ | ------ |
| `reviews`     | all    | —      | —      | —      |
| `pages`       | all    | —      | any    | —      |
| `edits`       | all    | own    | —      | —      |
| `comments`    | all    | own    | own    | own    |
| `draft_pages` | all    | —      | —      | —      |

Two shapes there are deliberate rather than oversights. `edits` has no UPDATE or DELETE policy at all — the table is append-only, last-write-wins, which is how `#lib/karl/reviewRecord` folds it, so an UPDATE path would contradict the reader. `pages.status`/`manager_notes` are writable by any reviewer because a decision is a property of the page, not of whoever recorded it.

Authorship is recorded and enforced: `edits.user_id` and `comments.user_id` are both `NOT NULL REFERENCES auth.users`, and the own-row policies compare against `(select auth.uid())` — wrapped in a subquery so the initplan runs once per statement rather than once per row.

**Supabase's security advisor reports nothing about any of this.** Its linter checks whether RLS is on and whether policies exist, not whether they are permissive — the old blanket policies passed both tests. Don't read a clean advisor as evidence the policies are scoped; read the migration.
