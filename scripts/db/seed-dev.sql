-- Sample PRDs for local development. Re-runnable: removes its own rows first (prompt starts with "[seed]").
-- IDs come from the same sequences Hibernate uses (see src/database/sequences.ts), never from column defaults.
-- :dev_email and :other_email are passed in by seed-dev.sh.

BEGIN;

DELETE FROM product.artifact_audit
 WHERE artifact_type = 'PRD_DOC'
   AND artifact_id IN (SELECT id FROM product.prd_doc_generation WHERE prompt LIKE '[seed]%');
DELETE FROM product.prd_doc_generation WHERE prompt LIKE '[seed]%';

-- 1. A complete PRD in the shape the Java service stores in full_json (flat sections), with two saved versions.
WITH prd AS (
  INSERT INTO product.prd_doc_generation
    (id, created_at, created_by, is_deleted, prompt, title, user_email, industry, primary_goal, target, execution_id, full_json)
  VALUES (
    nextval('product.prd_doc_generation_seq'), now() - interval '2 days', :'dev_email', false,
    '[seed] Reward repeat shoppers with points they can redeem at checkout.',
    'Loyalty Rewards PRD', :'dev_email', 'Retail', 'Increase repeat purchases', 'Consumers (B2C)',
    'seed-exec-0001',
    '{"title": "Loyalty Rewards PRD", "concept_and_input": "A points programme for repeat shoppers: earn on every purchase, redeem at checkout.", "problemStatement": {"summary": "Repeat shoppers have no reason to come back to us rather than a competitor.", "urgency": "High", "quantifiable_impact": "Repeat purchase rate is 18%, against 31% for the market leader.", "affected_users": ["Returning customers", "Store staff"]}, "solution": {"approach": "Award points on every purchase and let shoppers redeem them at checkout, online and in store.", "keyDecisions": ["One points balance across web, app and stores", "Points never expire while the account is active"], "tradeOffs": ["No tiered membership in the first release"]}, "personas": {"items": [{"personaName": "Frequent shopper", "role": "Buys at least twice a month", "goals": ["Save money on regular purchases"], "painPoints": ["Forgets about loyalty cards"], "behaviorPatterns": ["Shops on mobile during commutes"]}, {"personaName": "Store associate", "role": "Runs the till", "goals": ["Fast checkout"], "painPoints": ["Manual discount codes"], "behaviorPatterns": []}]}, "userStories": {"items": [{"id": "US-01", "role": "shopper", "goal": "to see my points balance at checkout", "benefit": "I can decide whether to redeem", "priority": "High", "type": "Feature"}, {"id": "US-02", "role": "store associate", "goal": "to apply points by scanning the app", "benefit": "checkout stays fast", "priority": "Medium", "type": "Feature"}]}, "functionalRequirements": {"mustHave": [{"id": "FR-01", "description": "Credit points within 1 minute of payment"}, {"id": "FR-02", "description": "Redeem points at online and in-store checkout"}], "shouldHave": [{"id": "FR-03", "description": "Show points history in the app"}], "niceToHave": [{"id": "FR-04", "description": "Birthday bonus points"}]}, "nonFunctionalRequirements": {"performance": "Balance lookup under 200 ms at p95", "security": "Points changes are audited and signed", "scalability": "2 million members at launch", "accessibility": "WCAG 2.2 AA", "reliability": "99.9% monthly availability"}, "scope": {"inScope": ["Earning and redeeming points", "Balance in app and at the till"], "outOfScope": ["Partner retailers", "Paid membership tiers"], "constraints": ["Must reuse the existing payments platform"]}, "successMetrics": {"items": [{"metric": "Repeat purchase rate", "baseline": "18%", "target": "25%", "measurementMethod": "Orders per customer per quarter", "timeline": "Two quarters after launch"}]}, "dependenciesAndRisks": {"dependencies": ["Payments platform team", "Mobile app release train"], "risks": [{"risk": "Points fraud through refunded orders", "likelihood": "Medium", "impact": "High", "mitigation": "Claw back points on refunds"}]}, "acceptanceCriteria": {"items": [{"id": "AC-01", "scenario": "Points are credited after payment", "given": "a signed-in shopper", "when": "a payment succeeds", "then": ["points appear within 1 minute", "the shopper gets a notification"]}]}}'
  )
  RETURNING id, created_at
)
INSERT INTO product.artifact_audit (id, artifact_type, artifact_id, version, revision_data, created_by, created_at, execution_id)
SELECT nextval('product.artifact_audit_seq'), 'PRD_DOC', prd.id, v.version, v.revision_data, :'dev_email', prd.created_at + v.after, v.execution_id
  FROM prd,
  (VALUES
    (1, '{"title": "Loyalty Rewards PRD", "concept_and_input": "A points programme for repeat shoppers.", "problemStatement": {"summary": "Repeat shoppers have no reason to come back."}}', interval '0 minutes', 'seed-exec-0001'),
    (2, '{"title": "Loyalty Rewards PRD", "concept_and_input": "A points programme for repeat shoppers: earn on every purchase, redeem at checkout.", "problemStatement": {"summary": "Repeat shoppers have no reason to come back to us rather than a competitor.", "urgency": "High", "quantifiable_impact": "Repeat purchase rate is 18%, against 31% for the market leader.", "affected_users": ["Returning customers", "Store staff"]}, "solution": {"approach": "Award points on every purchase and let shoppers redeem them at checkout, online and in store.", "keyDecisions": ["One points balance across web, app and stores", "Points never expire while the account is active"], "tradeOffs": ["No tiered membership in the first release"]}, "personas": {"items": [{"personaName": "Frequent shopper", "role": "Buys at least twice a month", "goals": ["Save money on regular purchases"], "painPoints": ["Forgets about loyalty cards"], "behaviorPatterns": ["Shops on mobile during commutes"]}, {"personaName": "Store associate", "role": "Runs the till", "goals": ["Fast checkout"], "painPoints": ["Manual discount codes"], "behaviorPatterns": []}]}, "userStories": {"items": [{"id": "US-01", "role": "shopper", "goal": "to see my points balance at checkout", "benefit": "I can decide whether to redeem", "priority": "High", "type": "Feature"}, {"id": "US-02", "role": "store associate", "goal": "to apply points by scanning the app", "benefit": "checkout stays fast", "priority": "Medium", "type": "Feature"}]}, "functionalRequirements": {"mustHave": [{"id": "FR-01", "description": "Credit points within 1 minute of payment"}, {"id": "FR-02", "description": "Redeem points at online and in-store checkout"}], "shouldHave": [{"id": "FR-03", "description": "Show points history in the app"}], "niceToHave": [{"id": "FR-04", "description": "Birthday bonus points"}]}, "nonFunctionalRequirements": {"performance": "Balance lookup under 200 ms at p95", "security": "Points changes are audited and signed", "scalability": "2 million members at launch", "accessibility": "WCAG 2.2 AA", "reliability": "99.9% monthly availability"}, "scope": {"inScope": ["Earning and redeeming points", "Balance in app and at the till"], "outOfScope": ["Partner retailers", "Paid membership tiers"], "constraints": ["Must reuse the existing payments platform"]}, "successMetrics": {"items": [{"metric": "Repeat purchase rate", "baseline": "18%", "target": "25%", "measurementMethod": "Orders per customer per quarter", "timeline": "Two quarters after launch"}]}, "dependenciesAndRisks": {"dependencies": ["Payments platform team", "Mobile app release train"], "risks": [{"risk": "Points fraud through refunded orders", "likelihood": "Medium", "impact": "High", "mitigation": "Claw back points on refunds"}]}, "acceptanceCriteria": {"items": [{"id": "AC-01", "scenario": "Points are credited after payment", "given": "a signed-in shopper", "when": "a payment succeeds", "then": ["points appear within 1 minute", "the shopper gets a notification"]}]}}', interval '1 day', 'seed-exec-0002')
  ) AS v(version, revision_data, after, execution_id);

-- 2. A PRD in the raw agent shape (a "sections" envelope), newer than the first.
INSERT INTO product.prd_doc_generation
  (id, created_at, created_by, is_deleted, prompt, title, user_email, full_json)
VALUES (
  nextval('product.prd_doc_generation_seq'), now() - interval '1 hour', :'dev_email', false,
  '[seed] Let field engineers log site visits offline.', 'Offline Site Visits PRD', :'dev_email',
  '{"title":"Offline Site Visits PRD","sections":{"problemStatement":{"summary":"Engineers lose visit notes when there is no signal."},"targetUsers":[{"personaName":"Field engineer","role":"Visits 4-6 sites a day"}],"successMetrics":[{"metric":"Visits logged same day","target":"95%"}]}}'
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
