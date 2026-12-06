# AI integration

How Product Studio chat gets answers from the AAVA AI platform, and how to switch it on.

## What the AAVA services provide

| Service | What it is | Used here? |
|---|---|---|
| **aava-core-platform-agent-fabric-service** (Python, FastAPI) | One endpoint, `POST /fabric/agent/v1/query`: a model call with optional retrieval (RAG over Chroma or Qdrant, hybrid or strict), NeMo guardrails, reranking and Langfuse tracing. Provider chosen per request: Azure OpenAI, Bedrock, Vertex (GCP) or the AI gateway. Not a multi-step, tool-using agent: one request, one answer. | **Yes**: `AI_PROVIDER=fabric` |
| **AAVA agent service** (called by aava-prodstudio-java-api-service) | Named agents ("Product Studio PS PRD Generator", "PRD Global Refine Agent"…) configured on the platform. Looked up by name, run with `POST /agents/execute` (Java runtime) or `POST /agent/v2/run` (Python runtime). This is how the Java service drafts PRDs, epics, scope and the rest. | **Yes**: `AI_PROVIDER=agent` |
| **aava-core-contextualization-service** (CodeIndex) | Ingests Figma design systems and code (tokens, components, layout rules) and retrieves them for UI code generation; also code search with LLM synthesis. | No: it serves design and code, not product-management chat |

## What's integrated

**Chat-mode replies** and **questions asked during guided setup** in the Angular app are answered by the
configured service through this API:

```
Angular chat ──POST /api/studio/ai/chat──▶ NestJS ──▶ agent fabric /query   (AI_PROVIDER=fabric)
   (prompt, recent history,               │          or named platform agent (AI_PROVIDER=agent)
    context titles)                       │
                                          └─ adds the project's facts from the database: name, description,
                                             guided-mode brief, lifecycle phase and metrics, people, tools
```

- System text is brace-escaped before sending: the fabric's LangChain templates don't escape system messages, so a
  `{` in a project description would otherwise break the request.
- The system prompt is built on the server from the database, so answers use what the workspace knows and only
  people with access to the project can ask about it (others get 404 and the AI is never called).
- The caller's own `Authorization` header is passed on to the AAVA service, as the Java service does. In dev, where
  the app has no AAVA token, `AAVA_AUTH_TOKEN` is used instead.
- Each call is recorded in `studio.audit_events` (`ai.chat` / `ai.chat.failed`) with provider, model, execution id,
  timing and sizes. **Never the prompt or the answer.**
- Failures are shown in the chat as a reply that says what went wrong (502 from the service, 504 on timeout).
  Nothing is faked.
- With `AI_PROVIDER=off` (the default), the app keeps its built-in replies.

**Document drafts and revisions** (`POST /api/studio/ai/draft`): when the app drafts a PRD, epic, roadmap or any
other document type, the content is written by the AI in the canvas format (rule lines, emoji headings, tagged items),
grounded in the project; a follow-up sends the current version to revise. `ai-documents.ts` holds each type's
section outline and repairs output that drifts (markdown headings, code fences, missing rules). Drafts don't use
retrieval, because the fabric's retrieval mode sends only the question and would drop the format instructions.
If the AI fails, the draft falls back to the built-in template and the reply says why.

**Refine** (`POST /api/studio/ai/refine`): the prompt bar's Refine button rewrites the prompt with the AI.

**In the app:** the prompt bar shows the model answering; Context → **Document search** shows and edits the
project's retrieval collections (when retrieval is on).

**Not yet:** the Java service's own document agents (PRD generator etc., via `AI_PROVIDER=agent`) aren't used for
drafts; the fabric drafts them from the outlines here. The platform-agent client
here is the piece that will run the Java service's document agents (same names, same calls) once drafts move to
the server.

## Retrieval (RAG)

With `AGENT_FABRIC_RAG_ENABLED=true`, chat answers come from the agent fabric's retrieval pipeline
(`rag_service._process_with_rag`): it embeds the question, searches the configured Chroma or Qdrant collections
(similarity search, parent-document or multi-vector retrieval, picked per collection from how it was indexed), and
answers with its HYBRID (documents plus model knowledge) or STRICT (documents only) context prompt. The documents
it used come back and are shown under the answer, with "searched &lt;collections&gt;" next to the model name.

