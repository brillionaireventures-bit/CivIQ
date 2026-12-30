import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/** Reloads the news on screen shortly after new stories are saved. */
export function useLiveNews() {
  const queryClient = useQueryClient();
  useEffect(() => {
    let timer: number | undefined;
    const channel = supabase
      .channel(`news-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "news_articles" }, () => {
        // One check can save many stories at once: reload a single time.
        window.clearTimeout(timer);
        timer = window.setTimeout(() => queryClient.invalidateQueries({ queryKey: ["news"] }), 1500);
      })
      .subscribe();
    return () => {
      window.clearTimeout(timer);
      supabase.removeChannel(channel);
    };
  }, [queryClient]);
}
