import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { inArray } from 'drizzle-orm';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/bootstrap';
import { DRIZZLE, type Database } from '../src/database/database.types';
import { artifactAudit, prdDocGeneration } from '../src/database/schema/product.schema';
import { nextId } from '../src/database/sequences';

/** Unique users per run, so the tests never see each other's or the seed's data. */
const run = Date.now().toString(36);
const me = [`e2e.${run}`, 'example.test'].join('@');
const other = [`e2e.other.${run}`, 'example.test'].join('@');
const as = (email: string) => ({ 'X-Dev-User-Email': email });

describe('PRD API (e2e)', () => {
  let app: INestApplication;
  let db: Database;
  const ids: Record<string, number> = {};

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
    db = app.get(DRIZZLE);

    const prd = async (key: string, values: Partial<typeof prdDocGeneration.$inferInsert>) => {
      ids[key] = await nextId(db, 'prd_doc_generation');
      await db.insert(prdDocGeneration).values({ id: ids[key], createdBy: me, isDeleted: false, createdAt: '2026-01-01 10:00:00', ...values });
    };
    await prd('older', { title: 'Older', prompt: 'p1', fullJson: '{"title":"Older"}', createdAt: '2026-01-01 10:00:00.5' });
    await prd('newer', { title: 'Newer', prompt: 'p2', fullJson: '{"sections":{"problemStatement":{"summary":"s"}}}', createdAt: '2026-01-02 10:00:00' });
    await prd('empty', { fullJson: '{}' });
    await prd('deleted', { fullJson: '{"title":"Gone"}', isDeleted: true });
    await prd('broken', { title: 'Broken', fullJson: '{not json' });
    await prd('theirs', { fullJson: '{"title":"Theirs"}', createdBy: other });

    for (const v of [1, 2]) {
      await db.insert(artifactAudit).values({
        id: await nextId(db, 'artifact_audit'),
        artifactType: 'PRD_DOC',
        artifactId: ids.older,
        version: v,
        revisionData: v === 1 ? 'plain text, not JSON' : '{"title":"Older v2"}',
        createdBy: me,
        createdAt: `2026-01-0${v} 11:00:00`
      });
    }
  });

  afterAll(async () => {
    const all = Object.values(ids);
    await db.delete(artifactAudit).where(inArray(artifactAudit.artifactId, all));
    await db.delete(prdDocGeneration).where(inArray(prdDocGeneration.id, all));
    await app.close();
  });

  it('GET /health and /api/product/health need no auth', async () => {
    for (const path of ['/health', '/api/product/health']) {
      const res = await request(app.getHttpServer()).get(path).expect(200);
      expect(res.body).toMatchObject({ status: 'UP', database: 'UP', service: 'aava-prodstudio-nest-api' });
    }
  });

  it('getAll lists only my PRDs with content, newest first, in the Java response shape', async () => {
    const res = await request(app.getHttpServer()).get('/api/product/prd/getAll').set(as(me)).expect(200);
    const refs = res.body.map((d: { referenceId: number }) => d.referenceId);
    expect(refs).toContain(ids.newer);
    expect(refs).toContain(ids.older);
    expect(refs).not.toContain(ids.empty);
    expect(refs).not.toContain(ids.deleted);
    expect(refs).not.toContain(ids.theirs);
    expect(refs).not.toContain(ids.broken); // unparseable JSON counts as empty, as in Java
    expect(refs.indexOf(ids.newer)).toBeLessThan(refs.indexOf(ids.older));
    expect(res.body.find((d: { referenceId: number }) => d.referenceId === ids.older)).toEqual({
      referenceId: ids.older,
      promptTitle: 'Older',
      promptDescription: 'p1',
      type: 'PRD_DOC',
      createdAt: '2026-01-01T10:00:00.5'
    });
  });

  it('GET /:id returns the stored JSON', async () => {
    const res = await request(app.getHttpServer()).get(`/api/product/prd/${ids.newer}`).set(as(me)).expect(200);
    expect(res.body).toEqual({ sections: { problemStatement: { summary: 's' } } });
  });

  it('GET /:id answers 404 for deleted, missing and other people’s PRDs, with the Java error body', async () => {
    for (const id of [ids.deleted, ids.theirs, 99999999]) {
      const res = await request(app.getHttpServer()).get(`/api/product/prd/${id}`).set(as(me)).expect(404);
      expect(res.body).toEqual({
        timestamp: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}$/),
        status: 404,
        error: 'Not Found',
        message: `PRD Document not found with referenceId: ${id}`,
        path: `/api/product/prd/${id}`
      });
    }
  });

  it('GET /:id answers 500 with the Java message when the stored JSON is broken', async () => {
    const res = await request(app.getHttpServer()).get(`/api/product/prd/${ids.broken}`).set(as(me)).expect(500);
    expect(res.body.message).toBe('Failed to process PRD document data');
  });

  it('history lists versions newest first, parsing JSON and keeping raw text otherwise', async () => {
    const res = await request(app.getHttpServer()).get(`/api/product/prd/history/${ids.older}`).set(as(me)).expect(200);
    expect(res.body.map((r: { version: number }) => r.version)).toEqual([2, 1]);
    expect(res.body[0]).toMatchObject({ artifactType: 'PRD_DOC', referenceId: ids.older, revision: { title: 'Older v2' }, createdBy: me, createdAt: '2026-01-02T11:00:00', executionId: null });
    expect(res.body[1].revision).toBe('plain text, not JSON');
  });

  it('history of someone else’s PRD is 404', async () => {
    await request(app.getHttpServer()).get(`/api/product/prd/history/${ids.theirs}`).set(as(me)).expect(404);
  });

  it('rejects a non-numeric id with 400 and a malformed identity with 401', async () => {
    await request(app.getHttpServer()).get('/api/product/prd/abc').set(as(me)).expect(400);
    await request(app.getHttpServer()).get('/api/product/prd/getAll').set(as('not-an-email')).expect(401);
  });

  it('only allows configured browser origins', async () => {
    const res = await request(app.getHttpServer()).get('/health').set('Origin', 'https://not-allowed.example');
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });
});
