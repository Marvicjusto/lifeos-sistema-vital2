/**
 * claudeService.ts — LifeOS Claude AI Integration
 * Servicio core para llamar a Claude Haiku desde el browser.
 * Usa anthropic-dangerous-direct-browser-access: true (sin backend necesario).
 */

const CLAUDE_MODEL = 'claude-haiku-4-5-20251001';
const CLAUDE_API_URL = 'https://api.anthropic.com/v1/messages';
const LS_KEY = 'CLAUDE_API_KEY';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface ClaudeRequestOptions {
  systemPrompt: string;
  userMessage: string;
  maxTokens?: number;
}

export const getClaudeApiKey = (): string => {
  const stored = localStorage.getItem(LS_KEY);
  if (stored && stored.trim()) return stored.trim();
  const envKey = (process.env.CLAUDE_API_KEY || '').trim();
  return envKey === 'PLACEHOLDER_API_KEY' ? '' : envKey;
};

export const setClaudeApiKey = (key: string): void => {
  localStorage.setItem(LS_KEY, key.trim());
};

export const clearClaudeApiKey = (): void => {
  localStorage.removeItem(LS_KEY);
};

export const isClaudeConfigured = (): boolean => {
  return getClaudeApiKey().length > 0;
};

const buildHeaders = (apiKey: string) => ({
  'Content-Type': 'application/json',
  'x-api-key': apiKey,
  'anthropic-version': '2023-06-01',
  'anthropic-dangerous-direct-browser-access': 'true',
});

/**
 * Llamada simple: system prompt + un mensaje de usuario → texto de respuesta.
 */
export const callClaude = async (options: ClaudeRequestOptions): Promise<string> => {
  const apiKey = getClaudeApiKey();
  if (!apiKey) throw new Error('Claude API key no configurada.');

  const { systemPrompt, userMessage, maxTokens = 1024 } = options;

  const response = await fetch(CLAUDE_API_URL, {
    method: 'POST',
    headers: buildHeaders(apiKey),
    body: JSON.stringify({
      model: CLAUDE_MODEL,
      max_tokens: maxTokens,
      system: systemPrompt,
      messages: [{ role: 'user', content: userMessage }],
    }),
  });

  if (!response.ok) {
    const err = await response.text().catch(() => response.statusText);
    throw new Error(`Claude API error ${response.status}: ${err}`);
  }

  const data = await response.json();
  const text = data?.content?.[0]?.text;
  if (!text) throw new Error('Respuesta vacía de Claude.');
  return text;
};

/**
 * Llamada estructurada: igual que callClaude pero parsea la respuesta como JSON.
 * Elimina markdown code fences si están presentes.
 */
export const callClaudeJSON = async <T>(options: ClaudeRequestOptions): Promise<T> => {
  const jsonSystemPrompt = `${options.systemPrompt}\n\nIMPORTANTE: Responde ÚNICAMENTE con JSON válido. Sin explicaciones, sin markdown, sin texto adicional. Solo el objeto JSON.`;
  const text = await callClaude({ ...options, systemPrompt: jsonSystemPrompt });
  const cleaned = text.replace(/^```(?:json)?\n?/i, '').replace(/\n?```$/i, '').trim();
  return JSON.parse(cleaned) as T;
};

/**
 * Chat multi-turn: envía un array de mensajes + system prompt → respuesta del asistente.
 */
export const callClaudeChat = async (
  messages: ChatMessage[],
  systemPrompt: string,
  maxTokens = 1024
): Promise<string> => {
  const apiKey = getClaudeApiKey();
  if (!apiKey) throw new Error('Claude API key no configurada.');

  const response = await fetch(CLAUDE_API_URL, {
    method: 'POST',
    headers: buildHeaders(apiKey),
    body: JSON.stringify({
      model: CLAUDE_MODEL,
      max_tokens: maxTokens,
      system: systemPrompt,
      messages,
    }),
  });

  if (!response.ok) {
    const err = await response.text().catch(() => response.statusText);
    throw new Error(`Claude API error ${response.status}: ${err}`);
  }

  const data = await response.json();
  const text = data?.content?.[0]?.text;
  if (!text) throw new Error('Respuesta vacía de Claude.');
  return text;
};
