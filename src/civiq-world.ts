// Barrel export for CivIQ World feature. Renamed from src/index.ts to avoid Vite entry collision.
export { CivIQApp } from "./civiq-world/components/CivIQApp";
export { WorldView } from "./civiq-world/components/WorldView";
export { LocalSearchView } from "./civiq-world/components/LocalSearchView";
export { CountryPanel } from "./civiq-world/components/CountryPanel";
export { WorldMap } from "./civiq-world/components/WorldMap";
export { SideNav } from "./civiq-world/components/SideNav";
export { COUNTRY_DATA, getCountry, getStabilityColor, getStabilityLabel } from "./civiq-world/data/countries";
export { SAMPLE_LEADERS } from "./civiq-world/data/sampleLeaders";
export {
  fetchCountryNews,
  generateCountryBriefing,
  fetchLocalLeadersByZip,
  enrichLeaderBio,
  fetchCampaignFinance,
  fetchBills,
} from "./civiq-world/lib/api";
export type { Leader, CountryProfile, NewsItem, GovLevel, NavSection, PanelTab, WorldViewState } from "./civiq-world/types";
