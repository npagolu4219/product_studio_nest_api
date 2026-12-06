import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Pool } from 'pg';
import request from 'supertest';
import { escapeSystemBraces, toSource } from '../src/ai/fabric.provider';
import { startFakeAiPlatform, type FakeAiPlatform } from './support/fake-ai-platform';

/**
 * Retrieval (RAG) through the agent fabric's /query, end to end against the stand-in, which validates RAG requests
 * the way the fabric's RequestModel does and searches with `prompt` the way its retrievers do.
 */
const run = Date.now().toString(36);
const slug = `e2e-rag-${run}`;
const me = [`pm.${run}`, 'example.test'].join('@');

describe('AI chat with retrieval (e2e)', () => {
  let app: INestApplication;
  let pool: Pool;
  let fake: FakeAiPlatform;
  let tenantId: string;
  let loyalty: string;
  let plain: string;
  const saved: Record<string, string | undefined> = {};
  const http = () => request(app.getHttpServer());
  const as = { 'X-Dev-User-Email': me };
  const lastQuery = () => [...fake.calls].reverse().find((c) => c.path === '/fabric/agent/v1/query')!.body as Record<string, unknown>;

  beforeAll(async () => {
    fake = await startFakeAiPlatform();
    pool = new Pool({ host: process.env.DB_HOST || 'localhost', port: Number(process.env.DB_PORT || 5432), database: process.env.DB_NAME, user: process.env.DB_USER || undefined, password: process.env.DB_PASSWORD || undefined });
    tenantId = (await pool.query<{ id: string }>('insert into studio.tenants (slug, name) values ($1, $1) returning id', [slug])).rows[0].id;
    const user = (await pool.query<{ id: string }>(`insert into studio.users (tenant_id, email, display_name) values ($1, $2, 'Priya PM') returning id`, [tenantId, me])).rows[0].id;
    const mk = async (name: string, collections: string[]) => {
      const id = (await pool.query<{ id: string }>(`insert into studio.projects (tenant_id, name, owner_id, rag_collections) values ($1, $2, $3, $4) returning id`, [tenantId, name, user, collections])).rows[0].id;
      await pool.query(`insert into studio.project_members (project_id, user_id, tenant_id, role) values ($1, $2, $3, 'owner')`, [id, user, tenantId]);
      return id;
    };
    loyalty = await mk('Loyalty Rewards', ['loyalty-docs']);
    plain = await mk('Internal Tools', []);

    const vars: Record<string, string> = {
      DEV_TENANT_SLUG: slug, AI_PROVIDER: 'fabric', AGENT_FABRIC_BASE_URL: fake.url, AGENT_FABRIC_MODEL: 'gpt-test',
      AGENT_FABRIC_SERVICE_PROVIDER: 'ai-gateway', AGENT_FABRIC_RAG_ENABLED: 'true', AGENT_FABRIC_RAG_MODE: 'HYBRID',
      AGENT_FABRIC_RAG_TOP_K: '2', AGENT_FABRIC_VECTORSTORE: 'chroma', AGENT_FABRIC_VECTORSTORE_HOST: 'chroma.internal', AGENT_FABRIC_VECTORSTORE_PORT: '80',
      AGENT_FABRIC_RAG_COLLECTIONS: 'general-docs', AGENT_FABRIC_EMBEDDING_MODEL: 'text-embedding-3-large', AGENT_FABRIC_EMBEDDING_DEPLOYMENT: 'emb-large'
    };
    for (const [k, v] of Object.entries(vars)) { saved[k] = process.env[k]; process.env[k] = v; }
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

  it('reports retrieval in the status', async () => {
    const res = await http().get('/api/studio/ai/status').set(as).expect(200);
    expect(res.body.retrieval).toEqual({ enabled: true, mode: 'HYBRID', defaultCollections: ['general-docs'] });
  });

  it('searches the project’s own collections with the question, and returns the documents as sources', async () => {
    const res = await http()
      .post('/api/studio/ai/chat')
      .set(as)
      .send({ projectId: loyalty, prompt: 'When do loyalty points expire?', history: [{ role: 'user', content: 'Hi' }] })
      .expect(200);
    expect(res.body.answer).toMatch(/^\[stand-in AI\] From \d document\(s\): Points expire 12 months/);
    expect(res.body.retrieval).toEqual({ used: true, collections: ['loyalty-docs'], mode: 'HYBRID' });
    expect(res.body.sources[0]).toEqual({ title: 'Loyalty programme rules', snippet: expect.stringContaining('Points expire 12 months') });
    expect(res.body.sources.length).toBeLessThanOrEqual(2); // AGENT_FABRIC_RAG_TOP_K

    // Exactly the RAG request the fabric's RequestModel expects for the AI gateway.
    expect(lastQuery()).toEqual({
      prompt: 'When do loyalty points expire?', // the question alone: retrieval searches with `prompt`
      user: me, use_case: 'product-studio-chat', execution_id: res.body.executionId, model: 'gpt-test',
      llm_temperature: 0.3, max_tokens: 1500, nemo_guardrails: false, gatewayEnable: true,
      rag_enable: true, rag_mode: 'HYBRID', context_record_number: 2,
      vectorstore_type: 'chroma', chroma_end_point: 'chroma.internal', chroma_port: '80',
      collection_config: [{ index_collection: 'loyalty-docs', embedding_model: 'text-embedding-3-large', embedding_deployment_name: 'emb-large' }]
    });
  });

  it('falls back to the server’s default collections for a project without its own', async () => {
    const res = await http().post('/api/studio/ai/chat').set(as).send({ projectId: plain, prompt: 'What does Product Studio draft?' }).expect(200);
    expect(res.body.retrieval.collections).toEqual(['general-docs']);
    expect(res.body.sources.map((s: { title: string }) => s.title)).toEqual(['About Product Studio']);
  });

  it('lets a project set its collections through the API', async () => {
    const bad = await http().patch(`/api/studio/projects/${plain}`).set(as).send({ ragCollections: ['x'] }).expect(400);
    expect(bad.body.message).toMatch(/Collection names are 3–63/);
    const res = await http().patch(`/api/studio/projects/${plain}`).set(as).send({ ragCollections: ['loyalty-docs'] }).expect(200);
    expect(res.body.ragCollections).toEqual(['loyalty-docs']);
    const chat = await http().post('/api/studio/ai/chat').set(as).send({ projectId: plain, prompt: 'How does redemption at checkout work?' }).expect(200);
    expect(chat.body.sources[0].title).toBe('redemption-policy.pdf');
  });

  it('records the retrieval in the audit log', async () => {
    const { rows } = await pool.query<{ diff: Record<string, unknown> }>(`select diff from studio.audit_events where tenant_id = $1 and action = 'ai.chat' order by id limit 1`, [tenantId]);
    expect(rows[0].diff['retrieval']).toEqual({ mode: 'HYBRID', collections: ['loyalty-docs'] });
  });

  it('names sources sensibly for every indexing strategy', () => {
    expect(toSource({ page_content: 'x', metadata: { title: 'Spec' } }, 0).title).toBe('Spec');
    expect(toSource({ page_content: 'x', metadata: { source: '/data/docs/plan.docx' } }, 0).title).toBe('plan.docx');
    // multi-vector: "source" holds the matched chunk text, not a name
    expect(toSource({ page_content: 'x', metadata: { source: 'a long chunk\nof matched text' } }, 2).title).toBe('Document 3');
    expect(escapeSystemBraces([{ role: 'system', content: '{a}' }, { role: 'user', content: '{b}' }])).toEqual([{ role: 'system', content: '{{a}}' }, { role: 'user', content: '{b}' }]);
  });
});
