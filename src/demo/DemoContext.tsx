import { createContext, ReactNode, RefObject, useCallback, useContext, useMemo, useRef, useState } from "react";

export type DemoTab = "home" | "feed" | "discover" | "track" | "library";

export interface DemoState {
  tab: DemoTab;
  setTab: (t: DemoTab) => void;
  selectedRepId: string | null;
  setSelectedRepId: (id: string | null) => void;
  trackedRepIds: string[];
  toggleTrack: (id: string) => void;
  selectedGuideId: string | null;
  setSelectedGuideId: (id: string | null) => void;
  completedGuides: string[];
  markGuideComplete: (id: string) => void;
  profileOpen: boolean;
  setProfileOpen: (b: boolean) => void;
  composeOpen: boolean;
  setComposeOpen: (b: boolean) => void;
  registerScrollContainer: (tab: DemoTab, ref: RefObject<HTMLElement>) => void;
  scrollActiveToTop: () => void;
}

export const DemoContext = createContext<DemoState | null>(null);
const Ctx = DemoContext;

export const DemoProvider = ({ children }: { children: ReactNode }) => {
  const [tab, setTab] = useState<DemoTab>("home");
  const [selectedRepId, setSelectedRepId] = useState<string | null>(null);
  const [trackedRepIds, setTrackedRepIds] = useState<string[]>(["r1"]);
  const [selectedGuideId, setSelectedGuideId] = useState<string | null>(null);
  const [completedGuides, setCompletedGuides] = useState<string[]>([]);
  const [profileOpen, setProfileOpen] = useState(false);
  const [composeOpen, setComposeOpen] = useState(false);

  const scrollRefs = useRef<Partial<Record<DemoTab, RefObject<HTMLElement>>>>({});

  const registerScrollContainer = useCallback(
    (t: DemoTab, ref: RefObject<HTMLElement>) => {
      scrollRefs.current[t] = ref;
    },
    [],
  );

  const scrollActiveToTop = useCallback(() => {
    const ref = scrollRefs.current[tab];
    ref?.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, [tab]);

  const value = useMemo<DemoState>(
    () => ({
      tab,
      setTab,
      selectedRepId,
      setSelectedRepId,
      trackedRepIds,
      toggleTrack: (id) =>
        setTrackedRepIds((prev) =>
          prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
        ),
      selectedGuideId,
      setSelectedGuideId,
      completedGuides,
      markGuideComplete: (id) =>
        setCompletedGuides((prev) => (prev.includes(id) ? prev : [...prev, id])),
      profileOpen,
      setProfileOpen,
      composeOpen,
      setComposeOpen,
      registerScrollContainer,
      scrollActiveToTop,
    }),
    [tab, selectedRepId, trackedRepIds, selectedGuideId, completedGuides, profileOpen, composeOpen, registerScrollContainer, scrollActiveToTop]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export const useDemo = () => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useDemo must be used inside DemoProvider");
  return ctx;
};
