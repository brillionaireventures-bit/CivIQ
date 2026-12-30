import { beforeEach, describe, expect, it, vi } from "vitest";

const native = vi.hoisted(() => ({ on: false, closed: null as null | (() => void), opened: [] as string[] }));
const events = vi.hoisted(() => [] as Record<string, unknown>[]);

vi.mock("@capacitor/core", () => ({
  Capacitor: { isNativePlatform: () => native.on, getPlatform: () => (native.on ? "ios" : "web") },
}));
vi.mock("@capacitor/inappbrowser", () => ({
  DefaultSystemBrowserOptions: {},
  InAppBrowser: {
    addListener: async (_: string, fn: () => void) => {
      native.closed = fn;
      return { remove: async () => void (native.closed = null) };
    },
    openInSystemBrowser: async ({ url }: { url: string }) => void native.opened.push(url),
  },
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ insert: async (row: Record<string, unknown>) => (events.push(row), { error: null }) }) },
}));

import { openArticle, safeWebUrl } from "@/lib/openArticle";
import { getArticle, ArticleNotFoundError, toArticle } from "@/services/newsService";

const ref = { key: "0".repeat(32), source: "NPR" };

beforeEach(() => {
  native.on = false;
  native.closed = null;
  native.opened.length = 0;
  events.length = 0;
});

describe("openArticle", () => {
  it.each(["javascript:alert(1)", "data:text/html,x", "file:///etc/passwd", "intent://x", "/news", "", null])(
    "refuses %s",
    (url) => expect(safeWebUrl(url)).toBeNull(),
  );

  it("opens a new tab on the web, without access to CivIQ", () => {
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    expect(openArticle("https://a.com/x", ref)).toBe(true);
    expect(open).toHaveBeenCalledWith("https://a.com/x", "_blank", "noopener,noreferrer");
    expect(openArticle("javascript:alert(1)")).toBe(false);
    expect(open).toHaveBeenCalledTimes(1);
    expect(events).toEqual([]);
    open.mockRestore();
  });

  it("uses the system browser on phones and records the return once", async () => {
    native.on = true;
    openArticle("https://a.com/x", ref);
    await vi.waitFor(() => expect(native.opened).toEqual(["https://a.com/x"]));
    native.closed!();
    expect(native.closed).toBeNull();
    expect(events).toEqual([{ event: "returned_to_app", article_key: ref.key, source: "NPR", platform: "ios" }]);
  });
});

describe("articles", () => {
  const row = {
    id: "3f2a9c1e-5b7d-4e8a-9c21-7d4e5f6a8b90", article_key: ref.key, source: "NPR", title: "T", url: "https://a.com",
    summary: "AI text", source_summary: "Feed text", ai_summarized_at: "2026-12-30T00:00:00Z",
    image_url: null, published_at: null, created_at: "2026-12-30T00:00:00Z",
  };

  it("shows the publisher's words, never the AI rewrite", () => {
    expect(toArticle(row).description).toBe("Feed text");
    expect(toArticle({ ...row, source_summary: null }).description).toBeNull();
    expect(toArticle({ ...row, summary: "Feed text", source_summary: null, ai_summarized_at: null }).description).toBe("Feed text");
  });

  it("rejects ids that can't be a story", async () => {
    await expect(getArticle("n1")).rejects.toBeInstanceOf(ArticleNotFoundError);
  });
});
