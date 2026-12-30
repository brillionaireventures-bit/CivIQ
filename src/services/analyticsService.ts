import { Capacitor } from "@capacitor/core";
import { supabase } from "@/integrations/supabase/client";

export type ArticleEvent =
  | "article_opened"
  | "full_story_clicked"
  | "returned_to_app"
  | "quiz_started_from_article";

export interface ArticleRef {
  key: string;
  source: string;
}

/** Records an anonymous event. Never add a ZIP, representative, device id or answer here. */
export function trackArticleEvent(event: ArticleEvent, article: ArticleRef): void {
  const platform = Capacitor.getPlatform();
  void supabase
    .from("analytics_events")
    .insert({ event, article_key: article.key, source: article.source.slice(0, 80), platform })
    .then(({ error }) => {
      if (error) console.warn("event not saved", event, error.message);
    });
}
