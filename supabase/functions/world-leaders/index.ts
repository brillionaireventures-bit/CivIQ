import { z } from "https://deno.land/x/zod@v3.23.8/mod.ts";
import { corsHeaders, json } from "../_shared/cors.ts";

const Body = z.object({
  country: z.string().min(1).max(120),
  level: z.enum(["national", "regional"]),
});

const SYSTEM =
  "You are a neutral civic data assistant. Return only verifiable facts about current officeholders. No opinions, no partisan framing. If uncertain about a current officeholder, set the `verified` field to false. Respond with strict JSON only, no prose.";

const NATIONAL_INSTRUCTION = `Return the current national government of the country. Include head of state, head of government, and up to 8 cabinet-level ministers. Also include a legislature summary.

Respond as strict JSON matching this schema:
{
  "leaders": [
    { "name": string, "title": string, "jurisdiction": string, "level": "national", "party": string, "keyIssues": [string, string, string], "termEnd": string, "verified": boolean }
  ],
  "legislature": { "chambers": [{ "name": string, "seats": number }], "nextElection": string }
}
Rules: keyIssues must contain exactly 3 short items. termEnd is a year like "2027" or "unknown". jurisdiction is the country name.`;

const REGIONAL_INSTRUCTION = `Return up to 30 current top subnational executives (governors, premiers, first ministers) for this country's admin-1 regions (states, provinces, territories).

Respond as strict JSON matching this schema:
{
  "leaders": [
    { "name": string, "title": string, "jurisdiction": string, "level": "regional", "party": string, "keyIssues": [string, string, string], "termEnd": string, "verified": boolean }
  ]
}
Rules: jurisdiction is the region name (e.g. "Bavaria", "Ontario"). keyIssues must contain exactly 3 short items. termEnd is a year or "unknown".`;

async function callAI(key: string, country: string, instruction: string, strict = false) {
  const userPrompt = `Country: ${country}\n\n${instruction}${strict ? "\n\nReturn ONLY the JSON object, no prose, no markdown." : ""}`;
  const r = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: "google/gemini-2.5-flash",
      messages: [
        { role: "system", content: SYSTEM },
        { role: "user", content: userPrompt },
      ],
      response_format: { type: "json_object" },
    }),
  });
  return r;
}

function safeParse(text: string): any | null {
  try {
    const clean = text.replace(/```json|```/g, "").trim();
    return JSON.parse(clean);
  } catch {
    return null;
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const key = Deno.env.get("LOVABLE_API_KEY");
    if (!key) return json({ leaders: [], error: "LOVABLE_API_KEY not configured" }, 200);

    const parsed = Body.safeParse(await req.json());
    if (!parsed.success) return json({ leaders: [], error: parsed.error.flatten() }, 400);
    const { country, level } = parsed.data;

    const instruction = level === "national" ? NATIONAL_INSTRUCTION : REGIONAL_INSTRUCTION;

    let r = await callAI(key, country, instruction, false);
    if (r.status === 429) return json({ leaders: [], error: "Rate limited" }, 429);
    if (r.status === 402) return json({ leaders: [], error: "AI credits exhausted" }, 402);
    if (!r.ok) return json({ leaders: [], error: `AI ${r.status}` }, 200);

    let data = await r.json();
    let content = data.choices?.[0]?.message?.content ?? "";
    let out = safeParse(content);

    if (!out || !Array.isArray(out.leaders)) {
      // retry once with a stricter directive
      r = await callAI(key, country, instruction, true);
      if (r.ok) {
        data = await r.json();
        content = data.choices?.[0]?.message?.content ?? "";
        out = safeParse(content);
      }
    }

    if (!out || !Array.isArray(out.leaders)) return json({ leaders: [] }, 200);

    // normalize
    const leaders = out.leaders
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

    const payload: Record<string, unknown> = { leaders };
    if (level === "national" && out.legislature && typeof out.legislature === "object") {
      payload.legislature = out.legislature;
    }
    return json(payload);
  } catch (e) {
    console.error("world-leaders", e);
    return json({ leaders: [], error: (e as Error).message }, 200);
  }
});
