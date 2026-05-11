import { createContext, ReactNode, useContext, useMemo, useState } from "react";

export type DemoTab = "home" | "feed" | "discover" | "track" | "news" | "learn" | "profile";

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
}

const Ctx = createContext<DemoState | null>(null);

export const DemoProvider = ({ children }: { children: ReactNode }) => {
  const [tab, setTab] = useState<DemoTab>("home");
  const [selectedRepId, setSelectedRepId] = useState<string | null>(null);
  const [trackedRepIds, setTrackedRepIds] = useState<string[]>(["r1"]);
  const [selectedGuideId, setSelectedGuideId] = useState<string | null>(null);
  const [completedGuides, setCompletedGuides] = useState<string[]>([]);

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
    }),
    [tab, selectedRepId, trackedRepIds, selectedGuideId, completedGuides]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export const useDemo = () => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useDemo must be used inside DemoProvider");
  return ctx;
};
