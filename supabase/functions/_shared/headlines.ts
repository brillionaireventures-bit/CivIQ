import { serviceClient } from "./cache.ts";

export interface Headline {
  id: string;
  source: string;
  sourceIcon: string;
  title: string;
  url: string;
  publishedAt: string;
}

/** The newest US politics stories that fetch-news-background has saved. */
export async function latestHeadlines(limit: number): Promise<Headline[]> {
  const { data, error } = await serviceClient()
    .from("news_articles")
    .select("id, title, url, source, published_at, created_at")
    .eq("category", "politics")
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => ({
    id: r.id,
    source: r.source,
    sourceIcon: "📰",
    title: r.title,
    url: r.url,
    publishedAt: r.published_at ?? r.created_at,
  }));
}
