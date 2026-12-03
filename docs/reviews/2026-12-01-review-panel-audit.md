# Review panel audit: what to cut, what to fix, and how

Audit of the review page's right sidebar (`#reviewPanel`, `ReviewWorkspace.svelte` and the panels it renders), 2026-12-01, against `main` at `4e43958`. Written to be executed: each fix names its files, the state it changes, and the data it touches.

## Verdict

The decision footer, the Fields editing flow and the reading-level check do the panel's real work. About half of the rest repeats another screen or produces output nothing acts on. One thing is wrong rather than wasteful: the Karl count in the footer names items the Karl tab cannot show.

## Evidence

Two independent passes on the dev server against the local Supabase stack. One was a design review, the other an automated checker plus browser measurements.

- **Score:** 25/40 on Nielsen's ten heuristics (Acceptable). The weakest were consistency (2), recognition over recall (2) and minimalism (2).
- **Automated checks:**
  - axe, scoped to `#reviewPanel`, WCAG 2.2 AA plus best practice: 0 violations across 10 panel states.
  - The Impeccable checker found 0 issues inside the sidebar. It was run against the live page with the panel open, at 1440×900, 1280×800, 1024×768 (as a sheet) and 390×844 (as a sheet).
  - 0 console errors.
  - The problems are in the layout and how the panel is organised, not in code quality.
- **Confirmed against the code or the rendered page:**
  - **The Karl contradiction.** On `topics--healthy-housing-conditions` the footer reads "1 detail is unconfirmed", but every Karl row reads "Goes into Karl".
  - **Rethink shows an old result.** On a section request it generates only from a blank state (`RethinkPanel.svelte:118-132`). Once a result exists, clicking a section shows the old whole-page result.
  - **Send to Notes writes your notes.** It writes `manager_notes` (`RethinkPanel.svelte:138-141`).
  - **The link check flags every outside link.** `sync-checks.ts:77-86` marks every link that isn't on sf.gov as "check".
- **Not seen rendered:** Page checks never rendered, because the local database has `page_checks = '{}'` on every row. That finding comes from the code only.

## Section by section

| Section                                                               | Verdict                        | Reason                                                                                                                                                                |
| --------------------------------------------------------------------- | ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rethink: the Fix › Rethink tool, plus "Rethink section" on the canvas | Remove                         | It is a Gemini call of up to about 46s that returns prose. The only thing you can do with it is "Send to Notes". It shows an old result when you ask about a section. |
| Page checks (`PageChecks.svelte`)                                     | Remove                         | Only a script you run by hand writes it, and it flags every outside link. No edit can clear it. The live Link targets card already covers this.                       |
| Fields › "What to change / Ask"                                       | Remove                         | It spends one AI call to get advice and a second to act on it. The presets and the instruction box already do this.                                                   |
| Notes › "Draft from my changes"                                       | Remove                         | A changelog you write to yourself. It carries the Sparkles AI icon (`NotesPanel.svelte:227-228`) but makes no AI call.                                                |
| Notes tab                                                             | Merge into the footer          | There is one author. The footer already sends you to Notes when a note is needed.                                                                                     |
| Notes › "Your changes" log                                            | Move to the empty Fields state | It repeats OtherUnsavedChanges and the overlay.                                                                                                                       |
| Karl walkthrough card                                                 | Demote                         | You can already start the walkthrough from the command palette. The transfer modes live on the toolbar's mode switch.                                                 |
| Karl readiness list                                                   | Keep, but show exceptions only | It lists sections, while the footer counts details. It cannot show what the footer counts.                                                                            |
| Link targets                                                          | Demote to a summary line       | 11 rows, 10 of the URLs cut in the middle, one duplicate. It sits below the fold.                                                                                     |
| Fix badge                                                             | Fix                            | It counts only the synced page checks (`ReviewWorkspace.svelte:147-157`). A page above its reading target shows no badge.                                             |
| Reading level · Plain language · Fields editing · Decision footer     | Keep                           | These carry the review.                                                                                                                                               |

