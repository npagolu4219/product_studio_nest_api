import { Inject, Injectable } from '@nestjs/common';
import { and, desc, eq } from 'drizzle-orm';
import { notFound, serviceError } from '../common/errors';
import { DRIZZLE, type Database } from '../database/database.types';
import { artifactAudit, prdDocGeneration } from '../database/schema/product.schema';
import { notDeleted } from '../database/soft-delete';
import { toLocalDateTime } from '../database/timestamps';
import { hasPrdContent, parseOrRaw } from './prd-content';
import type { PrdRevisionDto, PrdSummaryDto } from './prd.dto';

/** artifact_audit.artifact_type for PRD documents (Java: "PRD_DOC"). */
const PRD_DOC = 'PRD_DOC';

/**
 * Read side of the PRD API, ported from PrdGenerationPersistenceService. Generation, revision, export and
 * delete call the AAVA agent platform and Jira/ADO, and aren't ported yet.
 *
 * Ownership: the Java service checks the caller only on getAll. Here every read is limited to PRDs the caller
 * created (created_by), and someone else's PRD answers 404 exactly like a missing one.
 */
@Injectable()
export class PrdService {
  constructor(@Inject(DRIZZLE) private readonly db: Database) {}

  /** The caller's PRDs that have content, newest first. */
  async listForUser(email: string): Promise<PrdSummaryDto[]> {
    const rows = await this.db
      .select({
        id: prdDocGeneration.id,
        title: prdDocGeneration.title,
        prompt: prdDocGeneration.prompt,
        createdAt: prdDocGeneration.createdAt,
        fullJson: prdDocGeneration.fullJson
      })
      .from(prdDocGeneration)
      .where(and(eq(prdDocGeneration.createdBy, email), notDeleted(prdDocGeneration.isDeleted)))
      .orderBy(desc(prdDocGeneration.createdAt));

    return rows
      .filter((r) => hasPrdContent(r.fullJson))
      .map((r) => ({
        referenceId: r.id,
        promptTitle: r.title,
        promptDescription: r.prompt,
        type: PRD_DOC,
        createdAt: toLocalDateTime(r.createdAt)
      }));
  }

  /** The PRD document as stored: the parsed full_json. */
  async getDocument(referenceId: number, email: string): Promise<unknown> {
    const doc = await this.findOwned(referenceId, email);
    if (doc.fullJson == null) throw serviceError('Failed to process PRD document data');
    try {
      return JSON.parse(doc.fullJson);
    } catch {
      throw serviceError('Failed to process PRD document data');
    }
  }

  /** Saved versions, newest first. */
  async history(referenceId: number, email: string): Promise<PrdRevisionDto[]> {
    await this.findOwned(referenceId, email);
    const rows = await this.db
      .select()
      .from(artifactAudit)
      .where(and(eq(artifactAudit.artifactType, PRD_DOC), eq(artifactAudit.artifactId, referenceId)))
      .orderBy(desc(artifactAudit.version));

    return rows.map((a) => ({
      id: a.id,
      artifactType: a.artifactType,
      referenceId: a.artifactId,
      version: a.version,
      revision: parseOrRaw(a.revisionData),
      createdBy: a.createdBy,
      createdAt: toLocalDateTime(a.createdAt),
      executionId: a.executionId ?? null
    }));
  }

  private async findOwned(referenceId: number, email: string) {
    const [doc] = await this.db
      .select({ id: prdDocGeneration.id, createdBy: prdDocGeneration.createdBy, fullJson: prdDocGeneration.fullJson })
      .from(prdDocGeneration)
      .where(and(eq(prdDocGeneration.id, referenceId), notDeleted(prdDocGeneration.isDeleted)))
      .limit(1);
    if (!doc || doc.createdBy.toLowerCase() !== email.toLowerCase()) {
      throw notFound(`PRD Document not found with referenceId: ${referenceId}`);
    }
    return doc;
  }
}
