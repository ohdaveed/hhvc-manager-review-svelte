# PLAN — Landing page redesign (2026-11-30)

Branch `claude/blissful-noether-f50885`. Owner asked for a full redesign of `/` over a tighter-fold
pass. Built from two Figma patterns in "Public — User Interface Components"
(`wv6CXpGGH0W8mAmkXKpiex`): **Basic Page Header** (page `7829:24249`: page-type eyebrow, Slab title,
description, a 1:1 slot on the right) and **Listed Content** (page `9846:164829`: a blue title link,
a metadata line, a tinted status pill). Values come from the existing `site-*` tokens, which are that
file's transcription; no new hex.

Problems it answers (seen at 1440 and 390, 0 decided): on a phone the page list sat two screens
down under the header, the progress card and an open guide; at 0 decided the progress card said
nothing the filter chips did not; the Notes, Karl and Decision columns were rows of "—" and grey
"Undecided".

Spec:

- **Header = SF.gov page header.** White band, eyebrow pill, Slab `h1` "HHVC mockup review", the
  description. The right-hand slot (Figma's 1:1 image) holds the status card: progress with the
  Continue / Start button and Propose a page, or the signed-out / loading / failed / empty card.
  Progress and the next action are above the fold on a phone.
- **Guide starts closed for everyone.** PRODUCT.md: one author, nothing designed for onboarding.
  It moves out of the progress card to sit beside the list.
- **Theme jump list on wide screens**: each theme with "n of m decided", linking to its heading
  (opens it if collapsed). Hidden when sorted by title.
- **Rows = Listed Content.** Blue title link, meta line (path · template · note), status pill only
  when decided; Undecided stays a text label (colour-plus-label rule). No empty columns, no column
  header row. Karl walkthrough link unchanged.
- **Kept as contracts**: every accessible name the jsdom and e2e suites read (region "Your
  progress", "N of M decided", "Propose a page", "All pages", `Continue: `, the state strings),
  the `+page.svelte` load/state/focus logic, `reviewHrefFor` on every link, `.site-skin` on `/` only.

- [x] Header and status card rebuilt as the SF.gov page header
- [x] Guide beside the list (open for a newcomer, per #339)
- [x] Theme jump list (lg and up)
- [x] Rows restyled as Listed Content; column header row removed
- [x] Screenshots of signed-out, loading, failed, 0 decided, partial and all decided at 1440 and 390
- [x] `verify`, `check:ratchet`, `lint:ratchet`, `format:ratchet`, and e2e `landing`, `proposePage`,
      `accessibility*`, `focusContrast` green

Notes from the build:

- Signed-out and failed were not screenshotted on the dev server (dev auto sign-in runs on `/`, and
  the failed card appears only after retries); the e2e specs cover both with stubs and pass.
- `scripts/prettier-ratchet.ts` baseline 39 → 38: a landing file was in the unformatted set and is
  formatted now. CLAUDE.md's two mentions updated with it.
- `.site-skin [data-on-dark]` focus rule deleted from `app.css`: it served only the old blue header.
- `tests/accessibilitySignedIn.e2e.ts` scopes its "Report a problem" wait to the All pages region,
  since the theme rail names the same themes.
- **Branch moved to `claude/landing-redesign`** (worktree `.claude/worktrees/landing-redesign`).
  The first branch, `claude/blissful-noether-f50885`, was cut from a local commit that main later
  squash-merged as #324, so merging `origin/main` into it conflicted on ~45 files; and a merge stages
  main's files, so pre-commit failed on main's two baseline eslint errors. The redesign was rebuilt
  as two commits on `origin/main` instead, with a tree identical to the one every gate passed. The
  old branch and its worktree (left mid-merge) are abandoned; deleting them waits for the owner.
- `claude/landing-tighten-fold` (another session's worktree) changes the same landing files. Only
  one of the two can land without rework; the owner picks.
- **Reconciled with #339** ("tighten the fold", merged while this was in review). Kept from #339:
  the guide opens for a newcomer (0 decided) with the Karl steps in their own closed disclosure, and
  the progress card is the count alone until the first decision. That reverses this spec's "guide
  closed for everyone", whose only reason was the fold: in this layout the guide is in the rail,
  after the list on a phone, so open it pushes nothing down. The rail is no longer sticky, since an
  open guide can make it taller than the window. #339's Notes/Karl column logic is superseded (no
  Notes column, no header row); its test now asserts the same thing on the new rows.
- Tests added in `tests/landingPage.test.ts`: guide closed at 0 decided, legend only after the first
  decision, no Karl walkthrough before an approval, and the theme rail (opens and focuses a
  collapsed theme; clears a search that hid it). Each was checked by breaking the behaviour.

# PLAN — Present shows the page as SF.gov would (2026-11-29)

Branch `feat/present-preview`. The owner asked for a Preview mode with working accordions and
followable links. The toolbar's existing **Present** toggle already means "the mockup as it would
look on SF.gov", so it becomes that preview instead of a second toggle beside it. Outside Present
nothing changes: copy stays click-to-select, links stay inert, accordions stay open.

- [x] In Present, no copy is an edit target (`EditTarget` and `Section` treat it as read-only)
- [x] In Present, `supporting` sections render as a real `<details>` accordion, closed by default, plus/minus icon
- [x] In Present, inline links, Related / link-grid titles, card titles and CTA buttons with a destination are real anchors (internal → `/review/<slug>`, external → new tab, `#` stays plain text)
- [x] Tests cover both Present and the unchanged review view (`tests/presentMode.test.ts`, `tests/presentMode.e2e.ts`); `verify` and the three ratchets green. Owner asked for fewer e2e runs, so locally only the new spec ran; the full e2e suite runs in CI
- [x] Checked in the browser: accordion toggles by click and Enter, an internal link navigates, an external one targets a new tab, axe clean, console clean

# PLAN — Faster CI checks (2026-11-29)

Branch `ci/faster-checks`. Hobby project, public repo (Actions minutes are free), so the target is
wall-clock time to green: ~172s on #328, set by `test & build` (169s) and e2e shard 1 (152s).

- [x] `test & build` split into `lint & ratchets`, `unit tests` and `build`, run in parallel, reported by an aggregator still named `test & build` (ruleset unchanged)
- [x] e2e balanced: `fullyParallel: true`, so the four shards split by test, not by file
- [x] eslint cached (`--cache --cache-strategy content`), persisted by actions/cache; measured locally 53s cold, 1s warm, count unchanged at 2
- [x] `pr.yml` no longer runs on push to `main`; `warm-cache.yml` runs there only to save the Bun, Playwright and eslint caches PRs restore
- [x] Measured on #329's own runs: 117s with a cold eslint cache, 131s warm, against 172s (table in #329's description)
- [x] Superseded in part by #334: the ruleset is no longer `strict`, so `pr.yml` runs on push to `main` again and `warm-cache.yml` is gone

# PLAN — Comprehension and Karl-rendering guardrails (2026-11-29)

> **For agentic workers:** use superpowers:executing-plans and work through the tasks in order. Tick each box, commit and push after every task.

**Goal:** give reviewers, and CI, automated checks for reading level and plain language (the cognitive-accessibility gap #51 names, which axe cannot test), and catch card copy that Karl will not publish.

**Branch:** `claude/reading-level-plain-language-86949e`, cut from `bd35ca2`.

**Measured on this tree, 41 pages:** ARI reading level is above the declared target on 21 pages. The vendored plain-language checks fail as errors on 2 pages (`subheading-cadence`, `heading-case`) and as warnings on many more (`reading-target-match` 31, `active-voice` 23, `list-conversion` 18, `modal-scheme` 15). Cards: 136 sit in `inherits`/`title-only` sections. All 6 that carry their own text are external entries in an inheriting subsection, which Karl keeps (2026-08-09 census). Every internal card title matches its destination. 14 card sections have no `cardClass`.

### Where each requested module stands

| Legacy module                   | State here                                                                                                                                    | Plan                                                                                                                                                                                                                                                   |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `js/standards/reading-level.js` | Replaced by `$lib/analysis/readability.ts`, an ARI port of Karl Jr., which the Analysis panel shows. A range target is read as its low end. | **Do not port** the Flesch-Kincaid formula. A second formula reproduces the two disagreeing numbers that file's own header describes. Fix range targets (Task 1) and gate the corpus (Task 4).                                                          |
| `js/standards/plain-language.js` | Vendored at `src/lib/server/ai/vendor/plain-language.js`. Only the AI output validator uses it, so no reviewer and no CI gate sees its results. | Move it where the browser can import it (Task 2), show it in the Analysis panel (Task 3), gate its errors (Task 4).                                                                                                                                     |
| `js/core/card-inheritance.js`   | Ported as `$lib/legacy-core/card-inheritance.js`, read by the transcript and the Sitemap. The audit (`build_scripts/audit-card-inheritance.js`) is not ported, and the mockup ignores the class. | Port the audit as a corpus test (Task 5). Rendering inherited cards as Karl does is Task 6 and waits on decision D2.                                                                                                                                    |
| `js/mockup/karl-tag-meta.js`    | Superseded. `KarlChip`, `$lib/karl/placement` and the walkthrough (raw field names, required-to-save) replace the tag kinds, guide panel and legend. | **Do not port.** `GAP_LABEL_PATTERN` matches no note in `src/lib/data`, and driving behaviour from note prose is what D3 removed for `cardClass`. The one guide status still missing, "Inherited value" on the field itself, is delivered by Task 6. |

### Global constraints

- No new dependencies. `text-readability` stays out.
- `plain-language.js` stays diffable against `HHVC_manager_review_current_tool_package/js/standards/plain-language.js`, and any divergence is marked `DIVERGES FROM UPSTREAM` inline.
- Gates: `bun run verify`, `check:ratchet` (0), `lint:ratchet` (2), `format:ratchet` (39) and `test:e2e` stay green, and no ratchet baseline moves unless a task says so.
- No tree-wide formatting.
- A status is never shown by colour alone: each status gets a word and an icon, following the `KarlChip` rule.
- Merging to `main` deploys production, so ask before every merge.

### Review focus

- **Typing in a field reruns plain language on every keystroke.** `$derived` recomputes it. Task 3 measures the longest page, and the run has to stay under 16 ms or be debounced.
- **A page with almost no text.** The vendored `sentence-length-average` check passes on zero sentences. The panel has to say "Not enough text to check" rather than "all pass", for the same reason `analyzeReadability` reports `unavailable`. Task 3 tests this.
- **An offender with no rendered field** (alt text, `seoTitle`, `metaDescription`). The panel shows its excerpt with no Inspect button and does not throw. Task 3 tests this.
- **Range targets written another way:** `Grade 4-6` (hyphen) and `Grade 4 to 6`. Task 1 tests both.
- **An external entry in an inheriting subsection that carries text.** This is correct per the census and must not be flagged. Task 5 tests this.

### Decisions for the owner (the tasks that wait on each are named)

- **D1. Gate or advise. DECIDED 2026-11-29: ratchet in CI.** Task 4 runs as a ratchet. It fails when a page gets harder to read or gains a plain-language error, and does not fail on today's 20 over-target pages. Warnings never gate. Alternative: no CI gate, panel only, in which case Task 4 is dropped.
- **D2. Inherited cards in the mockup. DECIDED 2026-11-29: render as Karl will, read-only.** An inherited card shows its destination's title (and, for `inherits`, its description), is not a field, and links to the destination page; changing its words means editing that page. Task 6.
  Settled with it, 2026-11-29:
  - **Saved edits already on an inherited card become orphaned**, with nothing special: kept, not shown, flagged in the transcript, whose entry names the linked page the words come from. How many exist in production is unmeasured (the read was not authorised this session).
  - **The card shows the linked page's copy as recorded**: its corpus text with saved edits, never another page's unsaved changes.
  - **Its words are judged only on the linked page.** Page A's reading level and plain-language findings exclude inherited cards, so one sentence cannot fail two pages.
  - **A missing linked page** shows the card's own title, marked "linked page not found: Karl will show nothing here", still read-only. The corpus audit already fails CI on this; it can still happen on a draft page.
- **D3. `cardClass` for the 14 undecided card sections. DECIDED 2026-11-29: Claude drafts a per-section table (Karl note, likely panel, suggested class, evidence); the owner approves it; it lands as its own PR.** **APPLIED 2026-11-29 (#327):** 12 decided as `docs/reviews/2026-11-29-card-class-decisions.md` proposed; `mosquito-control-program` and the annual summary's Related pages stay undecided until each has a Karl home. This is a content decision: 9 on `topics--healthy-housing-conditions`, plus one each on `property-owner-responsibilities-hhvc`, `mosquito-control-program`, `location/environmental-health-office`, `resource/guides-in-other-languages` and `report/healthy-housing-inspections-annual-summary`. Task 5 does not guess them.
- **D4. `reading-target-match` in the panel. DECIDED 2026-11-29: left out.** If the per-type table is right, the corpus targets are what change. Reversing it is one line, `EXCLUDED` in `src/lib/analysis/plainLanguage.ts`. It judges the declared target against a per-type table and fails 31 pages, which would put a second reading-level verdict beside the ARI card.
- **D5. The Fix tab has a second reading-level verdict, found 2026-11-29. DECIDED 2026-11-29: drop `readingLevel` from `sync-checks.ts` and delete its rows; the production re-run still needs approval when it happens.** **CODE DONE 2026-11-30:** `sync-checks.ts` no longer writes `readingLevel`, and `PageChecks.svelte` skips a stale one. `page_checks` is written whole, so the next production run of the script removes the stored values; that run still needs approval. `scripts/sync-checks.ts` writes `page_checks.readingLevel`, which `PageChecks.svelte` shows on the same tab as the Analysis card. It is computed by a hand-rolled Flesch-Kincaid formula whose vowel-group syllable count the legacy `reading-level.js` measured as reading easier than it is, against a fixed Grade 8 target rather than the page's own. Recommended: drop `readingLevel` from that script and delete those rows, because the Analysis card covers reading level. The alternative is to have the script call `analyzeReadability`. Either way, someone has to re-run the script against production with the service-role key, so it needs approval and is not in this PR.

- **D6. What the comprehension ratchet guards. DECIDED 2026-11-29: the corpus only.** Saved edits live in the database, so CI cannot see them; the Analysis panel judges the copy as shown. Recorded in `CLAUDE.md`.

### Tasks

- [x] **Task 1. Range reading targets.** `parseReadingTarget` in `src/lib/analysis/readability.ts` returns a range's upper bound.
      Tests go in `readability.test.ts`:
      - `'Grade 4–6'`, `'Grade 4-6'` and `'Grade 4 to 6'` → `6`; `'Grade 6'` → `6`; `'Kindergarten'` → `0`; `'Grade 6–25'` → `null`.
      - `analyzeReadability` on the page with slug `sf.gov/information/get-rid-of-cockroaches-without-heavy-pesticides` gives `target: 6` and `targetStatus: 'pass'`. That page is ARI 5 and reads "Above target" today.
      Update the doc comment.
- [x] **Task 2. Move plain language out of `$lib/server`.** Run `git mv src/lib/server/ai/vendor/plain-language.js src/lib/standards/plain-language.js`. Add one header line saying it moved because the browser imports it. Repoint `validate-output.js`, its only importer, to `$lib/standards/plain-language.js`, with a `DIVERGES FROM UPSTREAM` note. The header's eslint comment says "see README.md here", but no README exists, so reword it. Update the AI proxy paragraph of `CLAUDE.md`.
      Done when `bun run test:unit -- --run src/lib/server` passes, `bun run build` passes, and the three ratchets print their unchanged baselines.
- [x] **Task 3. Plain language in the Analysis panel.** (Done: 2.1 ms on the longest page, `health-code-article-11`, so no debounce. All 168 corpus offenders map to a field; alt text does map, since `extractCopy` carries `image.alt`. Verified in Chromium on three pages, console clean.)
      Create `src/lib/analysis/plainLanguage.ts`:
      - `plainLanguageFindings(page: CorpusPage): { measured: boolean; failing: PlainLanguageFinding[]; passedCount: number }`, where `PlainLanguageFinding = { id; label; severity: 'error' | 'warning'; detail; citation; offenders: { text; note?; fieldId: string | null }[] }`.
      - Errors come first, then source order. `reading-target-match` is excluded (D4).
      - `citation` is built from the check's `section` and its `SOURCES` entry.
      - `measured` is false when `metrics.sentenceCount === 0`.
      Add `fieldIdForUnitPath(page, path): string | null`, which turns the vendor's index paths into mockup field ids through `deriveFieldKey`:
      - `sections[i].steps[0].text[1]` → `sections.<key>.steps.0.text.1`
      - `sections[i].table[2][1]` → `sections.<key>.table.2.1`
      - `whatToKnow.thingsToKnow[0]` → `whatToKnow.thingsToKnow.0`
      - It returns a candidate only if that candidate is a key of `extractCopy(page)`, and `null` otherwise.
      Tests in `plainLanguage.test.ts`:
      - Each path shape above maps as listed.
      - `sections[99].heading` → `null`.
      - A corpus-wide property: every non-null offender `fieldId` is a key of `extractCopy(page)`.
      - An empty page gives `measured: false`.
      - An alt-text offender has `fieldId: null`.
      UI: add a "Plain language" card under Reading level in `AnalysisPanel.svelte`.
      - It shows the count of passed checks, then each failing check: label, severity in words ("Must fix" or "Advice"), detail and citation.
      - Each check lists up to 5 offenders. An offender with a field id gets an Inspect button that calls `pageStore.highlightTarget('field', fieldId)`.
      Time `plainLanguageFindings` on the longest page and record the number in this box.
      Verify with Playwright screenshots of one Transaction page and one Report page, with a clean console, and confirm `tests/accessibility.e2e.ts` is still green.
- [x] **Task 4. Corpus comprehension ratchet (D1: ratchet).** (Done: the fixture has 19 reading entries, one fewer than estimated because #324 changed one page, and 2 plain-language errors. Both directions were checked by nudging the fixture.) Add `src/lib/analysis/corpusComprehension.test.ts` and `__fixtures__/comprehensionBaseline.json`, shaped `{ readingOverTarget: { [slug]: ariScore }, plainLanguageErrors: { [slug]: checkId[] } }`. It fails both ways:
      - A page over its target that is missing from the fixture, or scores above its recorded value, fails.
      - A fixture page that now scores lower, or meets its target, fails with "lower the baseline" or "remove it".
      - The plain-language error set must equal the fixture exactly.
      Generate the fixture from the first failing run (20 reading entries once Task 1 is in), not by hand. Document it in `CLAUDE.md` beside the other ratchets.
- [x] **Task 5. Card inheritance audit.** (Done: the corpus test is green, and a second test retitles one real inherited card in a copy and expects exactly one finding, so the green is not vacuous.) Add `src/lib/karl/cardInheritanceAudit.ts` with `auditCardInheritance(pages, byKey): CardFinding[]`, where `CardFinding = { slug; section: number; card: number; rule; detail }`. The rules are:
      - `title-only-has-text`, for any title-only card, internal or external.
      - `inherits-internal-has-text`.
      - `title-differs-from-destination`, for internal cards in either class, compared after trimming.
      - `target-missing`.
      Inheriting external cards with text, `authored` sections and `unknown` sections produce nothing.
      Tests in `cardInheritanceAudit.test.ts`:
      - One fixture per rule, plus the external negative case.
      - The real corpus, `auditCardInheritance(allPages, pagesByKey)`, `toEqual([])`.
      It reads pages directly, because `buildSitemap` skips external cards. Remove the "not ported" clause from the `card-inheritance.js` header.
- [x] **Task 6. Inherited cards render as Karl will (waits on D2).** (Done 2026-11-29. `$lib/karl/inheritedCards` is the one definition; `pageStore.baseCopy` drops those fields, so their saved edits read as orphaned, and `analyzableCopy`/`plainLanguageFindings` skip them. `extractCopy` is unchanged on purpose: the corpus lock hashes it, and a `cardClass` change must not move a `content_hash`. The comprehension ratchet did not move. Verified with `tests/inheritedCards.e2e.ts` and screenshots of the Agency, Topic and a Related page; the accessibility suites stay green. An orphaned edit on an inherited card is listed in the transcript with the title of the page its words come from. **Not done:** the production count of saved edits on inherited card fields, which needs an approved read-only query.) In `CardsBlock.svelte` and the Related `LinkGrid.svelte`, an internal card in an `inherits` or `title-only` section changes like this:
      - It shows the destination's title, read-only, with a short "From the linked page" note in words.
      - An `inherits` card also shows the destination's summary. A `title-only` card shows no description.
      - These fields are not `EditTarget`s.
      External cards and `authored` sections are unchanged, and drafts classify through `classifyDraftSection`.
      Before shipping, count production `edits` on the affected card field ids (a read-only query, run after approval). Any saved edit there is copy that cannot publish, and goes to the owner.
      Tests:
      - An e2e on `departments--healthy-housing-and-vector-control` checks that an internal Services card shows its destination's summary and has no edit affordance.
      - Playwright screenshots of that page, with a clean console.
      Update `CLAUDE.md` and the `card-inheritance.js` header, which says the renderer does not consult the class.
- [x] **Task 7. Ship.** Run `verify`, the three ratchets and `test:e2e`, then open a PR, then ask before merging. (Shipped in #325 and #330; the two production ops — D5 sync-checks re-run and Task 6 inherited-card edits count — still wait on prod approval.)

---

# PLAN — Remove the dead analysis checks (2026-11-29)

Branch `chore/remove-dead-analysis-checks`. Since #306 the Analysis panel calls only
`analyzeReadability` and `extractLinkTargets`, so `analyzePage` and the checks under it have no
production caller. Owner chose deletion over wiring them back into a panel.

Kept on purpose: `analyzeReadability`, `readability.ts`, `pageCopy.ts`, `linkTargets.ts`;
`$lib/karl/contentTypeRules.ts` (read by `karl/schema.ts`); `$lib/corpus/sectionImage.ts` and
`oneToOne.ts` (their tests assert the whole corpus is clean, so they are CI content gates).

- [x] `src/lib/analysis/index.ts` exports only what the Analysis panel uses (readability API and types)
- [x] Deleted: `textChecks`, `domChecks`, `karlComponentChecks`, `karlContentTypeChecks`,
      `karlPlacementChecks`, `karlHelp`, their tests, `emptyDenominator.test.ts`, `tests/analysisDom.test.ts`
- [x] No comment names a removed module (`Section.svelte`, `facts/unverified.ts`, `TableBlock.svelte`,
      `placement.test.ts`)
- [x] `verify`, `check:ratchet`, `lint:ratchet`, `format:ratchet` and e2e green; PR open

# PLAN — Deepening refactor (2026-11-28)

Integration branch `refactor/deepening`, cut from `origin/main` (`6529e8b`), in worktree
`../wt-deepening`. Seven group PRs target this branch; one final PR takes it to `main`, so production
deploys once. Branches are brought current by merging, never rebasing. Each group has its own worktree
`../wt-<group>` on `feat/<group>`, one implementer subagent and one reviewer subagent; a group is done
when its PR is merged here with CI green and its changed files inside its owned set.

Decisions (approved 2026-11-28): section-Rethink code is deleted, `CONTEXT.md` keeps Proposal / Op;
card class becomes an authored field on each section, pinned by a test against the old regex result;
both probable bugs found in the field-copy join are fixed in D4 (in-flight fallback in `recordedPage`,
and the transcript Decision line saying "Needs review" where the interface says "Undecided").

Known collision: PR #289 (`ux-ui-improvements`) and `wt-karl-sidebar-ux` touch the same workspace
components. Whichever lands second resolves the conflicts.

Status (2026-11-29): D1-D7 are merged here. A comment and dead-code sweep runs in `../wt-deepening-sweep`; then D8. Open owner questions from D3: which callout rule is right for Campaign pages; one wording per
placement status. (Settled 2026-11-30: Campaign callouts are already unified on `COMPONENT_SUPPORT.callout = 'no'` across `placement.ts`, `KarlOrphanNotice.svelte` and `CalloutBlock.svelte` after dead checks removal; `PLACEMENT_LABELS` unified chip and readiness wording in F079/F080.) Follow-up sweep: stale Rethink comments in `schemas.js`, `ai/generate.ts`,
`gemini.ts`, `pageCopy.ts`, `app.css`, and `src/lib/rethink/prompt.ts` (test-only constant).

Wave 1 (parallel):

- [x] **D1. `api-preamble`.** (#303; `serviceRoleClient` also requires the verified caller.) One server module does bearer verification (401, outside any try), body
      cap (413) then JSON parse (400), and the service-role client; `api/ai/generate`, `api/pages` and
      `api/invite` use it and keep no copy. 401/413 are tested once against the module; invite gains a
      413 case.
- [x] **D2. `rethink-removal`.** (#302; `prompt.ts` keeps `MAX_PROMPT_CHARS` until the API test stops importing it.) `requestRethink`, `rethink/diff`, the op state on `pageStore`
      (`rethink`, `isOpAccepted`, `setOpAccepted`, `acceptedOpCount`) and their tests are gone;
      anything still used (`selectSection`, page suggestions) stays. `CLAUDE.md` no longer describes a
      section Rethink as shipped.
- [x] **D3. `placement`.** (#304; callout rule left un-unified pending an owner decision, `record` parameter kept.) Card class is an authored field on every section; `classifySection` no
      longer reads Karl mapping prose; a test proves the authored value equals the old regex result for
      every section. Placement for a page is computed in one place and the five callers read that
      result; callout support, step limit, section-key parsing and the status labels each have one
      definition.

Wave 2:

- [x] **D4. `field-copy`.** (#305; `src/lib/review/fieldCopy`. In the save window copy as recorded reads base copy, because `saveInlineEdit` discards the older row; D5 changes that.) One module answers copy as shown, copy as recorded, field status and the
      review record; no component reads both state systems to assemble them. One key function, one
      latest-edit fold with one in-flight rule. Both bugs above fixed with tests.

Wave 3 (parallel):

- [x] **D5. `unsaved-change`.** (#309, #310; `src/lib/review/unsavedChange`. Known limits are in #310's body.) Accept, save (guard, base-copy anchor per ADR-0001, persist,
      reconcile) and cancel live in a module tested without mounting a component; `FieldsPanel` calls
      it. Owns the optimistic row's lifecycle in `reviewState.ts` `saveInlineEdit` (append, rollback by
      id, try/finally), after which copy as recorded reads the newest CONFIRMED edit during a save.
      `ReviewQueue.editCount`, the JSON export and `EditTarget` read through `fieldCopy`.
- [x] **D6. `review-progress`.** (#307; unreviewed pages count as undecided, rows first. D7: `review.order` replaces the layout order at ~:227-237 but returns a fresh array per store emission.) Resume point and "next undecided" have one definition on the review
      module; `landing/progress.ts` is gone; `routes/+page.svelte` no longer overwrites a total.

Wave 4:

- [x] **D7. `review-session`.** (#311; three modules: `queueSteps`, `ReviewLoad`, `WalkthroughDeepLink`.) Review load lifecycle, queue order and stepping, and the walkthrough
      deep-link handshake live in a module with unit tests; the review layout keeps DOM effects and
      markup; `routes/+page.svelte` and `BlueprintView` reuse it.
- [x] **D8. Final gate.** `bun run verify`, `check:ratchet`, `lint:ratchet`, `format:ratchet` and
      `test:e2e` green on `refactor/deepening`; final PR to `main` opened; merge waits for approval. (Merged to main in #314, commit 331374c.)

---

# PLAN — Leg 1: land what's waiting, decide what's blocked, start the UI copy review

Branch `docs/ui-copy-review-plan`, cut from `origin/main` (`f9f54b8`), in worktree `../wt-ui-copy-review`
(the main checkout is shared).

What is still open, measured 2026-11-26 against `main`:

- `docs/superpowers/plans/2026-11-24-transaction-review-fixes.md` — built (#210, #212); only Track C
  questions C3, C4, C6–C9 remain.
- `docs/plans/site-structure.md` — PR 1 follow-up, PR 3 (minus the records merge), PR 4, PR 5.
- PR #247 (`fix/workspace-review-findings`) — done, open, unmerged.
- The UI copy review below.

Leg 1 is the work that needs no product decision, plus one list that gets the decisions made. Leg 2
builds whatever that list settles.

- [x] **L1. Land #247.** Nothing to land: #251 (`9789a0a`) had carried all eight of its commits, and
      merging `origin/main` into it gave a tree identical to `main`. Closed as superseded 2026-11-26;
      branch and worktree deleted.
- [x] **L2. Site structure PR 5: flag proposed pages in data.** `proposed: true` on the proposed modules,
      replacing the comment in `index.ts`. That comment says ten; 9 modules carry "PROPOSED PAGE" today —
      find the tenth (merged or retired?) before writing the count down; a corpus test pins that the
      flag and the note agree; the review queue can filter on it. Test first; `corpus:lock`, `verify`,
      screenshot of the queue filter. Its own branch and PR.
- [x] **L3. One decision list.** `docs/reviews/2026-11-26-open-decisions.md`, measured over the corpus
      on `f9f54b8`. Four items are already settled (C4, C8, C7b, the after-report page); nine need a
      decision, and one of those (SS-3b, the workshops) needs a fact from HHVC.
- [x] **L4. UI copy review, tasks 1–3 below** (baseline, inventory, rendered walk). Read-only, so it can
      run beside L2. Starts after L1.

## Leg 2 — build the 2026-11-26 rulings

From `docs/reviews/2026-11-26-open-decisions.md`. Copy changes shift positional field ids, so count
production edits and comments on each touched page first (0 on 2026-11-24).

- [x] **M1. Fee page copy (C6, C7a)** — one content PR. `pay-healthy-housing-fee.ts`: a description
      that doesn't restate the title; heading "Pay your invoice or contact us"; cut the second
      "annual fee supports" callout. `bed-bugs-…` Information page: a description that doesn't restate
      the title. `classifySection` before/after on each touched section, `corpus:lock`, `verify`, a
      screenshot of each page, and the `docs/karl-transaction-compliance.csv` rows if a section changed.
- [x] **M2. `findOrphans` counts prose links (SS-1)** — test first: a page reachable only through a
      `[text](pageKey)` link is not an orphan. Then tick site-structure PR 1's follow-up.
- [x] **M3. Record the rulings in the source plans** — Track C rows C3, C4, C6–C9 and site-structure
      PR 3 items marked Decided / Closed with a pointer to the decisions doc. SS-3a needs no build: the
      two Notice of Violation pages already link each other.

Still open, not in leg 2: SS-3b (HHVC fact), SS-4, SS-D1, SS-D2.

Not in leg 1: PR 4's `pages.path` migration (a merge applies it to production, so it waits on L3's
slug decision), and every copy fix (waits on the review report).

---

## UI copy review: badly formatted text and text that adds nothing

This part of the plan is the review; fixes land later, in their own branches.

## Scope

**In:** every string the review tool itself shows a reviewer — `src/routes/**`, and
`src/lib/components/{workspace,landing,review}/**`, `KarlChip`, `KarlOrphanNotice`, `DraftBanner`,
`EditTarget`. That covers headings, body copy, button labels, `placeholder`, `title`, `aria-label`,
empty / loading / error states, toasts and live-region announcements, and server error messages that
reach the UI (`src/routes/api/**`, `$lib/ai/generate`).

**Out:**

- The mockup corpus (`src/lib/data/**`) — it is the material under review, and editor notes drive the
  card classifier (a reword can silently reclassify a section).
- `src/lib/components/{sfgov,blocks}/**` — they reproduce SF.gov chrome; their fixed strings ("On this
  page", footer) should match SF.gov, not be improved. Flag a mismatch with SF.gov, nothing else.
- `src/lib/server/ai/vendor/**` — kept diffable against upstream.
- `src/routes/demo/**`, `src/routes/sfgov-components` — developer pages.

**Overlap:** none left. `fix/workspace-review-findings` (#247) turned out to be in `main` already via
#251, so `main` is the baseline.

## What counts as a finding

| Category         | Examples                                                                                                                                                                         |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Format**       | raw markdown or `**` leaking; bad wrap / clipping / overflow; `1 pages`; `(0)` counts; mixed title/sentence case; mixed `…`/`...`, `→`/`->`; stray punctuation or double spaces |
| **Redundant**    | text that repeats a heading, a button label or a count shown beside it; intro paragraphs that restate the UI; a tooltip identical to its label                                   |
| **Internal**     | schema / field ids, slugs, `draft:<uuid>`, model names, HTTP codes or "Supabase" shown to a reviewer who cannot act on them                                                      |
| **Dead end**     | an empty or error state that says what happened but not what to do next                                                                                                          |
| **Inconsistent** | the same thing named two ways ("page" / "mockup", "decision" / "status", "Karl" / "CMS")                                                                                         |

Not findings: `sr-only` text and `aria-live` announcements that exist for screen readers (judge them by
ear, not by eye); the walkthrough's CHOOSE / FLAG instructions (kept deliberately, see the Karl sidebar
PLAN in git history).

## Tasks

- [x] **1. Baseline.** `f9f54b8` (#262).
- [x] **2. String inventory.** A script (scratchpad, not committed) extracts every in-scope text node and
      `placeholder` / `title` / `aria-label` / message literal with `file:line` into a CSV. Done when the
      row count is recorded here and every in-scope file appears at least once. **615 rows, 34/35 files**
      (`PageRow.svelte` has no fixed copy). Gap: Analysis/Karl copy in `src/lib/{analysis,karl}/**`,
      `Section.svelte`, `WhatToKnow.svelte` is outside the list — add it before task 4.
- [x] **3. Rendered walk.** 78 shots, local stack. **Not reached:** draft states (local `POST /api/pages`
      500 — missing `GRANT SELECT ON public.reviews TO service_role`), AI 400 (the 501 key check runs first),
      empty queue, some 390px panels. Playwright on a dev server on a free port (not :5173), at 1440 px and 390 px,
      local Supabase: signed-out `/`, `/login`, signed-in `/`, a corpus `/review/<slug>` with each panel
      (Fields, Rethink, Analysis, Review, queue, site map, blueprint), the Karl walkthrough, a draft in
      each state (drafting / ready / failed / stale), `/review/<bad-slug>` (404), an empty queue, an AI
      error (501 with no key; 400 over-length). Screenshot each; done when every state has a shot.
### Re-baseline before task 4 (measured 2026-11-29)

Tasks 2–3 no longer hold, for three reasons. Since `f9f54b8`, 18 commits have changed in-scope UI:
the right-sidebar redesign, the Karl panel, the toolbar More menu and the review-panel split. Two
open PRs change it again: #314 (deepening) and #289 (`ux-ui-improvements`). The 615-row CSV and the
78 shots lived in a scratchpad that is gone, and `../wt-ui-copy-review` has been removed. One gain:
task 3's draft-state blocker is fixed (`20261127100100_grant_service_role_privileges.sql` grants
`SELECT ON reviews TO service_role`), so all four draft states can now be shot.

- [x] **P1. Settle the UI that is in flight.** #314 merged (`331374c`, live and `verify:live` green
      2026-11-29). #289 closed as superseded by #306/#308/#314; its branch and the uncommitted work in
      `../wt-ux-ui-improvements` are kept. **Baseline: `331374c`.**
- [x] **P2. Re-run the inventory on the new baseline.** **1194 rows** at `331374c`, in
      `docs/reviews/2026-11-29-ui-copy-inventory.csv` (branch `docs/ui-copy-inventory`, `55f8df2`).
      The scope also took in `legacy-core/karl-transcript.js` and the reviewer-visible messages in
      `src/lib/{corpus,review,stores}`. `karl-blocks.js` stays out, because its labels are Karl's own
      field names. AI preset instructions sent to the model are not copy. Files with no rows are
      listed in the commit's report: `KarlChip`, `PageRow`, and eight analysis/karl modules that
      only hold ids or templates. Same extraction as task 2, plus the gap that
      task 2 recorded: reviewer-visible strings in `src/lib/{analysis,karl}/**`, `Section.svelte` and
      `WhatToKnow.svelte`. This time, commit the CSV as `docs/reviews/<date>-ui-copy-inventory.csv` so
      task 4 rows can cite it. The script stays in the scratchpad. Done = row count recorded, and every
      in-scope file appears at least once or is listed as having no fixed copy.
- [x] **P3. Re-shoot the rendered walk.** **139 shots** at `331374c` in `~/hhvc-copy-review/331374c/`,
      indexed in `index.md` there, which also lists console errors and the local-stack changes with
      undo SQL. **Not reached:**
      - A server 400. Every UI path is capped in the browser first. The one uncapped path, Rethink,
        hits the 64 KB body cap and answers 413, which is shot instead.
      - The More menu at 390px. By design it is hidden at that width.
      - The decision footer after a decision, and draft Retry. Both write rows, so neither was clicked.
      - PageChecks with synced checks. None exist locally.

      Original wording of this step: at 1440 px and 390 px, using a local stack and a dev server on
      a free port. Save shots outside the repo, in `~/hhvc-copy-review/<sha>/`, so a cleanup can't take
      them again. Surfaces, named the way the current code names them:
  - Landing: signed-out `/`, `/login`, and signed-in `/` (`StatusCard`, `ProgressSummary`,
    `ProposePageForm`, `ReviewGuide`, `AllPagesList`).
  - Workspace: on `/review/<slug>`, each panel (`FieldsPanel`, `RethinkPanel`, `AnalysisPanel`,
    `KarlPanel`, `NotesPanel`, `PageChecks`), plus `DecisionFooter`, the toolbar More menu,
    `ReviewQueue`, `SiteMapView`, `BlueprintView` and `StatusBar`.
  - Walkthrough: `WalkthroughHeader` and `WalkthroughDrawer`.
  - Drafts: one draft in each state (drafting / ready / stale / failed), under `DraftBanner`.
  - Errors: `/review/<bad-slug>` (404), an empty queue, AI 501 (no key), and AI 400 (over-length). For
    the 400, set a dummy `GEMINI_API_KEY` and point `GEMINI_BASE_URL` at a dead stub. The request is
    rejected before any model call.

  Done = every surface above has a shot at both widths, or a note saying why it can't be reached.

### Tasks 4–7

- [x] **4. Classify.** **82 findings**: 12 blocks understanding, 16 noise and 54 polish. By
      category: Format 21, Inconsistent 20, Internal 16, Dead end 13, Redundant 12. They are in
      `docs/reviews/2026-11-29-ui-copy-findings.csv` (branch `docs/ui-copy-inventory`). The table
      merges the text pass (47) and the shot pass (41), with 6 duplicates folded together. Its
      `sources` column keeps the T/S ids.
  - **Copy no reviewer can see.** About 300 inventory rows never render:
    - `analyzePage` has no caller outside `src/lib/analysis`. The Analysis panel only calls
      `analyzeReadability`.
    - `findImageIssues` and `oneToOne` are reached only from tests.
    - The citation-only strings in `schema.ts` are never read.
    - The `/api/pages` error bodies are dropped, because `authedFetch` discards the body.
    - These rows are not findings. They show where copy has outlived its UI.
  - **Still open from P3.** The landing and queue load-failed states were caught mid-retry. A 503
    is retried, so they need a re-shoot with a status that is not retried.

      Original wording of this step: Do this in two passes, into one table. Columns: id, surface, `file:line` (CSV
      row), current text, category (Format / Redundant / Internal / Dead end / Inconsistent), severity,
      proposed action (delete / rewrite to "…" / move to tooltip or `sr-only`), and shot.
  - **4a. Text pass, over the CSV:** Redundant, Internal and Inconsistent findings, plus Format
    findings that are visible in the string itself (`1 pages`, `(0)`, case, `…`/`...`, `→`/`->`).
  - **4b. Shot pass, over P3:** wrap, clipping and overflow, plus Dead end states. Neither can be seen
    in the CSV.
  - Severity: **blocks understanding** means a reviewer can't tell what to do or what happened.
    **Noise** means it costs reading time and adds nothing. **Polish** covers the rest.
  - Done = every row has every column filled, and the count per severity is recorded here.
- [x] **5. Guard check.** Of the 82 findings, 47 touch no test. The rest touch tests: the transcript
      snapshot (8 findings), `reviewQueue` (5) and `karlBlueprint.e2e` (5) most often. Seven
      proposed actions conflicted with behaviour that tests pin on purpose, so 3 were withdrawn and
      4 narrowed. The detail is in the findings CSV's `tests` / `guard_notes` / `status` columns.

      Original wording of this step: For each row with an action other than "keep", search for the exact string
      in `tests/**`, `**/*.e2e.ts` and `src/**/*.test.ts`. Search for literals and for
      `getByText` / `getByRole({ name })` / `toHaveText` patterns. Also flag a string that is an
      element's accessible name, because the axe specs in `tests/accessibility*.e2e.ts` and role
      queries depend on it. Done = every row says either "tests: none" or names the tests that change.
- [x] **6. Report: written; all 79 findings approved 2026-11-29**, merges with #315. `docs/reviews/2026-11-29-ui-copy-review.md` holds 79
      findings to decide, with the deletions listed together. Tick this once every row has a verdict.

      Original wording of this step: Write `docs/reviews/<date>-ui-copy-review.md`: counts by severity and surface,
      then one section per surface with the most severe first. Each row cites its CSV row and shot
      path; shots are not committed. Deletions are listed under "Decisions needed", because
      removing copy is a product call. Open it as a docs-only PR, then go through it with the user
      and record a verdict per row (approve / reject / change to "…") in the doc. Done = every row has
      a verdict, and the PR is merged.
- [x] **7. Fixes (approved rows only).** All 79 approved findings were merged on 2026-11-29, in
      five PRs: errors #318, drafts #316, landing #317, walkthrough #319 and workspace #320. Each was
      green in CI and checked live. Where a finding was narrowed against the code, the PR says why:
      - F002: "Use Rethink section" was dropped, because section mode sends the whole page too.
      - F073: only "Check" became "Open".
      - F061 / F078: the bracketed names remain in the off-limits `components/blocks/**`.
      - F062: the "close this panel" wording shows below 1024 px only.
      - **Resolved 2026-11-30:** the `413` message now points reviewers to Fields to rewrite a single field, and the landing and queue non-retry load-failed states were re-shot into `~/hhvc-copy-review/load-failed-2026-11-30/`.

      Original wording of this step: One branch / PR per surface, in this order: errors (fewest
      tests touched), drafts, landing, walkthrough, review workspace (most tests touched).
  - Each PR changes its tests in the same commit as the copy.
  - Each PR passes unit and e2e tests, plus `check:ratchet`, `lint:ratchet` and `format:ratchet`,
    and carries before/after shots of each changed state.
  - Server messages in `src/routes/api/**` keep their status codes, because the panels key on
    status. The generic 500 stays generic.
  - Nothing in `src/lib/data/**`, `src/lib/components/{sfgov,blocks}/**` or
    `src/lib/server/ai/vendor/**` changes.
  - Merging to `main` publishes production, so each merge is asked for first.
  - Done = every approved row is in a merged PR, and this box links the PRs.

## Decisions

- Review first, fix later: deleting copy is a product call, so nothing is removed on the strength of
  the inventory alone.
- (2026-11-29) The inventory CSV is committed and the shots are kept outside the scratchpad, because
  the first set was lost to a scratchpad cleanup.

## Leg 3 — architecture deepening (review of 2026-11-26)

Six candidates from the architecture review, settled with the user on 2026-11-26/27. One PR each, in
this order; each opens with a failing test that reproduces its defect. Merging to `main` publishes
production, so every merge is asked for first. Glossary terms **copy as recorded** / **copy as shown**
are committed on `refactor/overlay-views` (`05e5371`, unpushed) and ride with A2.

- [x] **A1. One queue order (`queueRows`).** The sidebar groups by theme (`groupPaths`, since #254);
      Prev/Next, the landing resume point (`firstQueuePath`) and next undecided (`nextUndecidedPath`)
      still follow status order. One function returns the rendered order and all four read it; the
      membership-snapshot rule for Prev/Next stays. `QUEUE_STATUS_ORDER` survives only for status
      labels and progress counts. Done = a test asserting sidebar order equals Next order, PR green.
- [x] **A2. Overlay module.** `$lib/corpus/overlay.ts` exports `copyAsRecorded` / `copyAsShown`. The
      Analysis panel judges copy as shown (today it re-overlays saved edits onto a hydrated page and
      judges stale wording while the reviewer types). Delete `recordFromEdits`, the `pageCopy` fold and
      `placementsFor`'s `copy:` option; `reviewRecordFor` becomes the recorded view's record form,
      field-id keyed. Renderer still reads mutated page objects; a parity test pins agreement.
      **Built (2026-11-27), narrower than planned:** `overlay.ts` holds the one fold (`latestBy`,
      `latestByField` — `reviewRecordFor` and `applySavedEdits` use it) and `copyAsRecorded`. No
      `copyAsShown`: the page object already IS the copy as shown, so it had no caller — it arrives
      with A5, which is where the parity test belongs too. Analysis takes the same `reviewRecordFor`
      record as the outline (for the slug), not `null`.
- [x] **A3. Typed transcript adapter.** `$lib/karl/transcript.ts` owns the call into `buildTranscript`:
      field id → positional path translation, `pagesByKey`, id strip, types. `karl-transcript.js`
      untouched. `reviewRecord.test.ts:65` rewritten to field-id keys.
      **Built (2026-11-27) with a different mechanism:** translation was impossible -- the transcript
      reads whole containers (`sections.2.paragraphs`), not leaves. Instead the PAGE carries the copy
      and the record carries only metadata (decision, `url_slug`, stale flags); `transcriptFor` strips
      copy from the record. The walkthrough now gets the copy as recorded
      (`pageStore.recordedPage`, base page + confirmed saved edits), so unsaved typing no longer
      leaks into the drawer / Help markdown -- a visible change. Placement still gets the copy as shown.
- [x] **A4. Karl rules in one place.** One `required` predicate in `schema.ts` with `blocksSave`'s
      reading (the Transaction panel with `"Page " required per entry` stops counting as required);
      one label-stripping regex; one field-id parser behind `extractCopy`, `resolveField`, `subLabel`.
      **Built (2026-11-27) without the parser:** `requiredToSave` in `schema.ts` (schema `required`
      and the walkthrough's blocking steps both read it; a test pins agreement on every panel), and
      karl-blocks' `formLabel` is the one label rule. **Skipped, deliberately:** `subLabel` does not
      parse field ids into fields -- it names Karl sub-panels from an id's tail and returns `''` for
      tails with no sub-panel, so folding it into `resolveField` would couple Karl naming to field
      resolution, and a coverage test would need a hand-kept allowlist. `fieldResolver.test.ts`'s
      parity test already guards `extractCopy` ↔ `resolveField`.
- [x] **A5. `pageStore.sync(livePages, edits)`.** Owns hydration, edit-status classification (ADR 0001)
      and the `statusPass` race guard, moved out of `review/+layout.svelte`; the renderer reads
      `copyAsShown`, so nothing mutates page objects with edits. Node tests with plain edit rows.
      **Sync built (2026-11-27):** `pageStore.syncEditStatus` (classification + the race guard) and
      `pageStore.hydrate`; the layout's two effects only track their inputs and call them;
      `tests/pageSync.test.ts` covers both, including a slow pass overtaken by a newer one.
      **Dropped by the user (2026-11-27):** the renderer switch to a derived `copyAsShown`. Every
      edit path (typing, accepted suggestions, Rethink ops) writes through `resolveField` into the
      page objects, so it would rewrite the edit flow rather than refactor it; the page objects stay
      the copy as shown, and `copyAsShown` is not built.
- [x] **A6. Card classifier header.** `card-inheritance.js` header names its two real callers
      (transcript, sitemap). The mockup marking dropped card text is a separate Figma question.