## Track 1: Quick wins

**Status:** Q1–Q6 are done on `claude/sidebar-ux-streamline-0443a6`, along with the readiness-label wrap. Q7 is skipped, because S3 makes it moot.

Each is one or two files, changes no data and needs no migration. Do them in any order.

| #   | Fix                                             | Files                                                                                             | Change                                                                                                                                                                                                                                        |
| --- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Q1  | One name for "show this on the page"            | `AnalysisPanel.svelte:122,195,266`, `NotesPanel.svelte:258,263`, `KarlPanel.svelte` ("Highlight") | Change all four wordings to **"Show on page"**: "Highlight on page", "Inspect", "Show on the page" and "Highlight". Visible text and `aria-label` both change. They all call `pageStore.highlightTarget`, so no behaviour changes.            |
| Q2  | Show the decision keys                          | `DecisionFooter.svelte` (decision cells), `#lib/review/shortcuts.ts` (`DECISION_KEYS`)            | When `pageStore.shortcutsOn` is true, render `<kbd aria-hidden="true">⇧A</kbd>` (and ⇧R, ⇧B) inside each cell, the way the `]` keycap already sits on the next-page link. Build the letters from `DECISION_KEYS` instead of hard-coding them. |
| Q3  | Hide the save bar when there is nothing to save | `FieldsPanel.svelte` (save bar, about lines 280-297)                                              | Render the bar only when `unsavedHere > 0 \|\| unsavedChange.savingAll`. Drop the `'No changes to save'` branch. This frees 57px with a field selected and fixes the 60px overflow at 1280×800.                                               |
| Q4  | No prose presets on short fields                | `FieldAssistantSection.svelte` (`PRESETS`, line 9 onwards)                                        | Hide "Plain language" and "Shorten" on title-like fields: agency names, link labels, button text. Use the field's Karl kind, or a length threshold if the kind isn't available. Keep the free-text instruction.                               |
| Q5  | One colour per Karl label                       | `KarlPanel.svelte` (`BADGE_CLASSES`)                                                              | `populated` and `mapped` both say "Goes into Karl" in different colours, so the difference rests on colour alone. Give them one style, or different words.                                                                                    |
| Q6  | Stop the sparkle on a non-AI button             | `NotesPanel.svelte:227`                                                                           | Swap `Sparkles` for a neutral icon. Moot if S4 removes the button.                                                                                                                                                                            |
| Q7  | Fields count badge only on Fields               | `ReviewWorkspace.svelte:263-269`                                                                  | Moot once S3 removes the tool switch. Skip it if S3 is going ahead.                                                                                                                                                                           |

## Track 2: Structural changes

**S8 is already done.** #362 (`a47679d`) removed the Link targets card outright, which goes further than the summary line proposed here. Skip it.

These are ordered so that each step leaves `main` working. Read the data table below before S1, S2 and S4.

