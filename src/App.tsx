/* © 2026 Brillionaire Ventures — CivIQ™ proprietary. See /terms. */
import { lazy, Suspense, useEffect, useRef } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate, useLocation, type Location } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ReaderOpenContext } from "@/hooks/useReaderOpen";
import { focusOpener, forgetRestoredSpot } from "@/lib/feedSpot";
import { ConfidentialDemoBanner } from "@/components/ConfidentialDemoBanner";

const Index = lazy(() => import("./pages/Index.tsx"));
const About = lazy(() => import("./pages/About.tsx"));
const Demo = lazy(() => import("./pages/Demo.tsx"));
const Politicians = lazy(() => import("./pages/Politicians.tsx"));
const PoliticianDetail = lazy(() => import("./pages/PoliticianDetail.tsx"));
const RepIQPage = lazy(() => import("./pages/RepIQPage.tsx"));
const News = lazy(() => import("./pages/News.tsx"));
const ArticleReader = lazy(() => import("./pages/ArticleReader.tsx"));
const Terms = lazy(() => import("./pages/Terms.tsx"));
const Privacy = lazy(() => import("./pages/Privacy.tsx"));
const Press = lazy(() => import("./pages/Press.tsx"));
const NotFound = lazy(() => import("./pages/NotFound.tsx"));
const LibraryHome = lazy(() => import("./pages/library/LibraryHome.tsx"));
const FoundingDocuments = lazy(() => import("./pages/library/FoundingDocuments.tsx"));
const GovernmentStructure = lazy(() => import("./pages/library/GovernmentStructure.tsx"));
const PresidentsPage = lazy(() => import("./pages/library/PresidentsPage.tsx"));
const PolicyCenter = lazy(() => import("./pages/library/PolicyCenter.tsx"));
const Timeline = lazy(() => import("./pages/library/Timeline.tsx"));
const GovernmentDirectory = lazy(() => import("./pages/library/GovernmentDirectory.tsx"));
const WorldView = lazy(() => import("@/civiq-world").then((m) => ({ default: m.WorldView })));
const LocalSearchView = lazy(() => import("@/civiq-world").then((m) => ({ default: m.LocalSearchView })));
const QuizPage = lazy(() => import("./pages/QuizPage.tsx"));

const queryClient = new QueryClient();

/**
 * An article opened from a card shows on top of the screen it came from. That
 * screen stays loaded underneath, so Back returns to exactly the same place.
 */
const AppRoutes = () => {
  const location = useLocation();
  const background = (location.state as { backgroundLocation?: Location } | null)?.backgroundLocation;
  const readerOpen = !!background;
  const underneath = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!readerOpen) return;
    const el = underneath.current;
    // The covered screen can't be focused, clicked or read out.
    el?.setAttribute("inert", "");
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      el?.removeAttribute("inert");
      document.body.style.overflow = overflow;
      focusOpener();
      forgetRestoredSpot();
    };
  }, [readerOpen]);

  return (
    <>
      <div ref={underneath} className="contents">
        <ReaderOpenContext.Provider value={readerOpen}>
          <Suspense fallback={<div role="status" className="p-8 text-center text-muted-foreground">Opening CivIQ…</div>}>
          <Routes location={background ?? location}>
            <Route path="/" element={<Index />} />
            <Route path="/about" element={<About />} />
            <Route path="/demo" element={<Demo />} />
            {/* /feed merged into unified demo */}
            <Route path="/feed" element={<Navigate to="/demo" replace />} />
            <Route path="/politicians" element={<Politicians />} />
            <Route path="/politicians/:bioguideId" element={<PoliticianDetail />} />
            <Route path="/repiq/:bioguideId" element={<RepIQPage />} />
            <Route path="/news" element={<News />} />
            <Route path="/news/:id" element={<ArticleReader />} />

            {/* CivIQ World */}
            <Route path="/world" element={<WorldView />} />
            <Route path="/local" element={<LocalSearchView />} />
            <Route path="/quiz" element={<QuizPage />} />

            <Route path="/terms" element={<Terms />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/press" element={<Press />} />

            {/* Civipedia (formerly Library) */}
            <Route path="/civipedia" element={<LibraryHome />} />
            <Route path="/civipedia/documents" element={<FoundingDocuments />} />
            <Route path="/civipedia/structure" element={<GovernmentStructure />} />
            <Route path="/civipedia/presidents" element={<PresidentsPage />} />
            <Route path="/civipedia/policies" element={<PolicyCenter />} />
            <Route path="/civipedia/timeline" element={<Timeline />} />
            <Route path="/civipedia/directory" element={<GovernmentDirectory />} />

            {/* Back-compat redirects from /library/* → /civipedia/* */}
            <Route path="/library" element={<Navigate to="/civipedia" replace />} />
            <Route path="/library/documents" element={<Navigate to="/civipedia/documents" replace />} />
            <Route path="/library/structure" element={<Navigate to="/civipedia/structure" replace />} />
            <Route path="/library/presidents" element={<Navigate to="/civipedia/presidents" replace />} />
            <Route path="/library/policies" element={<Navigate to="/civipedia/policies" replace />} />
            <Route path="/library/timeline" element={<Navigate to="/civipedia/timeline" replace />} />
            <Route path="/library/directory" element={<Navigate to="/civipedia/directory" replace />} />

            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
        </ReaderOpenContext.Provider>
      </div>
      {background && (
        <Suspense fallback={<div role="status" aria-label="Opening story" className="fixed inset-0 z-[120]" style={{ background: "#0A0E1A" }} />}>
          <Routes>
            <Route path="/news/:id" element={<ArticleReader />} />
          </Routes>
        </Suspense>
      )}
    </>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <ConfidentialDemoBanner />
        <AppRoutes />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
