// Explains a federal bill in plain language. Reads the official Congress.gov
// summary when there is one, then asks Gemini (free) to simplify it, with
// Claude as the backup. Results are cached for everyone in api_cache.
import { z } from "https://deno.land/x/zod@v3.23.8/mod.ts";
import { corsHeaders, json } from "../_shared/cors.ts";
import { generateCheapFirst, parseJsonLoose } from "../_shared/ai.ts";
import { readCache, TTL, writeCache } from "../_shared/cache.ts";
import { getSecret } from "../_shared/env.ts";

const Body = z.object({
  congress: z.coerce.number().int().min(1).max(200),
  type: z.string().regex(/^[A-Za-z]{1,8}$/),
  number: z.coerce.string().regex(/^\d{1,6}$/),
  title: z.string().max(1000).optional(),
});

const SYSTEM =
  "You explain US legislation for a nonpartisan civic-education app for young adults. Be neutral, factual and plain-spoken. Do not say whether the bill is good or bad. Answer only with JSON.";

async function officialSummary(congress: number, type: string, number: string): Promise<string> {
  const key = getSecret("API_DATA_GOV_KEY");
  if (!key) return "";
  try {
    const url = `https://api.congress.gov/v3/bill/${congress}/${type.toLowerCase()}/${number}/summaries?format=json&api_key=${key}`;
    const r = await fetch(url);
    if (!r.ok) return "";
    const data = await r.json();
    const list = data?.summaries ?? [];
    const latest = list[list.length - 1]?.text ?? "";
    return String(latest).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 4000);
  } catch {
    return "";
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const parsed = Body.safeParse(await req.json());
    if (!parsed.success) return json({ error: parsed.error.flatten() }, 400);
    const { congress, type, number, title } = parsed.data;
    const cacheKey = `bill-summary:${congress}-${type.toUpperCase()}-${number}`;

    const cached = await readCache<{ summary: string; topics: string[] }>(cacheKey);
    if (cached) return json({ ...cached, cached: true });

    const official = await officialSummary(congress, type, number);
    if (!official && !title) return json({ error: "No summary or title for this bill" }, 404);

    const ai = await generateCheapFirst({
      system: SYSTEM,
      prompt: `Bill: ${type.toUpperCase()} ${number} (${congress}th Congress)\nTitle: ${title ?? "unknown"}\nOfficial summary: ${official || "not available"}\n\nExplain what this bill would do in at most 3 short sentences (under 70 words) that a high-school senior would follow. If only the title is available, say what the title indicates and keep it to 1 sentence. Also give 1 to 3 short topic tags.\nReturn JSON: {"summary":"...","topics":["..."]}`,
      json: true,
      maxTokens: 512,
    });
    if (!ai.ok) return json({ error: ai.error }, ai.status === 429 ? 429 : 200);
    const p = parseJsonLoose<{ summary?: string; topics?: string[] }>(ai.text);
    if (!p || typeof p.summary !== "string") return json({ error: "could not read AI reply" }, 200);
    const out = {
      summary: p.summary.trim(),
      topics: (Array.isArray(p.topics) ? p.topics : []).slice(0, 3).map(String),
      basedOnOfficialSummary: Boolean(official),
    };
    await writeCache(cacheKey, out, TTL.BILL_SUMMARY);
    return json({ ...out, provider: ai.provider });
  } catch (e) {
    console.error("bill-summary", e);
    return json({ error: (e as Error).message }, 200);
  }
});
