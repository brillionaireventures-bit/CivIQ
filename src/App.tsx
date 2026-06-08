/* © 2026 Brillionaire Ventures — CivIQ™ proprietary. See /terms. */
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ConfidentialDemoBanner } from "@/components/ConfidentialDemoBanner";
import Index from "./pages/Index.tsx";
import Demo from "./pages/Demo.tsx";
import Politicians from "./pages/Politicians.tsx";
import PoliticianDetail from "./pages/PoliticianDetail.tsx";
import RepIQPage from "./pages/RepIQPage.tsx";
import News from "./pages/News.tsx";
import Terms from "./pages/Terms.tsx";
import Privacy from "./pages/Privacy.tsx";
import Press from "./pages/Press.tsx";
import NotFound from "./pages/NotFound.tsx";
import LibraryHome from "./pages/library/LibraryHome.tsx";
import FoundingDocuments from "./pages/library/FoundingDocuments.tsx";
import GovernmentStructure from "./pages/library/GovernmentStructure.tsx";
import PresidentsPage from "./pages/library/PresidentsPage.tsx";
import PolicyCenter from "./pages/library/PolicyCenter.tsx";
import Timeline from "./pages/library/Timeline.tsx";
import GovernmentDirectory from "./pages/library/GovernmentDirectory.tsx";
import { WorldView, LocalSearchView } from "@/civiq-world";
import QuizPage from "./pages/QuizPage.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <ConfidentialDemoBanner />
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/demo" element={<Demo />} />
          {/* /feed merged into unified demo */}
          <Route path="/feed" element={<Navigate to="/demo" replace />} />
          <Route path="/politicians" element={<Politicians />} />
          <Route path="/politicians/:bioguideId" element={<PoliticianDetail />} />
          <Route path="/repiq/:bioguideId" element={<RepIQPage />} />
          <Route path="/news" element={<News />} />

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
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
