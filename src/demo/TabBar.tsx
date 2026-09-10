import { Compass, Vote, Home, Library, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { DemoTab, useDemo } from "./DemoContext";

const tabs: { id: DemoTab; label: string; icon: typeof Compass }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "feed", label: "Feed", icon: MessageSquare },
  { id: "discover", label: "Discover", icon: Compass },
  { id: "track", label: "Votes", icon: Vote },
  { id: "library", label: "Civipedia", icon: Library },
];

export const TabBar = () => {
  const { tab, setTab, scrollActiveToTop } = useDemo();
  return (
    <nav
      aria-label="App navigation"
      style={{ paddingBottom: "max(8px, env(safe-area-inset-bottom))" }}
      className="absolute inset-x-0 bottom-0 z-30 border-t border-border/60 bg-background/95 backdrop-blur-md pb-2 pt-1.5"
    >
      <ul className="flex items-stretch justify-around px-1">
        {tabs.map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          return (
            <li key={id}>
              <button
                onClick={() => (active ? scrollActiveToTop() : setTab(id))}
                className={cn(
                  "flex min-h-12 min-w-14 flex-col items-center gap-0.5 px-2 py-1 transition-colors",
                  active ? "text-accent" : "text-muted-foreground"
                )}
                aria-label={label}
                aria-current={active ? "page" : undefined}
              >
                <Icon className={cn("h-5 w-5", active && "fill-accent/20")} strokeWidth={active ? 2.4 : 1.8} />
                <span className="text-xs font-medium">{label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
