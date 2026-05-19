import { createContext, ReactNode, useContext, useEffect } from "react";
import { FeedProvider, useFeed } from "./FeedContext";
import { FeedScreen } from "./screens/FeedScreen";
import { ProfileScreen } from "./screens/ProfileScreen";
import { ComposerScreen } from "./screens/ComposerScreen";
import { OnboardingScreen } from "./screens/OnboardingScreen";
import { QuizListScreen, QuizScreen } from "./screens/QuizScreens";

const EmbeddedCtx = createContext(false);
export const useFeedEmbedded = () => useContext(EmbeddedCtx);

const ScreenRouter = () => {
  const { screen, onboardingDone, setOnboardingDone } = useFeed();
  const embedded = useFeedEmbedded();

  // When embedded inside the unified demo, skip onboarding (demo has its own intro).
  useEffect(() => {
    if (embedded && !onboardingDone) setOnboardingDone(true);
  }, [embedded, onboardingDone, setOnboardingDone]);

  if (!embedded && (!onboardingDone || screen === "onboarding")) return <OnboardingScreen />;
  if (screen === "feed") return <FeedScreen />;
  if (screen === "compose") return <ComposerScreen />;
  if (screen === "profile") return <ProfileScreen />;
  if (screen === "quizzes") return <QuizListScreen />;
  if (screen === "quiz") return <QuizScreen />;
  return <FeedScreen />;
};

export const FeedSurface = ({ embedded = false }: { embedded?: boolean }) => (
  <EmbeddedCtx.Provider value={embedded}>
    <div className="relative h-full w-full overflow-hidden">
      <ScreenRouter />
    </div>
  </EmbeddedCtx.Provider>
);

export const FeedApp = ({ children }: { children?: ReactNode }) => (
  <FeedProvider>
    <FeedSurface />
    {children}
  </FeedProvider>
);
