import { Controller, Get, Param } from '@nestjs/common';
import { ApiHeader, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/current-user.decorator';
import { DEV_USER_HEADER, type RequestUser } from '../auth/request-user';
import { PositiveIdPipe } from '../common/positive-id.pipe';
import { PrdRevisionDto, PrdSummaryDto } from './prd.dto';
import { PrdService } from './prd.service';

/**
 * Same paths and response bodies as the Java PrdGenerationController's read endpoints, so the existing
 * aava-ui-product-studio can switch base URL without code changes.
 * Static routes come before /:referenceId so "getAll" and "history" are never read as an id.
 */
@ApiTags('PRD')
@ApiHeader({ name: DEV_USER_HEADER, required: false, description: 'Dev mode only: who is calling' })
@Controller('api/product/prd')
export class PrdController {
  constructor(private readonly prds: PrdService) {}

  @Get('getAll')
  @ApiOperation({ summary: 'Your PRD documents', description: 'PRDs you created that have content, newest first.' })
  @ApiOkResponse({ type: PrdSummaryDto, isArray: true })
  getAll(@CurrentUser() user: RequestUser): Promise<PrdSummaryDto[]> {
    return this.prds.listForUser(user.email);
  }

  @Get('history/:referenceId')
  @ApiOperation({ summary: 'Versions of a PRD document', description: 'All saved versions, newest first.' })
  @ApiOkResponse({ type: PrdRevisionDto, isArray: true })
  @ApiNotFoundResponse({ description: 'No such PRD, deleted, or not yours' })
  history(@Param('referenceId', PositiveIdPipe) referenceId: number, @CurrentUser() user: RequestUser): Promise<PrdRevisionDto[]> {
    return this.prds.history(referenceId, user.email);
  }

  @Get(':referenceId')
  @ApiOperation({ summary: 'A PRD document', description: 'The full structured PRD (its stored JSON).' })
  @ApiOkResponse({ schema: { type: 'object', additionalProperties: true } })
  @ApiNotFoundResponse({ description: 'No such PRD, deleted, or not yours' })
  getOne(@Param('referenceId', PositiveIdPipe) referenceId: number, @CurrentUser() user: RequestUser): Promise<unknown> {
    return this.prds.getDocument(referenceId, user.email);
  }
}
