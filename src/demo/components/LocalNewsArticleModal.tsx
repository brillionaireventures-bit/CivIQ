import { useEffect } from "react";
import { createPortal } from "react-dom";
import { X, ExternalLink } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import type { NewsApiArticle } from "@/services/newsService";

interface Props {
  article: NewsApiArticle | null;
  onClose: () => void;
}

export const LocalNewsArticleModal = ({ article, onClose }: Props) => {
  const isMobile = useIsMobile();

  useEffect(() => {
    if (!article) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [article, onClose]);

  if (!article) return null;

  const node = (
    <div
      className="fixed inset-0 z-[100] flex bg-black/60 backdrop-blur-sm"
      onClick={onClose}
      style={{ alignItems: isMobile ? "flex-end" : "center", justifyContent: "center" }}
    >
      <div
        className="relative flex w-full flex-col overflow-hidden bg-background shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: isMobile ? "100%" : "900px",
          height: isMobile ? "92%" : "90%",
          borderRadius: isMobile ? "20px 20px 0 0" : "16px",
        }}
      >
        <header className="flex items-center gap-2 border-b border-border bg-card px-4 py-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{article.title}</p>
            <p className="truncate text-[11px] text-muted-foreground">
              {article.source.name}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Close article"
          >
            <X className="h-4 w-4" />
          </button>
        </header>
        <iframe
          src={article.url}
          title={article.title}
          className="flex-1 w-full border-0 bg-background"
          sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
          referrerPolicy="no-referrer"
        />
        <footer className="flex items-center justify-between border-t border-border bg-card px-4 py-2 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <ExternalLink className="h-3 w-3" /> In-app reader
          </span>
          <span className="truncate">{article.source.name}</span>
        </footer>
      </div>
    </div>
  );

  return createPortal(node, document.body);
};
