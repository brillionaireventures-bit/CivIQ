import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PhoneFrameProps {
  children: ReactNode;
  className?: string;
}

/**
 * Realistic iPhone-style frame for showcasing the demo.
 * Uses CSS only — no images required.
 */
export const PhoneFrame = ({ children, className }: PhoneFrameProps) => (
  <div
    className={cn(
      "relative mx-auto w-[320px] sm:w-[360px] aspect-[9/19.5] rounded-[3rem] bg-[hsl(222_47%_8%)] p-[10px] shadow-phone",
      className
    )}
  >
    {/* Side buttons */}
    <span className="absolute left-[-2px] top-[110px] h-8 w-[3px] rounded-l bg-[hsl(222_30%_15%)]" />
    <span className="absolute left-[-2px] top-[160px] h-14 w-[3px] rounded-l bg-[hsl(222_30%_15%)]" />
    <span className="absolute left-[-2px] top-[230px] h-14 w-[3px] rounded-l bg-[hsl(222_30%_15%)]" />
    <span className="absolute right-[-2px] top-[180px] h-20 w-[3px] rounded-r bg-[hsl(222_30%_15%)]" />

    <div className="relative h-full w-full overflow-hidden rounded-[2.4rem] bg-background">
      {/* Dynamic island */}
      <div className="pointer-events-none absolute left-1/2 top-2 z-50 h-7 w-24 -translate-x-1/2 rounded-full bg-[hsl(222_47%_8%)]" />
      {children}
    </div>
  </div>
);
