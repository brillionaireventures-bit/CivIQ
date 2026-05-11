import { DemoProvider, useDemo } from "./DemoContext";
import { TabBar } from "./TabBar";
import { DiscoverScreen } from "./screens/DiscoverScreen";
import { TrackScreen } from "./screens/TrackScreen";
import { NewsScreen } from "./screens/NewsScreen";
import { LearnScreen } from "./screens/LearnScreen";
import { ProfileScreen } from "./screens/ProfileScreen";
import { FeedApp } from "@/feed/FeedApp";
import { HomeScreen } from "./screens/HomeScreen";

const ScreenSwitcher = () => {
  const { tab } = useDemo();
  return (
    <div className="absolute inset-0 overflow-hidden pb-14">
      {tab === "home" && <HomeScreen />}
      {tab === "feed" && <FeedApp />}
      {tab === "discover" && <DiscoverScreen />}
      {tab === "track" && <TrackScreen />}
      {tab === "news" && <NewsScreen />}
      {tab === "learn" && <LearnScreen />}
      {tab === "profile" && <ProfileScreen />}
    </div>
  );
};

/**
 * The full CivIQ mobile app demo.
 * Renders inside any container — height-fills the parent, and shows the bottom tab bar.
 */
export const DemoApp = () => (
  <DemoProvider>
    <div className="relative h-full w-full bg-background text-foreground">
      <ScreenSwitcher />
      <TabBar />
    </div>
  </DemoProvider>
);
