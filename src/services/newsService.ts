// Live news service backed by NewsAPI.org
// Uses VITE_NEWS_API_KEY from env.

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

const KEY = import.meta.env.VITE_NEWS_API_KEY as string | undefined;
const BASE = "https://newsapi.org/v2/everything";
const SOURCES = "reuters,associated-press,the-hill,politico,npr";

class NewsApiError extends Error {}

async function call(params: Record<string, string>): Promise<NewsApiArticle[]> {
  if (!KEY) throw new NewsApiError("Missing VITE_NEWS_API_KEY");
  const usp = new URLSearchParams({
    sources: SOURCES,
    sortBy: "publishedAt",
    pageSize: "20",
    language: "en",
    ...params,
    apiKey: KEY,
  });
  const res = await fetch(`${BASE}?${usp.toString()}`);
  if (!res.ok) throw new NewsApiError(`NewsAPI ${res.status}`);
  const data = await res.json();
  if (data.status !== "ok") throw new NewsApiError(data.message ?? "NewsAPI error");
  return (data.articles ?? []) as NewsApiArticle[];
}

export const getCivicNews = () =>
  call({ q: "congress OR legislation OR voting OR government" });

export const getNewsByTopic = (topic: string) =>
  call({ q: topic });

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
