// Live news service — proxied through the `news-api` edge function so the
// NewsAPI Developer plan (localhost-only browser requests) works in production.
import { supabase } from "@/integrations/supabase/client";
import { smartFetch } from "@/lib/smartFetch";
import { TTL } from "@/lib/ttl";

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

export type LocalNewsResult =
  | { status: "ok"; articles: NewsApiArticle[]; place: { city: string; state: string } }
  | { status: "invalid_zip" }
  | { status: "empty"; place: { city: string; state: string } };

export async function getLocalNewsByZip(zip: string): Promise<LocalNewsResult> {
  if (!/^\d{5}$/.test(zip)) return { status: "invalid_zip" };

  // Resolve ZIP → city/state via edge function (never direct client fetch)
  let city = "";
  let state = "";
  try {
    type ZipPayload = { city: string; state: string; error?: string };
    const place = await smartFetch<ZipPayload>(
      `zip:${zip}`,
      async () => {
        const { data, error } = await supabase.functions.invoke(`zip-lookup?zip=${zip}`, {
          method: "GET",
        });
        if (error) throw error;
        if ((data as ZipPayload).error) throw new Error((data as ZipPayload).error);
        return data as ZipPayload;
      },
      TTL.NEWS_BY_ZIP,
    );
    city = place.city;
    state = place.state;
    if (!city || !state) return { status: "invalid_zip" };
  } catch {
    return { status: "invalid_zip" };
  }

  try {
    const articles = await call({
      q: `${city} ${state} local government politics community`,
    });
    if (!articles.length) return { status: "empty", place: { city, state } };
    return { status: "ok", articles, place: { city, state } };
  } catch {
    return { status: "empty", place: { city, state } };
  }
}
