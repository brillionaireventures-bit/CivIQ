import { Capacitor } from "@capacitor/core";
import type { PluginListenerHandle } from "@capacitor/core";
import { trackArticleEvent, type ArticleRef } from "@/services/analyticsService";

/** The address, if it is a normal web link. Anything else (javascript:, data:, …) is null. */
export function safeWebUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  try {
    const url = new URL(raw.trim());
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

let closedListener: PluginListenerHandle | null = null;

async function openNative(url: string, article?: ArticleRef) {
  const { InAppBrowser, DefaultSystemBrowserOptions } = await import("@capacitor/inappbrowser");
  await closedListener?.remove();
  closedListener = null;
  if (article) {
    closedListener = await InAppBrowser.addListener("browserClosed", () => {
      void closedListener?.remove();
      closedListener = null;
      trackArticleEvent("returned_to_app", article);
    });
  }
  await InAppBrowser.openInSystemBrowser({ url, options: DefaultSystemBrowserOptions });
}

/**
 * Opens a publisher's own page: the system in-app browser on iOS and Android, a
 * new tab on the web. Returns false when the address is not a web link.
 * Pass `article` to record when a native reader comes back.
 */
export function openArticle(rawUrl: string, article?: ArticleRef): boolean {
  const url = safeWebUrl(rawUrl);
  if (!url) return false;
  if (Capacitor.isNativePlatform()) {
    void openNative(url, article).catch((e) => {
      void closedListener?.remove();
      closedListener = null;
      console.warn("Could not open the article", e);
    });
  } else {
    window.open(url, "_blank", "noopener,noreferrer");
  }
  return true;
}
