// Builds the leaders list for world-leaders and the scheduled pre-writer.
import { callGemini, generateWithFallback, parseJsonLoose, type AIResult } from "./ai.ts";
import { LEADERS_SYSTEM, leadersPrompt } from "./prompts.ts";

export interface WorldLeader {
  name: string;
  title: string;
  jurisdiction: string;
  level: "national" | "regional";
  party: string;
  keyIssues: string[];
  termEnd: string;
  verified: boolean;
  /** Who Google Search says holds the role now, when it disagrees with `name`. */
  currentHolder?: string;
  checkedWithSearch?: boolean;
}

export interface LeadersPayload {
  leaders: WorldLeader[];
  legislature?: unknown;
  provider?: string;
  error?: string;
  rateLimited?: boolean;
}

type Generate = (system: string, prompt: string) => Promise<AIResult>;

const defaultGenerate: Generate = (system, prompt) =>
  generateWithFallback({ system, prompt, maxTokens: 2048 });

export async function buildLeaders(
  country: string,
  level: "national" | "regional",
  generate: Generate = defaultGenerate,
): Promise<LeadersPayload> {
  let ai = await generate(LEADERS_SYSTEM, leadersPrompt(country, level));
  if (!ai.ok) return { leaders: [], error: ai.error, rateLimited: ai.status === 429 };
  let out = parseJsonLoose<any>(ai.text);
  if (!out || !Array.isArray(out.leaders)) {
    ai = await generate(LEADERS_SYSTEM, leadersPrompt(country, level, true));
    if (ai.ok) out = parseJsonLoose<any>(ai.text);
  }
  if (!out || !Array.isArray(out.leaders)) return { leaders: [], provider: ai.provider };

  const leaders: WorldLeader[] = out.leaders
    .filter((l: any) => l && typeof l.name === "string" && typeof l.title === "string")
    .map((l: any) => ({
      name: String(l.name),
      title: String(l.title),
      jurisdiction: String(l.jurisdiction ?? country),
      level,
      party: String(l.party ?? ""),
      keyIssues: Array.isArray(l.keyIssues) ? l.keyIssues.slice(0, 3).map(String) : [],
      termEnd: String(l.termEnd ?? "unknown"),
      verified: Boolean(l.verified),
    }));

  const payload: LeadersPayload = { leaders, provider: ai.provider };
  if (level === "national" && out.legislature && typeof out.legislature === "object") {
    payload.legislature = out.legislature;
  }
  if (level === "national" && leaders.length) await checkLeadersWithSearch(country, leaders);
  return payload;
}

/**
 * Asks Gemini, with Google Search turned on, whether each person still holds
 * their role. Confirmed people are marked verified; anyone it says has left is
 * marked unverified with the current holder it found. If Gemini is unavailable
 * the list is left as the model returned it.
 */
export async function checkLeadersWithSearch(country: string, leaders: WorldLeader[]): Promise<void> {
  const today = new Date().toISOString().slice(0, 10);
  const list = leaders.map((l, i) => `${i}. ${l.name}: ${l.title}`).join("\n");
  const res = await callGemini({
    system:
      "You check facts about government officeholders using Google Search. Answer only with JSON, no prose.",
    prompt: `Today is ${today}. Country: ${country}.\nFor each numbered person below, search and decide whether they hold that exact role today.\n${list}\n\nReturn a JSON array like [{"i":0,"current":true,"currentHolder":null}]. Set "current" to false if someone else holds the role now, and put that person's full name in "currentHolder". If you cannot tell, set "current" to null.`,
    search: true,
    maxTokens: 1024,
  });
  if (!res.ok) return;
  const checks = parseJsonLoose<{ i: number; current: boolean | null; currentHolder?: string | null }[]>(res.text);
  if (!Array.isArray(checks)) return;
  for (const c of checks) {
    const l = leaders[c?.i];
    if (!l) continue;
    if (c.current === true) {
      l.verified = true;
      l.checkedWithSearch = true;
    } else if (c.current === false) {
      l.verified = false;
      l.checkedWithSearch = true;
      if (c.currentHolder && typeof c.currentHolder === "string") l.currentHolder = c.currentHolder.slice(0, 120);
    }
  }
}
