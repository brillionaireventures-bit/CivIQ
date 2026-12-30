// News comes from our own database. The fetch-news-background edge function
// reads the RSS feeds every 5 minutes and saves new stories to news_articles.
import { supabase } from "@/integrations/supabase/client";
import { smartFetch } from "@/lib/smartFetch";
import { TTL } from "@/lib/ttl";

export interface NewsStory {
  /** Stable id made from the address, used in /news/:id. */
  key: string;
  source: { id: string | null; name: string };
  author: string | null;
  title: string;
  description: string | null;
  url: string;
  urlToImage: string | null;
  publishedAt: string;
  content: string | null;
}

interface Row {
  id: string;
  article_key?: string;
  author?: string | null;
  source_summary?: string | null;
  ai_summarized_at?: string | null;
  title: string;
  summary: string | null;
  url: string;
  image_url: string | null;
  source: string;
  published_at: string | null;
  created_at: string;
}

const toStory = (r: Row): NewsStory => ({
  key: r.article_key ?? r.id,
  source: { id: null, name: r.source },
  author: r.author ?? null,
  title: r.title,
  description: r.summary,
  url: r.url,
  urlToImage: r.image_url,
  publishedAt: r.published_at ?? r.created_at,
  content: null,
});

export interface Article {
  key: string;
  source: string;
  title: string;
  author: string | null;
  /** The publisher's own feed text, never the AI rewrite the cards may show. */
  description: string | null;
  url: string;
  imageUrl: string | null;
  publishedAt: string;
}

export class ArticleNotFoundError extends Error {}

export const toArticle = (r: Row): Article => ({
  key: r.article_key ?? r.id,
  source: r.source,
  title: r.title,
  author: r.author ?? null,
  description: (r.ai_summarized_at ? r.source_summary : r.summary) ?? null,
  url: r.url,
  imageUrl: r.image_url,
  publishedAt: r.published_at ?? r.created_at,
});

const ARTICLE_KEY = /^[0-9a-f]{32}$/;
const ROW_ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

/** One story, by its article key or by the row id that the ticker's cards carry. */
export function getArticle(rawId: string): Promise<Article> {
  const id = rawId.toLowerCase();
  const column = ARTICLE_KEY.test(id) ? "article_key" : ROW_ID.test(id) ? "id" : null;
  if (!column) return Promise.reject(new ArticleNotFoundError());
  return smartFetch(
    `article:${id}`,
    async () => {
      const { data, error } = await supabase.from("news_articles").select("*").eq(column, id).maybeSingle();
      if (error) throw error;
      if (!data) throw new ArticleNotFoundError();
      return toArticle(data as Row);
    },
    TTL.ARTICLE,
  );
}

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
  let query = supabase.from("news_articles").select("*");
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

export const getNewsByTopic = (topic: string, limit?: number) => latest({ about: topic }, limit);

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
