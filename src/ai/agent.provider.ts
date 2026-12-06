import type { Env } from '../config/env';
import { AiServiceError, type AiProvider, type ProviderAnswer, type ProviderRequest } from './ai.types';
import { joinUrl, requestJson } from './http';

const SERVICE = 'The AAVA agent service';
const ID_CACHE_MS = 30 * 60_000;

/**
 * A named platform agent, called exactly as aava-prodstudio-java-api-service calls its agents:
 *  1. GET  {AGENT_SVC_BASE_URL}/agents/{name}                 → data.agentDetailResponse.id   (AgentIdRegistry)
 *  2. Java runtime:   POST {AGENT_SVC_BASE_URL}{AGENT_EXECUTE_ENDPOINT}
 *     Python runtime: GET  {AGENT_SVC_BASE_URL}/agents/execute?agentId=… → agentDetail (the agent's config), then
 *                     POST {PLATFORM_AGENT_SVC_BASE_URL}{AGENT_EXECUTE_ENDPOINT_PYTHON} with it as "agent"
 *     body: { pipeLineId, executionId, user, agentId, userInputs: { [CHAT_AGENT_INPUT_KEY]: conversation } }
 *  3. The answer is agent.output (text, or JSON with "answer"), under data.agentResponse or at the top level
 *     (Util.mapToPrdGenerationResponse). status INTERNAL_SERVER_ERROR carries data.message.
 */
export class AgentProvider implements AiProvider {
  readonly name = 'agent' as const;
  readonly model: string;
  private agentId: { id: string; at: number } | null = null;

  constructor(private readonly env: Env) {
    this.model = env.CHAT_AGENT_NAME!;
  }

  async complete(req: ProviderRequest): Promise<ProviderAnswer> {
    const e = this.env;
    const headers = { 'Content-Type': 'application/json', ...(req.authorization ? { Authorization: req.authorization } : {}) };
    const agentId = await this.resolveAgentId(headers);

    const body: Record<string, unknown> = {
      pipeLineId: null,
      executionId: req.executionId,
      user: req.userEmail,
      agentId,
      userInputs: { [e.CHAT_AGENT_INPUT_KEY]: toTranscript(req.messages) }
    };
    let url = joinUrl(e.AGENT_SVC_BASE_URL!, e.AGENT_EXECUTE_ENDPOINT);
    if (e.USE_PYTHON_SERVICE) {
      const cfg = (await requestJson(`${joinUrl(e.AGENT_SVC_BASE_URL!, '/agents/execute')}?agentId=${encodeURIComponent(agentId)}`, {
        method: 'GET', headers, timeoutMs: e.AI_TIMEOUT_MS, service: SERVICE
      })) as Record<string, unknown> | null;
      if (cfg) body['agent'] = cfg['agentDetail'] ?? cfg;
      url = joinUrl(e.PLATFORM_AGENT_SVC_BASE_URL!, e.AGENT_EXECUTE_ENDPOINT_PYTHON);
    }

    const res = await requestJson(url, { method: 'POST', headers, body: JSON.stringify(body), timeoutMs: e.AI_TIMEOUT_MS, service: SERVICE });
    return { answer: extractAnswer(res), executionId: req.executionId, sources: [], retrieval: { used: false, collections: [], mode: null } };
  }

  private async resolveAgentId(headers: Record<string, string>): Promise<string> {
    if (this.agentId && Date.now() - this.agentId.at < ID_CACHE_MS) return this.agentId.id;
    const res = (await requestJson(joinUrl(this.env.AGENT_SVC_BASE_URL!, `/agents/${encodeURIComponent(this.model)}`), {
      method: 'GET', headers, timeoutMs: this.env.AI_TIMEOUT_MS, service: SERVICE
    })) as { data?: { agentDetailResponse?: { id?: unknown } } } | null;
    const id = res?.data?.agentDetailResponse?.id;
    if (id === undefined || id === null || id === '') throw new AiServiceError(`${SERVICE} has no agent named “${this.model}” (CHAT_AGENT_NAME).`, 'bad-response');
    this.agentId = { id: String(id), at: Date.now() };
    return this.agentId.id;
  }
}

/** The agent reads one text input: the conversation, with the system prompt first. */
export function toTranscript(messages: ProviderRequest['messages']): string {
  return messages.map((m) => (m.role === 'system' ? m.content : `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)).join('\n\n');
}

/** Port of the answer-finding part of Util.mapToPrdGenerationResponse. */
export function extractAnswer(res: unknown): string {
  if (!res || typeof res !== 'object') throw new AiServiceError(`${SERVICE} returned no answer.`, 'bad-response');
  const r = res as Record<string, unknown>;
  const data = r['data'] as Record<string, unknown> | undefined;
  if (String(r['status'] ?? '').toUpperCase() === 'INTERNAL_SERVER_ERROR') {
    throw new AiServiceError(`${SERVICE} failed: ${String(data?.['message'] ?? 'unknown error')}`.slice(0, 300), 'rejected');
  }
  const agent =
    ((data?.['agentResponse'] as Record<string, unknown> | undefined)?.['agent'] as Record<string, unknown> | undefined) ??
    (r['agent'] as Record<string, unknown> | undefined);
  let output: unknown = agent?.['output'];
  if (typeof output === 'string') {
    const t = output.trim();
    if (t.startsWith('{')) {
      try {
        output = JSON.parse(t);
      } catch {
        return t;
      }
    } else if (t) {
      return t;
    }
  }
  if (output && typeof output === 'object' && typeof (output as Record<string, unknown>)['answer'] === 'string') {
    return ((output as Record<string, unknown>)['answer'] as string).trim();
  }
  throw new AiServiceError(`${SERVICE} returned no answer.`, 'bad-response');
}
