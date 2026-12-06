import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put } from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/current-user.decorator';
import { DEV_USER_HEADER, type RequestUser } from '../auth/request-user';
import { BootstrapService } from './bootstrap.service';
import { PeopleTeamsService } from './people-teams.service';
import { ProjectsService } from './projects.service';
import { StudioAccessService } from './studio-access.service';
import {
  BRIEF_QUESTIONS, briefAnswerSchema, createPersonSchema, createProjectSchema, createTeamSchema, lifecycleSchema,
  updatePersonSchema, updateProjectSchema, updateTeamSchema,
  type CreatePerson, type CreateProject, type CreateTeam, type LifecycleInput, type UpdatePerson, type UpdateProject, type UpdateTeam
} from './studio.dto';
import { badRequest } from './studio-errors';
import { ZodBody } from './zod.pipe';

/**
 * The Product Studio app's own data: projects, people, teams, lifecycle and the guided-mode brief.
 * Ids in paths and bodies may be app ids ("p1") or uuids; responses use app ids.
 */
@ApiTags('Studio')
@ApiHeader({ name: DEV_USER_HEADER, required: false, description: 'Dev mode only: who is calling' })
@Controller('api/studio')
export class StudioController {
  constructor(
    private readonly access: StudioAccessService,
    private readonly bootstrap: BootstrapService,
    private readonly projects: ProjectsService,
    private readonly peopleTeams: PeopleTeamsService
  ) {}

  @Get('bootstrap')
  @ApiOperation({ summary: 'Everything the app loads at start', description: 'You, your workspace, people, teams, your projects with their lifecycles and briefs.' })
  async load(@CurrentUser() user: RequestUser) {
    return this.bootstrap.load(await this.access.context(user));
  }

  // ── Projects ──

  @Post('projects')
  @ApiOperation({ summary: 'Create a project', description: 'You become its owner. Send your own uuid as id to use the project before the reply arrives.' })
  async createProject(@CurrentUser() user: RequestUser, @Body(new ZodBody(createProjectSchema)) body: CreateProject) {
    return this.projects.create(await this.access.context(user), body);
  }

  @Get('projects/:id')
  @ApiOperation({ summary: 'A project with its lifecycle and brief' })
  async getProject(@CurrentUser() user: RequestUser, @Param('id') id: string) {
    return this.projects.get(await this.access.context(user), id);
  }

  @Patch('projects/:id')
  @ApiOperation({ summary: 'Change a project', description: 'Send only the fields to change. memberIds and integrations replace the current lists.' })
  async updateProject(@CurrentUser() user: RequestUser, @Param('id') id: string, @Body(new ZodBody(updateProjectSchema)) body: UpdateProject) {
    return this.projects.update(await this.access.context(user), id, body);
  }

  @Put('projects/:id/lifecycle')
  @ApiOperation({ summary: 'Replace a project’s lifecycle' })
  async putLifecycle(@CurrentUser() user: RequestUser, @Param('id') id: string, @Body(new ZodBody(lifecycleSchema)) body: LifecycleInput) {
    return this.projects.putLifecycle(await this.access.context(user), id, body);
  }

  @Put('projects/:id/brief/:questionId')
  @ApiOperation({ summary: 'Save a guided-mode answer', description: 'An empty answer means the question was skipped.' })
  async putBrief(@CurrentUser() user: RequestUser, @Param('id') id: string, @Param('questionId') questionId: string, @Body(new ZodBody(briefAnswerSchema)) body: { answer: string }) {
    if (!(BRIEF_QUESTIONS as readonly string[]).includes(questionId)) throw badRequest(`Unknown question: ${questionId}`);
    return this.projects.putBriefAnswer(await this.access.context(user), id, questionId, body.answer);
  }

  // ── People ──

  @Post('people')
  @ApiOperation({ summary: 'Add someone to the workspace directory' })
  async createPerson(@CurrentUser() user: RequestUser, @Body(new ZodBody(createPersonSchema)) body: CreatePerson) {
    return this.peopleTeams.createPerson(await this.access.context(user), body);
  }

  @Patch('people/:id')
  @ApiOperation({ summary: 'Change someone’s details' })
  async updatePerson(@CurrentUser() user: RequestUser, @Param('id') id: string, @Body(new ZodBody(updatePersonSchema)) body: UpdatePerson) {
    return this.peopleTeams.updatePerson(await this.access.context(user), id, body);
  }

  @Delete('people/:id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Remove someone', description: 'Takes them out of every team and project and deactivates their account.' })
  async removePerson(@CurrentUser() user: RequestUser, @Param('id') id: string): Promise<void> {
    await this.peopleTeams.removePerson(await this.access.context(user), id);
  }

  // ── Teams ──

  @Post('teams')
  @ApiOperation({ summary: 'Create a team' })
  async createTeam(@CurrentUser() user: RequestUser, @Body(new ZodBody(createTeamSchema)) body: CreateTeam) {
    return this.peopleTeams.createTeam(await this.access.context(user), body);
  }

  @Patch('teams/:id')
  @ApiOperation({ summary: 'Change a team', description: 'memberIds and projectIds replace the current lists.' })
  async updateTeam(@CurrentUser() user: RequestUser, @Param('id') id: string, @Body(new ZodBody(updateTeamSchema)) body: UpdateTeam) {
    return this.peopleTeams.updateTeam(await this.access.context(user), id, body);
  }

  @Delete('teams/:id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete a team' })
  async removeTeam(@CurrentUser() user: RequestUser, @Param('id') id: string): Promise<void> {
    await this.peopleTeams.removeTeam(await this.access.context(user), id);
  }
}
