import logo from "@/assets/civiq-logo.png";
import { cn } from "@/lib/utils";

export const Logo = ({
  className,
  showWordmark = true,
  variant = "ink",
}: {
  className?: string;
  showWordmark?: boolean;
  variant?: "ink" | "paper";
}) => (
  <div className={cn("flex items-center gap-2", className)}>
    <img
      src={logo}
      alt="CivIQ logo"
      width={32}
      height={32}
      draggable={false}
      onContextMenu={(e) => e.preventDefault()}
      className="h-8 w-8 object-contain select-none"
    />
    {showWordmark && (
      <span
        className={cn(
          "font-display text-xl font-bold tracking-tight",
          variant === "ink" ? "text-foreground" : "text-background"
        )}
      >
        CivIQ
      </span>
    )}
  </div>
);
