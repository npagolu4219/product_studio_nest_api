import { Module } from '@nestjs/common';
import { BootstrapService } from './bootstrap.service';
import { PeopleTeamsService } from './people-teams.service';
import { ProjectsService } from './projects.service';
import { StudioAccessService } from './studio-access.service';
import { StudioController } from './studio.controller';

@Module({
  controllers: [StudioController],
  providers: [StudioAccessService, BootstrapService, ProjectsService, PeopleTeamsService],
  exports: [StudioAccessService]
})
export class StudioModule {}
