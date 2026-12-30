import { useQuery } from "@tanstack/react-query";
import { ChevronRight, ExternalLink } from "lucide-react";
import { NewsLink } from "@/components/news/NewsLink";
import { useLiveNews } from "@/hooks/useLiveNews";
import { useReaderOpen } from "@/hooks/useReaderOpen";
import { useSourceRules } from "@/services/sourceRulesService";
import {
  getCivicNews,
  getNewsByTopic,
  getNewsForRepresentative,
  timeAgo,
  type NewsStory,
} from "@/services/newsService";

const FALLBACK_IMG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 80'>
      <rect width='120' height='80' fill='hsl(220 30% 12%)'/>
      <text x='60' y='46' font-family='serif' font-size='34' font-weight='700'
        text-anchor='middle' fill='hsl(43 96% 56%)'>★</text>
    </svg>`,
  );

type Mode =
  | { mode: "civic" }
  | { mode: "topic"; topic: string }
  | { mode: "rep"; name: string };

interface Props {
  source: Mode;
  limit?: number;
  compact?: boolean;
  className?: string;
}

export const LiveNewsList = ({ source, limit = 10, compact, className }: Props) => {
  const key =
    source.mode === "civic"
      ? ["news", "civic"]
      : source.mode === "topic"
      ? ["news", "topic", source.topic]
      : ["news", "rep", source.name];

  useLiveNews();
  const readerOpen = useReaderOpen();
  const { data, isLoading, isError } = useQuery({
    queryKey: key,
    queryFn: () => {
      if (source.mode === "civic") return getCivicNews();
      if (source.mode === "topic") return getNewsByTopic(source.topic);
      return getNewsForRepresentative(source.name);
    },
    // Hold still while an article is open on top, once there is something to show.
    enabled: (q) => !readerOpen || q.state.data === undefined,
    staleTime: 5 * 60 * 1000,
    refetchInterval: 5 * 60 * 1000,
    retry: 1,
  });

  if (isLoading) {
    return (
      <ul className={`space-y-2 ${className ?? ""}`}>
        {Array.from({ length: compact ? 3 : 4 }).map((_, i) => (
          <li
            key={i}
            className="flex animate-pulse gap-3 rounded-xl border border-border/60 bg-card p-3"
          >
            <div className="h-16 w-20 shrink-0 rounded-lg bg-muted" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-3/4 rounded bg-muted" />
              <div className="h-3 w-full rounded bg-muted" />
              <div className="h-2.5 w-1/3 rounded bg-muted" />
            </div>
          </li>
        ))}
      </ul>
    );
  }

  if (isError || !data) {
    return (
      <p className={`rounded-xl border border-border/60 bg-card p-3 text-xs text-muted-foreground ${className ?? ""}`}>
        Could not load news.
      </p>
    );
  }

  const items = data.slice(0, limit);
  if (items.length === 0) {
    return (
      <p className={`rounded-xl border border-border/60 bg-card p-3 text-xs text-muted-foreground ${className ?? ""}`}>
        No related news right now.
      </p>
    );
  }

  return (
    <ul className={`space-y-2 ${className ?? ""}`}>
      {items.map((a, i) => (
        <NewsRow key={`${a.url}-${i}`} article={a} />
      ))}
    </ul>
  );
};

const NewsRow = ({ article }: { article: NewsStory }) => {
  const rules = useSourceRules()(article.source.name);
  const Arrow = rules.reader ? ChevronRight : ExternalLink;
  return (
    <li>
      <NewsLink
        id={article.key}
        url={article.url}
        source={article.source.name}
        className="group flex gap-3 rounded-xl border border-border/60 bg-card p-3 transition hover:border-accent/50"
      >
        <img
          src={(rules.image && article.urlToImage) || FALLBACK_IMG}
          alt=""
          loading="lazy"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = FALLBACK_IMG;
          }}
          className="h-16 w-20 shrink-0 rounded-lg object-cover ring-1 ring-border/60"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <span className="font-semibold text-foreground">{article.source.name}</span>
            <span>·</span>
            <span>{timeAgo(article.publishedAt)}</span>
            <Arrow className="ml-auto h-3 w-3 opacity-60 transition group-hover:opacity-100" />
          </div>
          <h4 className="mt-1 line-clamp-2 text-sm font-semibold leading-snug">
            {article.title}
          </h4>
          {article.description && (
            <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-muted-foreground">
              {article.description}
            </p>
          )}
        </div>
      </NewsLink>
    </li>
  );
};
