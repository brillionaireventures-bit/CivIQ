// Live news service — proxied through the `news-api` edge function so the
// NewsAPI Developer plan (localhost-only browser requests) works in production.
import { supabase } from "@/integrations/supabase/client";

export interface NewsApiArticle {
  source: { id: string | null; name: string };
  author: string | null;
  title: string;
  description: string | null;
  url: string;
  urlToImage: string | null;
  publishedAt: string;
  content: string | null;
}

const SOURCES = "reuters,associated-press,the-hill,politico,npr";

async function call(params: Record<string, string>): Promise<NewsApiArticle[]> {
  const search = new URLSearchParams({
    sources: SOURCES,
    sortBy: "publishedAt",
    pageSize: "20",
    ...params,
  }).toString();

  const { data, error } = await supabase.functions.invoke(`news-api?${search}`, {
    method: "GET",
  });
  if (error) throw error;
  if (!data || data.status !== "ok") {
    throw new Error(data?.message ?? "NewsAPI error");
  }
  return (data.articles ?? []) as NewsApiArticle[];
}

export const getCivicNews = () =>
  call({ q: "congress OR legislation OR voting OR government" });

export const getNewsByTopic = (topic: string) => call({ q: topic });

export const getNewsForRepresentative = (name: string) =>
  call({ q: `"${name}"` });

export function timeAgo(iso: string): string {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (!isFinite(diff)) return "";
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.round(diff / 60)} minutes ago`;
  if (diff < 86400) return `${Math.round(diff / 3600)} hours ago`;
  return `${Math.round(diff / 86400)} days ago`;
}
