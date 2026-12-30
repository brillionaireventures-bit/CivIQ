import type { CSSProperties, MouseEvent, ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { saveFeedSpot } from "@/lib/feedSpot";
import { openArticle, safeWebUrl } from "@/lib/openArticle";
import { useSourceRules } from "@/services/sourceRulesService";

interface Props {
  /** Article key, or the row id for older cached stories. */
  id: string;
  url: string;
  source: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

const isPlainClick = (e: MouseEvent) =>
  e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

/**
 * The link around every news card. Opens the story inside CivIQ, on top of the
 * current screen. Sources whose terms don't allow a page in between open directly.
 */
export const NewsLink = ({ id, url, source, className, style, children }: Props) => {
  const location = useLocation();
  const rules = useSourceRules()(source);

  if (rules.reader) {
    return (
      <Link
        to={`/news/${encodeURIComponent(id)}`}
        state={{ backgroundLocation: location }}
        onClick={(e) => saveFeedSpot(e.currentTarget)}
        className={className}
        style={style}
      >
        {children}
      </Link>
    );
  }

  const href = safeWebUrl(url);
  if (!href) return <div className={className} style={style}>{children}</div>;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => {
        if (!isPlainClick(e)) return;
        e.preventDefault();
        openArticle(href);
      }}
      className={className}
      style={style}
    >
      {children}
      <span className="sr-only"> (opens on {source})</span>
    </a>
  );
};
