import { auditEvents } from '../database/schema/studio.schema';
import type { StudioContext, Tx } from './studio-context';

/** Appends to studio.audit_events in the same transaction as the change, so the log never disagrees with the data. */
export async function audit(tx: Tx, ctx: StudioContext, action: string, entityType: string, entityId: string, projectId: string | null, diff?: unknown): Promise<void> {
  await tx.insert(auditEvents).values({
    tenantId: ctx.tenantId,
    actorId: ctx.userId,
    action,
    entityType,
    entityId,
    projectId,
    diff: diff === undefined ? null : JSON.parse(JSON.stringify(diff))
  });
}
