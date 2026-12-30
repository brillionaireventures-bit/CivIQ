// News comes from our own database. The fetch-news-background edge function
// reads the RSS feeds every 5 minutes and saves new stories to news_articles.
import { supabase } from "@/integrations/supabase/client";

export interface NewsStory {
  source: { id: string | null; name: string };
  author: string | null;
  title: string;
  description: string | null;
  url: string;
  urlToImage: string | null;
  publishedAt: string;
  content: string | null;
}

const COLUMNS = "title,summary,url,image_url,source,published_at,created_at";

interface Row {
  title: string;
  summary: string | null;
  url: string;
  image_url: string | null;
  source: string;
  published_at: string | null;
  created_at: string;
}

const toStory = (r: Row): NewsStory => ({
  source: { id: null, name: r.source },
  author: null,
  title: r.title,
  description: r.summary,
  url: r.url,
  urlToImage: r.image_url,
  publishedAt: r.published_at ?? r.created_at,
  content: null,
});

interface Filter {
  source?: string;
  category?: "politics" | "world";
  tag?: string;
  /** Matches stories tagged with, or mentioning, this text. */
  about?: string;
}

/** Keeps characters that have a meaning in PostgREST filters or LIKE patterns out of the query. */
export const searchText = (s: string) => s.replace(/[^\p{L}\p{N}\s.'-]/gu, " ").replace(/\s+/g, " ").trim();

async function latest({ source, category, tag, about }: Filter, limit = 20): Promise<NewsStory[]> {
  let query = supabase.from("news_articles").select(COLUMNS);
  if (source) query = query.eq("source", source);
  if (category) query = query.eq("category", category);
  if (tag) query = query.contains("tags", [tag]);
  if (about) {
    const text = searchText(about);
    if (!text) return [];
    query = query.or(`title.ilike."%${text}%",summary.ilike."%${text}%",tags.cs.{"${text.toLowerCase()}"}`);
  }
  const { data, error } = await query
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(limit);
  if (error) throw error;
  return ((data ?? []) as Row[]).map(toStory);
}

export const getCivicNews = () => latest({ category: "politics" });

/** US and world stories for the newsroom page, from one source or all of them. */
export const getAllNews = (source?: string) => latest({ source }, source ? 60 : 200);

export const getNewsByTopic = (topic: string) => latest({ about: topic });

export const getNewsForRepresentative = (name: string) => latest({ about: name });

/** US stories are the politics feeds; others are tagged by country when saved. */
export const getNewsByCountry = (code: string) =>
  code.toUpperCase() === "US"
    ? latest({ category: "politics" }, 6)
    : latest({ tag: `country:${code.toLowerCase()}` }, 6);

export function timeAgo(iso: string): string {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (!isFinite(diff)) return "";
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.round(diff / 60)} minutes ago`;
  if (diff < 86400) return `${Math.round(diff / 3600)} hours ago`;
  return `${Math.round(diff / 86400)} days ago`;
}
