# Dashboard critique fixes

Source: `/impeccable critique` of `/` (28/40) and `/review/<slug>` (27/40), snapshots in
`.impeccable/critique/2026-12-01T10-09-49Z__*`. Scope chosen: all P1 and P2, decision
safety first, Present hides the tool chrome. Branch `feat/dashboard-critique-fixes`,
stacked on `feat/toolbar-tooltips` (PR #353).

- [x] **harden** — decision keys need Shift (A/R/B/U no longer decide on a bare key);
      no decision keys while presenting; decision buttons disabled while the page has
      unsaved changes, with the reason as their description; a short Undo on the receipt
      restores the previous status. Unit tests cover each.
- [x] **bolder** — Approved / Needs revision / Blocked read as choices before one is picked
      (status colour plus glyph); Skip for now demoted to a link-weight control; the receipt
      sits beside the chosen decision.
- [x] **distill** — Present hides the Undecided pill, Edit with AI, width menu and overlay
      toggle; landing leaves undecided rows blank and hides the Undecided chip while it
      equals All.
- [x] **clarify** — one Karl state vocabulary across the footer, Karl tab and Build;
      "N details need a fix" points at those items; landing page types go through
      `pageTypeLabel`; "Campaign page· 2 to fix" spacing.
- [x] **layout** — first keystroke no longer wraps the toolbar; landing skeleton matches
      the loaded card height.
- [x] **polish** — Build in Karl shows the resolved URL with Copy; off-system colours and
      radii in Blueprint/Walkthrough CSS moved onto tokens; `.karl-orphan` side bar replaced
      with the documented `karl-needs-fix` treatment; 11px Analysis pill to 12px.
- [ ] **verify** — ratchets, unit suite and build pass; PR open; CI green.
      Local gates green. #353 merged (1b26d2f, live). PR #358 open against main (replaces #356, closed when its base branch was deleted); waiting on CI.

## Decisions and notes

- Decision shortcuts move to Shift+A/R/B/U rather than being switched off, so the fast
  path survives but a stray bare key during a demo does nothing.
- **Page types not changed.** The landing "Template" column keeps the Karl template name
  (Transaction) while the workspace shows sf.gov's label (Service). `pageTypeLabel.ts`
  records that as deliberate, so the critique's P2 was left for the owner to decide.
- **"Won't carry over to Karl" stays grey.** `WalkthroughGaps.svelte` documents grey as
  deliberate (nothing for the reviewer to fix there); not recoloured.
- **Landing skeleton not resized.** It already matches the card once any decision exists,
  the normal mid-review state; shrinking it to the zero-decided card would move the jump
  to every later session. The first-run jump is accepted.
- **Unsaved count moved, not reserved.** A reserved pill slot would wrap the toolbar all
  the time; the count is a badge on Edit with AI plus an always-present status region.
  Measured: toolbar 48px at rest and 48px after typing (was a second row).
- **Polish left 50 colours and 3 radii off-token.** Literal copies of real tokens were swapped
  (grey-l3, grey-dark, the blocking red now `sfds-red`): detector `design-system-color`
  60 → 50. The rest (#0b5f67, #1f7a4d, #1c2b39, #545b64, the amber/peach tints, 2px/3px/13px
  radii in Blueprint/Walkthrough CSS) have no DESIGN.md token, so they need token
  decisions, not swaps. The 4px side bars on walkthrough gap cards are also still there.
- **Build URL** shows the page's own URL only for a plain slug; a `--` slug flattens a
  nested path and keeps the pattern.
