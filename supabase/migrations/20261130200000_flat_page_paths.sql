-- Site Structure PR 4 (SS-4, approved 2026-11-30): standardize all 17
-- non-Agency/About/Topic corpus slugs to flat `sf.gov/[slug]`, matching the
-- pattern Karl confirms across all content types.
--
-- Production Supabase (`kiynekyzqxneepjipqhg`) was audited before writing this
-- migration (2026-11-30): 1 review, 43 pages (41 corpus + 2 drafts), 5 edits,
-- 0 comments. All 5 edits sit on `report-rats-or-mice` (unchanged); every path
-- renamed below had 0 edits and 0 comments (SS-D1).
--
-- Idempotent: re-running after the paths are flat updates 0 rows.

UPDATE pages
   SET path = 'article-11-compliance-for-property-owners'
 WHERE path = 'information--article-11-compliance-for-property-owners';

UPDATE pages
   SET path = 'bed-bugs-prevent-find-and-prepare-for-treatment'
 WHERE path = 'information-bed-bugs-prevent-find-and-prepare-for-treatment';

UPDATE pages
   SET path = 'get-rid-of-cockroaches-without-heavy-pesticides'
 WHERE path = 'information-get-rid-of-cockroaches-without-heavy-pesticides';

UPDATE pages
   SET path = 'guides-in-other-languages'
 WHERE path = 'resource-guides-in-other-languages';

UPDATE pages
   SET path = 'health-code-article-11-plain-language'
 WHERE path = 'report-health-code-article-11-plain-language';

UPDATE pages
   SET path = 'learn-what-hhvc-can-inspect'
 WHERE path = 'information-learn-what-hhvc-can-inspect';

UPDATE pages
   SET path = 'integrated-pest-management-for-property-owners-and-managers'
 WHERE path = 'information-integrated-pest-management-for-property-owners-and-managers';

UPDATE pages
   SET path = 'keep-rats-and-mice-out-of-your-home'
 WHERE path = 'information-keep-rats-and-mice-out-of-your-home';

UPDATE pages
   SET path = 'environmental-health-office'
 WHERE path = 'location-environmental-health-office';

UPDATE pages
   SET path = 'what-to-expect-when-your-building-is-treated-for-pests'
 WHERE path = 'information-what-to-expect-when-your-building-is-treated-for-pests';

UPDATE pages
   SET path = 'reduce-moisture-and-mold-in-your-home'
 WHERE path = 'information-reduce-moisture-and-mold-in-your-home';

UPDATE pages
   SET path = 'healthy-housing-inspections-annual-summary'
 WHERE path = 'report-healthy-housing-inspections-annual-summary';

UPDATE pages
   SET path = 'correct-a-violation-and-close-your-case'
 WHERE path = 'step-by-step-correct-a-violation-and-close-your-case';

UPDATE pages
   SET path = 'report-a-pest-problem'
 WHERE path = 'step-by-step-report-a-pest-problem';

UPDATE pages
   SET path = 'tenant-rights-and-reporting-housing-conditions'
 WHERE path = 'information-tenant-rights-and-reporting-housing-conditions';

UPDATE pages
   SET path = 'tenant-steps-after-notice-of-violation'
 WHERE path = 'information-tenant-steps-after-notice-of-violation';

UPDATE pages
   SET path = 'what-happens-after-you-report-housing-pest-problem'
 WHERE path = 'information-what-happens-after-you-report-housing-pest-problem';
