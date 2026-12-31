import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Capacitor } from "@capacitor/core";
import { ArrowLeft, ExternalLink, Share2 } from "lucide-react";
import { toast } from "sonner";
import { WhyItMatters } from "@/components/news/WhyItMatters";
import { NEWS_SOURCES } from "@/data/newsSources";
import { openArticle, safeWebUrl } from "@/lib/openArticle";
import { trackArticleEvent } from "@/services/analyticsService";
import { ArticleNotFoundError, getArticle, type Article } from "@/services/newsService";
import { useSourceRules } from "@/services/sourceRulesService";

// The same navy palette and type as Discover and World View.
const BG = "#0A0E1A";
const SURFACE = "#111827";
const BORDER = "#1E2D45";
const ACCENT = "#1D6FE8";
const MUTED = "#8899BB";
const TEXT = "#F9FAFB";
const BODY = "#CBD5E1";
const SANS = "'DM Sans', sans-serif";
const SERIF = "'Playfair Display', serif";

// In the phone apps the page's own address is local to the device.
const SITE = "https://civiqforus.com";

const publishDate = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { dateStyle: "long", timeStyle: "short" });

const ArticleReader = () => {
  const { id = "" } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const rulesFor = useSourceRules();
  const backRef = useRef<HTMLButtonElement>(null);
  const openedRef = useRef<string | null>(null);

  const { data: article, error, isLoading, refetch } = useQuery({
    queryKey: ["article", id],
    queryFn: () => getArticle(id),
    staleTime: Infinity,
    retry: (count, e) => !(e instanceof ArticleNotFoundError) && count < 2,
  });
  const rules = article ? rulesFor(article.source) : null;

  // "default" means this is the first page of the visit, such as a shared link.
  const goBack = () => (location.key === "default" ? navigate("/news", { replace: true }) : navigate(-1));
  const goBackRef = useRef(goBack);
  goBackRef.current = goBack;

  useEffect(() => {
    backRef.current?.focus({ preventScroll: true });
    // Captured first, so Escape closes the article and not the screen underneath.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopImmediatePropagation();
      goBackRef.current();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, []);

  useEffect(() => {
    if (!article) return;
    const before = document.title;
    document.title = `${article.title} · CivIQ`;
    return () => {
      document.title = before;
    };
  }, [article]);

  const showsStory = !!article && !!rules?.reader;
  useEffect(() => {
    if (!article || !showsStory || openedRef.current === article.key) return;
    openedRef.current = article.key;
    trackArticleEvent("article_opened", article);
  }, [article, showsStory]);

  const share = async (a: Article) => {
    const url = `${Capacitor.isNativePlatform() ? SITE : window.location.origin}/news/${a.key}`;
    if (navigator.share) {
      await navigator.share({ title: a.title, url }).catch(() => undefined);
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied");
    } catch {
      toast.error("Couldn't copy the link");
    }
  };

  return (
    <div
      role="main"
      aria-label="Article"
      className="fixed inset-0 z-[120] overflow-y-auto overscroll-contain"
      style={{ background: BG, color: TEXT, fontFamily: SANS }}
    >
      <header
        className="sticky top-0 z-10 border-b"
        style={{ background: BG, borderColor: BORDER, paddingTop: "env(safe-area-inset-top)" }}
      >
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
          <button
            ref={backRef}
            type="button"
            onClick={goBack}
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-semibold"
            style={{ color: TEXT }}
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          {showsStory && (
            <button
              type="button"
              onClick={() => void share(article)}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-semibold"
              style={{ color: MUTED }}
            >
              <Share2 className="h-4 w-4" /> Share
            </button>
          )}
        </div>
      </header>

      <div className="mx-auto max-w-2xl px-5 pb-16 pt-6">
        {isLoading ? (
          <div role="status" aria-label="Loading story" className="animate-pulse space-y-4">
            <div className="h-3 w-32 rounded" style={{ background: SURFACE }} />
            <div className="h-8 w-full rounded" style={{ background: SURFACE }} />
            <div className="h-8 w-3/4 rounded" style={{ background: SURFACE }} />
            <div className="h-24 w-full rounded" style={{ background: SURFACE }} />
          </div>
        ) : error || !article ? (
          <Problem
            missing={error instanceof ArticleNotFoundError}
            onRetry={() => void refetch()}
            onNewsroom={() => navigate("/news", { replace: true })}
          />
        ) : showsStory ? (
          <>
            <Story article={article} image={rules.image ? safeWebUrl(article.imageUrl) : null} />
            <WhyItMatters key={article.key} article={article} />
          </>
        ) : (
          <div className="space-y-5 pt-10 text-center">
            <p style={{ color: BODY }}>This story can only be read on {article.source}.</p>
            <FullStoryButton article={article} />
          </div>
        )}
      </div>
    </div>
  );
};

const Story = ({ article, image }: { article: Article; image: string | null }) => (
  <article>
    <p className="text-xs font-bold uppercase tracking-widest" style={{ color: ACCENT }}>
      <span aria-hidden>{NEWS_SOURCES[article.source]?.icon ?? "📰"}</span> {article.source}
    </p>
    <h1
      className="mt-3 text-[28px] leading-tight md:text-4xl md:leading-tight"
      style={{ fontFamily: SERIF, fontWeight: 700 }}
    >
      {article.title}
    </h1>
    <p className="mt-3 text-sm" style={{ color: MUTED }}>
      {article.author && <span>By {article.author} · </span>}
      <time dateTime={article.publishedAt}>{publishDate(article.publishedAt)}</time>
    </p>
    {image && (
      <img
        src={image}
        alt=""
        className="mt-6 w-full rounded-xl"
        style={{ border: `1px solid ${BORDER}` }}
        onError={(e) => (e.currentTarget.style.display = "none")}
      />
    )}
    {article.description && (
      <p className="mt-6 text-[17px] leading-relaxed" style={{ color: BODY }}>
        {article.description}
      </p>
    )}
    <div className="mt-8">
      <FullStoryButton article={article} />
    </div>
  </article>
);

const FullStoryButton = ({ article }: { article: Article }) => {
  const href = safeWebUrl(article.url);
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => {
        trackArticleEvent("full_story_clicked", article);
        // Ctrl, Shift and similar clicks keep their normal browser meaning.
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        openArticle(href, article);
      }}
      className="flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-[15px] font-semibold transition hover:opacity-90"
      style={{ background: ACCENT, color: "#FFFFFF" }}
    >
      Read full story at {article.source} <ExternalLink className="h-4 w-4" aria-hidden />
    </a>
  );
};

const Problem = ({ missing, onRetry, onNewsroom }: { missing: boolean; onRetry: () => void; onNewsroom: () => void }) => (
  <div role="alert" className="pt-10 text-center">
    <h1 className="text-2xl" style={{ fontFamily: SERIF, fontWeight: 700 }}>
      {missing ? "This story isn't available" : "Couldn't load this story"}
    </h1>
    <p className="mt-2 text-sm" style={{ color: MUTED }}>
      {missing ? "The link may be wrong, or the story was removed." : "Check your connection and try again."}
    </p>
    <button
      type="button"
      onClick={missing ? onNewsroom : onRetry}
      className="mt-6 rounded-xl px-5 py-3 text-sm font-semibold"
      style={{ background: ACCENT, color: "#FFFFFF" }}
    >
      {missing ? "Go to the newsroom" : "Try again"}
    </button>
  </div>
);

export default ArticleReader;
