import { createContext, ReactNode, RefObject, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useFeedView } from "@/lib/feedSpot";
import type { RepIQRep } from "@/components/RepIQModal";

export type DemoTab = "home" | "feed" | "discover" | "track" | "library";

/**
 * Components that should NOT trigger the global RepIQ modal even when their
 * tap originates from within a politician card. Any new feature that needs to
 * opt out of RepIQ navigation simply adds its id to this array — no other
 * code changes required.
 */
export const REPIQ_EXCEPTIONS: string[] = [
  "reaction-bar",
  "track-button",
  "share-button",
  "follow-button",
  // new features add here
];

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
  /** Global RepIQ modal state. */
  activeRep: RepIQRep | null;
  openRepIQ: (rep: RepIQRep, opts?: { sourceId?: string }) => void;
  closeRepIQ: () => void;
}

export const DemoContext = createContext<DemoState | null>(null);
const Ctx = DemoContext;

const TAB_IDS: DemoTab[] = ["home", "feed", "discover", "track", "library"];

/** Reads a saved list of ids, tolerating missing or corrupted storage. */
export function readSavedIds(key: string, fallback: string[] = []): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === "string") : fallback;
  } catch {
    return fallback;
  }
}

export const DemoProvider = ({ children }: { children: ReactNode }) => {
  const [tab, setTab] = useFeedView<DemoTab>("demo-tab", () => {
    const requested = new URLSearchParams(window.location.search).get("tab") as DemoTab | null;
    return requested && TAB_IDS.includes(requested) ? requested : "home";
  }, TAB_IDS);
  const [selectedRepId, setSelectedRepId] = useState<string | null>(null);
  const [trackedRepIds, setTrackedRepIds] = useState<string[]>(() => readSavedIds("civiq:tracked-reps", ["r1"]));
  const [selectedGuideId, setSelectedGuideId] = useState<string | null>(null);
  const [completedGuides, setCompletedGuides] = useState<string[]>(() => readSavedIds("civiq:completed-guides"));

  useEffect(() => {
    try {
      localStorage.setItem("civiq:tracked-reps", JSON.stringify(trackedRepIds));
    } catch { /* storage unavailable */ }
  }, [trackedRepIds]);

  useEffect(() => {
    try {
      localStorage.setItem("civiq:completed-guides", JSON.stringify(completedGuides));
    } catch { /* storage unavailable */ }
  }, [completedGuides]);
  const [profileOpen, setProfileOpen] = useState(false);
  const [composeOpen, setComposeOpen] = useState(false);
  const [activeRep, setActiveRep] = useState<RepIQRep | null>(null);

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

  const openRepIQ = useCallback(
    (rep: RepIQRep, opts?: { sourceId?: string }) => {
      if (opts?.sourceId && REPIQ_EXCEPTIONS.includes(opts.sourceId)) return;
      setActiveRep(rep);
    },
    [],
  );
  const closeRepIQ = useCallback(() => setActiveRep(null), []);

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
      activeRep,
      openRepIQ,
      closeRepIQ,
    }),
    [tab, setTab, selectedRepId, trackedRepIds, selectedGuideId, completedGuides, profileOpen, composeOpen, registerScrollContainer, scrollActiveToTop, activeRep, openRepIQ, closeRepIQ]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export const useDemo = () => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useDemo must be used inside DemoProvider");
  return ctx;
};
