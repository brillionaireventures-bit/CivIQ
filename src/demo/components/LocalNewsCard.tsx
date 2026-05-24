import { useState } from "react";
import { timeAgo, type NewsApiArticle } from "@/services/newsService";

interface Props {
  article: NewsApiArticle;
  onOpen: (a: NewsApiArticle) => void;
}

export const LocalNewsCard = ({ article, onOpen }: Props) => {
  const [imgError, setImgError] = useState(false);
  const src = !imgError && article.urlToImage ? article.urlToImage : "/placeholder.svg";
  return (
    <button
      type="button"
      onClick={() => onOpen(article)}
      className="group flex w-full gap-3 rounded-xl border border-border/60 bg-card p-3 text-left transition-all hover:border-accent/60 hover:shadow-soft"
    >
      <img
        src={src}
        alt=""
        width={80}
        height={80}
        loading="lazy"
        onError={() => setImgError(true)}
        className="h-20 w-20 shrink-0 rounded-lg object-cover ring-1 ring-border"
      />
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-sm font-semibold leading-snug">
          {article.title}
        </p>
        {article.description && (
          <p className="mt-1 line-clamp-2 text-[11px] text-muted-foreground">
            {article.description}
          </p>
        )}
        <div className="mt-1.5 flex items-center gap-1.5 text-[10px] text-muted-foreground">
          <span className="font-semibold uppercase tracking-wider">
            {article.source.name}
          </span>
          <span>·</span>
          <span>{timeAgo(article.publishedAt)}</span>
        </div>
      </div>
    </button>
  );
};

export const LocalNewsCardSkeleton = () => (
  <div className="flex w-full gap-3 rounded-xl border border-border/60 bg-card p-3">
    <div className="h-20 w-20 shrink-0 animate-pulse rounded-lg bg-muted" />
    <div className="flex-1 space-y-2">
      <div className="h-3 w-5/6 animate-pulse rounded bg-muted" />
      <div className="h-3 w-4/6 animate-pulse rounded bg-muted" />
      <div className="h-2.5 w-2/6 animate-pulse rounded bg-muted" />
    </div>
  </div>
);
