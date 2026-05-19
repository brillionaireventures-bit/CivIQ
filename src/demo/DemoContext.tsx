import { createContext, ReactNode, useContext, useMemo, useState } from "react";

export type DemoTab = "home" | "discover" | "track" | "news" | "library";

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
}

const Ctx = createContext<DemoState | null>(null);

export const DemoProvider = ({ children }: { children: ReactNode }) => {
  const [tab, setTab] = useState<DemoTab>("home");
  const [selectedRepId, setSelectedRepId] = useState<string | null>(null);
  const [trackedRepIds, setTrackedRepIds] = useState<string[]>(["r1"]);
  const [selectedGuideId, setSelectedGuideId] = useState<string | null>(null);
  const [completedGuides, setCompletedGuides] = useState<string[]>([]);
  const [profileOpen, setProfileOpen] = useState(false);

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
    }),
    [tab, selectedRepId, trackedRepIds, selectedGuideId, completedGuides, profileOpen]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export const useDemo = () => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useDemo must be used inside DemoProvider");
  return ctx;
};
