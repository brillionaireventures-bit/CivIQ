import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { NewsLink } from "@/components/news/NewsLink";
import { useSourceRules } from "@/services/sourceRulesService";
import { timeAgo } from "@/services/newsService";

interface Row {
  id: string;
  article_key?: string;
  title: string;
  summary: string | null;
  url: string;
  image_url: string | null;
  source: string;
  category: string | null;
  published_at: string | null;
  tags: string[] | null;
}

interface Props {
  category: string;
  limit?: number;
}

export const RelatedNewsForBill = ({ category, limit = 3 }: Props) => {
  const [rows, setRows] = useState<Row[]>([]);
  const rulesFor = useSourceRules();

  useEffect(() => {
    let cancel = false;
    (async () => {
      const cat = category.toLowerCase();
      // Match either category text or any tag containing the category.
      const { data, error } = await supabase
        .from("news_articles")
        .select("*")
        .or(`category.ilike.%${cat}%,tags.cs.{${cat}}`)
        .order("published_at", { ascending: false })
        .limit(limit);
      if (cancel) return;
      if (!error && data) setRows(data as Row[]);
    })();
    return () => {
      cancel = true;
    };
  }, [category, limit]);

  if (rows.length === 0) return null;

  return (
    <ul className="space-y-2">
      {rows.map((r) => (
        <li key={r.id}>
          <NewsLink
            id={r.article_key ?? r.id}
            url={r.url}
            source={r.source}
            className="flex w-full gap-2 rounded-lg border border-border/60 bg-card p-2 text-left transition hover:border-accent/60"
          >
            <img
              src={(rulesFor(r.source).image && r.image_url) || "/placeholder.svg"}
              alt=""
              width={48}
              height={48}
              loading="lazy"
              className="h-12 w-12 shrink-0 rounded-md bg-muted object-cover"
              onError={(e) => ((e.target as HTMLImageElement).src = "/placeholder.svg")}
            />
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-[11px] font-semibold leading-snug">
                {r.title}
              </p>
              <p className="mt-0.5 text-[10px] text-muted-foreground">
                {r.source}
                {r.published_at ? ` · ${timeAgo(r.published_at)}` : ""}
              </p>
            </div>
          </NewsLink>
        </li>
      ))}
    </ul>
  );
};
