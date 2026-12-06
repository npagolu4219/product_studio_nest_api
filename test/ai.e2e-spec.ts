import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Pool } from 'pg';
import request from 'supertest';
import { AgentProvider, extractAnswer } from '../src/ai/agent.provider';
import type { Env } from '../src/config/env';
import { startFakeAiPlatform, type FakeAiPlatform } from './support/fake-ai-platform';

/**
 * AI chat end to end: the API, the database (project facts) and a stand-in AI platform that checks requests the
 * way the real agent fabric and agent services do. Uses its own workspace, deleted afterwards.
 */
const run = Date.now().toString(36);
const slug = `e2e-ai-${run}`;
const email = (n: string) => [`${n}.${run}`, 'example.test'].join('@');
const me = email('pm');
const outsider = email('outsider');
const SERVICE_TOKEN = 'Bearer service-token-for-tests';

describe('AI chat (e2e)', () => {
  let app: INestApplication;
  let pool: Pool;
  let fake: FakeAiPlatform;
  let tenantId: string;
  let projectId: string;
  const saved: Record<string, string | undefined> = {};
  const setEnv = (vars: Record<string, string>) => Object.entries(vars).forEach(([k, v]) => { saved[k] = process.env[k]; process.env[k] = v; });
  const http = () => request(app.getHttpServer());
  const as = (who: string) => ({ 'X-Dev-User-Email': who });

  beforeAll(async () => {
    fake = await startFakeAiPlatform();
    pool = new Pool({ host: process.env.DB_HOST || 'localhost', port: Number(process.env.DB_PORT || 5432), database: process.env.DB_NAME, user: process.env.DB_USER || undefined, password: process.env.DB_PASSWORD || undefined });
    tenantId = (await pool.query<{ id: string }>('insert into studio.tenants (slug, name) values ($1, $1) returning id', [slug])).rows[0].id;
    const users = await pool.query<{ id: string }>(`insert into studio.users (tenant_id, email, display_name) values ($1, $2, 'Priya PM'), ($1, $3, 'Oscar Outsider') returning id`, [tenantId, me, outsider]);
    projectId = (await pool.query<{ id: string }>(`insert into studio.projects (tenant_id, name, description, owner_id) values ($1, 'Loyalty Rewards', 'Points for repeat shoppers', $2) returning id`, [tenantId, users.rows[0].id])).rows[0].id;
    await pool.query(`insert into studio.project_members (project_id, user_id, tenant_id, role) values ($1, $2, $3, 'owner')`, [projectId, users.rows[0].id, tenantId]);
    await pool.query(`insert into studio.project_brief_answers (project_id, question_id, tenant_id, answer) values ($1, 'audience', $2, 'Consumers (B2C)'), ($1, 'timeline', $2, '')`, [projectId, tenantId]);
    await pool.query(`insert into studio.project_lifecycles (project_id, tenant_id, phases, current_phase, success_criteria) values ($1, $2, '{define,build,evaluate}', 'build', 'Repeat rate at 25%')`, [projectId, tenantId]);

    setEnv({
      DEV_TENANT_SLUG: slug,
      AI_PROVIDER: 'fabric',
      AGENT_FABRIC_BASE_URL: fake.url,
      AGENT_FABRIC_MODEL: 'gpt-test',
      AGENT_FABRIC_SERVICE_PROVIDER: 'ai-gateway',
      AAVA_AUTH_TOKEN: SERVICE_TOKEN,
      AI_TIMEOUT_MS: '1500'
    });
    const { AppModule } = await import('../src/app.module');
    const { configureApp } = await import('../src/bootstrap');
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
    await pool.query('delete from studio.tenants where id = $1', [tenantId]);
    await pool.end();
    await fake.close();
    Object.entries(saved).forEach(([k, v]) => (v === undefined ? delete process.env[k] : (process.env[k] = v)));
  });

  const lastFabricCall = () => [...fake.calls].reverse().find((c) => c.path === '/fabric/agent/v1/query')!;

  it('reports which service answers chat', async () => {
    const res = await http().get('/api/studio/ai/status').set(as(me)).expect(200);
    expect(res.body).toEqual({ enabled: true, provider: 'fabric', model: 'gpt-test', retrieval: { enabled: false, mode: null, defaultCollections: [] } });
  });

  it('answers with the project’s facts from the database, the history and the new message', async () => {
    const res = await http()
      .post('/api/studio/ai/chat')
      .set(as(me))
      .send({
        projectId,
        prompt: 'How should points expire?',
        history: [{ role: 'user', content: 'Hi' }, { role: 'assistant', content: 'Hello! How can I help?' }],
        contextNames: ['Decision — Adopt Stripe for payments']
      })
      .expect(200);
    expect(res.body).toMatchObject({ provider: 'fabric', model: 'gpt-test', sources: [], retrieval: { used: false } });
    expect(res.body.answer).toMatch(/^\[stand-in AI\] You asked: “How should points expire\?”\. I can see the project \*\*Loyalty Rewards\*\*/);

    const call = lastFabricCall();
    expect(call.headers['service-provider']).toBe('ai-gateway');
    expect(call.headers['authorization']).toBe(SERVICE_TOKEN); // dev fallback token
    const body = call.body as Record<string, unknown>;
    expect(body).toMatchObject({ user: me, use_case: 'product-studio-chat', model: 'gpt-test', gatewayEnable: true, execution_id: res.body.executionId });
    const turns = JSON.parse(String(body['prompt'])) as { role: string; content: string }[];
    expect(turns.map((t) => t.role)).toEqual(['system', 'user', 'assistant', 'user']);
    expect(turns[0].content).toContain('Project: Loyalty Rewards (status: active).');
    expect(turns[0].content).toContain('• Users: Consumers (B2C)');
    expect(turns[0].content).not.toContain('Timeline'); // skipped answers aren't facts
    expect(turns[0].content).toContain('Lifecycle: Build phase (2 of 3).');
    expect(turns[0].content).toContain('• Decision — Adopt Stripe for payments');
    expect(turns[3].content).toBe('How should points expire?');
  });

  it('escapes braces in project facts (the fabric would read them as template variables)', async () => {
    await pool.query(`update studio.projects set description = 'Rewards {beta} for {segment} shoppers' where id = $1`, [projectId]);
    await http().post('/api/studio/ai/chat').set(as(me)).send({ projectId, prompt: 'Summarise the project' }).expect(200);
    const system = (JSON.parse(String((lastFabricCall().body as Record<string, unknown>)['prompt'])) as { content: string }[])[0].content;
    expect(system).toContain('Rewards {{beta}} for {{segment}} shoppers');
    await pool.query(`update studio.projects set description = 'Points for repeat shoppers' where id = $1`, [projectId]);
  });

  it('passes on the caller’s own Authorization instead of the service token', async () => {
    await http().post('/api/studio/ai/chat').set({ ...as(me), Authorization: 'Bearer user-jwt' }).send({ prompt: 'Hello' }).expect(200);
    expect(lastFabricCall().headers['authorization']).toBe('Bearer user-jwt');
  });

  it('refuses to answer about a project the caller can’t see, without calling the AI', async () => {
    const before = fake.calls.length;
    await http().post('/api/studio/ai/chat').set(as(outsider)).send({ projectId, prompt: 'Tell me about it' }).expect(404);
    expect(fake.calls.length).toBe(before);
  });

  it('validates the message', async () => {
    const res = await http().post('/api/studio/ai/chat').set(as(me)).send({ prompt: '   ' }).expect(400);
    expect(res.body.message).toMatch(/prompt: Type a message/);
  });

  it('answers 502 when the AI service fails and 504 when it times out', async () => {
    const failed = await http().post('/api/studio/ai/chat').set(as(me)).send({ prompt: 'please fail' }).expect(502);
    expect(failed.body.message).toMatch(/agent fabric service answered 500: Process Query execution endpoint error/);
    const slow = await http().post('/api/studio/ai/chat').set(as(me)).send({ prompt: 'please stall' }).expect(504);
    expect(slow.body.message).toMatch(/took longer than 2s/);
  });

  it('drafts a document in the canvas format, grounded in the project', async () => {
    const res = await http().post('/api/studio/ai/draft').set(as(me)).send({ projectId, type: 'prd', request: 'A loyalty programme for repeat shoppers' }).expect(200);
    const sections = res.body.body.match(/━+\n(.+)\n━+/g).map((m: string) => m.split('\n')[1]);
    expect(sections).toEqual(['📋 EXECUTIVE SUMMARY', '🎯 PROBLEM STATEMENT', '👤 USER PERSONAS', '✅ FUNCTIONAL REQUIREMENTS', '🔒 NON-FUNCTIONAL REQUIREMENTS', '📈 SUCCESS METRICS']);
    expect(res.body).toMatchObject({ provider: 'fabric', model: 'gpt-test' });
    const turns = JSON.parse(String((lastFabricCall().body as Record<string, unknown>)['prompt'])) as { content: string }[];
    expect(turns[0].content).toContain('OUTPUT FORMAT: document');
    expect(turns[0].content).toContain('Project: Loyalty Rewards');
    expect(turns[1].content).toBe('Request: A loyalty programme for repeat shoppers');
  });

  it('revises a document with the current version, and repairs markdown output into canvas sections', async () => {
    await http().post('/api/studio/ai/draft').set(as(me)).send({ projectId, type: 'roadmap', request: 'Add Q3', current: 'Old roadmap' }).expect(200);
    const turns = JSON.parse(String((lastFabricCall().body as Record<string, unknown>)['prompt'])) as { content: string }[];
    expect(turns[0].content).toContain('You are revising the current version');
    expect(turns[1].content).toBe('Change requested: Add Q3\n\nCurrent version:\nOld roadmap');

    const md = await http().post('/api/studio/ai/draft').set(as(me)).send({ type: 'goal', request: 'please use markdown' }).expect(200);
    expect(md.body.body).toMatch(/^━+\n🎯 OBJECTIVE\n━+\n  • \[stand-in AI\]/);
    expect(md.body.body).not.toContain('##');
  });

  it('refines a prompt', async () => {
    const res = await http().post('/api/studio/ai/refine').set(as(me)).send({ projectId, text: 'loyalty prd', target: 'prd' }).expect(200);
    expect(res.body.text).toBe('[stand-in AI] Refined: loyalty prd Include the audience, the outcome and constraints.');
    const turns = JSON.parse(String((lastFabricCall().body as Record<string, unknown>)['prompt'])) as { content: string }[];
    expect(turns[0].content).toContain('for a product requirements document');
  });

  it('records each call in the audit log without the conversation', async () => {
    const { rows } = await pool.query<{ action: string; diff: Record<string, unknown> }>(`select action, diff from studio.audit_events where tenant_id = $1 and action like 'ai.%' order by id`, [tenantId]);
    expect(rows.map((r) => r.action)).toEqual(['ai.chat', 'ai.chat', 'ai.chat', 'ai.chat.failed', 'ai.chat.failed', 'ai.draft', 'ai.draft', 'ai.draft', 'ai.refine']);
    expect(rows[0].diff).toMatchObject({ provider: 'fabric', model: 'gpt-test', promptChars: 'How should points expire?'.length });
    expect(JSON.stringify(rows)).not.toContain('points expire');
  });

  describe('platform agent provider (as the Java service calls agents)', () => {
    const env = (over: Partial<Env>): Env => ({
      AI_PROVIDER: 'agent', AGENT_SVC_BASE_URL: fake.url, PLATFORM_AGENT_SVC_BASE_URL: fake.url, USE_PYTHON_SERVICE: false,
      AGENT_EXECUTE_ENDPOINT: '/agents/execute', AGENT_EXECUTE_ENDPOINT_PYTHON: '/agent/v2/run', CHAT_AGENT_NAME: 'Product Studio Chat Agent',
      CHAT_AGENT_INPUT_KEY: 'user_input', AI_TIMEOUT_MS: 5000, ...over
    }) as Env;
    const req = { messages: [{ role: 'system' as const, content: 'Be brief.' }, { role: 'user' as const, content: 'What is our MVP?' }], question: 'What is our MVP?', collections: [], executionId: 'exec-1', userEmail: me, authorization: 'Bearer user-jwt' };

    it('looks the agent up by name, runs it, and reads agent.output.answer (Java runtime)', async () => {
      const out = await new AgentProvider(env({})).complete(req);
      expect(out.answer).toMatch(/^\[stand-in AI\] Agent agent-chat-001 read/);
      const lookup = fake.calls.find((c) => c.path === `/agents/${encodeURIComponent('Product Studio Chat Agent')}`)!;
      expect(lookup.headers['authorization']).toBe('Bearer user-jwt');
      const exec = [...fake.calls].reverse().find((c) => c.method === 'POST' && c.path === '/agents/execute')!;
      expect(exec.body).toEqual({ pipeLineId: null, executionId: 'exec-1', user: me, agentId: 'agent-chat-001', userInputs: { user_input: 'Be brief.\n\nUser: What is our MVP?' } });
    });

    it('fetches the agent config and calls /agent/v2/run (Python runtime)', async () => {
      const out = await new AgentProvider(env({ USE_PYTHON_SERVICE: true })).complete(req);
      expect(out.answer).toMatch(/^\[stand-in AI\]/);
      const run = [...fake.calls].reverse().find((c) => c.path === '/agent/v2/run')!;
      expect((run.body as Record<string, unknown>)['agent']).toMatchObject({ id: 'agent-chat-001' });
    });

    it('explains a missing agent and an agent failure', async () => {
      await expect(new AgentProvider(env({ CHAT_AGENT_NAME: 'Missing Agent' })).complete(req)).rejects.toThrow(/no agent named “Missing Agent”/);
      await expect(new AgentProvider(env({})).complete({ ...req, messages: [{ role: 'user', content: 'please fail' }] })).rejects.toThrow(/failed: stand-in agent failure/);
    });

    it('reads every output shape the Java service handles', () => {
      expect(extractAnswer({ data: { agentResponse: { agent: { output: 'plain text' } } } })).toBe('plain text');
      expect(extractAnswer({ data: { agentResponse: { agent: { output: '{"answer":"from json"}' } } } })).toBe('from json');
      expect(extractAnswer({ agent: { output: { answer: 'from object' } } })).toBe('from object');
      expect(() => extractAnswer({ data: {} })).toThrow(/no answer/);
    });
  });
});
