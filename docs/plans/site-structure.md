# Plan — site structure and organization

Follow-up to a structure review of the 39-page mockup corpus (`src/lib/data/`).
Kept separate from `PLAN.md`, which still carries open items of its own.

Links counted for this plan are both `cards[].target` / `buttonTarget` and
markdown `[text](pageKey)` links in body copy — counting only the first kind
overstates how many pages are unreachable.

Every PR: `bun run corpus:lock`, `bun run verify`, Playwright screenshots of the
changed pages, CI green. Merging publishes production on Netlify — ask first.

## PR 1 — Reach the three unreachable pages (content only)

- [x] `languageGuides` linked from the Agency page (`pestsTopic`) and `verminResources`
- [x] `ratFreeBlocks` linked from `rodentsReport` and `verminResources`
- [x] `inspectionsAnnual` linked from `recordsHub`
- [x] Reachability guard: reused the existing `findOrphans` pin in `src/lib/karl/sitemap.test.ts` (15 → 10) rather than adding a second definition
- [x] Also linked the six pages that were only reachable from each other: Agency → About; "Fix your violation" → correct / question / pay
- [x] Follow-up decision: `findOrphans` follows cards only, not `[text](pageKey)` links in copy, so its 10 overstates — every page is reachable once prose links count — shipped in #264.

## PR 2 — One role per hub

- [x] Agency page: already grouped by audience (report / rent / own / records / other services / about) — no change needed
- [x] Topic page: dropped the annual-fee and fix-a-violation cards and the four lookup cards; added the Agency page and the records collection in their place (18 → 14 outbound). Kept the two-Services-group shape copied from the live topic page
- [x] ~~`verminResources` / `ownerHub`: documents and guides only~~ — **skipped, deliberately.** Their task cards are audience-scoped entry points (owner obligations on the owner page; "report first" on the pest page), and both pages' notes record that as a design choice. Removing them would undo a decision, not remove duplication
- [x] Retitle About page "About Healthy Housing and Vector Control"

## PR 3 — Collapse overlapping pages

- [x] ~~Notice of Violation: `stepCorrectViolation` is the spine; fold in `tenantNoticeSteps`~~ — **decided 2026-11-26: don't fold** (owner vs tenant readers); the two pages already link each other
- [x] Records: merge `findViolations` into `findRecords`; `recordsHub` routes by building type — #212 (`1a5ad3f`)
- [x] One canonical "what happens after you report" page (`afterReport`) — closed 2026-11-26: #210 made it so
- [x] Merge the two workshop campaigns — **ruled 2026-11-30: kept separate and retitled clearly by pest** (`Free mosquito education workshop for youth`, `Free integrated pest management workshop for residents`).

## PR 4 — Consistent slugs and keys (touches the database)

> **2026-11-26:** the slug scheme (SS-4) is not approved; this PR waits on a ruling. See `docs/reviews/2026-11-26-open-decisions.md`.

- [ ] Slugs: `<type>/<name>` for non-transactions, `<name>` for transactions
- [ ] Rename misleading keys/files (`pestsTopic`, `respond-to-notice-of-violation.ts`) — the file went in #212; `pestsTopic` remains
- [ ] `pages.path` migration, shaped like `20260829120000_rename_agency_page_paths.sql`
- [ ] Merge applies the migration to production (no staging project since 2026-11-26)

## PR 5 — Proposed pages flagged in data

- [x] `proposed: true` instead of the comment in `index.ts`; queue can filter on it — shipped in #266.

## Open decisions

1. Merging pages cascades their comments and edits away (`ON DELETE CASCADE`).
   Proposed: keep merged pages' rows and hide them from the queue.
2. Hub and merge choices (PR 2–3) are content decisions: draft-then-approve per
   PR, or sign off on card lists first?
