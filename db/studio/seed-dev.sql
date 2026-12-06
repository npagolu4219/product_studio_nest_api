-- Sample data for the studio schema: the people, teams and projects the Angular app shows as mock data,
-- plus one of everything else, linked together. Local development only. Re-runnable: it deletes the
-- "demo" tenant first, and everything else goes with it (ON DELETE CASCADE).
-- Emails are generated (first.last at example.test); the dev user matches the API's default dev identity.

BEGIN;

DELETE FROM studio.tenants WHERE slug = 'demo';

DO $$
DECLARE
  t uuid;
  dom constant text := 'example.test';
  dev uuid;
  p record;
  conv uuid;
  ask uuid;
  doc uuid;
  mtg uuid;
  dec uuid;
  job uuid;
  jira uuid;
BEGIN
  INSERT INTO studio.tenants (slug, name, region, plan) VALUES ('demo', 'Demo Company', 'in', 'enterprise') RETURNING id INTO t;

  -- People (TeamMember mock data) and the dev user.
  INSERT INTO studio.users (tenant_id, email, display_name, initials, job_title, skills, availability)
  SELECT t, lower(replace(n, ' ', '.')) || '@' || dom, n, i, r, s, a
    FROM (VALUES
      ('Nagarjuna Pagolu', 'NP', 'Product Manager', ARRAY['strategy','roadmap','stakeholder-mgmt'], 80),
      ('Pooja R', 'PR', 'UX Designer', ARRAY['UX','prototyping','user-research'], 90),
      ('Bharath Bobbili', 'BB', 'Senior Engineer', ARRAY['backend','API','microservices'], 60),
      ('Abdul Sabir', 'AS', 'Full Stack Engineer', ARRAY['Angular','Node.js','AWS'], 50),
      ('Satish Pallapu', 'SP', 'Tech Lead', ARRAY['architecture','cloud','DevOps'], 70),
      ('Karthik Goyal', 'KG', 'Product Owner', ARRAY['product','discovery','analytics'], 75),
      ('Prithwish Ghosh', 'PG', 'Data Engineer', ARRAY['data pipelines','SQL','ML'], 65),
      ('Preetha Venugopal', 'PV', 'Business Analyst', ARRAY['requirements','process','compliance'], 85),
      ('Madan Vucha', 'MV', 'QA Engineer', ARRAY['testing','automation','performance'], 100),
      ('Vignesh Manivannan', 'VM', 'Frontend Engineer', ARRAY['Angular','TypeScript','accessibility'], 55),
      ('Akshata Khare', 'AK', 'Scrum Master', ARRAY['agile','delivery','facilitation'], 90),
      ('Pramod George', 'PG', 'Engineering Manager', ARRAY['leadership','planning','hiring'], 60)
    ) AS v(n, i, r, s, a);
  INSERT INTO studio.users (tenant_id, email, display_name, initials, job_title)
  VALUES (t, 'dev.user@' || dom, 'Dev User', 'DU', 'Product Manager') RETURNING id INTO dev;
  INSERT INTO studio.user_preferences (user_id, tenant_id, theme_mode, nav_collapsed) VALUES (dev, t, 'system', true);

  -- Mock ids the Angular app still uses for not-yet-migrated sample data (see V008).
  UPDATE studio.users u SET legacy_id = v.id
    FROM (VALUES ('t1','Nagarjuna Pagolu'), ('t2','Pooja R'), ('t3','Bharath Bobbili'), ('t4','Abdul Sabir'), ('t5','Satish Pallapu'), ('t6','Karthik Goyal'),
                 ('t7','Prithwish Ghosh'), ('t8','Preetha Venugopal'), ('t9','Madan Vucha'), ('t10','Vignesh Manivannan'), ('t11','Akshata Khare'), ('t12','Pramod George')) AS v(id, name)
   WHERE u.tenant_id = t AND u.display_name = v.name;

  -- Teams.
  INSERT INTO studio.teams (tenant_id, name, description, created_by)
  VALUES (t, 'Checkout squad', 'Payments, cart and checkout for Aava Commerce.', dev),
         (t, 'Mobile squad', 'iOS and Android apps.', dev),
         (t, 'Data & platform', 'Analytics, pipelines and shared services.', dev),
         (t, 'Design guild', 'Product design and research across projects.', dev);
  UPDATE studio.teams tm SET legacy_id = v.id
    FROM (VALUES ('team-checkout','Checkout squad'), ('team-mobile','Mobile squad'), ('team-data','Data & platform'), ('team-design','Design guild')) AS v(id, name)
   WHERE tm.tenant_id = t AND tm.name = v.name;
  INSERT INTO studio.team_members (team_id, user_id, tenant_id)
  SELECT tm.id, u.id, t
    FROM (VALUES
      ('Checkout squad', 'Nagarjuna Pagolu'), ('Checkout squad', 'Pooja R'), ('Checkout squad', 'Bharath Bobbili'), ('Checkout squad', 'Madan Vucha'),
      ('Mobile squad', 'Karthik Goyal'), ('Mobile squad', 'Abdul Sabir'), ('Mobile squad', 'Vignesh Manivannan'),
      ('Data & platform', 'Prithwish Ghosh'), ('Data & platform', 'Satish Pallapu'), ('Data & platform', 'Preetha Venugopal'),
      ('Design guild', 'Pooja R')
    ) AS v(team, person)
    JOIN studio.teams tm ON tm.tenant_id = t AND tm.name = v.team
    JOIN studio.users u ON u.tenant_id = t AND u.display_name = v.person;

  -- Projects (Project mock data).
  INSERT INTO studio.projects (tenant_id, name, description, status, owner_id, color_index, progress, tags, jira_key, ado_project, created_by, created_at, updated_at)
  SELECT t, v.name, v.descr, v.status, u.id, v.color, v.progress, v.tags, v.jira, v.ado, dev, v.created::timestamptz, v.updated::timestamptz
    FROM (VALUES
      ('Aava Commerce Platform', 'Next-gen AI-powered e-commerce platform with personalized recommendations and dynamic pricing engine.', 'active', 'Nagarjuna Pagolu', 0, 68, ARRAY['e-commerce','AI','platform'], 'ACP', NULL, '2024-11-01', '2025-01-15'),
      ('HealthSync Mobile', 'Patient-centric health monitoring app with real-time vitals tracking and AI-driven health insights.', 'active', 'Karthik Goyal', 1, 34, ARRAY['health','mobile','IoT'], NULL, 'HealthSync', '2024-12-10', '2025-01-14'),
      ('FinFlow Analytics', 'Enterprise financial analytics dashboard with predictive modeling and regulatory compliance automation.', 'paused', 'Preetha Venugopal', 2, 82, ARRAY['fintech','analytics','compliance'], 'FFA', NULL, '2024-10-05', '2025-01-10'),
      ('EduPath LMS', 'Adaptive learning management system with AI tutoring, progress tracking, and curriculum personalization.', 'draft', 'Satish Pallapu', 3, 12, ARRAY['education','LMS','adaptive'], NULL, NULL, '2025-01-08', '2025-01-13'),
      ('LogiTrack Supply Chain', 'End-to-end supply chain visibility platform with predictive disruption alerts and automated reordering.', 'completed', 'Pramod George', 4, 100, ARRAY['logistics','supply-chain','automation'], 'LTS', NULL, '2024-08-15', '2024-12-30')
    ) AS v(name, descr, status, owner, color, progress, tags, jira, ado, created, updated)
    JOIN studio.users u ON u.tenant_id = t AND u.display_name = v.owner;

  UPDATE studio.projects pr SET legacy_id = v.id
    FROM (VALUES ('p1','Aava Commerce Platform'), ('p2','HealthSync Mobile'), ('p3','FinFlow Analytics'), ('p4','EduPath LMS'), ('p5','LogiTrack Supply Chain')) AS v(id, name)
   WHERE pr.tenant_id = t AND pr.name = v.name;

  -- Project people (Project.team), owners as 'owner'; the dev user can edit every project.
  INSERT INTO studio.project_members (project_id, user_id, tenant_id, role)
  SELECT pr.id, u.id, t, CASE WHEN u.id = pr.owner_id THEN 'owner' ELSE 'editor' END
    FROM (VALUES
      ('Aava Commerce Platform', ARRAY['Nagarjuna Pagolu','Pooja R','Bharath Bobbili','Madan Vucha']),
      ('HealthSync Mobile', ARRAY['Karthik Goyal','Abdul Sabir','Vignesh Manivannan']),
      ('FinFlow Analytics', ARRAY['Preetha Venugopal','Prithwish Ghosh','Akshata Khare']),
      ('EduPath LMS', ARRAY['Satish Pallapu','Pooja R']),
      ('LogiTrack Supply Chain', ARRAY['Pramod George','Bharath Bobbili','Abdul Sabir','Madan Vucha'])
    ) AS v(project, people)
    JOIN studio.projects pr ON pr.tenant_id = t AND pr.name = v.project
    JOIN studio.users u ON u.tenant_id = t AND u.display_name = ANY (v.people);
  INSERT INTO studio.project_members (project_id, user_id, tenant_id, role)
  SELECT id, dev, t, 'editor' FROM studio.projects WHERE tenant_id = t;

  INSERT INTO studio.project_teams (project_id, team_id, tenant_id)
  SELECT pr.id, tm.id, t
    FROM (VALUES ('Aava Commerce Platform', 'Checkout squad'), ('HealthSync Mobile', 'Mobile squad'),
                 ('FinFlow Analytics', 'Data & platform'), ('LogiTrack Supply Chain', 'Data & platform')) AS v(project, team)
    JOIN studio.projects pr ON pr.tenant_id = t AND pr.name = v.project
    JOIN studio.teams tm ON tm.tenant_id = t AND tm.name = v.team;

  -- Tool connections and which projects use them (Project.integrations).
  INSERT INTO studio.integration_connections (tenant_id, provider, name, instance_url, status, status_detail, auto_update, last_sync_at, created_by)
  VALUES (t, 'jira', 'Jira Cloud', 'https://demo.atlassian.net', 'connected', NULL, true, now() - interval '2 hours', dev),
         (t, 'ado', 'Azure DevOps', 'https://dev.azure.com/demo', 'connected', NULL, true, now() - interval '1 hour', dev),
         (t, 'github', 'GitHub', 'https://github.com/demo', 'connected', NULL, false, now() - interval '1 day', dev),
         (t, 'confluence', 'Confluence', 'https://demo.atlassian.net/wiki', 'connected', NULL, true, now() - interval '3 hours', dev),
         (t, 'figma', 'Figma', NULL, 'error', 'Token expired', false, now() - interval '9 days', dev),
         (t, 'slack', 'Slack', NULL, 'connected', NULL, true, now() - interval '20 minutes', dev),
         (t, 'teams', 'Microsoft Teams', NULL, 'disconnected', NULL, false, NULL, dev);
  INSERT INTO studio.project_integrations (project_id, connection_id, tenant_id, external_key)
  SELECT pr.id, c.id, t, CASE c.provider WHEN 'jira' THEN pr.jira_key WHEN 'ado' THEN pr.ado_project END
    FROM (VALUES
      ('Aava Commerce Platform', ARRAY['jira','github','confluence']),
      ('HealthSync Mobile', ARRAY['ado','figma','slack']),
      ('FinFlow Analytics', ARRAY['jira','teams','confluence']),
      ('EduPath LMS', ARRAY['github','figma']),
      ('LogiTrack Supply Chain', ARRAY['jira','ado','slack','teams'])
    ) AS v(project, tools)
    JOIN studio.projects pr ON pr.tenant_id = t AND pr.name = v.project
    JOIN studio.integration_connections c ON c.tenant_id = t AND c.provider = ANY (v.tools);
  SELECT id INTO jira FROM studio.integration_connections WHERE tenant_id = t AND provider = 'jira';
  INSERT INTO studio.integration_field_mappings (connection_id, tenant_id, source_field, target_field, transform, status)
  VALUES (jira, t, 'title', 'summary', NULL, 'mapped'),
         (jira, t, 'priority', 'priority', 'MUST→Highest, SHOULD→High, COULD→Medium', 'conflict'),
         (jira, t, 'acceptanceCriteria', 'customfield_10035', 'markdown→ADF', 'mapped');
  INSERT INTO studio.sync_runs (connection_id, tenant_id, trigger, action, status, items, started_at, finished_at)
  VALUES (jira, t, 'auto', 'Synced 12 issues', 'success', 12, now() - interval '2 hours', now() - interval '2 hours' + interval '14 seconds');

  -- Aava Commerce Platform: lifecycle, guided-mode brief, a guided chat, a PRD, memory, a meeting, a decision.
  SELECT * INTO p FROM studio.projects WHERE tenant_id = t AND name = 'Aava Commerce Platform';

  INSERT INTO studio.project_lifecycles (project_id, tenant_id, phases, current_phase, completed_phases, cadence, review_after_days, success_criteria)
  VALUES (p.id, t, ARRAY['discover','define','design','build','validate','launch','evaluate'], 'build', ARRAY['discover','define','design'],
          'biweekly', 30, 'Checkout conversion reaches 3% within two quarters of launch.');
  INSERT INTO studio.project_phase_targets (project_id, phase, tenant_id, target_date)
  VALUES (p.id, 'build', t, current_date + 30), (p.id, 'validate', t, current_date + 60), (p.id, 'launch', t, current_date + 90);
  INSERT INTO studio.project_metrics (project_id, tenant_id, name, baseline, target, position)
  VALUES (p.id, t, 'Checkout conversion', '2.1%', '3%', 0), (p.id, t, 'Cart abandonment', '71%', '60%', 1);

  INSERT INTO studio.project_brief_answers (project_id, question_id, tenant_id, answer, answered_by)
  VALUES (p.id, 'problem', t, 'Shoppers abandon checkout because it takes too many steps.', dev),
         (p.id, 'audience', t, 'Consumers (B2C)', dev),
         (p.id, 'outcome', t, 'Increase conversion', dev),
         (p.id, 'timeline', t, '', dev);                      -- skipped

  INSERT INTO studio.project_context_items (project_id, tenant_id, kind, external_ref, title, detail, item_type, added_by)
  VALUES (p.id, t, 'jira', 'ACP-141', 'One-click checkout', 'Epic · In progress', 'Epic', dev),
         (p.id, t, 'confluence', '983041', 'Checkout research findings', 'Page · Updated 3 days ago', 'Page', dev);

  INSERT INTO studio.conversations (tenant_id, project_id, title, artifact_type, mode, created_by)
  VALUES (t, p.id, 'Getting started with Aava Commerce Platform', 'Ask', 'guided', dev) RETURNING id INTO conv;
  INSERT INTO studio.conversation_teams (conversation_id, team_id, tenant_id, state, changed_by)
  SELECT conv, id, t, 'added', dev FROM studio.teams WHERE tenant_id = t AND name = 'Design guild';
  INSERT INTO studio.conversation_members (conversation_id, user_id, tenant_id, state, changed_by)
  SELECT conv, id, t, 'excluded', dev FROM studio.users WHERE tenant_id = t AND display_name = 'Madan Vucha';

  INSERT INTO studio.messages (conversation_id, tenant_id, role, agent_name, content, metadata, created_at)
  VALUES (conv, t, 'agent', 'Product Studio AI', 'Welcome to **Aava Commerce Platform**! I’ll ask a few quick questions to understand the project, one at a time.', '{"guided": true}', now() - interval '30 minutes');
  INSERT INTO studio.messages (conversation_id, tenant_id, role, agent_name, content, metadata, created_at)
  VALUES (conv, t, 'agent', 'Product Studio AI', '**Who is it for?**',
          '{"guided": true, "interview": {"questionId": "audience", "text": "Who is it for?", "options": ["Consumers (B2C)", "Small businesses", "Enterprise customers", "Internal teams"], "multi": true, "index": 2, "total": 7, "status": "answered", "answer": "Consumers (B2C)"}}',
          now() - interval '29 minutes');
  INSERT INTO studio.messages (conversation_id, tenant_id, role, author_id, content, created_at)
  VALUES (conv, t, 'user', dev, 'Consumers (B2C)', now() - interval '28 minutes');
  INSERT INTO studio.messages (conversation_id, tenant_id, role, agent_name, content, metadata, created_at)
  VALUES (conv, t, 'agent', 'Product Studio AI', 'Got it. **Users:** Consumers (B2C).' || E'\n\n' || '**What outcome matters most?**',
          '{"guided": true, "interview": {"questionId": "outcome", "text": "What outcome matters most?", "options": ["Increase conversion", "Grow adoption / engagement", "Reduce cost or effort", "Improve retention", "Meet compliance"], "index": 3, "total": 7, "status": "open"}}',
          now() - interval '27 minutes')
  RETURNING id INTO ask;

  INSERT INTO studio.documents (tenant_id, project_id, conversation_id, message_id, type, title, status, current_version, published_version, tags, jira_issue_key, created_by)
  VALUES (t, p.id, conv, ask, 'prd', 'Checkout redesign — PRD', 'review', 2, 1, ARRAY['checkout'], 'ACP-118', dev) RETURNING id INTO doc;
  INSERT INTO studio.document_versions (document_id, version, tenant_id, content, label, source, prompt, created_by, created_at)
  VALUES (doc, 1, t, 'Checkout redesign — PRD' || E'\n' || '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━' || E'\n' || '🎯 PROBLEM STATEMENT' || E'\n' || '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━' || E'\n' || 'Checkout takes six steps; competitors take three.',
          'Version 1 (generated)', 'generated', 'Create a PRD for the checkout redesign', dev, now() - interval '2 days'),
         (doc, 2, t, 'Checkout redesign — PRD' || E'\n' || '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━' || E'\n' || '🎯 PROBLEM STATEMENT' || E'\n' || '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━' || E'\n' || 'Checkout takes six steps; competitors take three. 71% of carts are abandoned.',
          'Version 2 (AI: “add the abandonment rate”)', 'ai-refined', 'Add the abandonment rate', dev, now() - interval '1 day');
  INSERT INTO studio.document_publications (document_id, tenant_id, version, target, external_ref, external_url, published_by)
  VALUES (doc, t, 1, 'jira', 'ACP-118', 'https://demo.atlassian.net/browse/ACP-118', dev);

  INSERT INTO studio.memory_entries (tenant_id, project_id, type, title, summary, tags, pinned, author_id)
  VALUES (t, p.id, 'decision', 'Adopt Stripe for payments', 'Chosen over Adyen for faster integration and better local payment methods.', ARRAY['payments'], true, dev),
         (t, p.id, 'insight', 'Mobile shoppers abandon at the address step', '58% of mobile drop-offs happen on the address form.', ARRAY['checkout','mobile'], false, dev);
  INSERT INTO studio.conversation_context (conversation_id, tenant_id, kind, memory_entry_id, title, added_by)
  SELECT conv, t, 'memory', id, title, dev FROM studio.memory_entries WHERE tenant_id = t AND title = 'Adopt Stripe for payments';
  INSERT INTO studio.conversation_context (conversation_id, tenant_id, kind, external_ref, title, detail, item_type, added_by)
  VALUES (conv, t, 'jira', 'ACP-141', 'One-click checkout', 'Epic · In progress', 'Epic', dev);

  INSERT INTO studio.meetings (tenant_id, project_id, title, starts_at, duration_minutes, participants, summary, key_decisions, open_questions)
  VALUES (t, p.id, 'Checkout sprint review', now() - interval '3 days', 45, ARRAY['Nagarjuna Pagolu','Pooja R','Bharath Bobbili'],
          'Reviewed the new address form and saved-card flow.', ARRAY['Ship saved cards behind a flag'], ARRAY['Do we need 3-D Secure for saved cards?'])
  RETURNING id INTO mtg;
  INSERT INTO studio.meeting_action_items (meeting_id, tenant_id, task, owner_name, owner_id, due_date, position)
  SELECT mtg, t, 'Confirm 3-D Secure requirements with Payments', 'Bharath Bobbili', id, current_date + 5, 0 FROM studio.users WHERE tenant_id = t AND display_name = 'Bharath Bobbili';

  INSERT INTO studio.decisions (tenant_id, project_id, title, description, rationale, alternatives, owner_id, owner_name, stakeholders, status, impact, created_at, resolved_at)
  VALUES (t, p.id, 'Use Stripe Payment Element', 'Replace the custom card form.', 'Less PCI scope and faster delivery.', ARRAY['Adyen Drop-in','Keep custom form'],
          dev, 'Dev User', ARRAY['Bharath Bobbili','Pooja R'], 'approved', 'high', now() - interval '10 days', now() - interval '8 days')
  RETURNING id INTO dec;
  INSERT INTO studio.decision_approvals (decision_id, approver_name, tenant_id, status, decided_at)
  VALUES (dec, 'Bharath Bobbili', t, 'approved', now() - interval '9 days'), (dec, 'Pooja R', t, 'approved', now() - interval '8 days');
  INSERT INTO studio.decision_documents (decision_id, document_id, tenant_id) VALUES (dec, doc, t);

  INSERT INTO studio.background_jobs (tenant_id, project_id, name, type, agent_name, status, progress, can_pause, created_by, started_at)
  VALUES (t, p.id, 'Generate user stories for ACP-141', 'story-generation', 'L2-story-writer', 'running', 45, true, dev, now() - interval '5 minutes')
  RETURNING id INTO job;
  INSERT INTO studio.job_logs (job_id, tenant_id, message) VALUES (job, t, 'Read epic ACP-141 and 2 linked pages'), (job, t, 'Drafted 4 of 9 stories');

  INSERT INTO studio.notifications (tenant_id, user_id, project_id, type, title, message, action_label, action_route)
  VALUES (t, dev, p.id, 'ai', 'PRD ready for review', 'Checkout redesign — PRD v2 is ready.', 'Open', '/psc/repository');

  INSERT INTO studio.buddy_items (tenant_id, user_id, kind, title, priority, due_date, project_id, stakeholder, direction, source_kind, source_ref)
  VALUES (t, dev, 'commitment', 'Send updated checkout timeline to Pooja', 'high', current_date + 1, p.id, 'Pooja R', 'i-owe', 'meeting', mtg);

  INSERT INTO studio.audit_events (tenant_id, actor_id, action, entity_type, entity_id, project_id, diff)
  VALUES (t, dev, 'document.published', 'document', doc, p.id, '{"version": 1, "target": "jira"}');
END $$;

COMMIT;
