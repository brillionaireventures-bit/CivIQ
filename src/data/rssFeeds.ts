export type RssBias = "Center" | "Center-Left" | "Center-Right" | "Left" | "Right" | "Official";

export interface RssFeed {
  name: string;
  url: string;
  bias: RssBias;
  icon: string;
}

export const RSS_FEEDS: RssFeed[] = [
  {
    name: "Reuters Politics",
    url: "https://feeds.reuters.com/Reuters/PoliticsNews",
    bias: "Center",
    icon: "📰",
  },
  {
    name: "NPR Politics",
    url: "https://feeds.npr.org/1014/rss.xml",
    bias: "Center-Left",
    icon: "📻",
  },
  {
    name: "PBS NewsHour Politics",
    url: "https://www.pbs.org/newshour/feeds/rss/politics",
    bias: "Center",
    icon: "📺",
  },
  {
    name: "The Hill",
    url: "https://thehill.com/rss/syndicator/19110",
    bias: "Center",
    icon: "🏛️",
  },
  {
    name: "Politico",
    url: "https://www.politico.com/rss/politicopicks.xml",
    bias: "Center",
    icon: "📊",
  },
  {
    name: "Congress.gov Updates",
    url: "https://www.congress.gov/rss/most-viewed-bills.xml",
    bias: "Official",
    icon: "🏛️",
  },
];
