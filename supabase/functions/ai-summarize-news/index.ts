// Scheduled job (hourly, from pg_cron). Uses the free Gemini key to rewrite
// new news stories into short plain-language summaries and tag their topics.
// The feed's own text is kept in source_summary; the new summary goes in
// summary, and the topics are added to tags (which "Related news" matches on).
import { corsHeaders, json } from "../_shared/cors.ts";
import { generateCheapFirst, parseJsonLoose } from "../_shared/ai.ts";
import { serviceClient } from "../_shared/cache.ts";
import { isCronRequest } from "../_shared/cron.ts";

const TOPICS = ["healthcare", "economy", "education", "defense", "climate", "civil rights", "tech", "immigration", "elections", "foreign policy", "justice", "housing"];

const SYSTEM =
  "You write for a nonpartisan civic-education app for young US adults. Summaries are neutral, factual and plain-spoken, with no opinions. Answer only with JSON.";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (!(await isCronRequest(req))) return json({ error: "unauthorized" }, 401);

  const limit = Math.min(40, Math.max(1, Number(Deno.env.get("NEWS_SUMMARY_BATCH") ?? "20")));
  const sb = serviceClient();
  // Some publishers don't allow their text to be rewritten. If the rules can't be
  // read, summarize nothing.
  const { data: barred, error: rulesError } = await sb
    .from("licensed_sources")
    .select("source")
    .eq("allow_ai_summary", false);
  if (rulesError) return json({ error: rulesError.message }, 500);

  let pending = sb
    .from("news_articles")
    .select("id, title, summary, source, tags")
    .is("ai_summarized_at", null);
  for (const { source } of barred ?? []) pending = pending.neq("source", source);
  const { data: rows, error } = await pending
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) return json({ error: error.message }, 500);
  if (!rows?.length) return json({ summarized: 0 });

  const list = rows
    .map((r, i) => `${i}. [${r.source}] ${r.title}\n${(r.summary ?? "").slice(0, 500)}`)
    .join("\n\n");
  const ai = await generateCheapFirst({
    system: SYSTEM,
    prompt: `For each numbered news story, write a plain-language summary of at most 2 short sentences (under 45 words) using only the facts given, and pick 1 to 3 topics from this list: ${TOPICS.join(", ")}.\n\n${list}\n\nReturn a JSON array like [{"i":0,"summary":"...","topics":["economy"]}].`,
    json: true,
    maxTokens: 4096,
  });
  if (!ai.ok) return json({ error: ai.error }, ai.status === 429 ? 429 : 502);

  const items = parseJsonLoose<{ i: number; summary?: string; topics?: string[] }[]>(ai.text);
  if (!Array.isArray(items)) return json({ error: "could not read AI reply" }, 502);

  let summarized = 0;
  for (const it of items) {
    const row = rows[it?.i];
    if (!row || typeof it.summary !== "string" || !it.summary.trim()) continue;
    const topics = (Array.isArray(it.topics) ? it.topics : [])
      .map((t) => String(t).toLowerCase().trim())
      .filter((t) => TOPICS.includes(t));
    const tags = Array.from(new Set([...(row.tags ?? []), ...topics]));
    const { error: upErr } = await sb
      .from("news_articles")
      .update({
        source_summary: row.summary,
        summary: it.summary.trim().slice(0, 600),
        tags,
        ai_summarized_at: new Date().toISOString(),
      })
      .eq("id", row.id);
    if (!upErr) summarized++;
  }
  return json({ summarized, provider: ai.provider });
});
