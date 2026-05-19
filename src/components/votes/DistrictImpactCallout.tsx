import { Lightbulb } from "lucide-react";
import { districtImpact } from "@/data/votesEnrichment";

export const DistrictImpactCallout = ({ billId }: { billId: string }) => {
  const impact = districtImpact[billId];
  if (!impact) return null;
  return (
    <div className="rounded-2xl border border-accent/30 bg-accent/10 p-3">
      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-accent-foreground/80">
        <Lightbulb className="h-3.5 w-3.5" />
        What this meant for you
      </div>
      <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        Based on your district {impact.district}
      </p>
      <p className="mt-1.5 text-sm leading-snug text-foreground">{impact.detail}</p>
      {impact.affected > 0 && (
        <p className="mt-1.5 font-display text-lg font-bold tabular-nums text-accent">
          {impact.affected.toLocaleString()} <span className="text-xs font-medium text-muted-foreground">people affected</span>
        </p>
      )}
    </div>
  );
};
