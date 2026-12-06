import { Controller, Get, HttpCode, Inject, ServiceUnavailableException } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { sql } from 'drizzle-orm';
import { Public } from '../auth/public.decorator';
import { DRIZZLE, type Database } from '../database/database.types';
import { localNow } from '../database/timestamps';

interface Health {
  status: 'UP';
  service: string;
  timestamp: string;
  database: 'UP';
}

/** Same paths and fields as the Java HealthController, plus a database check (503 when it's down). */
@ApiTags('Health')
@Controller()
export class HealthController {
  constructor(@Inject(DRIZZLE) private readonly db: Database) {}

  @Public()
  @Get(['health', 'api/product/health'])
  @HttpCode(200)
  @ApiOkResponse({ schema: { example: { status: 'UP', service: 'aava-prodstudio-nest-api', timestamp: '2026-12-06T10:15:30.123', database: 'UP' } } })
  async health(): Promise<Health> {
    try {
      await this.db.execute(sql`select 1`);
    } catch {
      throw new ServiceUnavailableException('Database unavailable');
    }
    return { status: 'UP', service: 'aava-prodstudio-nest-api', timestamp: localNow(), database: 'UP' };
  }
}