- **Which collections:** a project's own `ragCollections` (set with `PATCH /api/studio/projects/:id`, stored in
  `studio.projects.rag_collections`), else the server default `AGENT_FABRIC_RAG_COLLECTIONS`. No collections means
  a normal answer without retrieval.
- **The embedding model must be the one the collections were indexed with.** The fabric embeds the question with
  `AGENT_FABRIC_EMBEDDING_MODEL`; a different model makes search return nonsense without any error.
- **Trade-off:** the fabric searches with the request's whole `prompt` (retrievers.py, document_utils.py), so a
  retrieval request sends the user's question on its own. In this mode the answer doesn't see the project facts,
  the formatting instructions or the earlier turns. Changing that needs the fabric to accept a separate search
  query (for example a `retrieval_query` field on `BaseRAGRequest`); this client would then send both.
- **Not used:** the fabric's request model accepts `reranker` and `llm_lingua`, but the service doesn't act on them,
  and its multi-query retrieval strategy is never selected, so this client doesn't send them.

## Settings

Names follow the Java service and the agent fabric service. All are validated at startup; a missing required
value stops the API with a message naming it.

| Setting | Default | Notes |
|---|---|---|
| `AI_PROVIDER` | `off` | `off`, `fabric` or `agent` |
| `AAVA_AUTH_TOKEN` | – | **Secret.** Authorization for AAVA services when the caller has none (dev). Put it in `.env` only. |
| `AAVA_REALM_ID` | `1` | Sent as `X-Realm-Id` |
| `AI_TIMEOUT_MS` | `60000` | Per AI call |
| **Agent fabric** | | |
| `AGENT_FABRIC_BASE_URL` | – | Required for `fabric`. The service's routes live under `/fabric/agent/v1` |
| `AGENT_FABRIC_SERVICE_PROVIDER` | `ai-gateway` | `ai-gateway` (no model credentials here) or `azure` |
| `AGENT_FABRIC_MODEL` | – | Required for `fabric` |
| `AGENT_FABRIC_USE_CASE` | `product-studio-chat` | Reported to the fabric for tracking |
| `AGENT_FABRIC_TEMPERATURE` / `AGENT_FABRIC_MAX_TOKENS` | `0.3` / `1500` | |
| `AGENT_FABRIC_GUARDRAILS` | `false` | Turns on NeMo guardrails (also needs `ENABLE_GUARDRAIL` on the fabric) |
| `AZURE_OPENAI_ENDPOINT`, `AZURE_OPENAI_DEPLOYMENT`, `AZURE_OPENAI_API_VERSION`, `AZURE_OPENAI_API_KEY` | – | Only for `azure`. Leave the key empty for passwordless (`AAVA_CLOUD_AUTH_TYPE` on the fabric) |
| **Retrieval** | | |
| `AGENT_FABRIC_RAG_ENABLED` | `false` | Turns retrieval on for `fabric` |
| `AGENT_FABRIC_RAG_MODE` | `HYBRID` | `HYBRID` or `STRICT` |
| `AGENT_FABRIC_RAG_TOP_K` | `5` | Documents per answer (`context_record_number`, 1–20) |
| `AGENT_FABRIC_VECTORSTORE` | `chroma` | `chroma` or `qdrant` |
| `AGENT_FABRIC_VECTORSTORE_HOST` / `_PORT` | – | Required with retrieval. As reachable **from the agent fabric service** |
| `AGENT_FABRIC_RAG_COLLECTIONS` | – | Default collections, comma-separated |
| `AGENT_FABRIC_EMBEDDING_MODEL` / `_DEPLOYMENT` | – | Required with retrieval; must match how the collections were indexed |
| `AZURE_OPENAI_EMBEDDING_ENDPOINT`, `_API_VERSION`, `_API_KEY` | – | Azure only; endpoint defaults to `AZURE_OPENAI_ENDPOINT`; empty key = passwordless |
| **Platform agents** (same as the Java service) | | |
| `AGENT_SVC_BASE_URL` | – | Required for `agent` (Java: `aava.api.agent.base.url`) |
| `PLATFORM_AGENT_SVC_BASE_URL` | – | Python runtime base (Java: `aava.platform.agent.base.url`) |
| `USE_PYTHON_SERVICE` | `false` | Java: `aava.usePythonService` |
| `AGENT_EXECUTE_ENDPOINT` / `AGENT_EXECUTE_ENDPOINT_PYTHON` | `/agents/execute` / `/agent/v2/run` | As in the Java service |
| `CHAT_AGENT_NAME` | – | Required for `agent`. The Java service has no chat agent, so one must be created on the platform |
| `CHAT_AGENT_INPUT_KEY` | `user_input` | The agent's input variable that receives the conversation |

