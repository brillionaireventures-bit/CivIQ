import { describe, expect, it } from "vitest";
import { NEWS_SOURCES } from "@/data/newsSources";
import { searchText } from "@/services/newsService";
import { cleanUrl, type Feed, FEEDS, parseFeed, plainText } from "../../supabase/functions/_shared/rss";

const NOW = Date.parse("2026-12-30T04:00:00Z");
const feed: Feed = { source: "The Hill", url: "https://thehill.com/feed/", category: "politics" };
const rss = (items: string) => `<?xml version="1.0"?><rss><channel><title>x</title>${items}</channel></rss>`;
const item = (o: { title?: string; link?: string; date?: string; extra?: string }) =>
  `<item><title>${o.title ?? "T"}</title><link>${o.link ?? "https://a.com/1"}</link>` +
  `<pubDate>${o.date ?? "Wed, 30 Dec 2026 02:31:33 +0000"}</pubDate>${o.extra ?? ""}</item>`;

describe("parseFeed", () => {
  it("reads an RSS story as plain text", () => {
    const [s] = parseFeed(
      rss(item({
        title: "<![CDATA[Trump says talks are &quot;good&quot; &amp; Kyiv&#8217;s ready]]>",
        link: "https://a.com/1?utm_source=rss&id=7#top",
        extra: '<description>&lt;p&gt;Hello &amp;amp; bye&lt;/p&gt;</description><enclosure url="https://a.com/i.jpg" type="image/jpeg"/>',
      })), feed, NOW);
    expect(s).toEqual({
      source: "The Hill",
      title: "Trump says talks are \"good\" & Kyiv’s ready",
      author: null,
      summary: "Hello & bye",
      url: "https://a.com/1?id=7",
      image_url: "https://a.com/i.jpg",
      category: "politics",
      published_at: "2026-12-30T02:31:33.000Z",
      tags: ["politics", "the hill", "country:ua"],
    });
  });

  it("reads bylines, without email addresses", () => {
    const by = (extra: string) => parseFeed(rss(item({ extra })), feed, NOW)[0].author;
    expect(by("<dc:creator><![CDATA[Ana Ruiz]]></dc:creator><dc:creator>Bo Li</dc:creator>")).toBe("Ana Ruiz, Bo Li");
    expect(by("<author>news@a.com (Ana Ruiz)</author>")).toBe("Ana Ruiz");
    expect(by("<author>news@a.com</author>")).toBeNull();
    expect(by("<author><name>Ana Ruiz</name><email>a@a.com</email></author>")).toBe("Ana Ruiz");
  });

  it("reads Atom entries", () => {
    const [s] = parseFeed(
      `<feed><entry><title>A</title><link rel="alternate" href="https://a.com/x"/><updated>2026-12-29T00:00:00Z</updated></entry></feed>`,
      feed, NOW);
    expect(s).toMatchObject({ url: "https://a.com/x", published_at: "2026-12-29T00:00:00.000Z" });
  });

  it("keeps the other stories when one has a bad date, and never dates one in the future", () => {
    const got = parseFeed(rss(
      item({ link: "https://a.com/1", date: "not a date" }) +
      item({ link: "https://a.com/2", date: "Fri, 01 Jan 2027 00:00:00 +0000" }) +
      item({ link: "https://a.com/3" })), feed, NOW);
    expect(got.map((s) => s.published_at)).toEqual([
      "2026-12-30T04:00:00.000Z", "2026-12-30T04:00:00.000Z", "2026-12-30T02:31:33.000Z",
    ]);
  });

  it("skips repeats, opinion, sport, old stories and unsafe links", () => {
    const got = parseFeed(rss(
      item({ link: "https://a.com/1?utm_medium=a" }) + item({ link: "https://a.com/1" }) +
      item({ link: "https://a.com/opinion/2" }) + item({ link: "https://a.com/sports/3" }) +
      item({ link: "https://a.com/4", date: "Wed, 01 Jul 2026 00:00:00 +0000" }) +
      item({ link: "javascript:alert(1)" })), feed, NOW);
    expect(got.map((s) => s.url)).toEqual(["https://a.com/1"]);
  });

  it("finds images in media tags and plain image tags, but not videos", () => {
    const img = (extra: string) => parseFeed(rss(item({ extra })), feed, NOW)[0].image_url;
    expect(img('<media:content medium="image" url="https://a.com/m.jpg" width="9"/>')).toBe("https://a.com/m.jpg");
    expect(img("<image>https://a.com/c.jpg</image>")).toBe("https://a.com/c.jpg");
    expect(img('<enclosure type="video/mp4" url="https://a.com/v"/>')).toBeNull();
  });
});

describe("helpers", () => {
  it("removes markup and tracking", () => {
    expect(plainText("a <b>b</b> 5 &lt; 6")).toBe("a b 5 < 6");
    expect(cleanUrl("https://a.com/x?traffic_source=rss")).toBe("https://a.com/x");
    expect(cleanUrl("nope")).toBeNull();
  });
  it("cannot break out of a search filter", () => {
    expect(searchText('a"%,title.eq.{x}(b)')).not.toMatch(/["%,{}()]/);
  });
  it("has a label for every feed", () => {
    expect(FEEDS.filter((f) => !NEWS_SOURCES[f.source])).toEqual([]);
  });
});
