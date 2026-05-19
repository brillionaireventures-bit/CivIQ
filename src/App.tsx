/* © 2026 Brillionaire Ventures — CivIQ™ proprietary. See /terms. */
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ConfidentialDemoBanner } from "@/components/ConfidentialDemoBanner";
import Index from "./pages/Index.tsx";
import Demo from "./pages/Demo.tsx";
import Feed from "./pages/Feed.tsx";
import Politicians from "./pages/Politicians.tsx";
import PoliticianDetail from "./pages/PoliticianDetail.tsx";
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
          <Route path="/feed" element={<Feed />} />
          <Route path="/politicians" element={<Politicians />} />
          <Route path="/politicians/:bioguideId" element={<PoliticianDetail />} />
          <Route path="/news" element={<News />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/press" element={<Press />} />
          <Route path="/library" element={<LibraryHome />} />
          <Route path="/library/documents" element={<FoundingDocuments />} />
          <Route path="/library/structure" element={<GovernmentStructure />} />
          <Route path="/library/presidents" element={<PresidentsPage />} />
          <Route path="/library/policies" element={<PolicyCenter />} />
          <Route path="/library/timeline" element={<Timeline />} />
          <Route path="/library/directory" element={<GovernmentDirectory />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
