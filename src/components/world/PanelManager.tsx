import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { CountryProfile, Leader } from "@/civiq-world/types";
import type { WorldLeader } from "@/civiq-world/lib/api";

// Unified rep shape: either a full local Leader or an AI-compiled WorldLeader.
export type RepLike =
  | { kind: "local"; leader: Leader; country?: CountryProfile }
  | { kind: "world"; leader: WorldLeader; country: CountryProfile };

interface PanelState {
  country: CountryProfile | null;
  rep: RepLike | null;
  zipExpanded: boolean;
  anyOpen: boolean;
  openCountry: (c: CountryProfile) => void;
  closeCountry: () => void;
  openRep: (r: RepLike) => void;
  closeRep: () => void;
  toggleZip: (expanded?: boolean) => void;
  closeTop: () => void;
}

const Ctx = createContext<PanelState | null>(null);

export const PanelManagerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [country, setCountry] = useState<CountryProfile | null>(null);
  const [rep, setRep] = useState<RepLike | null>(null);
  const [zipExpanded, setZipExpanded] = useState(false);

  const openCountry = useCallback((c: CountryProfile) => {
    setCountry(c);
    if (c.code === "US") setZipExpanded(true);
  }, []);
  const closeCountry = useCallback(() => {
    setCountry(null);
    setRep(null);
  }, []);
  const openRep = useCallback((r: RepLike) => setRep(r), []);
  const closeRep = useCallback(() => setRep(null), []);
  const toggleZip = useCallback((expanded?: boolean) => {
    setZipExpanded((v) => (typeof expanded === "boolean" ? expanded : !v));
  }, []);

  const closeTop = useCallback(() => {
    setRep((r) => {
      if (r) return null;
      setCountry((c) => {
        if (c) return null;
        setZipExpanded((z) => (z ? false : z));
        return c;
      });
      return r;
    });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeTop();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeTop]);

  const value = useMemo<PanelState>(
    () => ({
      country,
      rep,
      zipExpanded,
      anyOpen: Boolean(country || rep || zipExpanded),
      openCountry,
      closeCountry,
      openRep,
      closeRep,
      toggleZip,
      closeTop,
    }),
    [country, rep, zipExpanded, openCountry, closeCountry, openRep, closeRep, toggleZip, closeTop],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export const usePanels = (): PanelState => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("usePanels must be used within PanelManagerProvider");
  return ctx;
};
