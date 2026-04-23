import { FeedProvider, useFeed } from "./FeedContext";
import { FeedScreen } from "./screens/FeedScreen";
import { ProfileScreen } from "./screens/ProfileScreen";
import { ComposerScreen } from "./screens/ComposerScreen";
import { OnboardingScreen } from "./screens/OnboardingScreen";
import { QuizListScreen, QuizScreen } from "./screens/QuizScreens";

const ScreenRouter = () => {
  const { screen, onboardingDone } = useFeed();
  // If user hasn't completed onboarding, force it.
  if (!onboardingDone || screen === "onboarding") return <OnboardingScreen />;
  if (screen === "feed") return <FeedScreen />;
  if (screen === "compose") return <ComposerScreen />;
  if (screen === "profile") return <ProfileScreen />;
  if (screen === "quizzes") return <QuizListScreen />;
  if (screen === "quiz") return <QuizScreen />;
  return <FeedScreen />;
};

/**
 * The CivIQ Feed mobile app — fully self-themed dark navy surface.
 * Renders inside any container — height-fills the parent.
 */
export const FeedApp = () => (
  <FeedProvider>
    <div className="relative h-full w-full overflow-hidden">
      <ScreenRouter />
    </div>
  </FeedProvider>
);
