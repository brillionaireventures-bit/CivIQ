import { useEffect, useRef, useState } from "react";
import { DemoProvider, DemoTab, useDemo } from "./DemoContext";
import { TabBar } from "./TabBar";
import { DiscoverScreen } from "./screens/DiscoverScreen";
import { TrackScreen } from "./screens/TrackScreen";
import { NewsScreen } from "./screens/NewsScreen";
import { LibraryScreen } from "./screens/LibraryScreen";
import { ProfileScreen } from "./screens/ProfileScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { X } from "lucide-react";
import { SwipeNavigator } from "@/components/SwipeNavigator";
import { EdgeArrow } from "@/components/EdgeArrow";
import { SwipeHint } from "@/components/SwipeHint";
import { cn } from "@/lib/utils";

const TAB_ORDER: DemoTab[] = ["home", "discover", "track", "news", "library"];

const ScreenSwitcher = () => {
  const { tab, setTab, profileOpen, setProfileOpen } = useDemo();
  const prevTab = useRef<DemoTab>(tab);
  const [anim, setAnim] = useState<"in-right" | "in-left" | null>(null);

  useEffect(() => {
    if (prevTab.current === tab) return;
    const prevIdx = TAB_ORDER.indexOf(prevTab.current);
    const nextIdx = TAB_ORDER.indexOf(tab);
    setAnim(nextIdx > prevIdx ? "in-right" : "in-left");
    prevTab.current = tab;
    const t = setTimeout(() => setAnim(null), 250);
    return () => clearTimeout(t);
  }, [tab]);

  const idx = TAB_ORDER.indexOf(tab);
  const goPrev = () => idx > 0 && setTab(TAB_ORDER[idx - 1]);
  const goNext = () => idx < TAB_ORDER.length - 1 && setTab(TAB_ORDER[idx + 1]);

  return (
    <div className="absolute inset-0 overflow-hidden pb-14">
      <SwipeNavigator
        onSwipeLeft={goNext}
        onSwipeRight={goPrev}
        className="relative h-full w-full"
      >
        <div
          key={tab}
          className={cn(
            "h-full w-full",
            anim === "in-right" && "animate-[slideInRight_250ms_ease-out]",
            anim === "in-left" && "animate-[slideInLeft_250ms_ease-out]",
          )}
        >
          {tab === "home" && <HomeScreen />}
          {tab === "discover" && <DiscoverScreen />}
          {tab === "track" && <TrackScreen />}
          {tab === "news" && <NewsScreen />}
          {tab === "library" && <LibraryScreen />}
        </div>

        {idx > 0 && <EdgeArrow direction="left" onClick={goPrev} resetKey={tab} />}
        {idx < TAB_ORDER.length - 1 && (
          <EdgeArrow direction="right" onClick={goNext} resetKey={tab} />
        )}
      </SwipeNavigator>

      {tab === "home" && <SwipeHint />}

      {profileOpen && (
        <div className="absolute inset-0 z-50 flex flex-col bg-background">
          <button
            onClick={() => setProfileOpen(false)}
            className="absolute right-4 top-12 z-10 rounded-full bg-background/80 p-2 text-foreground backdrop-blur"
            aria-label="Close profile"
          >
            <X className="h-5 w-5" />
          </button>
          <ProfileScreen />
        </div>
      )}

      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(16%); opacity: 0.4; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideInLeft {
          from { transform: translateX(-16%); opacity: 0.4; }
          to { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export const DemoApp = () => (
  <DemoProvider>
    <div className="relative h-full w-full bg-background text-foreground">
      <ScreenSwitcher />
      <TabBar />
    </div>
  </DemoProvider>
);
