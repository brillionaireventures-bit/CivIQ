// What each publisher lets CivIQ do with its stories (table licensed_sources).
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface SourceRules {
  /** May CivIQ show its own page before the publisher's? If not, cards link straight out. */
  reader: boolean;
  image: boolean;
  /** Nothing collects full text today. Check this before anything ever shows it. */
  fullText: boolean;
}

const UNLISTED: SourceRules = { reader: true, image: false, fullText: false };

// Used until the table has loaded, or if it can't be.
const FALLBACK: Record<string, SourceRules> = {
  "Fox News": { reader: false, image: false, fullText: false },
};

async function loadRules(): Promise<Record<string, SourceRules>> {
  const { data, error } = await supabase
    .from("licensed_sources")
    .select("source, allow_reader, allow_image, allow_full_text");
  if (error) throw error;
  return Object.fromEntries(
    data.map((r) => [r.source, { reader: r.allow_reader, image: r.allow_image, fullText: r.allow_full_text }]),
  );
}

export function useSourceRules(): (source: string) => SourceRules {
  const { data } = useQuery({
    queryKey: ["source-rules"],
    queryFn: loadRules,
    staleTime: 60 * 60 * 1000,
    retry: 1,
  });
  const rules = data ?? FALLBACK;
  return (source) => rules[source] ?? UNLISTED;
}
