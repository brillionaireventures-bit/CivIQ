import { Compass, Vote, Newspaper, GraduationCap, User, MessagesSquare, Home } from "lucide-react";
import { cn } from "@/lib/utils";
import { DemoTab, useDemo } from "./DemoContext";

const tabs: { id: DemoTab; label: string; icon: typeof Compass }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "feed", label: "Feed", icon: MessagesSquare },
  { id: "discover", label: "Discover", icon: Compass },
  { id: "track", label: "Votes", icon: Vote },
  { id: "news", label: "News", icon: Newspaper },
  { id: "learn", label: "Learn", icon: GraduationCap },
  { id: "profile", label: "You", icon: User },
];

export const TabBar = () => {
  const { tab, setTab } = useDemo();
  return (
    <nav className="absolute inset-x-0 bottom-0 z-40 border-t border-border/60 bg-background/95 backdrop-blur-md pb-2 pt-1.5">
      <ul className="flex items-stretch justify-around px-1">
        {tabs.map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          return (
            <li key={id}>
              <button
                onClick={() => setTab(id)}
                className={cn(
                  "flex flex-col items-center gap-0.5 px-1.5 py-1 transition-colors",
                  active ? "text-accent" : "text-muted-foreground"
                )}
                aria-label={label}
              >
                <Icon className={cn("h-5 w-5", active && "fill-accent/20")} strokeWidth={active ? 2.4 : 1.8} />
                <span className="text-[10px] font-medium">{label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