| #   | Change                                               | Files                                                                                                                                                                                                             | State and prop changes                                                                                                                                                                                                                                                                                                                                                                                   |
| --- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| S1  | **Remove Rethink**                                   | Delete `RethinkPanel.svelte`. Edit `ReviewWorkspace.svelte`, `Section.svelte` (the `.rethink-section` button and its CSS), `MockupCanvas.svelte` (`data-rethink`), `ReviewMainPane.svelte`, `pageData.svelte.ts`. | Remove these from `pageStore`: `rethinkRequest`/`takeRethinkRequest`, `selectSection`/`selectedSectionKey`, `rethinkTabOpen`, `getPageSuggestions` and its store. Remove the `'page-suggestions'` task from `src/lib/server/ai/generate.ts:100,244,293` and the request schema. **Keep `'content'` and `'rewrite-field'`.**                                                                              |
| S2  | **Remove Page checks and re-base the Fix badge**     | Delete `PageChecks.svelte`. Edit `ReviewWorkspace.svelte` (`summarizeLiveRecord`).                                                                                                                                | The badge becomes a derived count of live problems: reading level above target, plus plain-language errors at error severity, plus Karl needs-fix and unplaced items. The reading-level and plain-language figures come from the same functions `AnalysisPanel` uses; the Karl figures come from `pagePlacements`. Leave `page_checks` in the database and the export (see below).                       |
| S3  | **Flatten to one row of tabs: Checks · Edit · Karl** | `ReviewWorkspace.svelte`                                                                                                                                                                                          | `activeTab: 'checks' \| 'edit' \| 'karl'`; delete `tool`. The effects that set `activeTab = 'fix'; tool = 'fields'` now set `'edit'`, and those that set `tool = 'checks'` set `'checks'`. Keep the one-way rule: a new selection opens Edit, but choosing Checks afterwards sticks.                                                                                                                     |
| S4  | **Move Notes into the footer**                       | `NotesPanel.svelte` becomes a footer section. Edit `DecisionFooter.svelte` and `ReviewWorkspace.svelte`.                                                                                                          | A `<details>` "Note" under the decision cells. It opens on its own when the status becomes `revise` or `blocked` with no note. `onWriteFeedback` then opens and focuses it instead of switching tabs. Remove the Notes tab and its ✓ badge, but keep the `!` warning on the section's summary. Move "Your changes" to the empty Fields state. Remove "Draft from my changes".                            |
| S5  | **Make the footer about 110px tall**                 | `DecisionFooter.svelte`                                                                                                                                                                                           | Show the "Karl: …" line only when the summary contains a problem: needs-fix, unconfirmed or unplaced. "3 sections go into Karl." tells you nothing. Put Skip on the receipt row. Remove the two rows that take up gaps but show nothing: the visually hidden `h2` and the empty status `div`. Leave every #358 behaviour as it is: equal cells, Undo, locks, the receipt.                                |
| S6  | **Karl list from the details the footer counts**     | `#lib/karl/readinessRows.ts`, `KarlPanel.svelte`                                                                                                                                                                  | `buildReadinessSummary` adds a row for every entry in `placements.fields` that has reasons, the same set `outlineSummary` counts (`placement.ts:910-911`). Each goes under its section, problems first, with the rows that are fine folded into "N sections go into Karl". "Show in the Karl tab" scrolls to and focuses the first problem. Fix the "3 of 3" denominator so it counts the rows it lists. |
| S7  | **Walkthrough as a toolbar mode**                    | `ModeSwitch.svelte`, `KarlPanel.svelte`                                                                                                                                                                           | Add a third mode, Walkthrough, beside Review and Build in Karl, wired to the same handshake the palette uses (`WalkthroughDeepLink`). Then remove the card.                                                                                                                                                                                                                                              |
| S8  | **Link targets summary**                             | `AnalysisPanel.svelte`                                                                                                                                                                                            | Collapse to one line, e.g. "11 links · 1 external · 0 unresolved". Below it, list only external and unresolved links, with duplicates removed and each shown as the path after `sf.gov/`.                                                                                                                                                                                                                |

## Before you delete: what reads this data

There is no SQLite; everything persists in Supabase (`pages` and `edits` tables). **A merge to `main` applies any new migration to production** (CLAUDE.md, "Merging to `main` applies migrations"). That is why none of the changes below adds one.

