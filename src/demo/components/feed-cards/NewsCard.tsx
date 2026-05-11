import { ExternalLink, Share2 } from "lucide-react";
import type { NewsArticle } from "@/data/civiq";

const fmtAgo = (iso: string) => {
  const d = new Date(iso).getTime();
  const diff = (Date.now() - d) / 36e5;
  if (diff < 1) return `${Math.max(1, Math.round(diff * 60))}m`;
  if (diff < 24) return `${Math.round(diff)}h`;
  return `${Math.round(diff / 24)}d`;
};

export const NewsCard = ({ article }: { article: NewsArticle }) => {
  const share = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (navigator.share) navigator.share({ title: article.headline, url: article.url }).catch(() => {});
    else navigator.clipboard?.writeText(article.url).catch(() => {});
  };
  return (
    <a
      href={article.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block rounded-2xl border border-border bg-card p-4 transition hover:border-accent/40"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="text-[11px] text-muted-foreground">
          <span className="font-semibold text-foreground">{article.source}</span>
          <span className="mx-1">·</span>
          <span>{fmtAgo(article.publishedAt)} ago</span>
        </div>
        <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
      </div>
      <h3 className="mt-2 line-clamp-2 font-display text-base font-bold leading-snug">
        {article.headline}
      </h3>
      <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{article.summary}</p>
      <div className="mt-3 flex items-center justify-between">
        <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {article.category}
        </span>
        <button
          onClick={share}
          aria-label="Share"
          className="rounded-full p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
        >
          <Share2 className="h-4 w-4" />
        </button>
      </div>
    </a>
  );
};
