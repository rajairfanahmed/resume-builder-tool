/**
 * AI Client — minimal OpenAI-compatible chat-completions client with
 * Server-Sent-Events streaming.
 *
 * Works with any provider that implements the OpenAI Chat Completions
 * shape at {baseUrl}/chat/completions:
 *   - OpenAI
 *   - Groq
 *   - OpenRouter
 *   - Together / Anyscale / Fireworks
 *   - Ollama (local)
 *
 * We DO NOT depend on the `openai` npm package — fetch is enough and keeps
 * the bundle small. ~80 lines, no dependencies.
 *
 * Public API:
 *   chatStream({ settings, messages, onToken, signal, temperature, maxTokens })
 *     → Promise<string>  // resolves with the full text once the stream ends
 */

import { loadAISettings } from './aiSettings';

const trimBase = (url) => (url || '').replace(/\/+$/, '');

export class AIError extends Error {
  constructor(message, { status, kind } = {}) {
    super(message);
    this.name = 'AIError';
    this.status = status;
    this.kind = kind;
  }
}

/* Try to extract the meaningful error sentence from a provider response.
   Most OpenAI-compatible APIs return { error: { message: "..." } }. */
function extractApiMessage(bodyText) {
  if (!bodyText) return '';
  try {
    const obj = JSON.parse(bodyText);
    return obj?.error?.message || obj?.message || obj?.error || '';
  } catch {
    return bodyText.slice(0, 240);
  }
}

/* Friendly error messages — but always include the real provider message so
   the user can tell whether it's the key, the model, or the quota. */
function describeError(status, bodyText) {
  const apiMsg = extractApiMessage(bodyText);
  const tail = apiMsg ? ` — ${truncate(apiMsg, 220)}` : '';

  if (status === 400) {
    return new AIError(`The provider rejected the request.${tail}`, { status, kind: 'bad-request' });
  }
  if (status === 401 || status === 403) {
    return new AIError(`Your API key was rejected.${tail || ' Check that you pasted the right key for the selected provider.'}`, { status, kind: 'auth' });
  }
  if (status === 429) {
    return new AIError(`Rate limit or quota exceeded. Wait a moment, or switch to a smaller model.${tail}`, { status, kind: 'rate-limit' });
  }
  if (status === 404) {
    return new AIError(`Model not found.${tail || ' Try \"gemini-2.0-flash\" or another model from the dropdown.'}`, { status, kind: 'model' });
  }
  if (status >= 500) {
    return new AIError(`The AI provider is having a problem (HTTP ${status}).${tail}`, { status, kind: 'server' });
  }
  return new AIError(`AI request failed (HTTP ${status}).${tail}`, { status, kind: 'unknown' });
}

const truncate = (s, n) => (!s ? '' : s.length <= n ? s : s.slice(0, n) + '…');

/**
 * Stream a chat completion. Calls `onToken` for each new piece of text and
 * returns the full assembled string when done.
 */
export async function chatStream({
  settings,
  messages,
  onToken,
  signal,
  temperature = 0.4,
  maxTokens = 600,
} = {}) {
  const cfg = settings || loadAISettings();
  if (!cfg.apiKey && cfg.baseUrl && !cfg.baseUrl.includes('localhost')) {
    throw new AIError('No API key set. Open AI settings to paste your key.', { kind: 'no-key' });
  }
  if (!cfg.model) {
    throw new AIError('No model selected. Open AI settings.', { kind: 'no-model' });
  }

  const url = `${trimBase(cfg.baseUrl)}/chat/completions`;

  let resp;
  try {
    resp = await fetch(url, {
      method: 'POST',
      signal,
      headers: {
        'Content-Type': 'application/json',
        ...(cfg.apiKey ? { Authorization: `Bearer ${cfg.apiKey}` } : {}),
      },
      body: JSON.stringify({
        model: cfg.model,
        messages,
        temperature,
        max_tokens: maxTokens,
        stream: true,
      }),
    });
  } catch (e) {
    if (e?.name === 'AbortError') throw e;
    throw new AIError(`Couldn't reach the AI provider. Check your network and the base URL. (${e.message || e})`, { kind: 'network' });
  }

  if (!resp.ok) {
    const text = await resp.text().catch(() => '');
    throw describeError(resp.status, text);
  }
  if (!resp.body) {
    throw new AIError('AI provider returned no body.', { kind: 'no-body' });
  }

  const reader = resp.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let full = '';

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    // SSE: lines start with "data: ", terminated by blank line.
    let nl;
    while ((nl = buffer.indexOf('\n')) !== -1) {
      const line = buffer.slice(0, nl).trim();
      buffer = buffer.slice(nl + 1);
      if (!line || !line.startsWith('data:')) continue;
      const payload = line.slice(5).trim();
      if (payload === '[DONE]') {
        return full;
      }
      try {
        const obj = JSON.parse(payload);
        const delta = obj.choices?.[0]?.delta?.content ?? obj.choices?.[0]?.message?.content;
        if (delta) {
          full += delta;
          onToken?.(delta, full);
        }
      } catch {
        /* tolerate occasional keep-alive comments */
      }
    }
  }
  return full;
}

/**
 * Non-streaming convenience: returns the full text once available.
 */
export async function chatComplete(opts) {
  return chatStream({ ...opts, onToken: undefined });
}
