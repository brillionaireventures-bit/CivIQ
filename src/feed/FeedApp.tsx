import { FeedProvider, useFeed } from "./FeedContext";
import { FeedScreen } from "./screens/FeedScreen";
import { ProfileScreen } from "./screens/ProfileScreen";
import { ComposerScreen } from "./screens/ComposerScreen";
import { OnboardingScreen } from "./screens/OnboardingScreen";
import { QuizListScreen, QuizScreen } from "./screens/QuizScreens";

const ScreenRouter = () => {
  const { screen, onboardingDone } = useFeed();
  if (!onboardingDone || screen === "onboarding") return <OnboardingScreen />;
  if (screen === "feed") return <FeedScreen />;
  if (screen === "compose") return <ComposerScreen />;
  if (screen === "profile") return <ProfileScreen />;
  if (screen === "quizzes") return <QuizListScreen />;
  if (screen === "quiz") return <QuizScreen />;
  return <FeedScreen />;
};

/**
 * Embeddable Feed surface — assumes a FeedProvider is already mounted above it.
 * Use <FeedApp /> standalone (with provider) or <FeedSurface /> inside DemoApp.
 */
export const FeedSurface = () => (
  <div className="relative h-full w-full overflow-hidden">
    <ScreenRouter />
  </div>
);

export const FeedApp = () => (
  <FeedProvider>
    <FeedSurface />
  </FeedProvider>
);
