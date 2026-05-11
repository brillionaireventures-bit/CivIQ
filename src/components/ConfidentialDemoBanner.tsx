import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Lock } from "lucide-react";

const STORAGE_KEY = "civiq:confidential-demo";

export const ConfidentialDemoBanner = () => {
  const [params] = useSearchParams();
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (params.get("demo") === "true") {
      sessionStorage.setItem(STORAGE_KEY, "1");
      setActive(true);
    } else if (sessionStorage.getItem(STORAGE_KEY) === "1") {
      setActive(true);
    }
  }, [params]);

  if (!active) return null;

  return (
    <div className="sticky top-0 z-[100] w-full border-b border-secondary/40 bg-secondary text-secondary-foreground shadow-md">
      <div className="container flex items-start gap-2 py-2 text-[11px] font-medium leading-snug md:items-center md:text-xs">
        <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 md:mt-0" />
        <p>
          <span className="font-bold">Confidential demonstration of CivIQ™</span> by
          Brillionaire Ventures. All concepts, designs, and features are proprietary
          and protected. © 2026 Brillionaire Ventures. Unauthorized recording,
          reproduction, or redistribution is prohibited.
        </p>
      </div>
    </div>
  );
};
