import { DemoProvider, useDemo } from "./DemoContext";
import { TabBar } from "./TabBar";
import { DiscoverScreen } from "./screens/DiscoverScreen";
import { TrackScreen } from "./screens/TrackScreen";
import { NewsScreen } from "./screens/NewsScreen";
import { LibraryScreen } from "./screens/LibraryScreen";
import { ProfileScreen } from "./screens/ProfileScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { X } from "lucide-react";

const ScreenSwitcher = () => {
  const { tab, profileOpen, setProfileOpen } = useDemo();
  return (
    <div className="absolute inset-0 overflow-hidden pb-14">
      {tab === "home" && <HomeScreen />}
      {tab === "discover" && <DiscoverScreen />}
      {tab === "track" && <TrackScreen />}
      {tab === "news" && <NewsScreen />}
      {tab === "library" && <LibraryScreen />}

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
