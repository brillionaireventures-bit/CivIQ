import { z } from "https://deno.land/x/zod@v3.23.8/mod.ts";
import { corsHeaders, json } from "../_shared/cors.ts";
import { generateWithFallback, parseJsonLoose } from "../_shared/ai.ts";
import { TTL, writeCache } from "../_shared/cache.ts";
import { BRIEFING_SYSTEM, briefingPrompt } from "../_shared/prompts.ts";

const Body = z.object({
  mode: z.enum(["briefing", "bio"]),
  country: z
    .object({
      code: z.string().optional(),
      name: z.string(),
      governmentType: z.string().optional(),
      leaders: z.array(z.object({ name: z.string(), title: z.string() })).optional(),
    })
    .optional(),
  leader: z
    .object({
      id: z.string().optional(),
      name: z.string(),
      title: z.string(),
      jurisdiction: z.string().optional(),
    })
    .optional(),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const parsed = Body.safeParse(await req.json());
    if (!parsed.success) return json({ error: parsed.error.flatten() }, 400);
    const { mode, country, leader } = parsed.data;

    let userPrompt = "";
    if (mode === "briefing" && country) {
      userPrompt = briefingPrompt(country);
    } else if (mode === "bio" && leader) {
      userPrompt = `For ${leader.name}, ${leader.title} of ${leader.jurisdiction ?? "their jurisdiction"}, return ONLY valid JSON, no markdown: {"bio":"one factual nonpartisan sentence","issues":["topic1","topic2","topic3"]}`;
    } else {
      return json({ error: "missing payload for mode" }, 400);
    }

    const ai = await generateWithFallback({ system: BRIEFING_SYSTEM, prompt: userPrompt, maxTokens: 512 });
    if (!ai.ok) {
      if (ai.status === 429) return json({ error: "Rate limited", text: "" }, 429);
      return json({ error: ai.error ?? "AI unavailable", text: "" }, 200);
    }
    const text = ai.text;

    if (mode === "bio" && leader) {
      const p = parseJsonLoose<{ bio?: string; issues?: string[] }>(text);
      const out = p && !Array.isArray(p)
        ? { bio: p.bio ?? "", issues: p.issues ?? [] }
        : { bio: text, issues: [] as string[] };
      if (leader.id && p) await writeCache(`bio:leader:${leader.id}`, out, TTL.LEGISLATOR_BIO);
      return json({ ...out, text, provider: ai.provider });
    }

    if (country?.code && text) await writeCache(`briefing:country:${country.code}`, text, TTL.COUNTRY_PROFILE);
    return json({ text, provider: ai.provider });
  } catch (e) {
    console.error("country-briefing", e);
    return json({ error: (e as Error).message, text: "" }, 200);
  }
});
