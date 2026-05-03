import { supabase } from "@/integrations/supabase/client";
import { RSS_FEEDS, type RssFeed } from "@/data/rssFeeds";

export interface RssItem {
  title: string;
  link: string;
  description: string;
  pubDate: string;
}

export interface FeedResult {
  feed: RssFeed;
  items: RssItem[];
  error?: string;
}

export async function fetchRssFeed(url: string): Promise<RssItem[]> {
  const { data, error } = await supabase.functions.invoke(
    `rss-feed?url=${encodeURIComponent(url)}`,
    { method: "GET" },
  );
  if (error) throw error;
  return ((data as { items?: RssItem[] })?.items) ?? [];
}

export async function fetchAllRssFeeds(): Promise<FeedResult[]> {
  return Promise.all(
    RSS_FEEDS.map(async (feed) => {
      try {
        const items = await fetchRssFeed(feed.url);
        return { feed, items };
      } catch (e) {
        return { feed, items: [], error: String(e) };
      }
    }),
  );
}
