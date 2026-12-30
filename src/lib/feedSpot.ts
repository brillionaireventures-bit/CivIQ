// Where the reader was when they opened an article.
//
// Normally the feed stays loaded under the article, so Back just reveals it.
// If the page is refreshed while an article is open, the feed underneath is
// built again; these helpers put its tab and scroll position back.
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

const KEY = "civiq:feed-spot";
const WINDOW = "window";

interface Spot {
  views: Record<string, string>;
  scroll: Record<string, number>;
}

const currentViews: Record<string, string> = {};

/** True while an article that was opened from a feed is showing. */
function loadedOverFeed(): boolean {
  return window.location.pathname.startsWith("/news/") && !!window.history.state?.usr?.backgroundLocation;
}

function readSpot(): Spot | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Spot) : null;
  } catch {
    return null;
  }
}

let restored: Spot | null = loadedOverFeed() ? readSpot() : null;

/** Call when the article closes, so later visits to a feed start fresh. */
export function forgetRestoredSpot() {
  restored = null;
}

let opener: HTMLElement | null = null;

/** Gives keyboard focus back to the card that opened the article. */
export function focusOpener() {
  opener?.focus({ preventScroll: true });
  opener = null;
}

/** Call when a card opens an article. */
export function saveFeedSpot(el: HTMLElement) {
  opener = el;
  const scroll: Record<string, number> = { [WINDOW]: window.scrollY };
  const area = el.closest<HTMLElement>("[data-feed-scroll]");
  if (area?.dataset.feedScroll) scroll[area.dataset.feedScroll] = area.scrollTop;
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ views: currentViews, scroll } satisfies Spot));
  } catch {
    /* storage unavailable: Back still works without a refresh */
  }
}

/** Like useState for a tab or filter, but survives a refresh made while an article is open. */
export function useFeedView<T extends string>(name: string, initial: T | (() => T), allowed: readonly T[]) {
  const [value, setValue] = useState<T>(() => {
    const saved = restored?.views[name] as T | undefined;
    const first =
      saved !== undefined && allowed.includes(saved) ? saved : typeof initial === "function" ? initial() : initial;
    currentViews[name] = first;
    return first;
  });
  // Recorded only when changed: /demo keeps a hidden second copy of each screen
  // for the other screen size, and its untouched value must not win.
  const change = useCallback(
    (next: T) => {
      currentViews[name] = next;
      setValue(next);
    },
    [name],
  );
  return [value, change] as const;
}

/**
 * Restores a scroll area marked data-feed-scroll={name}, or the page itself when
 * `ref` is left out. Waits for the content to be tall enough.
 */
export function useFeedScroll(name: string, ref?: RefObject<HTMLElement>) {
  const target = useRef(restored?.scroll[ref ? name : WINDOW]);
  useEffect(() => {
    const top = target.current;
    if (!top) return;
    const started = Date.now();
    const stop = () => window.clearInterval(timer);
    const timer = window.setInterval(() => {
      const el = ref ? ref.current : document.scrollingElement;
      if (el && el.scrollHeight - el.clientHeight >= top) {
        el.scrollTop = top;
        target.current = undefined;
        stop();
      } else if (Date.now() - started > 10_000) stop();
    }, 100);
    // Scrolling the feed itself wins. Scrolling the article on top doesn't count.
    const onScroll = () => {
      if (!loadedOverFeed()) stop();
    };
    window.addEventListener("wheel", onScroll);
    window.addEventListener("touchmove", onScroll);
    return () => {
      stop();
      window.removeEventListener("wheel", onScroll);
      window.removeEventListener("touchmove", onScroll);
    };
  }, [ref]);
}
