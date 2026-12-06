import { BadGatewayException, GatewayTimeoutException, Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import type { RequestUser } from '../auth/request-user';
import type { Env } from '../config/env';
import { DRIZZLE, type Database } from '../database/database.types';
import { resolveOne } from '../studio/app-ids';
import { audit } from '../studio/audit';
import { StudioAccessService } from '../studio/studio-access.service';
import { withTenant } from '../studio/studio-context';
import { notFound, badRequest } from '../studio/studio-errors';
import { readBriefs, readLifecycles, readProjects } from '../studio/studio-read';
import { AgentProvider } from './agent.provider';
import { buildMessages, projectFacts, systemPrompt, type PromptProject } from './ai-prompt';
import { OUTLINES, draftSystemPrompt, draftUserPrompt, normalizeDocument, refineSystemPrompt } from './ai-documents';
import { AiServiceError, type AiProvider } from './ai.types';
import type { AiStatusDto, ChatAnswerDto, ChatInput, DraftDto, DraftInput, RefineInput } from './ai.dto';
import { FabricProvider } from './fabric.provider';

/**
 * Chat answers from the AAVA AI platform. Which service answers is configuration (AI_PROVIDER):
 *  - fabric: the agent fabric service's /query (LLM, optional retrieval and guardrails)
 *  - agent:  a named platform agent, called the way the Java Product Studio service calls its agents
 * The project's facts are read here from the database, so answers are grounded in what the workspace knows,
 * and only people with access to the project can ask about it.
 */
@Injectable()
export class AiService {
  private readonly log = new Logger('AI');
  private readonly provider: AiProvider | null;
  private readonly fallbackToken: string | undefined;
  private readonly defaultCollections: string[];
  private readonly ragEnabled: boolean;
  private readonly ragMode: 'HYBRID' | 'STRICT';

  constructor(
    @Inject(DRIZZLE) private readonly db: Database,
    private readonly access: StudioAccessService,
    config: ConfigService<Env, true>
  ) {
    const all = this.pick(config); // the validated settings (config/env.ts), not raw process.env
    this.provider = all.AI_PROVIDER === 'fabric' ? new FabricProvider(all) : all.AI_PROVIDER === 'agent' ? new AgentProvider(all) : null;
    this.fallbackToken = all.AAVA_AUTH_TOKEN;
    this.ragEnabled = all.AI_PROVIDER === 'fabric' && all.AGENT_FABRIC_RAG_ENABLED;
    this.ragMode = all.AGENT_FABRIC_RAG_MODE;
    this.defaultCollections = all.AGENT_FABRIC_RAG_COLLECTIONS;
    if (this.provider) this.log.log(`Chat answers come from ${this.provider.name} (${this.provider.model ?? 'default model'})`);
  }

  status(): AiStatusDto {
    return {
      enabled: !!this.provider,
      provider: this.provider?.name ?? 'off',
      model: this.provider?.model ?? null,
      retrieval: { enabled: this.ragEnabled, mode: this.ragEnabled ? this.ragMode : null, defaultCollections: this.ragEnabled ? this.defaultCollections : [] }
    };
  }

  async chat(user: RequestUser, input: ChatInput): Promise<ChatAnswerDto> {
    const provider = this.requireProvider();
    const { ctx, project, projectUuid, collections } = await this.load(user, input.projectId);
    const messages = buildMessages(systemPrompt(project, input.contextNames, input.kind), input.history, input.prompt);
    const executionId = randomUUID();
    const started = Date.now();
    try {
      const out = await provider.complete({
        messages, question: input.prompt, collections: this.ragEnabled ? collections : [], executionId, userEmail: ctx.email,
        authorization: user.authorization ?? this.fallbackToken
      });
      await this.record(ctx, projectUuid, 'ai.chat', {
        provider: provider.name, model: provider.model, executionId: out.executionId, ms: Date.now() - started,
        promptChars: input.prompt.length, answerChars: out.answer.length, sources: out.sources.length,
        retrieval: out.retrieval.used ? { mode: out.retrieval.mode, collections: out.retrieval.collections } : null
      });
      return { answer: out.answer, executionId: out.executionId, provider: provider.name, model: provider.model, sources: out.sources, retrieval: out.retrieval };
    } catch (e) {
      throw await this.failed(e, ctx, projectUuid, 'ai.chat.failed', executionId, started);
    }
  }

  /**
   * A document draft (or a revision of `current`) in the canvas format. No retrieval: the fabric's retrieval mode
   * sends only the question, which would drop the format instructions the canvas depends on.
   */
  async draft(user: RequestUser, input: DraftInput): Promise<DraftDto> {
    const provider = this.requireProvider();
    const { ctx, project, projectUuid } = await this.load(user, input.projectId);
    const messages = buildMessages(draftSystemPrompt(input.type, projectFacts(project, input.contextNames), !!input.current), [], draftUserPrompt(input.request, input.current), 80_000);
    const executionId = randomUUID();
    const started = Date.now();
    try {
      const out = await provider.complete({ messages, question: input.request, collections: [], executionId, userEmail: ctx.email, authorization: user.authorization ?? this.fallbackToken });
      const body = normalizeDocument(out.answer, input.type);
      if (!body) throw new AiServiceError('The AI service returned an empty document.', 'bad-response');
      await this.record(ctx, projectUuid, 'ai.draft', {
        provider: provider.name, model: provider.model, executionId: out.executionId, ms: Date.now() - started, type: input.type,
        revision: !!input.current, requestChars: input.request.length, bodyChars: body.length, sections: (body.match(/━{6,}/g)?.length ?? 0) / 2
      });
      return { body, executionId: out.executionId, provider: provider.name, model: provider.model };
    } catch (e) {
      throw await this.failed(e, ctx, projectUuid, 'ai.draft.failed', executionId, started);
    }
  }

  /** The prompt bar's Refine: the prompt rewritten for a better result (no retrieval, no history). */
  async refine(user: RequestUser, input: RefineInput): Promise<{ text: string }> {
    const provider = this.requireProvider();
    const { ctx, project, projectUuid } = await this.load(user, input.projectId);
    const target = input.target === 'chat' ? 'a chat answer' : `a ${(OUTLINES[input.target]?.label ?? 'document').toLowerCase()}`;
    const messages = buildMessages(refineSystemPrompt(target, projectFacts(project, input.contextNames)), [], input.text);
    const executionId = randomUUID();
    const started = Date.now();
    try {
      const out = await provider.complete({ messages, question: input.text, collections: [], executionId, userEmail: ctx.email, authorization: user.authorization ?? this.fallbackToken });
      const text = out.answer.replace(/^["“]|["”]$/g, '').trim().slice(0, 4000);
      await this.record(ctx, projectUuid, 'ai.refine', { provider: provider.name, executionId: out.executionId, ms: Date.now() - started, chars: text.length });
      return { text };
    } catch (e) {
      throw await this.failed(e, ctx, projectUuid, 'ai.refine.failed', executionId, started);
    }
  }

  private requireProvider(): AiProvider {
    if (!this.provider) throw badRequest('AI isn’t configured on this server (AI_PROVIDER=off).');
    return this.provider;
  }

  /** The caller, and the project's facts and collections when a project is given (404 without access). */
  private async load(user: RequestUser, projectRef: string | undefined) {
    const ctx = await this.access.context(user);
    let project: PromptProject | null = null;
    let projectUuid: string | null = null;
    let collections = this.defaultCollections;
    if (projectRef) {
      const found = await withTenant(this.db, ctx, async (tx) => {
        const id = await resolveOne(tx, ctx.tenantId, 'project', projectRef);
        const [p] = await readProjects(tx, ctx, [id]); // empty when the caller has no access
        if (!p) throw notFound('Project', projectRef);
        const key = new Map([[id, p.id]]);
        const lifecycle = (await readLifecycles(tx, ctx, key))[p.id] ?? null;
        const brief = (await readBriefs(tx, ctx, key))[p.id] ?? [];
        return { id, collections: p.ragCollections, project: { name: p.name, description: p.description, status: p.status, team: p.team, integrations: p.integrations, brief, lifecycle } };
      });
      project = found.project;
      projectUuid = found.id;
      // A project's own collections replace the server default.
      if (found.collections.length) collections = found.collections;
    }
    return { ctx, project, projectUuid, collections };
  }

  /** Logs and audits an AI failure, and turns it into the HTTP error to throw (502, or 504 on timeout). */
  private async failed(e: unknown, ctx: Awaited<ReturnType<StudioAccessService['context']>>, projectUuid: string | null, action: string, executionId: string, started: number) {
    if (!(e instanceof AiServiceError)) return e;
    this.log.warn(`${this.provider?.name} failed (${e.kind}) for execution ${executionId}: ${e.message}`);
    await this.record(ctx, projectUuid, action, { provider: this.provider?.name, executionId, kind: e.kind, ms: Date.now() - started });
    return e.kind === 'timeout' ? new GatewayTimeoutException(e.message) : new BadGatewayException(e.message);
  }

  /** Who asked what kind of thing, and how it went; never the prompt or the answer. */
  private async record(ctx: Awaited<ReturnType<StudioAccessService['context']>>, projectId: string | null, action: string, diff: Record<string, unknown>) {
    try {
      await withTenant(this.db, ctx, (tx) => audit(tx, ctx, action, 'ai', ctx.userId, projectId, diff));
    } catch (e) {
      this.log.warn(`Couldn't record ${action}: ${(e as Error).message}`);
    }
  }

  private pick(config: ConfigService<Env, true>): Env {
    const keys = [
      'AI_PROVIDER', 'AAVA_AUTH_TOKEN', 'AAVA_REALM_ID', 'AI_TIMEOUT_MS', 'AGENT_FABRIC_BASE_URL', 'AGENT_FABRIC_SERVICE_PROVIDER', 'AGENT_FABRIC_MODEL',
      'AGENT_FABRIC_USE_CASE', 'AGENT_FABRIC_TEMPERATURE', 'AGENT_FABRIC_MAX_TOKENS', 'AGENT_FABRIC_GUARDRAILS', 'AZURE_OPENAI_ENDPOINT',
      'AZURE_OPENAI_DEPLOYMENT', 'AZURE_OPENAI_API_VERSION', 'AZURE_OPENAI_API_KEY', 'AGENT_SVC_BASE_URL', 'PLATFORM_AGENT_SVC_BASE_URL',
      'USE_PYTHON_SERVICE', 'AGENT_EXECUTE_ENDPOINT', 'AGENT_EXECUTE_ENDPOINT_PYTHON', 'CHAT_AGENT_NAME', 'CHAT_AGENT_INPUT_KEY',
      'AGENT_FABRIC_RAG_ENABLED', 'AGENT_FABRIC_RAG_MODE', 'AGENT_FABRIC_RAG_TOP_K', 'AGENT_FABRIC_VECTORSTORE', 'AGENT_FABRIC_VECTORSTORE_HOST',
      'AGENT_FABRIC_VECTORSTORE_PORT', 'AGENT_FABRIC_RAG_COLLECTIONS', 'AGENT_FABRIC_EMBEDDING_MODEL', 'AGENT_FABRIC_EMBEDDING_DEPLOYMENT',
      'AZURE_OPENAI_EMBEDDING_ENDPOINT', 'AZURE_OPENAI_EMBEDDING_API_VERSION', 'AZURE_OPENAI_EMBEDDING_API_KEY'
    ] as const;
    return Object.fromEntries(keys.map((k) => [k, config.get(k, { infer: true })])) as unknown as Env;
  }
}
