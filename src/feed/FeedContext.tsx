import { createContext, ReactNode, useContext, useMemo, useState } from "react";
import { initialPosts, Post, Reply, users as initialUsers, User, PoliticalOutlook, IssueTopic } from "./data";

export type FeedScreen = "feed" | "compose" | "profile" | "quizzes" | "quiz" | "onboarding";

export interface FeedState {
  screen: FeedScreen;
  setScreen: (s: FeedScreen) => void;

  // Active quiz id (when screen === "quiz")
  activeQuizId: string | null;
  setActiveQuizId: (id: string | null) => void;

  // Profile being viewed (defaults to "me")
  viewingUserId: string;
  setViewingUserId: (id: string) => void;

  // Current user identity & state
  me: User;
  updateMe: (patch: Partial<User>) => void;
  updateMyOutlook: (patch: Partial<PoliticalOutlook>) => void;

  // Posts & interactions
  posts: Post[];
  addPost: (text: string, voteContextKey?: string) => void;
  toggleAgree: (postId: string) => void;
  toggleDisagree: (postId: string) => void;
  flagPost: (postId: string) => void;
  addReply: (postId: string, text: string) => void;

  // Local UI state for which posts the user has reacted to
  agreedPostIds: string[];
  disagreedPostIds: string[];
  flaggedPostIds: string[];

  // Quiz scoring
  awardQuizScore: (quizId: string, correctCount: number, total: number) => { points: number; perfect: boolean; allDone: boolean };

  // Onboarding completion
  onboardingDone: boolean;
  setOnboardingDone: (v: boolean) => void;
}

const FeedCtx = createContext<FeedState | null>(null);

const ME_ID = "me";

const blankOutlook: PoliticalOutlook = {
  values: "Moderate",
  topIssues: ["Healthcare", "Education"],
  identityTags: [],
  stances: {
    Healthcare: "center",
    Climate: "center",
    Economy: "center",
    Education: "center",
    Immigration: "center",
    "Criminal Justice": "center",
    "Foreign Policy": "center",
    "Gun Policy": "center",
  },
};

const defaultMe: User = {
  id: ME_ID,
  handle: "@you",
  displayName: "You",
  avatar: "🇺🇸",
  avatarBg: "hsl(213 78% 52%)",
  civicIndex: 50,
  outlook: blankOutlook,
  bio: "Welcome to CivIQ Feed.",
  completedQuizIds: [],
  perfectQuizIds: [],
};

