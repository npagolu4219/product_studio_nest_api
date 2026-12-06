import type { Env } from '../config/env';
import { AiServiceError, type AiProvider, type ChatTurn, type ProviderAnswer, type ProviderRequest, type ProviderSource } from './ai.types';
import { joinUrl, requestJson } from './http';

const SERVICE = 'The agent fabric service';

/**
 * aava-core-platform-agent-fabric-service: POST {base}/fabric/agent/v1/query (routes.py → RAGService.process_query).
 *
 * Without retrieval, `prompt` is the conversation as a JSON array of {role, content}, which MessageFormatter turns
 * into system / human / ai messages.
 *
 * With retrieval (rag_service._process_with_rag), the service embeds `prompt` and searches the collections with it
 * (retrievers.py: similarity search, parent-document or multi-vector, chosen by each collection's schema), then
 * answers with the HYBRID or STRICT context prompt. Because the search text is the whole `prompt`, a retrieval
 * request sends the user's question on its own: a JSON conversation would be searched as one long string.
 * The trade-off: no history or system instructions in retrieval mode (see docs/AI_INTEGRATION.md).
 */
export class FabricProvider implements AiProvider {
  readonly name = 'fabric' as const;
  readonly model: string;

  constructor(private readonly env: Env) {
    this.model = env.AGENT_FABRIC_MODEL!;
  }

  /** Retrieval is configured and these collections can be searched. */
  canRetrieve(collections: string[]): boolean {
    return this.env.AGENT_FABRIC_RAG_ENABLED && collections.length > 0;
  }

  async complete(req: ProviderRequest): Promise<ProviderAnswer> {
    const e = this.env;
    const provider = e.AGENT_FABRIC_SERVICE_PROVIDER;
    const rag = this.canRetrieve(req.collections);

    const common = {
      prompt: rag ? req.question : JSON.stringify(escapeSystemBraces(req.messages)),
      user: req.userEmail,
      use_case: e.AGENT_FABRIC_USE_CASE,
      execution_id: req.executionId,
      model: this.model,
      llm_temperature: e.AGENT_FABRIC_TEMPERATURE,
      max_tokens: e.AGENT_FABRIC_MAX_TOKENS,
      nemo_guardrails: e.AGENT_FABRIC_GUARDRAILS,
      ...(rag ? this.retrievalFields(req.collections) : { rag_enable: false })
    };
    const body =
      provider === 'azure'
        ? {
            ...common,
            llm_deployment_name: e.AZURE_OPENAI_DEPLOYMENT,
            azure_endpoint: e.AZURE_OPENAI_ENDPOINT,
            llm_api_version: e.AZURE_OPENAI_API_VERSION,
            ...(e.AZURE_OPENAI_API_KEY ? { api_key: e.AZURE_OPENAI_API_KEY } : {}) // omitted = passwordless
          }
        : { ...common, gatewayEnable: true };

    const res = (await requestJson(joinUrl(e.AGENT_FABRIC_BASE_URL!, '/fabric/agent/v1/query'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'service-provider': provider,
        'X-Realm-Id': e.AAVA_REALM_ID,
        ...(req.authorization ? { Authorization: req.authorization } : {})
      },
      body: JSON.stringify(body),
      timeoutMs: e.AI_TIMEOUT_MS,
      service: SERVICE
    })) as { answer?: unknown; execution_id?: unknown; context?: { page_content?: string; metadata?: Record<string, unknown> }[] } | null;

    if (!res || typeof res.answer !== 'string' || !res.answer.trim()) throw new AiServiceError(`${SERVICE} returned no answer.`, 'bad-response');
    return {
      answer: res.answer.trim(),
      executionId: typeof res.execution_id === 'string' ? res.execution_id : req.executionId,
      sources: (res.context ?? []).slice(0, 8).map((d, i) => toSource(d, i)),
      retrieval: rag ? { used: true, collections: req.collections, mode: e.AGENT_FABRIC_RAG_MODE } : { used: false, collections: [], mode: null }
    };
  }

  /** The RAG fields of BaseRAGRequest and the provider's collection config (RequestModel.py). */
  private retrievalFields(collections: string[]): Record<string, unknown> {
    const e = this.env;
    const store =
      e.AGENT_FABRIC_VECTORSTORE === 'qdrant'
        ? { vectorstore_type: 'qdrant', qdrant_end_point: e.AGENT_FABRIC_VECTORSTORE_HOST, qdrant_port: e.AGENT_FABRIC_VECTORSTORE_PORT ?? null }
        : { vectorstore_type: 'chroma', chroma_end_point: e.AGENT_FABRIC_VECTORSTORE_HOST, chroma_port: e.AGENT_FABRIC_VECTORSTORE_PORT ?? null };
    const collection_config = collections.map((index_collection) =>
      e.AGENT_FABRIC_SERVICE_PROVIDER === 'azure'
        ? {
            index_collection,
            embedding_model: e.AGENT_FABRIC_EMBEDDING_MODEL,
            embedding_deployment_name: e.AGENT_FABRIC_EMBEDDING_DEPLOYMENT,
            embedding_api_version: e.AZURE_OPENAI_EMBEDDING_API_VERSION,
            embedding_azure_endpoint: e.AZURE_OPENAI_EMBEDDING_ENDPOINT ?? e.AZURE_OPENAI_ENDPOINT,
            ...(e.AZURE_OPENAI_EMBEDDING_API_KEY ? { embedding_access_key: e.AZURE_OPENAI_EMBEDDING_API_KEY } : {})
          }
        : { index_collection, embedding_model: e.AGENT_FABRIC_EMBEDDING_MODEL, embedding_deployment_name: e.AGENT_FABRIC_EMBEDDING_DEPLOYMENT }
    );
    return { rag_enable: true, rag_mode: e.AGENT_FABRIC_RAG_MODE, context_record_number: e.AGENT_FABRIC_RAG_TOP_K, ...store, collection_config };
  }
}

/**
 * The fabric builds a LangChain prompt template from the messages and escapes braces only in human/ai messages
 * (MessageFormatter._escape_curly_braces), so a "{" in our system text would be read as a template variable and
 * fail the request. Doubled braces render as single ones.
 */
export function escapeSystemBraces(messages: ChatTurn[]): ChatTurn[] {
  return messages.map((m) => (m.role === 'system' ? { ...m, content: m.content.replace(/\{/g, '{{').replace(/\}/g, '}}') } : m));
}

/**
 * A retrieved document as a source. Metadata differs by indexing strategy: parent-document chunks carry the parent's
 * metadata; multi-vector chunks put the matched chunk text in "source". Prefer real names over text.
 */
export function toSource(d: { page_content?: string; metadata?: Record<string, unknown> }, i: number): ProviderSource {
  const m = d.metadata ?? {};
  const named = ['title', 'file_name', 'filename', 'document_name', 'name'].map((k) => m[k]).find((v) => typeof v === 'string' && v.trim());
  const source = typeof m['source'] === 'string' && m['source'].length <= 200 && !/\s{2,}|\n/.test(m['source']) ? m['source'] : undefined;
  const title = String(named ?? source ?? `Document ${i + 1}`).replace(/^.*[\\/](?=[^\\/]+$)/, '').slice(0, 80);
  return { title, snippet: String(d.page_content ?? '').replace(/\s+/g, ' ').trim().slice(0, 280) };
}
