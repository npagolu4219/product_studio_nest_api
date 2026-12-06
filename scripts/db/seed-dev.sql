-- Sample PRDs for local development. Re-runnable: removes its own rows first (prompt starts with "[seed]").
-- IDs come from the same sequences Hibernate uses (see src/database/sequences.ts), never from column defaults.
-- :dev_email and :other_email are passed in by seed-dev.sh.

BEGIN;

DELETE FROM product.artifact_audit
 WHERE artifact_type = 'PRD_DOC'
   AND artifact_id IN (SELECT id FROM product.prd_doc_generation WHERE prompt LIKE '[seed]%');
DELETE FROM product.prd_doc_generation WHERE prompt LIKE '[seed]%';

-- 1. A complete PRD in the agent's "sections" shape, with two saved versions.
WITH prd AS (
  INSERT INTO product.prd_doc_generation
    (id, created_at, created_by, is_deleted, prompt, title, user_email, industry, primary_goal, target, execution_id, full_json)
  VALUES (
    nextval('product.prd_doc_generation_seq'), now() - interval '2 days', :'dev_email', false,
    '[seed] Reward repeat shoppers with points they can redeem at checkout.',
    'Loyalty Rewards PRD', :'dev_email', 'Retail', 'Increase repeat purchases', 'Consumers (B2C)',
    'seed-exec-0001',
    '{"title":"Loyalty Rewards PRD","concept_and_input":"Points for repeat shoppers, redeemable at checkout.","sections":{"problemStatement":{"summary":"Repeat shoppers have no reason to come back to us rather than a competitor.","urgency":"High","quantifiable_impact":"Repeat purchase rate is 18%, against 31% for the market leader.","affected_users":["Returning customers","Store staff"]},"targetUsers":[{"name":"Frequent shopper","description":"Buys at least twice a month."}],"userStories":[{"story":"As a shopper, I want to see my points balance at checkout so that I can decide whether to redeem."}],"successMetrics":[{"metric":"Repeat purchase rate","target":"25% within two quarters"}],"acceptanceCriteria":[{"criterion":"Points are credited within 1 minute of payment."}]}}'
  )
  RETURNING id, created_at
)
INSERT INTO product.artifact_audit (id, artifact_type, artifact_id, version, revision_data, created_by, created_at, execution_id)
SELECT nextval('product.artifact_audit_seq'), 'PRD_DOC', prd.id, v.version, v.revision_data, :'dev_email', prd.created_at + v.after, v.execution_id
  FROM prd,
  (VALUES
    (1, '{"title":"Loyalty Rewards PRD","concept_and_input":"Points for repeat shoppers."}', interval '0 minutes', 'seed-exec-0001'),
    (2, '{"title":"Loyalty Rewards PRD","concept_and_input":"Points for repeat shoppers, redeemable at checkout."}', interval '1 day', 'seed-exec-0002')
  ) AS v(version, revision_data, after, execution_id);

-- 2. A flat-shaped PRD (sections at the top level), newer than the first.
INSERT INTO product.prd_doc_generation
  (id, created_at, created_by, is_deleted, prompt, title, user_email, full_json)
VALUES (
  nextval('product.prd_doc_generation_seq'), now() - interval '1 hour', :'dev_email', false,
  '[seed] Let field engineers log site visits offline.', 'Offline Site Visits PRD', :'dev_email',
  '{"title":"Offline Site Visits PRD","problemStatement":{"summary":"Engineers lose visit notes when there is no signal."}}'
);

-- 3. An empty PRD (generation never finished): the list must hide it, as the Java service does.
INSERT INTO product.prd_doc_generation (id, created_at, created_by, is_deleted, prompt, title, user_email, full_json)
VALUES (nextval('product.prd_doc_generation_seq'), now() - interval '3 hours', :'dev_email', false,
        '[seed] Unfinished generation', NULL, :'dev_email', '{}');

-- 4. A deleted PRD: hidden from the list and 404 by id.
INSERT INTO product.prd_doc_generation (id, created_at, created_by, is_deleted, modified_by, modified_at, prompt, title, user_email, full_json)
VALUES (nextval('product.prd_doc_generation_seq'), now() - interval '5 days', :'dev_email', true, :'dev_email', now() - interval '4 days',
        '[seed] Deleted PRD', 'Deleted PRD', :'dev_email', '{"title":"Deleted PRD"}');

-- 5. Someone else's PRD: the dev user must not be able to read it.
INSERT INTO product.prd_doc_generation (id, created_at, created_by, is_deleted, prompt, title, user_email, full_json)
VALUES (nextval('product.prd_doc_generation_seq'), now() - interval '6 hours', :'other_email', false,
        '[seed] Another user''s PRD', 'Private PRD', :'other_email', '{"title":"Private PRD"}');

COMMIT;