### Switching it on (fabric through the AI gateway)

```bash
# .env
AI_PROVIDER=fabric
AGENT_FABRIC_BASE_URL=https://<agent-fabric-host>
AGENT_FABRIC_SERVICE_PROVIDER=ai-gateway
AGENT_FABRIC_MODEL=<model name configured on the gateway>
AAVA_AUTH_TOKEN=Bearer <a valid AAVA JWT>     # dev only; secret
```

Restart the API. `GET /api/studio/ai/status` should then say `{"enabled":true,"provider":"fabric",…}` and chat
answers show the model name next to "Product Studio AI".

## Requests as sent

**Agent fabric** (`POST {AGENT_FABRIC_BASE_URL}/fabric/agent/v1/query`, headers `service-provider`,
`Authorization`, `X-Realm-Id`):

```json
{
  "prompt": "[{\"role\":\"system\",\"content\":\"You are Product Studio AI… Project: …\"},{\"role\":\"user\",\"content\":\"…\"},{\"role\":\"assistant\",\"content\":\"…\"},{\"role\":\"user\",\"content\":\"<new message>\"}]",
  "user": "<caller email>", "use_case": "product-studio-chat", "execution_id": "<uuid>",
  "model": "<AGENT_FABRIC_MODEL>", "llm_temperature": 0.3, "max_tokens": 1500, "nemo_guardrails": false,
  "gatewayEnable": true
}
```

The fabric's MessageFormatter turns a JSON-array `prompt` into system / human / ai messages. The answer is
`RAGResponse.answer`; retrieved documents (`context`) are returned as sources.

**Platform agent** (as the Java service's AgentIdRegistry and WebClientUtil):

1. `GET {AGENT_SVC_BASE_URL}/agents/{CHAT_AGENT_NAME}` → `data.agentDetailResponse.id` (cached 30 min)
2. `POST {AGENT_SVC_BASE_URL}/agents/execute` with
   `{ pipeLineId: null, executionId, user, agentId, userInputs: { user_input: "<system prompt + transcript>" } }`;
   Python runtime: first `GET /agents/execute?agentId=…` for the agent config, then
   `POST {PLATFORM_AGENT_SVC_BASE_URL}/agent/v2/run` with it as `agent`
3. Answer: `agent.output` under `data.agentResponse` or at the top level, text or JSON with `answer`;
   `status: INTERNAL_SERVER_ERROR` carries `data.message` (Util.mapToPrdGenerationResponse)

## Testing without the platform

`test/support/fake-ai-platform.ts` is a **stand-in** that implements both contracts and validates requests the
way the real services do. It is not an AI: every answer starts with `[stand-in AI]`.

```bash
npm run test:e2e                 # includes test/ai.e2e-spec.ts and test/ai-rag.e2e-spec.ts against the stand-in
npm run ai:stand-in              # run it on :8099 for UI work, then:
AI_PROVIDER=fabric AGENT_FABRIC_BASE_URL=http://127.0.0.1:8099 AGENT_FABRIC_MODEL=stand-in npm run start:dev
```

**Not verified against the real platform:** no AAVA service URL or token was available on this machine (the Java
repo's local settings had been removed). The contracts above come from the services' code; the first real call
should be checked with `GET /api/studio/ai/status` and one chat message.
