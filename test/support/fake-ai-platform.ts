import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';

/**
 * A stand-in for the AAVA AI platform, for tests and local UI work without platform access. It implements the
 * request/response contracts the real services define (agent fabric RAGResponse; agent service as called by the
 * Java Product Studio service), validates what it receives the way they do, and records every call.
 * Its answers are canned and always start with "[stand-in AI]". It is not an AI.
 *
 * Special prompts: "please fail" → 500, "please stall" → answers after 3 s.
 */
export interface RecordedCall {
  method: string;
  path: string;
  headers: IncomingMessage['headers'];
  body: unknown;
}

export interface FakeAiPlatform {
  url: string;
  calls: RecordedCall[];
  close(): Promise<void>;
}

const AGENT_ID = 'agent-chat-001';

export async function startFakeAiPlatform(port = 0): Promise<FakeAiPlatform> {
  const calls: RecordedCall[] = [];
  const server: Server = createServer(async (req, res) => {
    const chunks: Buffer[] = [];
    for await (const c of req) chunks.push(c as Buffer);
    const raw = Buffer.concat(chunks).toString('utf8');
    let body: unknown = raw;
    try { body = raw ? JSON.parse(raw) : null; } catch { /* keep text */ }
    const url = new URL(req.url ?? '/', 'http://x');
    calls.push({ method: req.method ?? '', path: url.pathname + url.search, headers: req.headers, body });
    try {
      await route(req.method ?? '', url, req.headers, body, res);
    } catch (e) {
      send(res, 500, { message: (e as Error).message });
    }
  });
  await new Promise<void>((r) => server.listen(port, '127.0.0.1', r));
  const { port: actual } = server.address() as AddressInfo;
  return { url: `http://127.0.0.1:${actual}`, calls, close: () => new Promise((r) => server.close(() => r())) };
}

