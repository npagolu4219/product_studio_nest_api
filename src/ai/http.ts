import { AiServiceError } from './ai.types';

/**
 * fetch with a timeout and errors people can act on. Never puts tokens or keys in error messages.
 */
export async function requestJson(url: string, init: RequestInit & { timeoutMs: number; service: string }): Promise<unknown> {
  const { timeoutMs, service, ...rest } = init;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let res: Response;
  try {
    res = await fetch(url, { ...rest, signal: controller.signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw new AiServiceError(`${service} took longer than ${Math.round(timeoutMs / 1000)}s to answer.`, 'timeout');
    throw new AiServiceError(`Can’t reach ${service}.`, 'unavailable');
  } finally {
    clearTimeout(timer);
  }
  const text = await res.text();
  let body: unknown = text;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    /* keep text */
  }
  if (!res.ok) {
    const detail = typeof body === 'object' && body ? ((body as Record<string, unknown>)['message'] ?? (body as Record<string, unknown>)['detail']) : undefined;
    const hint = res.status === 401 || res.status === 403 ? ' Check AAVA_AUTH_TOKEN or sign in again.' : '';
    throw new AiServiceError(`${service} answered ${res.status}${typeof detail === 'string' ? `: ${detail.slice(0, 200)}` : ''}.${hint}`, 'rejected');
  }
  return body;
}

export const joinUrl = (base: string, path: string) => `${base.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
