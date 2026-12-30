// The RSS feeds CivIQ reads, and the parser for them. No runtime-specific
// imports, so the app's unit tests can load this file too.

export type NewsCategory = "politics" | "world";

export interface Feed {
  source: string;
  url: string;
  category: NewsCategory;
}

export interface Story {
  source: string;
  title: string;
  author: string | null;
  summary: string | null;
  url: string;
  image_url: string | null;
  category: NewsCategory;
  published_at: string;
  tags: string[];
}

// To add a source, add a line here and its label in src/data/newsSources.ts.
export const FEEDS: Feed[] = [
  { source: "NPR", url: "https://feeds.npr.org/1014/rss.xml", category: "politics" },
  { source: "PBS NewsHour", url: "https://www.pbs.org/newshour/feeds/rss/politics", category: "politics" },
  { source: "The Hill", url: "https://thehill.com/feed/", category: "politics" },
  { source: "CBS News", url: "https://www.cbsnews.com/latest/rss/politics", category: "politics" },
  { source: "Fox News", url: "https://moxie.foxnews.com/google-publisher/politics.xml", category: "politics" },
  { source: "ProPublica", url: "https://www.propublica.org/feeds/propublica/main", category: "politics" },
  { source: "Stateline", url: "https://stateline.org/feed/localFeed/", category: "politics" },
  { source: "Ballotpedia News", url: "https://news.ballotpedia.org/feed/", category: "politics" },
  { source: "NPR", url: "https://feeds.npr.org/1004/rss.xml", category: "world" },
  { source: "CBS News", url: "https://www.cbsnews.com/latest/rss/world", category: "world" },
  { source: "Fox News", url: "https://moxie.foxnews.com/google-publisher/world.xml", category: "world" },
  { source: "Al Jazeera", url: "https://www.aljazeera.com/xml/rss/all.xml", category: "world" },
];

// Reporting only: these sections are left out of every feed.
const SKIPPED_SECTIONS = /\/(opinions?|sports?)\//i;

const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

// Countries on the world map. Stories that name one are tagged "country:xx".
const COUNTRY_WORDS: Record<string, RegExp> = {
  gb: /\b(UK|U\.K\.|United Kingdom|Britain|British|England|Scotland|Wales|Northern Ireland)\b/,
  cn: /\b(China|Chinese|Beijing|Xi Jinping)\b/,
  ru: /\b(Russian?|Russians|Moscow|Kremlin|Putin)\b/,
  ua: /\b(Ukrain(?:e|ian|ians)|Kyiv|Zelenskyy?|Zelensky)\b/,
  de: /\b(German(?:y|s)?|Berlin|Bundestag)\b/,
  br: /\b(Brazil(?:ian|ians)?|Lula)\b/,
  in: /\b(India|Indian (?:government|economy|army|police|parliament|prime minister)|New Delhi|Modi)\b/,
};

export function countryTags(text: string): string[] {
  return Object.keys(COUNTRY_WORDS)
    .filter((code) => COUNTRY_WORDS[code].test(text))
    .map((code) => `country:${code}`);
}

const NAMED: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
  lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”", ndash: "–", mdash: "—", hellip: "…",
};

export function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, code: string) => {
    if (code[0] !== "#") return NAMED[code.toLowerCase()] ?? whole;
    const n = /^#x/i.test(code) ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
    return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : whole;
  });
}

const stripTags = (s: string) =>
  s.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ").replace(/<\/?[a-z!][^>]*>/gi, " ");

/** Feed text to plain text. Feeds often escape HTML once more, hence two passes. */
export function plainText(raw: string): string {
  const unwrapped = raw.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
  const once = decodeEntities(stripTags(unwrapped));
  return decodeEntities(stripTags(once)).replace(/\s+/g, " ").trim();
}

function tag(xml: string, name: string): string | null {
  const m = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i"));
  return m ? m[1] : null;
}

function attr(xml: string, name: string, attrName: string): string | null {
  const m = xml.match(new RegExp(`<${name}\\s[^>]*?\\b${attrName}=["']([^"']+)["']`, "i"));
  return m ? decodeEntities(m[1]) : null;
}

/** Drops tracking parameters, so one story keeps one address. Null if not a web link. */
export function cleanUrl(raw: string): string | null {
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    for (const key of [...u.searchParams.keys()]) {
      if (/^(utm_|traffic_source$|ftag$|cmpid$)/i.test(key)) u.searchParams.delete(key);
    }
    u.hash = "";
    return u.toString();
  } catch {
    return null;
  }
}

function findImage(body: string): string | null {
  const enclosure = body.match(/<enclosure\s[^>]*>/i)?.[0];
  const enclosureUrl =
    enclosure && !/type=["'](audio|video)/i.test(enclosure) ? attr(enclosure, "enclosure", "url") : null;
  const candidates = [
    attr(body, "media:content", "url"),
    attr(body, "media:thumbnail", "url"),
    enclosureUrl,
    plainText(tag(body, "image") ?? ""),
  ];
  return candidates.find((u): u is string => !!u && /^https?:\/\//i.test(u) && !/\.(mp4|mp3|m3u8)(\?|$)/i.test(u)) ?? null;
}

/** The byline, if the feed gives a name. Plain RSS <author> often holds "email (Name)". */
function findAuthor(body: string): string | null {
  const names = [...body.matchAll(/<dc:creator(?:\s[^>]*)?>([\s\S]*?)<\/dc:creator>/gi)].map((m) => plainText(m[1]));
  if (!names.length) {
    const author = tag(body, "author") ?? "";
    const text = plainText(tag(author, "name") ?? author);
    names.push(text.match(/^\S+@\S+\s*\((.+)\)$/)?.[1] ?? text);
  }
  return names.filter((n) => n && !n.includes("@")).join(", ").slice(0, 200) || null;
}

export function parseFeed(xml: string, feed: Feed, now = Date.now()): Story[] {
  const stories = new Map<string, Story>();
  for (const m of xml.matchAll(/<(item|entry)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/gi)) {
    const body = m[2];
    const title = plainText(tag(body, "title") ?? "").slice(0, 500);
    const url = cleanUrl(plainText(tag(body, "link") ?? "") || attr(body, "link", "href") || "");
    if (!title || !url || stories.has(url) || SKIPPED_SECTIONS.test(url)) continue;

    const dateText = plainText(tag(body, "pubDate") ?? tag(body, "published") ?? tag(body, "updated") ?? "");
    const parsed = Date.parse(dateText);
    // No date, or one in the future: treat the story as published now.
    const published = Number.isNaN(parsed) ? now : Math.min(parsed, now);
    if (now - published > MAX_AGE_MS) continue;

    const summary = plainText(tag(body, "description") ?? tag(body, "summary") ?? "").slice(0, 600) || null;
    stories.set(url, {
      source: feed.source,
      title,
      author: findAuthor(body),
      summary,
      url,
      image_url: findImage(body),
      category: feed.category,
      published_at: new Date(published).toISOString(),
      tags: [feed.category, feed.source.toLowerCase(), ...countryTags(`${title} ${summary ?? ""}`)],
    });
  }
  return [...stories.values()];
}
