import { z } from 'zod';

export const chatSchema = z.object({
  /** Project the chat belongs to (app id or uuid); its facts ground the answer. */
  projectId: z.string().trim().min(1).max(80).optional(),
  prompt: z.string().trim().min(1, 'Type a message').max(4000),
  /** Recent turns, oldest first. */
  history: z.array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().max(8000) })).max(30).default([]),
  /** Titles of context attached in the app (Product Memory items, Jira issues…). */
  contextNames: z.array(z.string().trim().min(1).max(200)).max(20).default([]),
  /** aside = a question asked during guided setup. */
  kind: z.enum(['chat', 'aside']).default('chat')
});
export type ChatInput = z.infer<typeof chatSchema>;

export interface ChatAnswerDto {
  answer: string;
  executionId: string;
  provider: 'fabric' | 'agent';
  model: string | null;
  sources: { title: string; snippet: string }[];
  /** Whether the answer came from retrieval over indexed documents, and which collections were searched. */
  retrieval: { used: boolean; collections: string[]; mode: 'HYBRID' | 'STRICT' | null };
}

export interface AiStatusDto {
  enabled: boolean;
  provider: 'off' | 'fabric' | 'agent';
  model: string | null;
  retrieval: { enabled: boolean; mode: 'HYBRID' | 'STRICT' | null; defaultCollections: string[] };
}

const ARTIFACT_TYPES = ['prd', 'epic', 'feature', 'story', 'acceptance-criteria', 'roadmap', 'market-research', 'competitive-analysis', 'goal', 'scope', 'brainstorm', 'ideation'] as const;

export const draftSchema = z.object({
  projectId: z.string().trim().min(1).max(80).optional(),
  /** Document type (the app's artifact type). */
  type: z.enum(ARTIFACT_TYPES),
  /** What to write, or the change to make (clarifying answers included). */
  request: z.string().trim().min(1, 'Say what the document should cover').max(6000),
  /** The current document, when revising. */
  current: z.string().max(60000).optional(),
  contextNames: z.array(z.string().trim().min(1).max(200)).max(20).default([])
});
export type DraftInput = z.infer<typeof draftSchema>;

export interface DraftDto {
  /** The document's sections in the canvas format (the app adds the title and Request lines). */
  body: string;
  executionId: string;
  provider: 'fabric' | 'agent';
  model: string | null;
}

export const refineSchema = z.object({
  projectId: z.string().trim().min(1).max(80).optional(),
  text: z.string().trim().min(1, 'Type a prompt to refine').max(4000),
  /** 'chat', or the document type the prompt is for. */
  target: z.union([z.literal('chat'), z.enum(ARTIFACT_TYPES)]).default('chat'),
  contextNames: z.array(z.string().trim().min(1).max(200)).max(20).default([])
});
export type RefineInput = z.infer<typeof refineSchema>;
