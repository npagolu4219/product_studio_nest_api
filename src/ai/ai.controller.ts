import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/current-user.decorator';
import { DEV_USER_HEADER, type RequestUser } from '../auth/request-user';
import { ZodBody } from '../studio/zod.pipe';
import { chatSchema, draftSchema, refineSchema, type ChatInput, type DraftInput, type RefineInput } from './ai.dto';
import { AiService } from './ai.service';

@ApiTags('AI')
@ApiHeader({ name: DEV_USER_HEADER, required: false, description: 'Dev mode only: who is calling' })
@Controller('api/studio/ai')
export class AiController {
  constructor(private readonly ai: AiService) {}

  @Get('status')
  @ApiOperation({ summary: 'Whether chat answers come from the AI platform, and which service' })
  status() {
    return this.ai.status();
  }

  @Post('chat')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Answer a chat message',
    description: 'Grounded in the project (brief, lifecycle, people, tools) read from the database. 502 when the AI service fails, 504 when it times out.'
  })
  chat(@CurrentUser() user: RequestUser, @Body(new ZodBody(chatSchema)) body: ChatInput) {
    return this.ai.chat(user, body);
  }

  @Post('draft')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Draft or revise a document',
    description: 'Returns the document sections in the canvas format, grounded in the project. Send `current` to revise. 502 / 504 when the AI service fails.'
  })
  draft(@CurrentUser() user: RequestUser, @Body(new ZodBody(draftSchema)) body: DraftInput) {
    return this.ai.draft(user, body);
  }

  @Post('refine')
  @HttpCode(200)
  @ApiOperation({ summary: 'Rewrite a prompt for a better result (the prompt bar’s Refine)' })
  refine(@CurrentUser() user: RequestUser, @Body(new ZodBody(refineSchema)) body: RefineInput) {
    return this.ai.refine(user, body);
  }
}
