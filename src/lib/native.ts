import { Capacitor } from "@capacitor/core";
import { App } from "@capacitor/app";
import { Browser } from "@capacitor/browser";

/**
 * Native-only behaviour (Android hardware back button, external links in an
 * in-app browser). No-ops in the browser so web behaviour is unchanged.
 */
export async function initializeNative() {
  if (!Capacitor.isNativePlatform()) return;

  await App.addListener("backButton", ({ canGoBack }) => {
    if (canGoBack) window.history.back();
    else if (window.location.pathname !== "/") window.location.assign("/");
    else void App.exitApp();
  });

  document.addEventListener("click", (event) => {
    const link = (event.target as Element | null)?.closest("a");
    if (!link?.href || event.defaultPrevented) return;
    const url = new URL(link.href, window.location.href);
    if (["https:", "http:"].includes(url.protocol) && url.origin !== window.location.origin) {
      event.preventDefault();
      void Browser.open({ url: url.href }).catch(() =>
        window.open(url.href, "_blank", "noopener,noreferrer"),
      );
    }
  });
}
