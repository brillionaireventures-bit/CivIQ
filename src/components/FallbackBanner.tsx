import { Info } from "lucide-react";

export function FallbackBanner({ message = "Showing cached data" }: { message?: string }) {
  return (
    <div className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-muted/60 px-3 py-1 text-[11px] text-muted-foreground">
      <Info className="h-3 w-3" /> {message}
    </div>
  );
}