export const FeedProvider = ({ children }: { children: ReactNode }) => {
  const [screen, setScreen] = useState<FeedScreen>("onboarding");
  const [activeQuizId, setActiveQuizId] = useState<string | null>(null);
  const [me, setMe] = useState<User>(defaultMe);
  const [viewingUserId, setViewingUserId] = useState<string>(ME_ID);
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [agreedPostIds, setAgreed] = useState<string[]>([]);
  const [disagreedPostIds, setDisagreed] = useState<string[]>([]);
  const [flaggedPostIds, setFlagged] = useState<string[]>([]);
  const [onboardingDone, setOnboardingDone] = useState(false);

  const value = useMemo<FeedState>(() => ({
    screen,
    setScreen,
    activeQuizId,
    setActiveQuizId,
    viewingUserId,
    setViewingUserId,
    me,
    updateMe: (patch) => setMe((m) => ({ ...m, ...patch })),
    updateMyOutlook: (patch) => setMe((m) => ({ ...m, outlook: { ...m.outlook, ...patch } })),
    posts,
    addPost: (text, voteContextKey) => {
      const newPost: Post = {
        id: `me-${Date.now()}`,
        authorId: ME_ID,
        text,
        postedAt: new Date().toISOString(),
        agrees: 0,
        disagrees: 0,
        flagCount: 0,
        replies: [],
        voteContext: voteContextKey ? VOTE_CONTEXT_LIBRARY[voteContextKey] : undefined,
      };
      setPosts((p) => [newPost, ...p]);
    },
    toggleAgree: (postId) => {
      setAgreed((prev) => {
        const has = prev.includes(postId);
        setPosts((ps) => ps.map((p) => p.id === postId ? { ...p, agrees: p.agrees + (has ? -1 : 1) } : p));
        return has ? prev.filter((id) => id !== postId) : [...prev, postId];
      });
    },
    toggleDisagree: (postId) => {
      setDisagreed((prev) => {
        const has = prev.includes(postId);
        setPosts((ps) => ps.map((p) => p.id === postId ? { ...p, disagrees: p.disagrees + (has ? -1 : 1) } : p));
        return has ? prev.filter((id) => id !== postId) : [...prev, postId];
      });
    },
    flagPost: (postId) => {
      setFlagged((prev) => {
        if (prev.includes(postId)) return prev;
        setPosts((ps) => ps.map((p) => p.id === postId ? { ...p, flagCount: p.flagCount + 1 } : p));
        return [...prev, postId];
      });
    },
    addReply: (postId, text) => {
      const reply: Reply = { id: `rme-${Date.now()}`, authorId: ME_ID, text, postedAt: new Date().toISOString() };
      setPosts((ps) => ps.map((p) => p.id === postId ? { ...p, replies: [...p.replies, reply] } : p));
    },
    agreedPostIds,
    disagreedPostIds,
    flaggedPostIds,
    awardQuizScore: (quizId, correctCount, total) => {
      const passed = correctCount / total >= 0.7;
      const perfect = correctCount === total;
      let points = 0;
      if (passed) points += 10;
      if (perfect) points += 10; // total +20 for perfect
      const alreadyDone = me.completedQuizIds.includes(quizId);
      const newCompleted = alreadyDone || !passed ? me.completedQuizIds : [...me.completedQuizIds, quizId];
      const newPerfect = perfect && !me.perfectQuizIds.includes(quizId) ? [...me.perfectQuizIds, quizId] : me.perfectQuizIds;
      const allDone = newCompleted.length === 5 && me.completedQuizIds.length < 5;
      if (allDone) points += 50;
      setMe((m) => ({
        ...m,
        civicIndex: m.civicIndex + points,
        completedQuizIds: newCompleted,
        perfectQuizIds: newPerfect,
      }));
      return { points, perfect, allDone };
    },
    onboardingDone,
    setOnboardingDone,
  }), [screen, activeQuizId, viewingUserId, me, posts, agreedPostIds, disagreedPostIds, flaggedPostIds, onboardingDone]);

  return <FeedCtx.Provider value={value}>{children}</FeedCtx.Provider>;
};

export const useFeed = () => {
  const ctx = useContext(FeedCtx);
  if (!ctx) throw new Error("useFeed must be used inside FeedProvider");
  return ctx;
};

/* ---------------- VOTE CONTEXT LIBRARY ---------------- */
// Pre-built vote contexts the user can attach to a post.
import type { VoteContext } from "./data";

export const VOTE_CONTEXT_LIBRARY: Record<string, VoteContext> = {
  chips: {
    billNumber: "H.R. 4346",
    billTitle: "CHIPS and Science Act",
    repName: "Sen. Warnock",
    repPosition: "Yea",
    result: "Passed",
    date: "2022-08-09",
  },
  loans: {
    billNumber: "H.R. 4521",
    billTitle: "Student Loan Transparency & Relief Act",
    repName: "Rep. Williams",
    repPosition: "Yea",
    result: "Passed",
    date: "2026-03-12",
  },
  ira: {
    billNumber: "H.R. 5376",
    billTitle: "Inflation Reduction Act",
    repName: "Sen. Ossoff",
    repPosition: "Yea",
    result: "Passed",
    date: "2022-08-16",
  },
  vra: {
    billNumber: "S. 4",
    billTitle: "John R. Lewis Voting Rights Advancement Act",
    repName: "Sen. Sanders",
    repPosition: "Yea",
    result: "Failed",
    date: "2022-01-19",
  },
};

export const VOTE_CONTEXT_OPTIONS = [
  { key: "chips", label: "CHIPS and Science Act" },
  { key: "loans", label: "Student Loan Relief Act" },
  { key: "ira", label: "Inflation Reduction Act" },
  { key: "vra", label: "Voting Rights Advancement Act" },
];

/** Combined user list including "me" — used by feed sort + author lookup */
export const useAllUsers = (): User[] => {
  const { me } = useFeed();
  return useMemo(() => [me, ...initialUsers], [me]);
};
