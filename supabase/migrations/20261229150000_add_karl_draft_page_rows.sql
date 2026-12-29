-- Two pages join the review queue with the 2026-12-29 copy of the Karl drafts.
-- `loadReview()` builds the queue from `pages`, so a corpus page without a row
-- here cannot take a decision. Inserts only; a re-run changes nothing.

INSERT INTO pages (review_id, path)
SELECT r.id, v.path
FROM reviews r
CROSS JOIN (
    VALUES
      ('report-flies-fleas-mites-wasps-or-black-widow-spiders'),
      ('report-mold-in-my-home')
) AS v (path)
WHERE NOT EXISTS (
    SELECT 1 FROM pages p WHERE p.review_id = r.id AND p.path = v.path
);
