import { Module } from '@nestjs/common';
import { StudioModule } from '../studio/studio.module';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';

@Module({ imports: [StudioModule], controllers: [AiController], providers: [AiService] })
export class AiModule {}
