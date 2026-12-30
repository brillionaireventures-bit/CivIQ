// How each news source is shown. Keys match `source` in
// supabase/functions/_shared/rss.ts.
export type NewsBias = "Left" | "Center-Left" | "Center" | "Center-Right" | "Right";

export interface NewsSource {
  icon: string;
  /** AllSides rating (allsides.com, Dec 2026). Left out when AllSides has none. */
  bias?: NewsBias;
}

export const NEWS_SOURCES: Record<string, NewsSource> = {
  NPR: { icon: "📻", bias: "Center-Left" },
  "PBS NewsHour": { icon: "📺", bias: "Center-Left" },
  "The Hill": { icon: "🏛️", bias: "Center" },
  "CBS News": { icon: "📺", bias: "Center-Left" },
  "Fox News": { icon: "📺", bias: "Right" },
  ProPublica: { icon: "🔎", bias: "Center-Left" },
  Stateline: { icon: "🗺️" },
  "Ballotpedia News": { icon: "🗳️", bias: "Center" },
  "Al Jazeera": { icon: "🌍", bias: "Center-Left" },
};
