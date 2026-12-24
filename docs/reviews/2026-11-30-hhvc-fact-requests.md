# HHVC Fact-Request Checklist (2026-11-30)

Consolidated list of missing or unconfirmed facts required from Healthy Housing and Vector Control (HHVC) before affected pages or figures can be published. Keep `PLACEHOLDER` markers in the corpus until confirmed (never invent numbers or dates).

## 1. Proposed Pages with `PLACEHOLDER` Blocks (`PLAN-findings.md` Phase F)

| Page                                        | Key / Route                                                                      | Facts needed from HHVC                                                                                                                                         |
| ------------------------------------------- | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pay a Healthy Housing citation              | `payCitation` (`sf.gov/pay-healthy-housing-citation`)                            | Citation amount(s), late-penalty schedule, accepted payment channels, payment deadline                                                                         |
| Healthy Housing inspections: annual summary | `inspectionsAnnual` (`sf.gov/report/healthy-housing-inspections-annual-summary`) | Every table figure (inspections by outcome, violations by condition, counts by district), reporting period, data pull date                                     |
| Guides in other languages                   | `languageGuides` (`sf.gov/resource/guides-in-other-languages`)                   | Which translated guides exist in which languages                                                                                                               |
| Rat-free blocks                             | `ratFreeBlocks` (`sf.gov/rat-free-blocks`)                                       | Campaign start date / period, participating neighborhoods, partner list                                                                                        |
| Environmental Health office                 | `ehOffice` (`sf.gov/location/environmental-health-office`)                       | Street address and floor, public counter hours and whether an appointment is required, mailing address (if different), accessible entrance and nearest transit |

## 2. Fee Schedule & Reinspection Rates (`C7b` + FY 2026–27)

- **Additional half-hour reinspection fees (`C7b`, reopened 2026-11-26):** `pay-healthy-housing-fee.ts` quotes **$128** (Environmental Health Inspector) and **$115** (Technician) per additional half-hour alongside the confirmed $256/$234 hourly rates. **Answered 2026-12-24:** both match the Controller's [FY 2026–27 Fee Certification](https://media.api.sf.gov/documents/Fee_Certification_-_FY_2026-27_5.20.26.pdf).
- **7–10 rental unit annual fee tier:** `pay-healthy-housing-fee.ts` retains **$175**, whereas the DPH-EHB posted worksheet states **$174**. **Answered 2026-12-24:** the certified fee is $175.
- **Reinspection late penalty (added 2026-12-24):** Health Code Sec. 609.1(b) says $40; the certification lists only the annual fee penalty ($10, then $30). Confirm what HHVC charges on a late reinspection invoice.
- **Citation appeals (added 2026-12-24):** confirm that Healthy Housing citations are appealed to the Controller within 30 days, with a form, and a deposit or hardship waiver.
- **Public FY 2026–27 fee-schedule PDF URL:** `property-owner-responsibilities.ts` and `healthy-housing-conditions-topic.ts` currently link the Sept 2025 FY 25–26 PDF (`https://api.sf.gov/documents/17453/Website_Fees_FY25-26_fgM2WjX.pdf`) because no public SF.gov URL for the FY 26–27 PDF is confirmed yet.

## 3. Additional Unverified Claims (`src/lib/facts/registry.ts`)

All inline claims flagged `unverified: true` across the corpus are tracked in `OPEN_QUESTIONS` in [src/lib/facts/registry.ts](../../src/lib/facts/registry.ts) (guarded by `src/lib/facts/registry.test.ts`), including:

- Reporting/routing: `mold-test-kits`, `bed-bug-treatment-deadline`, `public-dog-waste-311`
- Inspection/enforcement deadlines & accommodations: `bed-bug-inspection-deadline`, `bed-bug-disability-accommodation`, `mold-action-threshold`, `owner-pest-investigation-window`
- Workshop logistics & intake channels: `mosquito-workshop-lead-time`, `ipm-session-request`, `ipm-session-capacity`, `ipm-session-lead-time`
- Fees and citations: `reinspection-late-penalty`, `citation-appeal-route`
