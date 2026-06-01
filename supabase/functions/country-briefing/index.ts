import { z } from "https://deno.land/x/zod@v3.23.8/mod.ts";
import { corsHeaders, json } from "../_shared/cors.ts";

const Body = z.object({
  mode: z.enum(["briefing", "bio"]),
  country: z
    .object({
      name: z.string(),
      governmentType: z.string().optional(),
      leaders: z.array(z.object({ name: z.string(), title: z.string() })).optional(),
    })
    .optional(),
  leader: z
    .object({
      name: z.string(),
      title: z.string(),
      jurisdiction: z.string().optional(),
    })
    .optional(),
});

const SYSTEM = "You are a nonpartisan civic analyst writing for a civic-education app used by young US adults. Be factual, balanced, neutral in tone, and under 120 words. Avoid partisan framing.";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const key = Deno.env.get("LOVABLE_API_KEY");
    if (!key) return json({ error: "LOVABLE_API_KEY not configured" }, 500);
    const parsed = Body.safeParse(await req.json());
    if (!parsed.success) return json({ error: parsed.error.flatten() }, 400);
    const { mode, country, leader } = parsed.data;

    let userPrompt = "";
    if (mode === "briefing" && country) {
      userPrompt = `Write a current situation briefing for ${country.name}. Cover (1) political landscape, (2) key challenges, (3) international role. Government type: ${country.governmentType ?? "n/a"}. Known leaders: ${(country.leaders ?? []).map((l) => `${l.name}, ${l.title}`).join("; ")}. Be nonpartisan and factual.`;
    } else if (mode === "bio" && leader) {
      userPrompt = `For ${leader.name}, ${leader.title} of ${leader.jurisdiction ?? "their jurisdiction"}, return ONLY valid JSON, no markdown: {"bio":"one factual nonpartisan sentence","issues":["topic1","topic2","topic3"]}`;
    } else {
      return json({ error: "missing payload for mode" }, 400);
    }

    const r = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (r.status === 429) return json({ error: "Rate limited", text: "" }, 429);
    if (r.status === 402) return json({ error: "AI credits exhausted", text: "" }, 402);
    if (!r.ok) return json({ error: `AI ${r.status}`, text: "" }, 200);

    const data = await r.json();
    const text = data.choices?.[0]?.message?.content ?? "";

    if (mode === "bio") {
      try {
        const clean = text.replace(/```json|```/g, "").trim();
        const parsedJson = JSON.parse(clean);
        return json({ bio: parsedJson.bio ?? "", issues: parsedJson.issues ?? [], text });
      } catch {
        return json({ bio: text, issues: [], text });
      }
    }

    return json({ text });
  } catch (e) {
    console.error("country-briefing", e);
    return json({ error: (e as Error).message, text: "" }, 200);
  }
});
