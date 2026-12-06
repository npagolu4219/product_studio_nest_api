import { ApiProperty } from '@nestjs/swagger';

/** GET /api/product/prd/getAll item. Same fields as Java PrdDocumentSummaryDTO. */
export class PrdSummaryDto {
  @ApiProperty({ example: 12 }) referenceId!: number;
  @ApiProperty({ type: String, nullable: true, example: 'Loyalty Rewards PRD' }) promptTitle!: string | null;
  @ApiProperty({ type: String, nullable: true, example: 'Reward repeat shoppers with points…' }) promptDescription!: string | null;
  @ApiProperty({ example: 'PRD_DOC' }) type!: 'PRD_DOC';
  @ApiProperty({ example: '2026-12-04T09:58:12.12345', description: 'Local date-time, no zone (as Java LocalDateTime)' }) createdAt!: string;
}

/** GET /api/product/prd/history/:referenceId item. Same fields as Java ArtifactAuditDTO. */
export class PrdRevisionDto {
  @ApiProperty({ example: 41 }) id!: number;
  @ApiProperty({ example: 'PRD_DOC' }) artifactType!: string;
  @ApiProperty({ example: 12 }) referenceId!: number;
  @ApiProperty({ example: 2 }) version!: number;
  @ApiProperty({ description: 'The saved version: parsed JSON, or the raw text if it is not valid JSON' }) revision!: unknown;
  @ApiProperty({ example: 'Name of the user who saved it (email)' }) createdBy!: string;
  @ApiProperty({ example: '2026-12-05T10:01:00' }) createdAt!: string;
  @ApiProperty({ type: String, nullable: true, description: 'Agent execution that produced this version' }) executionId!: string | null;
}
