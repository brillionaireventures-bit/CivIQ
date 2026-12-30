import { ReactNode, useRef } from "react";
import { useFeedScroll } from "@/lib/feedSpot";
import { Home, PlusSquare, BookOpen, User as UserIcon, Library } from "lucide-react";
import { useFeed } from "../FeedContext";
import { CivicIndexBadge, INK, MUTED, NAVY, NAVY_2, BLUE, GOLD } from "./Badges";

/** Top-right shows the user's Civic Index on every screen, per spec. */
export const TopBar = ({ title, leading }: { title: string; leading?: ReactNode }) => {
  const { me, setScreen, setViewingUserId } = useFeed();
  return (
    <header
      className="sticky top-0 z-30 flex items-center justify-between border-b px-4 py-3 backdrop-blur-md"
      style={{ background: `${NAVY}E6`, borderColor: `${BLUE}20` }}
    >
      <div className="flex min-w-0 items-center gap-2">
        {leading}
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: GOLD }}>
            CivIQ Feed
          </p>
          <h1 className="truncate text-base font-bold leading-tight" style={{ color: INK }}>
            {title}
          </h1>
        </div>
      </div>
      <button
        onClick={() => {
          setViewingUserId(me.id);
          setScreen("profile");
        }}
        aria-label="Your Civic Index"
      >
        <CivicIndexBadge score={me.civicIndex} size="md" />
      </button>
    </header>
  );
};

export const FeedTabBar = () => {
  const { screen, setScreen, setViewingUserId, me } = useFeed();
  const tabs: { id: typeof screen | "civipedia"; label: string; icon: typeof Home; onTap?: () => void; href?: string }[] = [
    { id: "feed", label: "Feed", icon: Home },
    { id: "compose", label: "Post", icon: PlusSquare },
    { id: "quizzes", label: "Quizzes", icon: BookOpen },
    { id: "civipedia", label: "Civipedia", icon: Library, href: "/civipedia" },
    { id: "profile", label: "You", icon: UserIcon, onTap: () => setViewingUserId(me.id) },
  ];

  return (
    <nav
      className="sticky bottom-0 z-30 flex items-stretch justify-around border-t px-2 pb-2 pt-1.5 backdrop-blur-md"
      style={{ background: `${NAVY}EE`, borderColor: `${BLUE}20` }}
    >
      {tabs.map(({ id, label, icon: Icon, onTap, href }) => {
        const active = screen === id || (id === "quizzes" && screen === "quiz");
        return (
          <button
            key={id}
            onClick={() => {
              if (href) {
                window.location.href = href;
                return;
              }
              onTap?.();
              setScreen(id as typeof screen);
            }}
            className="flex flex-col items-center gap-0.5 px-3 py-1"
            style={{ color: active ? GOLD : MUTED }}
          >
            <Icon className="h-5 w-5" strokeWidth={active ? 2.6 : 1.8} />
            <span className="text-[10px] font-semibold">{label}</span>
          </button>
        );
      })}
    </nav>
  );
};

import { useFeedEmbedded } from "../FeedApp";

export const FeedShell = ({ children, hideNav = false }: { children: ReactNode; hideNav?: boolean }) => {
  const embedded = useFeedEmbedded();
  const scrollRef = useRef<HTMLDivElement>(null);
  useFeedScroll("feed", scrollRef);
  return (
    <div
      className="flex h-full w-full flex-col overflow-hidden"
      style={{ background: NAVY, color: INK }}
    >
      <div ref={scrollRef} data-feed-scroll="feed" className="flex-1 overflow-y-auto">{children}</div>
      {!hideNav && !embedded && <FeedTabBar />}
    </div>
  );
};

export { NAVY, NAVY_2, INK, MUTED, BLUE, GOLD };
