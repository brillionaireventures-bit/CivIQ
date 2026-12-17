// Scheduled job (daily, from pg_cron). Uses the free Gemini key to pre-write
// country briefings and leader lists into public.api_cache, so visitors get
// them instantly and Claude is only called for anything missing. Each country
// is refreshed about once a week; a few countries are handled per run to stay
// inside Gemini's free daily limits.
import { corsHeaders, json } from "../_shared/cors.ts";
import { callGemini } from "../_shared/ai.ts";
import { serviceClient, TTL, writeCache } from "../_shared/cache.ts";
import { isCronRequest } from "../_shared/cron.ts";
import { buildLeaders } from "../_shared/leaders.ts";
import { BRIEFING_SYSTEM, briefingPrompt } from "../_shared/prompts.ts";
import { COUNTRIES } from "./countries.ts";

const REFRESH_AFTER_DAYS = 7;

const geminiGenerate = (system: string, prompt: string) =>
  callGemini({ system, prompt, maxTokens: 2048, json: true });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (!(await isCronRequest(req))) return json({ error: "unauthorized" }, 401);

  const batch = Math.max(1, Number(Deno.env.get("PREGEN_BATCH") ?? "3"));
  const sb = serviceClient();
  const keys = COUNTRIES.map((c) => `briefing:country:${c.code}`);
  const { data: rows } = await sb.from("api_cache").select("cache_key, updated_at").in("cache_key", keys);
  const updated = new Map((rows ?? []).map((r) => [r.cache_key as string, new Date(r.updated_at as string).getTime()]));
  const cutoff = Date.now() - REFRESH_AFTER_DAYS * 86_400_000;

  // Oldest (or never written) first.
  const due = COUNTRIES
    .map((c) => ({ c, t: updated.get(`briefing:country:${c.code}`) ?? 0 }))
    .filter((x) => x.t < cutoff)
    .sort((a, b) => a.t - b.t)
    .slice(0, batch)
    .map((x) => x.c);

  const report: Record<string, string[]> = {};
  for (const c of due) {
    const done: string[] = [];
    const brief = await callGemini({ system: BRIEFING_SYSTEM, prompt: briefingPrompt(c), maxTokens: 512 });
    if (brief.ok && brief.text.trim()) {
      await writeCache(`briefing:country:${c.code}`, brief.text.trim(), TTL.COUNTRY_PROFILE);
      done.push("briefing");
    } else done.push(`briefing failed: ${brief.error}`);

    for (const level of ["national", "regional"] as const) {
      const r = await buildLeaders(c.name, level, geminiGenerate);
      if (r.leaders.length) {
        const payload: Record<string, unknown> = { leaders: r.leaders };
        if (r.legislature) payload.legislature = r.legislature;
        await writeCache(`world-leaders:${level}:${c.name}`, payload, TTL.WORLD_LEADERS * 3);
        done.push(`${level} leaders`);
      } else done.push(`${level} leaders failed: ${r.error ?? "no data"}`);
    }
    report[c.code] = done;
    if (brief.status === 429) break; // out of free quota for today
  }

  return json({ processed: due.length, report });
});