| Change                           | Data touched                                            | Who else reads it                                                                                                                                                                                     | What to do                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| -------------------------------- | ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| S4: Notes into the footer        | `pages.manager_notes`. The column is not changed.       | `DecisionFooter.svelte` (`missingNote`), `ReviewWorkspace.svelte` (the badge), `AllPagesList.svelte:52` ("has notes"), `ReviewQueue.svelte:117` ("has a note"), `exportReview.ts:62` (`managerNotes`) | Nothing to migrate: existing notes show in the new footer section. The landing list, the queue and the export keep working unchanged. Rewrite the tests that drive the Notes **tab**: `tests/reviewPanel.test.ts`, `tests/reviewWorkspace.test.ts`.                                                                                                                                                                                                                                                                              |
| S1: Remove Rethink               | It wrote `manager_notes` through `updatePageNotes`      | Same as above                                                                                                                                                                                         | Notes that Rethink already appended, as `[Structure] …` blocks, stay where they are, and the export still carries them. Leave them, or clear them by hand from the note box. Do not bulk-edit them in SQL. Remove or rewrite `tests/rethinkPanel.test.ts`, `tests/sectionRethink.test.ts`, `tests/rethinkSection.e2e.ts`, the Rethink cases in `tests/pageData.test.ts`, `src/routes/api/ai/generate/server.test.ts` and `tests/accessibilitySignedIn.e2e.ts`. Update the CLAUDE.md "AI proxy" section, which describes Rethink. |
| S2: Remove Page checks           | `pages.page_checks` (jsonb). The column is not changed. | `exportReview.ts:63` (`pageChecks`), the `PageCheck` type in `reviewState.ts`, the `signedIn.ts` fixture, `tests/accessibilitySignedIn.e2e.ts:30,86`                                                  | `scripts/sync-checks.ts` is **not** in `package.json`, `.github/`, lefthook or `netlify.toml`. You run it by hand, and CLAUDE.md mentions it only in the env-target notes. Keep the column and the export key, so the export schema doesn't change and no migration is needed. Retire the script, or keep it as a manual report, as a separate decision. If you later drop the column, that is a migration and needs its own PR and review.                                                                                      |
| S6: Karl list from field details | None; it is computed                                    | `buildReadinessSummary` is used **only** by `KarlPanel.svelte` (checked with grep)                                                                                                                    | Build in Karl (`BlueprintView.svelte`), the Karl walkthrough and the transcript (`karl-transcript.js`) don't use it, so the handoff is unaffected. **Do not change `outlineSummary`.** The footer, the canvas strip (`MockupCanvas.svelte:70`) and Build in Karl (`BlueprintView.svelte:340`) all print it. Update `readinessRows.test.ts`.                                                                                                                                                                                      |
| S3: Flatten the tabs             | None                                                    | E2E tests that click "Fix", "Notes", "Checks", "Fields" or "Rethink" by name                                                                                                                          | Update their selectors. Keep `#reviewWorkspace` and the `aria-label="Rewrite instruction"` handle, which the "Edit with AI" focus effect queries.                                                                                                                                                                                                                                                                                                                                                                                |
| S7: Walkthrough mode             | None                                                    | `?view=walkthrough` deep link, the command palette, the landing list                                                                                                                                  | Point all three at the same mode. The `arm()` ordering in `src/routes/review/+layout.svelte` must still come after rail state is read.                                                                                                                                                                                                                                                                                                                                                                                           |

## Height budget

**Header: 53px.** This row holds the tabs, so it is not 48 plus 40. The tabs keep a **44px** minimum tap target (`min-h-11`), as every control in this panel does. A 40px tab bar would fall below that, so the budget keeps 44.

| Viewport height | Header (tabs) | Footer | Scrolling body | Today, in Fields with a field selected |
| --------------- | ------------- | ------ | -------------- | -------------------------------------- |
| 800             | 53            | ≤ 112  | **≥ 635**      | 443                                    |
| 900             | 53            | ≤ 112  | **≥ 735**      | 543                                    |

What makes up today's 443px at 800: header 53, tool switch 56 plus a 12px margin, save bar 57, footer 179.

After S3 removes the tool switch, Q3 hides the empty save bar and S5 trims the footer, the body gains 192px at both heights.

