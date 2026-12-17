import { z } from "https://deno.land/x/zod@v3.23.8/mod.ts";
import { corsHeaders, json } from "../_shared/cors.ts";
import { TTL, writeCache } from "../_shared/cache.ts";
import { buildLeaders } from "../_shared/leaders.ts";

const Body = z.object({
  country: z.string().min(1).max(120),
  level: z.enum(["national", "regional"]),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const parsed = Body.safeParse(await req.json());
    if (!parsed.success) return json({ leaders: [], error: parsed.error.flatten() }, 400);
    const { country, level } = parsed.data;

    const result = await buildLeaders(country, level);
    if (result.rateLimited) return json({ leaders: [], error: "Rate limited" }, 429);
    if (result.error) return json({ leaders: [], error: result.error }, 200);

    const payload: Record<string, unknown> = { leaders: result.leaders };
    if (result.legislature) payload.legislature = result.legislature;
    if (result.leaders.length) await writeCache(`world-leaders:${level}:${country}`, payload, TTL.WORLD_LEADERS);
    return json({ ...payload, provider: result.provider });
  } catch (e) {
    console.error("world-leaders", e);
    return json({ leaders: [], error: (e as Error).message }, 200);
  }
});
