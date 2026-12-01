# Review panel: Track 1 quick wins

Branch `claude/sidebar-ux-streamline-0443a6`, off `main` at `4e43958`. One PR against `main`. The audit and its implementation prompt are `docs/reviews/2026-12-01-review-panel-audit.md`; this is its Track 1. Replaces the Build in Karl header plan, which shipped in #357.

Every item changes no data and needs no migration. Track 2 (S1-S8) is a separate PR.

- [x] **Q1: one name for "show this on the page".** Every panel control that calls `pageStore.highlightTarget` reads "Show on page" (visible text and accessible name): `AnalysisPanel.svelte`, `NotesPanel.svelte`, `KarlPanel.svelte`.
- [x] **Q2: decision keys on the cells.** With shortcuts on, each decision cell in `DecisionFooter.svelte` shows its key (⇧A, ⇧R, ⇧B), built from `DECISION_KEYS`, decorative (`aria-hidden`), without making the cells taller.
- [x] **Q3: no empty save bar.** `FieldsPanel.svelte` renders its save bar only while `unsavedHere > 0` or a save is running; the disabled "No changes to save" state is gone.
- [x] **Q4: no prose presets on short fields.** `FieldAssistantSection.svelte` hides "Plain language" and "Shorten" when every selected field is short, non-prose copy (names, labels, link text); the instruction box stays.
- [ ] **Q5 + Q6 + wrap.** `KarlPanel.svelte`: one style for every "Goes into Karl" badge, and readiness labels wrap to two lines instead of an ellipsis. `NotesPanel.svelte`: "Draft from my changes" loses the Sparkles AI icon.
- [ ] **Gates.** `bun run test:unit -- --run`, `check:ratchet`, `lint:ratchet`, `format:ratchet`, `bun run verify` green; the panel checked live at 1440x900 and 1280x800; PR opened.