**Regression check to add to `tests/` as a Playwright e2e test.** At 1280×800 on `report-rats-or-mice`:

- `#reviewWorkspace header` is no taller than 56px.
- The decision footer is no taller than 112px.
- The scrolling body is at least 630px in every tab.
- The body does not overflow with one field selected and unchanged.

## Decisions

These were open questions. Each has a default; change any you disagree with.

1. **Karl stays a top-level tab.** It does not become a card in Checks. Checks judges the copy; Karl judges where the copy lands. Keeping them apart gives the footer's "Show in the Karl tab" link one place to land.
2. **Notes go in the footer and stay out of the Karl transcript.** Most notes explain why a page was sent back, and a page sent back is not built. Putting them into every field entry would clutter the transcript the builder copies from. Proposed: if an **approved** page has a note, Build in Karl shows it in its header as "Note on this page". Its data is already in `fieldCopy.liveRow`. This needs your call, because it adds a line to the transfer view.
3. **Rethink is removed, not rebuilt.** Rebuilding it as accept/reject field suggestions would duplicate Fields' rewrite. If whole-page AI earns a place again, it can return as a proposal that feeds FieldSuggestions.
4. **`page_checks` stays in the database and the export.** It is removed from the UI only. Dropping the column is a migration that runs against production on merge, which is too much for a UI clean-up.

## Implementation prompt

To hand this audit to a coding agent, paste the block below. It assumes the agent can read this file, and it defers to this file wherever the two differ.

```text
You are implementing the review panel audit in docs/reviews/2026-12-01-review-panel-audit.md
in hhvc-manager-review-svelte (SvelteKit 3, Svelte 5 runes, TypeScript, bun, Supabase).
Read that file, CLAUDE.md and PRODUCT.md first. Where this prompt and the audit disagree,
the audit wins; where either disagrees with CLAUDE.md, CLAUDE.md wins. Stop and report
rather than improvise when a step would break an invariant below.

## Setup
- Work on a feature branch off main. In a fresh worktree: `bun install`, then
  `bun run env:local` (the local Supabase stack must be up; check with `bun run env:status`).
- Write the plan to PLAN.md as a checklist (one box per Q/S item), commit it, and tick,
  commit and push after each item.
- Use bun, never npm. Do not run prettier or eslint across the tree; the PostToolUse hook
  formats the files you write.

## Files (real names; do not invent others)
src/lib/components/workspace/: ReviewWorkspace.svelte (tabs, badge, routing effects),
DecisionFooter.svelte, FieldsPanel.svelte (save bar), FieldAssistantSection.svelte
(presets, "What to change / Ask"), SelectedFieldsList.svelte, FieldSuggestions.svelte,
OtherUnsavedChanges.svelte, AnalysisPanel.svelte (reading level, plain language, link
targets), PageChecks.svelte (synced page_checks), RethinkPanel.svelte, NotesPanel.svelte,
KarlPanel.svelte, ModeSwitch.svelte, MockupCanvas.svelte, ReviewMainPane.svelte.
Also: src/lib/components/Section.svelte ("Rethink section"), src/lib/stores/pageData.svelte.ts,
src/lib/karl/readinessRows.ts, src/lib/karl/placement.ts, src/lib/server/ai/generate.ts.
There is no ChecksPanel.svelte.

## Invariants
1. Decision footer (#358): equal cells with glyphs, lock with a stated reason while unsaved
   or presenting, receipt + Undo, next-page link weighted by state, Shift-only decision keys.
2. Fields edit model: Esc cancels, Accept is undoable until saved, stale selections are
   reported, expired edits resolve in place. `#lib/review/unsavedChange` stays the only
   writer of fields; `#lib/review/fieldCopy` stays the only join of pagesStore + editsStore.
   Do not read the two stores together in a component.
