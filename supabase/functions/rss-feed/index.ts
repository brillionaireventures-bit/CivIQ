const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const ALLOWED_HOSTS = new Set([
  "feeds.reuters.com",
  "feeds.npr.org",
  "www.pbs.org",
  "thehill.com",
  "www.politico.com",
  "www.congress.gov",
]);

interface RssItem {
  title: string;
  link: string;
  description: string;
  pubDate: string;
}

function decodeEntities(s: string): string {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(parseInt(n, 10)));
}

function stripHtml(s: string): string {
  return decodeEntities(s).replace(/<[^>]+>/g, "").trim();
}

function getTag(block: string, tag: string): string {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i");
  const m = block.match(re);
  return m ? m[1] : "";
}

function parseRss(xml: string): RssItem[] {
  const items: RssItem[] = [];
  // RSS 2.0 <item>
  const itemRe = /<item[\s>][\s\S]*?<\/item>/gi;
  let m: RegExpExecArray | null;
  while ((m = itemRe.exec(xml)) !== null) {
    const block = m[0];
    items.push({
      title: stripHtml(getTag(block, "title")),
      link: stripHtml(getTag(block, "link")),
      description: stripHtml(getTag(block, "description")).slice(0, 320),
      pubDate: stripHtml(getTag(block, "pubDate")),
    });
  }
  if (items.length > 0) return items;

  // Atom <entry>
  const entryRe = /<entry[\s>][\s\S]*?<\/entry>/gi;
  while ((m = entryRe.exec(xml)) !== null) {
    const block = m[0];
    const linkMatch = block.match(/<link[^>]*href=["']([^"']+)["']/i);
    items.push({
      title: stripHtml(getTag(block, "title")),
      link: linkMatch ? linkMatch[1] : "",
      description: stripHtml(getTag(block, "summary") || getTag(block, "content")).slice(0, 320),
      pubDate: stripHtml(getTag(block, "updated") || getTag(block, "published")),
    });
  }
  return items;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const target = url.searchParams.get("url");
    if (!target) {
      return new Response(JSON.stringify({ error: "Missing url param" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const parsed = new URL(target);
    if (!ALLOWED_HOSTS.has(parsed.hostname)) {
      return new Response(JSON.stringify({ error: "Host not allowed" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const res = await fetch(parsed.toString(), {
      headers: { "User-Agent": "CivIQ-RSS/1.0", Accept: "application/rss+xml, application/xml, text/xml" },
    });
    if (!res.ok) {
      return new Response(JSON.stringify({ error: `Upstream ${res.status}` }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const xml = await res.text();
    const items = parseRss(xml).slice(0, 20);

    return new Response(JSON.stringify({ items }), {
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=300",
      },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
