// ─── Government Levels ────────────────────────────────────────────────────────
export type GovLevel = "federal" | "state" | "county" | "city" | "district";

// ─── Leader / Official ───────────────────────────────────────────────────────
export interface Leader {
  id: string;
  name: string;
  title: string;
  level: GovLevel | "national" | "international";
  jurisdiction: string;
  country?: string;
  countryCode?: string; // ISO 3166-1 alpha-2
  party?: string;
  term?: string;
  termEnd?: string;
  contact?: string;
  website?: string;
  phone?: string;
  email?: string;
  avatar: string;
  avatarBg: string;
  bio: string;
  issues: string[];
  district?: string;
  state?: string;
  photoUrl?: string;
}

// ─── Country / Region ────────────────────────────────────────────────────────
export interface CountryProfile {
  code: string;           // ISO 3166-1 alpha-2 (e.g. "US")
  name: string;
  capital: string;
  population: string;
  region: string;         // e.g. "North America"
  subregion: string;
  languages: string[];
  currency: string;
  gdp?: string;
  flag: string;           // emoji flag
  governmentType: string;
  constitution?: string;
  independence?: string;
  leaders: Leader[];
  historyHighlights: HistoryEvent[];
  currentSituation: string;  // AI-generated summary
  stabilityIndex?: number;   // 0–100
  newsTopics: string[];      // key topics for news search
  lat: number;
  lng: number;
}

export interface HistoryEvent {
  year: string;
  title: string;
  description: string;
  type: "founding" | "war" | "election" | "crisis" | "reform" | "milestone";
}

// ─── News ────────────────────────────────────────────────────────────────────
export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  url: string;
  publishedAt: string;
  sentiment?: "positive" | "neutral" | "negative";
  tags: string[];
  countryCode?: string;
}

// ─── Map / Globe State ───────────────────────────────────────────────────────
export type ViewMode = "globe" | "map";
export type PanelTab = "leaders" | "history" | "news" | "overview";

export interface WorldViewState {
  selectedCountryCode: string | null;
  hoveredCountryCode: string | null;
  viewMode: ViewMode;
  activePanel: PanelTab;
  searchQuery: string;
  zipQuery: string;
  sidebarOpen: boolean;
}

// ─── Navigation ──────────────────────────────────────────────────────────────
export type NavSection =
  | "world"       // Globe / world leaders view
  | "local"       // Zip code search (existing CivIQ feature)
  | "congress"    // US Congress tracker
  | "votes"       // Vote tracking
  | "news"        // Nonpartisan news feed
  | "civics"      // Civic education
  | "action";     // Take action

export interface NavItem {
  id: NavSection;
  label: string;
  icon: string;
  badge?: number;
}