3. Selection sync is one-way: a NEW selection opens Edit; choosing Checks afterwards sticks.
4. `outlineSummary()` in placement.ts does not change. The footer, the canvas strip and
   Build in Karl all print it. The Karl tab is what changes to match it.
5. No migrations. A merge to main applies migrations to production. `manager_notes` and
   `page_checks` stay as columns and as keys in exportReview.ts.
6. Moving Notes keeps NotesPanel's save behaviour: debounced write through
   `updatePageNotes`, flush of a pending note on page change, the retry path and the
   saved/failed status line.
7. Removing Rethink keeps the `'content'` (drafted pages) and `'rewrite-field'` AI tasks;
   only `'page-suggestions'` goes.
8. Keep these handles: `#reviewPanel`, `#reviewWorkspace`, `aria-label="Rewrite instruction"`,
   `#fields-empty`, `#analysis-reading-level`, `#notes` (re-home it on the footer textarea),
   and existing data-testids.
9. Status never rests on colour alone: every badge has a glyph and a visible word.
   Controls keep a 44px minimum target. Focus moves are instant, never animated.

## Order: Track 1, then Track 2, one PR per track
Track 1 = Q1-Q6 in the audit. Notes on two of them:
- Q3: the save bar's condition is `unsavedHere > 0 || unsavedChange.savingAll`.
- Q4: the presets live in FieldAssistantSection.svelte, not FieldsPanel. Decide "short or
  non-prose" from the field's Karl kind where the corpus has it; otherwise from length.
Also in Track 1: let Karl readiness labels wrap to two lines instead of an ellipsis.

Track 2 = S1-S8 in the audit, in that order. Notes:
- S6: do not build a new placement model. `pagePlacements(outline, pageData)` already
  returns `fields` and `sections` with `PlacementStatus` ('placed' | 'needs-fix' |
  'unconfirmed' | 'unplaced'). Extend `buildReadinessSummary` to add a row for each
  `placements.fields` entry with reasons, the same set `outlineSummary` counts. Problems
  first and expanded, with their reasons and "Show on page"; placed rows collapse into
  one disclosure. "Show in the Karl tab" switches tab, then focuses the first problem
  row (tabindex="-1", instant scroll).
- S2: the badge (now on the Checks tab) counts reading level above target, plain-language
  findings at error severity, and Karl needs-fix + unplaced. Take them from the functions
  AnalysisPanel and the placements already use; do not recompute differently. Keep
  scripts/sync-checks.ts: retiring it is a separate decision.
- S3: `activeTab: 'checks' | 'edit' | 'karl'`; delete `tool`. The Edit tab may show the
  selection count; do not clear the selection on a tab switch.
- S7: the walkthrough mode must go through `WalkthroughDeepLink` and keep `arm()` after
  rail state is read in src/routes/review/+layout.svelte.
- Delete or rewrite the tests for removed features (listed in the audit's "Before you
  delete" table) in the same commit as the removal. Update CLAUDE.md's AI proxy section
  when Rethink goes.

## Gates, before every push
- `bun run test:unit -- --run`
- `bun run check:ratchet` (0 errors), `bun run lint:ratchet`, `bun run format:ratchet`
- `bun run verify` (unit + production build)
- Before each PR: `bun run test:e2e`, including a new e2e spec for the height budget.

## Height budget e2e (add to tests/, run at 1280x800 and 1440x900 on report-rats-or-mice)
- `#reviewWorkspace` header <= 56px (it holds the tabs; one row, 44px targets).
- Decision footer <= 112px with no decision made and no note open.
- Scrolling body >= 630px at 1280x800 on Checks, Edit (nothing selected, and one field
  selected but unchanged) and Karl; no overflow in those states.
- "Show in the Karl tab" lands focus on the first problem row.
- axe scoped to `#reviewPanel` on every tab: 0 violations. No console errors.

## Report back
Per PR: the items done, the gate output, the measured heights, and anything skipped with
the reason. Do not merge: merging to main deploys production.
```
