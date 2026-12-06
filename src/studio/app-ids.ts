import { and, eq, inArray, or, sql } from 'drizzle-orm';
import type { PgColumn, PgTable } from 'drizzle-orm/pg-core';
import { projects, teams, users } from '../database/schema/studio.schema';
import { badRequest, notFound } from './studio-errors';
import type { Tx } from './studio-context';

/**
 * The API speaks the app's ids. A record that came from the Angular app's mock data keeps its old id
 * (legacy_id: "p1", "team-checkout", "t3") and that's what the app sees; everything else is its uuid.
 * Incoming ids may be either form; these helpers resolve them to uuids within the tenant.
 */
export const appId = (row: { id: string; legacyId: string | null }) => row.legacyId ?? row.id;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (v: string) => UUID.test(v);

type Resolvable = PgTable & { id: PgColumn; legacyId: PgColumn; tenantId: PgColumn };
const TABLES = { project: projects, team: teams, person: users } as const satisfies Record<string, Resolvable>;
const LABEL = { project: 'Project', team: 'Team', person: 'Person' } as const;
type Kind = keyof typeof TABLES;

/** app id → uuid for every id given; unknown ids are a 400 (in bodies) or 404 (in paths, via resolveOne). */
export async function resolveIds(tx: Tx, tenantId: string, kind: Kind, ids: readonly string[]): Promise<Map<string, string>> {
  const wanted = [...new Set(ids)];
  if (!wanted.length) return new Map();
  const t = TABLES[kind] as Resolvable;
  const uuids = wanted.filter(isUuid);
  const legacy = wanted.filter((v) => !isUuid(v));
  const rows = (await tx
    .select({ id: t.id, legacyId: t.legacyId })
    .from(t)
    .where(and(eq(t.tenantId, tenantId), or(uuids.length ? inArray(t.id, uuids) : sql`false`, legacy.length ? inArray(t.legacyId, legacy) : sql`false`)))) as { id: string; legacyId: string | null }[];
  const map = new Map<string, string>();
  for (const r of rows) {
    map.set(r.id, r.id);
    if (r.legacyId) map.set(r.legacyId, r.id);
  }
  const missing = wanted.filter((v) => !map.has(v));
  if (missing.length) throw badRequest(`Unknown ${LABEL[kind].toLowerCase()}${missing.length > 1 ? 's' : ''}: ${missing.join(', ')}`);
  return map;
}

/** One id from a URL path → uuid, or 404. */
export async function resolveOne(tx: Tx, tenantId: string, kind: Kind, id: string): Promise<string> {
  try {
    return (await resolveIds(tx, tenantId, kind, [id])).get(id)!;
  } catch {
    throw notFound(LABEL[kind], id);
  }
}
