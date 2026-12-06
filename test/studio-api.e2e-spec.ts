import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { randomUUID } from 'node:crypto';
import { Pool } from 'pg';
import request from 'supertest';

/**
 * The studio API end to end, against the test database. Each run creates its own workspace (tenant) with two
 * people and deletes it afterwards (everything cascades), so runs never see each other's data.
 */
const run = Date.now().toString(36);
const slug = `e2e-${run}`;
const email = (name: string) => [`${name}.${run}`, 'example.test'].join('@');
const me = email('owner');
const other = email('other');

describe('studio API (e2e)', () => {
  let app: INestApplication;
  let pool: Pool;
  let tenantId: string;
  const http = () => request(app.getHttpServer());
  const as = (who: string) => ({ 'X-Dev-User-Email': who });

  beforeAll(async () => {
    pool = new Pool({ host: process.env.DB_HOST || 'localhost', port: Number(process.env.DB_PORT || 5432), database: process.env.DB_NAME, user: process.env.DB_USER || undefined, password: process.env.DB_PASSWORD || undefined });
    tenantId = (await pool.query<{ id: string }>('insert into studio.tenants (slug, name) values ($1, $1) returning id', [slug])).rows[0].id;
    await pool.query(`insert into studio.users (tenant_id, email, display_name, initials, job_title) values ($1, $2, 'Olivia Owner', 'OO', 'Product Manager'), ($1, $3, 'Omar Other', 'OO', 'Engineer')`, [tenantId, me, other]);
    await pool.query(`insert into studio.users (tenant_id, email, display_name, legacy_id) values ($1, $2, 'Legacy Person', 't-legacy')`, [tenantId, email('legacy')]);

    process.env.DEV_TENANT_SLUG = slug;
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
  });

  it('refuses people who aren’t in the workspace', async () => {
    const res = await http().get('/api/studio/bootstrap').set(as(email('stranger'))).expect(403);
    expect(res.body.message).toMatch(/don't have access/);
  });

  it('starts empty: you, your workspace and its directory, no projects', async () => {
    const res = await http().get('/api/studio/bootstrap').set(as(me)).expect(200);
    expect(res.body.me).toMatchObject({ name: 'Olivia Owner', email: me });
    expect(res.body.tenant.slug).toBe(slug);
    expect(res.body.people.map((p: { name: string }) => p.name).sort()).toEqual(['Legacy Person', 'Olivia Owner', 'Omar Other']);
    expect(res.body.people.find((p: { name: string }) => p.name === 'Legacy Person').id).toBe('t-legacy'); // app id
    expect(res.body.projects).toEqual([]);
  });

  let projectId: string;

  it('creates a project with the client’s id, owned by the caller, with people and tools', async () => {
    projectId = randomUUID();
    const res = await http()
      .post('/api/studio/projects')
      .set(as(me))
      .send({ id: projectId, name: 'Loyalty Rewards', description: 'Points for repeat shoppers', colorIndex: 3, memberIds: ['t-legacy'], integrations: ['jira', 'figma'] })
      .expect(201);
    expect(res.body).toMatchObject({
      id: projectId, uuid: projectId, name: 'Loyalty Rewards', owner: 'Olivia Owner', role: 'owner', status: 'active',
      colorIndex: 3, team: ['Olivia Owner', 'Legacy Person'], integrations: ['figma', 'jira'], artifacts: 0
    });
    // Tools the workspace hadn't connected yet are added as pending connections.
    const conns = await pool.query(`select provider, status from studio.integration_connections where tenant_id = $1 order by provider`, [tenantId]);
    expect(conns.rows).toEqual([{ provider: 'figma', status: 'pending' }, { provider: 'jira', status: 'pending' }]);
  });

  it('rejects bad input with a readable 400', async () => {
    const res = await http().post('/api/studio/projects').set(as(me)).send({ name: '', progress: 120 }).expect(400);
    expect(res.body.message).toMatch(/name: Give the project a name/);
    await http().post('/api/studio/projects').set(as(me)).send({ name: 'X', memberIds: ['nobody'] }).expect(400);
    await http().post('/api/studio/projects').set(as(me)).send({ name: 'X', integrations: ['trello'] }).expect(400);
    await http().post('/api/studio/projects').set(as(me)).send({ id: projectId, name: 'Same id' }).expect(409);
  });

  it('updates fields, people and tools; the owner always stays', async () => {
    const res = await http()
      .patch(`/api/studio/projects/${projectId}`)
      .set(as(me))
      .send({ status: 'paused', progress: 40, tags: ['retail'], memberIds: [], integrations: ['jira'] })
      .expect(200);
    expect(res.body).toMatchObject({ status: 'paused', progress: 40, tags: ['retail'], team: ['Olivia Owner'], integrations: ['jira'] });
    await http().patch(`/api/studio/projects/${projectId}`).set(as(me)).send({}).expect(400);
  });

  it('hides projects from people without access (404, as if they didn’t exist)', async () => {
    await http().patch(`/api/studio/projects/${projectId}`).set(as(other)).send({ name: 'Hijacked' }).expect(404);
    await http().get(`/api/studio/projects/${projectId}`).set(as(other)).expect(404);
    const res = await http().get('/api/studio/bootstrap').set(as(other)).expect(200);
    expect(res.body.projects).toEqual([]);
    await http().get('/api/studio/projects/not-a-project').set(as(me)).expect(404);
  });

  it('saves the lifecycle in phase order, with targets and metrics', async () => {
    const res = await http()
      .put(`/api/studio/projects/${projectId}/lifecycle`)
      .set(as(me))
      .send({
        phases: ['evaluate', 'build', 'define'],
        current: 'build',
        completed: ['define'],
        targets: { build: '2027-03-01', launch: '2027-06-01' },
        evaluation: { metrics: [{ name: 'Repeat purchase rate', baseline: '18%', target: '25%' }], cadence: 'monthly', reviewAfterDays: 60, criteria: 'Repeat rate at 25%' }
      })
      .expect(200);
    expect(res.body).toMatchObject({
      phases: ['define', 'build', 'evaluate'], current: 'build', completed: ['define'],
      targets: { build: '2027-03-01' }, // launch isn't in scope, so its target is dropped
      evaluation: { cadence: 'monthly', reviewAfterDays: 60, criteria: 'Repeat rate at 25%', metrics: [{ name: 'Repeat purchase rate', baseline: '18%', target: '25%' }] }
    });
    const bad = await http()
      .put(`/api/studio/projects/${projectId}/lifecycle`)
      .set(as(me))
      .send({ phases: ['define'], current: 'build', evaluation: { metrics: [], cadence: 'monthly', reviewAfterDays: 30, criteria: '' } })
      .expect(400);
    expect(bad.body.message).toMatch(/Evaluate is always part/);
  });

  it('saves guided-mode answers, and answering again replaces them', async () => {
    await http().put(`/api/studio/projects/${projectId}/brief/audience`).set(as(me)).send({ answer: 'Consumers (B2C)' }).expect(200);
    await http().put(`/api/studio/projects/${projectId}/brief/audience`).set(as(me)).send({ answer: 'Small businesses' }).expect(200);
    await http().put(`/api/studio/projects/${projectId}/brief/timeline`).set(as(me)).send({ answer: '' }).expect(200);
    await http().put(`/api/studio/projects/${projectId}/brief/budget`).set(as(me)).send({ answer: 'x' }).expect(400);
    const res = await http().get(`/api/studio/projects/${projectId}`).set(as(me)).expect(200);
    expect(res.body.brief.map((a: { questionId: string; answer: string }) => [a.questionId, a.answer])).toEqual([['audience', 'Small businesses'], ['timeline', '']]);
    expect(res.body.lifecycle.current).toBe('build');
  });

  let teamId: string;

  it('creates a team with members and a project, and gives its members access', async () => {
    teamId = randomUUID();
    const otherId = (await pool.query<{ id: string }>('select id from studio.users where lower(email) = $1', [other])).rows[0].id;
    const res = await http().post('/api/studio/teams').set(as(me)).send({ id: teamId, name: 'Rewards squad', memberIds: [otherId], projectIds: [projectId] }).expect(201);
    expect(res.body).toMatchObject({ id: teamId, name: 'Rewards squad', memberIds: [otherId], projectIds: [projectId] });
    // Omar can now see and edit the project through the team.
    const boot = await http().get('/api/studio/bootstrap').set(as(other)).expect(200);
    expect(boot.body.projects.map((p: { id: string; role: string }) => [p.id, p.role])).toEqual([[projectId, 'editor']]);
    await http().post('/api/studio/teams').set(as(me)).send({ name: 'rewards SQUAD' }).expect(409);
  });

  it('updates and deletes teams', async () => {
    const res = await http().patch(`/api/studio/teams/${teamId}`).set(as(me)).send({ description: 'Loyalty', memberIds: [] }).expect(200);
    expect(res.body).toMatchObject({ description: 'Loyalty', memberIds: [] });
    await http().delete(`/api/studio/teams/${teamId}`).set(as(me)).expect(204);
    await http().patch(`/api/studio/teams/${teamId}`).set(as(me)).send({ name: 'Gone' }).expect(404);
  });

  it('adds, edits and removes people; you can’t remove yourself', async () => {
    const id = randomUUID();
    const res = await http().post('/api/studio/people').set(as(me)).send({ id, name: 'Nina New', email: email('nina'), role: 'Designer', skills: ['UX'], availability: 80 }).expect(201);
    expect(res.body).toMatchObject({ id, name: 'Nina New', role: 'Designer', avatar: 'NN', skills: ['UX'], availability: 80 });
    await http().post('/api/studio/people').set(as(me)).send({ name: 'Dup', email: email('nina').toUpperCase() }).expect(409);
    await http().patch(`/api/studio/people/${id}`).set(as(me)).send({ role: 'Lead Designer' }).expect(200);
    await http().delete(`/api/studio/people/${id}`).set(as(me)).expect(204);
    const boot = await http().get('/api/studio/bootstrap').set(as(me)).expect(200);
    expect(boot.body.people.some((p: { id: string }) => p.id === id)).toBe(false);
    const meId = boot.body.me.id;
    await http().delete(`/api/studio/people/${meId}`).set(as(me)).expect(400);
  });

  it('records every change in the audit log', async () => {
    const { rows } = await pool.query<{ action: string }>('select action from studio.audit_events where tenant_id = $1 order by id', [tenantId]);
    expect(rows.map((r) => r.action)).toEqual([
      'project.created', 'project.updated', 'project.lifecycle.updated', 'team.created', 'team.updated', 'team.removed',
      'person.added', 'person.updated', 'person.removed'
    ]);
  });
});
