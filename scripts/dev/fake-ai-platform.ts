/**
 * Runs the stand-in AI platform (test/support/fake-ai-platform.ts) for local UI work without platform access:
 *   npm run ai:stand-in        → http://127.0.0.1:8099
 * Then in .env: AI_PROVIDER=fabric, AGENT_FABRIC_BASE_URL=http://127.0.0.1:8099, AGENT_FABRIC_MODEL=stand-in
 * Its answers are canned and labelled "[stand-in AI]".
 */
import { startFakeAiPlatform } from '../../test/support/fake-ai-platform';

void startFakeAiPlatform(Number(process.env.PORT ?? 8099)).then((p) => {
  console.log(`Stand-in AI platform on ${p.url} (canned answers, not an AI). Ctrl+C to stop.`);
});
