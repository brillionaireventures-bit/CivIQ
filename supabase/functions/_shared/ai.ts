// Shared AI helpers. Claude (Anthropic) is the main model for user-facing
// text; Gemini (Google, free tier) is the backup and does routine background
// work. Each provider is skipped when its key is not set.

import { getSecret } from "./env.ts";

const CLAUDE_MODEL = Deno.env.get("CLAUDE_MODEL") || "claude-haiku-5-5";
// Tried in order: a busy (503) or rate-limited (429) model falls through to the next.
const GEMINI_MODELS = (Deno.env.get("GEMINI_MODEL") || "gemini-flash-latest,gemini-flash-lite-latest")
  .split(",")
  .map((m) => m.trim())
  .filter(Boolean);

export type Provider = "claude" | "gemini";

export interface AIRequest {
  system: string;
  prompt: string;
  maxTokens?: number;
}

export interface AIResult {
  ok: boolean;
  text: string;
  provider?: Provider;
  /** HTTP status of the last failure, e.g. 429 when every provider was rate limited. */
  status?: number;
  error?: string;
}

export async function callClaude(req: AIRequest): Promise<AIResult> {
  const key = getSecret("ANTHROPIC_API_KEY");
  if (!key) return { ok: false, text: "", status: 500, error: "ANTHROPIC_API_KEY not configured" };
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: CLAUDE_MODEL,
        max_tokens: req.maxTokens ?? 1024,
        system: req.system,
        messages: [{ role: "user", content: req.prompt }],
      }),
    });
    if (!r.ok) {
      const body = await r.text();
      console.error("claude error", r.status, body.slice(0, 300));
      return { ok: false, text: "", status: r.status, error: `Claude ${r.status}` };
    }
    const data = await r.json();
    const text = (data.content ?? [])
      .filter((b: { type?: string }) => b.type === "text")
      .map((b: { text?: string }) => b.text ?? "")
      .join("");
    return { ok: true, text, provider: "claude" };
  } catch (e) {
    return { ok: false, text: "", status: 500, error: (e as Error).message };
  }
}

export interface GeminiRequest extends AIRequest {
  /** Let Gemini look things up on Google Search before answering. */
  search?: boolean;
  /** Ask for a JSON-only reply (not combined with search). */
  json?: boolean;
}

export async function callGemini(req: GeminiRequest): Promise<AIResult> {
  const key = getSecret("GEMINI_API_KEY");
  if (!key) return { ok: false, text: "", status: 500, error: "GEMINI_API_KEY not configured" };
  // Newer Gemini models "think" before answering, and those thinking tokens count
  // against maxOutputTokens. A cap sized for the answer alone cuts replies off
  // mid-sentence, so give Gemini a much larger budget than Claude gets.
  const generationConfig: Record<string, unknown> = {
    maxOutputTokens: Math.max((req.maxTokens ?? 1024) * 8, 16384),
  };
  if (req.json && !req.search) generationConfig.responseMimeType = "application/json";
  const body: Record<string, unknown> = {
    systemInstruction: { parts: [{ text: req.system }] },
    contents: [{ role: "user", parts: [{ text: req.prompt }] }],
    generationConfig,
  };
  if (req.search) body.tools = [{ google_search: {} }];
  let last: AIResult = { ok: false, text: "", status: 500, error: "no Gemini model configured" };
  for (const model of GEMINI_MODELS) {
    last = await geminiOnce(model, key, body);
    if (last.ok || ![429, 500, 503].includes(last.status ?? 0)) return last;
  }
  return last;
}

async function geminiOnce(model: string, key: string, body: Record<string, unknown>): Promise<AIResult> {
  try {
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify(body),
      },
    );
    if (!r.ok) {
      const errBody = await r.text();
      console.error("gemini error", model, r.status, errBody.slice(0, 300));
      return { ok: false, text: "", status: r.status, error: `Gemini ${r.status}` };
    }
    const data = await r.json();
    const cand = data.candidates?.[0];
    if (cand?.finishReason === "MAX_TOKENS") {
      // A cut-off answer is worse than none; treat it as "busy" so the next model is tried.
      console.error("gemini hit max tokens", model);
      return { ok: false, text: "", status: 503, error: `Gemini ${model} ran out of tokens` };
    }
    const text = (cand?.content?.parts ?? [])
      .filter((p: { thought?: boolean }) => !p.thought)
      .map((p: { text?: string }) => p.text ?? "")
      .join("");
    if (!text) return { ok: false, text: "", status: 502, error: "Gemini returned no text" };
    return { ok: true, text, provider: "gemini" };
  } catch (e) {
    return { ok: false, text: "", status: 500, error: (e as Error).message };
  }
}

/** Claude first; if it fails for any reason, Gemini answers instead. */
export async function generateWithFallback(req: AIRequest): Promise<AIResult> {
  const first = await callClaude(req);
  if (first.ok) return first;
  const second = await callGemini(req);
  if (second.ok) return second;
  // Report rate limiting if either provider was rate limited, so callers can say so.
  const status = first.status === 429 || second.status === 429 ? 429 : second.status ?? first.status;
  return { ok: false, text: "", status, error: `${first.error}; ${second.error}` };
}

/** Gemini first (free) for routine work; Claude only if Gemini fails. */
export async function generateCheapFirst(req: GeminiRequest): Promise<AIResult> {
  const first = await callGemini(req);
  if (first.ok) return first;
  const second = await callClaude(req);
  if (second.ok) return second;
  const status = first.status === 429 || second.status === 429 ? 429 : second.status ?? first.status;
  return { ok: false, text: "", status, error: `${first.error}; ${second.error}` };
}

/** Pull the first JSON object or array out of a model reply. */
export function parseJsonLoose<T = unknown>(text: string): T | null {
  const clean = text.replace(/```json|```/g, "").trim();
  try {
    return JSON.parse(clean) as T;
  } catch {
    const m = clean.match(/[\[{][\s\S]*[\]}]/);
    if (!m) return null;
    try {
      return JSON.parse(m[0]) as T;
    } catch {
      return null;
    }
  }
}
