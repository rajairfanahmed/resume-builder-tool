/**
 * AI Settings storage
 *
 * Kept separate from resume state (`resumeforge.v1`) so a user "Reset"
 * never wipes their API key. Lives at `resumeforge.ai.v1`.
 *
 * Shape:
 *   {
 *     apiKey:   string  – the user's OpenAI-compatible API key (BYOK)
 *     baseUrl:  string  – e.g. https://api.openai.com/v1
 *     model:    string  – e.g. gpt-4o-mini
 *     enabled:  boolean – user toggle; AI is only used when true & key present
 *   }
 *
 * Defaults can be overridden at build time via Vite env vars:
 *   VITE_AI_DEFAULT_BASE_URL
 *   VITE_AI_DEFAULT_MODEL
 *
 * SECURITY NOTE: the API key is stored in localStorage and the request is
 * fired straight from the browser. This is the standard BYOK pattern. We
 * warn the user in the UI.
 */

const STORAGE_KEY = 'resumeforge.ai.v1';

const DEFAULTS = {
  apiKey: '',
  baseUrl: import.meta.env.VITE_AI_DEFAULT_BASE_URL || 'https://generativelanguage.googleapis.com/v1beta/openai',
  model: import.meta.env.VITE_AI_DEFAULT_MODEL || 'gemini-2.0-flash',
  enabled: true,
};

export function loadAISettings() {
  if (typeof window === 'undefined') return { ...DEFAULTS };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULTS };
    const parsed = JSON.parse(raw);
    return { ...DEFAULTS, ...parsed };
  } catch {
    return { ...DEFAULTS };
  }
}

export function saveAISettings(settings) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    /* ignore quota errors */
  }
}

export function clearAISettings() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

/* Convenience: is AI ready to call? */
export function isAIReady(settings) {
  if (!settings) settings = loadAISettings();
  return !!(settings.enabled && settings.apiKey && settings.baseUrl && settings.model);
}

/* Quick presets the settings modal can show.
 *
 * Each preset points at an OpenAI-compatible endpoint. We use Google's
 * official OpenAI compatibility URL for Gemini, which means the same
 * client works for everyone.
 */
export const AI_PRESETS = [
  {
    id: 'gemini',
    label: 'Google Gemini (free)',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    models: ['gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-1.5-pro', 'gemini-1.5-flash-8b'],
    keyDocsUrl: 'https://aistudio.google.com/apikey',
    badge: 'Recommended',
    hint: 'Free tier from Google AI Studio. Use gemini-2.0-flash for best results.',
  },
  {
    id: 'groq',
    label: 'Groq (very fast)',
    baseUrl: 'https://api.groq.com/openai/v1',
    models: ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'mixtral-8x7b-32768'],
    keyDocsUrl: 'https://console.groq.com/keys',
    hint: 'Free tier, super fast inference. Great for bullet improvements.',
  },
  {
    id: 'openai',
    label: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    models: ['gpt-4o-mini', 'gpt-4o', 'gpt-4.1-mini'],
    keyDocsUrl: 'https://platform.openai.com/api-keys',
    hint: 'Pay-as-you-go. Best quality but costs cents per resume.',
  },
  {
    id: 'openrouter',
    label: 'OpenRouter (any model)',
    baseUrl: 'https://openrouter.ai/api/v1',
    models: ['google/gemini-2.0-flash-exp:free', 'meta-llama/llama-3.3-70b-instruct:free', 'openai/gpt-4o-mini'],
    keyDocsUrl: 'https://openrouter.ai/keys',
    hint: 'Aggregator with free models. One key, hundreds of providers.',
  },
  {
    id: 'ollama',
    label: 'Ollama (local, no key)',
    baseUrl: 'http://localhost:11434/v1',
    models: ['llama3.2', 'qwen2.5', 'mistral'],
    keyDocsUrl: 'https://ollama.com/download',
    hint: 'Runs entirely on your machine. 100% private, no key needed.',
  },
];
