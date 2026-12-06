/** A turn of the conversation, in the OpenAI-style shape the agent fabric accepts as a JSON prompt. */
export interface ChatTurn {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

/** What a provider gets: the full message list (system prompt first) plus who's asking. */
export interface ProviderRequest {
  messages: ChatTurn[];
  /** The user's message on its own (what retrieval searches with). */
  question: string;
  /** Vector-store collections to search; empty = no retrieval. */
  collections: string[];
  executionId: string;
  userEmail: string;
  /** Authorization to send to the AAVA service. */
  authorization?: string;
}

export interface ProviderSource {
  title: string;
  snippet: string;
}

export interface ProviderAnswer {
  answer: string;
  /** Execution id as recorded by the AI service (for tracing in its logs / Langfuse). */
  executionId: string;
  /** Retrieved documents, when the service ran retrieval (RAG). */
  sources: ProviderSource[];
  /** Whether retrieval ran, and over which collections. */
  retrieval: { used: boolean; collections: string[]; mode: 'HYBRID' | 'STRICT' | null };
}

/** A failure talking to the AI service, with a message fit to show people. */
export class AiServiceError extends Error {
  constructor(message: string, readonly kind: 'unavailable' | 'timeout' | 'rejected' | 'bad-response' | 'blocked') {
    super(message);
  }
}

export interface AiProvider {
  readonly name: 'fabric' | 'agent';
  readonly model: string | null;
  complete(req: ProviderRequest): Promise<ProviderAnswer>;
}