async function route(method: string, url: URL, headers: IncomingMessage['headers'], body: unknown, res: ServerResponse): Promise<void> {
  // ── Agent fabric: POST /fabric/agent/v1/query ──
  if (method === 'POST' && url.pathname === '/fabric/agent/v1/query') {
    const provider = String(headers['service-provider'] ?? '');
    if (!['azure', 'bedrock', 'gcp', 'ai-gateway'].includes(provider)) return send(res, 422, { message: `Unsupported provider: ${provider}` });
    const b = body as Record<string, unknown>;
    for (const f of ['prompt', 'user', 'use_case', 'model']) if (!b?.[f]) return send(res, 422, { message: `Field required: ${f}` });
    if (provider === 'azure') for (const f of ['llm_deployment_name', 'azure_endpoint', 'llm_api_version']) if (!b[f]) return send(res, 422, { message: `Field required: ${f}` });
    if (b['rag_enable']) return ragAnswer(provider, b, res);
    const turns = JSON.parse(String(b['prompt'])) as { role: string; content: string }[];
    if (!Array.isArray(turns) || turns[0]?.role !== 'system') return send(res, 422, { message: 'prompt must be a JSON message array starting with system' });
    // LangChain reads single braces in system text as template variables (the fabric doesn't escape system messages).
    if (/(^|[^{])\{[^{]/.test(turns[0].content.replace(/\{\{|\}\}/g, ''))) return send(res, 500, { message: 'Process Query execution endpoint error - missing variables in prompt template' });
    const last = turns[turns.length - 1]?.content ?? '';
    const system = turns[0].content;
    if (system.includes('OUTPUT FORMAT: document')) return send(res, 200, { answer: standInDocument(system, last), context: [], execution_id: b['execution_id'] });
    if (system.includes('REWRITE')) return send(res, 200, { answer: `“[stand-in AI] Refined: ${last.trim()} Include the audience, the outcome and constraints.”`, context: [], execution_id: b['execution_id'] });
    if (/please fail/i.test(last)) return send(res, 500, { message: 'Process Query execution endpoint error - stand-in failure' });
    if (/please stall/i.test(last)) await new Promise((r) => setTimeout(r, 3000));
    const project = /Project: (.+?) \(status/.exec(turns[0].content)?.[1];
    return send(res, 200, {
      input: b['prompt'],
      answer: `[stand-in AI] You asked: “${last.slice(0, 120)}”.${project ? ` I can see the project **${project}**` : ''} (${turns.length - 2} earlier turns, provider ${provider}, model ${String(b['model'])}).`,
      context: [],
      execution_id: b['execution_id'] ?? 'generated-by-fabric',
      timestamp: new Date().toISOString()
    });
  }

  // ── Agent service: GET /agents/{name} (AgentIdRegistry) ──
  if (method === 'GET' && url.pathname.startsWith('/agents/') && url.pathname !== '/agents/execute') {
    const name = decodeURIComponent(url.pathname.slice('/agents/'.length));
    if (name === 'Missing Agent') return send(res, 200, { data: {} });
    return send(res, 200, { data: { agentDetailResponse: { id: AGENT_ID, name } } });
  }
  // ── Agent service: GET /agents/execute?agentId= (agent config for the Python runtime) ──
  if (method === 'GET' && url.pathname === '/agents/execute') {
    return send(res, 200, { agentDetail: { id: url.searchParams.get('agentId'), model: 'stand-in', prompt: 'stand-in agent config' } });
  }
  // ── Agent service: POST /agents/execute (Java runtime) and POST /agent/v2/run (Python runtime) ──
  if (method === 'POST' && (url.pathname === '/agents/execute' || url.pathname === '/agent/v2/run')) {
    const b = body as Record<string, unknown>;
    if (b?.['agentId'] !== AGENT_ID) return send(res, 400, { message: 'Unknown agentId' });
    if (url.pathname === '/agent/v2/run' && !b['agent']) return send(res, 400, { message: 'agent config required' });
    const inputs = (b['userInputs'] ?? {}) as Record<string, string>;
    const text = Object.values(inputs)[0] ?? '';
    if (/please fail/i.test(text)) return send(res, 200, { status: 'INTERNAL_SERVER_ERROR', data: { message: 'stand-in agent failure' } });
    const answer = `[stand-in AI] Agent ${String(b['agentId'])} read ${text.length} characters of conversation.`;
    return url.pathname === '/agent/v2/run'
      ? send(res, 200, { agent: { output: answer } })
      : send(res, 200, { status: 'OK', data: { agentResponse: { agent: { output: JSON.stringify({ answer }) } } } });
  }

  send(res, 404, { message: `No route: ${method} ${url.pathname}` });
}

/** A canned document with the requested sections; "use markdown" in the request returns markdown headings instead. */
function standInDocument(system: string, user: string): string {
  const sections = (/Sections, in this order: (.+)\./.exec(system)?.[1] ?? '📄 DRAFT').split(' | ');
  const revising = user.startsWith('Change requested:');
  const ask = user.replace(/^(Request|Change requested): /, '').split('\n')[0].slice(0, 80);
  if (/use markdown/i.test(user)) return sections.map((h) => `## ${h.replace(/^\S+\s+/, '')}\n- [stand-in AI] point about ${ask}`).join('\n\n');
  const rule = '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━';
  return sections.map((h, i) => `${rule}\n${h}\n${rule}\n[stand-in AI] ${revising ? 'Revised' : 'Drafted'} for “${ask}”.\n  • Point ${i + 1}`).join('\n\n');
}

/** A tiny indexed corpus, per collection, for the retrieval stand-in. */
export const STAND_IN_CORPUS: Record<string, { page_content: string; metadata: Record<string, unknown> }[]> = {
  'loyalty-docs': [
    { page_content: 'Points expire 12 months after the last purchase. Members get a reminder 30 days before.', metadata: { title: 'Loyalty programme rules', source: 'confluence/LOY/rules' } },
    { page_content: 'Redemption at checkout converts 100 points to 1 EUR, capped at 50% of the basket.', metadata: { file_name: 'redemption-policy.pdf' } },
    { page_content: 'Fraud: points are clawed back when an order is refunded within 30 days.', metadata: { source: 'jira/LOY-42' } }
  ],
  'general-docs': [{ page_content: 'Product Studio drafts PRDs, epics and roadmaps from chat.', metadata: { title: 'About Product Studio' } }]
};

/** Mirrors rag_service._process_with_rag: validates the RAG request, searches with `prompt`, answers from the hits. */
function ragAnswer(provider: string, b: Record<string, unknown>, res: ServerResponse): void {
  if (!['HYBRID', 'STRICT'].includes(String(b['rag_mode']))) return send(res, 422, { message: 'rag_mode is required when rag_enable is True' });
  const cc = b['collection_config'] as Record<string, unknown>[] | undefined;
  if (!Array.isArray(cc) || !cc.length) return send(res, 422, { message: 'collection_config is required when RAG is enabled' });
  const need = provider === 'azure'
    ? ['index_collection', 'embedding_model', 'embedding_deployment_name', 'embedding_api_version', 'embedding_azure_endpoint']
    : ['index_collection', 'embedding_model', 'embedding_deployment_name'];
  for (const c of cc) for (const f of need) if (!c[f]) return send(res, 422, { message: `collection_config: field required: ${f}` });
  const store = String(b['vectorstore_type'] ?? 'chroma');
  if (!b[store === 'qdrant' ? 'qdrant_end_point' : 'chroma_end_point']) return send(res, 422, { message: `${store} endpoint required` });
  const query = String(b['prompt']);
  if (query.trim().startsWith('[')) return send(res, 422, { message: 'stand-in: retrieval would search the raw JSON conversation; send the question as plain text' });
  const words = query.toLowerCase().match(/[a-z]{4,}/g) ?? [];
  const k = Number(b['context_record_number'] ?? 5);
  const hits = cc
    .flatMap((c) => STAND_IN_CORPUS[String(c['index_collection'])] ?? [])
    .map((d) => ({ d, score: words.filter((w) => d.page_content.toLowerCase().includes(w)).length }))
    .filter((h) => h.score > 0)
    .sort((x, y) => y.score - x.score)
    .slice(0, k)
    .map((h) => h.d);
  const answer = hits.length
    ? `[stand-in AI] From ${hits.length} document(s): ${hits[0].page_content}`
    : b['rag_mode'] === 'STRICT' ? 'I cannot answer based on the information provided.' : '[stand-in AI] No matching documents; answering from general knowledge.';
  send(res, 200, { input: query, answer, context: hits, execution_id: b['execution_id'], timestamp: new Date().toISOString() });
}

function send(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}
