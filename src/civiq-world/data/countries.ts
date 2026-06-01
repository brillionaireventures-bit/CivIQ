import { CountryProfile } from "../types";

export const COUNTRY_DATA: Record<string, CountryProfile> = {
  US: {
    code: "US", name: "United States", capital: "Washington, D.C.",
    population: "335M", region: "Americas", subregion: "North America",
    languages: ["English"], currency: "USD ($)", flag: "🇺🇸",
    governmentType: "Federal Presidential Constitutional Republic",
    constitution: "1787", independence: "July 4, 1776",
    stabilityIndex: 72, lat: 38.9, lng: -77.0,
    leaders: [
      { id: "us-p", name: "Joseph R. Biden", title: "President", level: "national", jurisdiction: "United States", country: "US", party: "Democrat", term: "2021–2025", avatar: "🏛️", avatarBg: "rgba(220,53,69,0.15)", bio: "46th President of the United States, former Senator and VP.", issues: ["Climate", "Democracy", "Economy"] },
      { id: "us-vp", name: "Kamala Harris", title: "Vice President", level: "national", jurisdiction: "United States", country: "US", party: "Democrat", term: "2021–2025", avatar: "⭐", avatarBg: "rgba(13,110,253,0.15)", bio: "First woman, first Black, first South Asian Vice President.", issues: ["Voting Rights", "Justice", "Healthcare"] },
      { id: "us-sg", name: "Antony Blinken", title: "Secretary of State", level: "national", jurisdiction: "United States", country: "US", party: "Democrat", term: "2021–", avatar: "🌐", avatarBg: "rgba(25,135,84,0.15)", bio: "Top US diplomat managing foreign policy and international relations.", issues: ["Diplomacy", "NATO", "China Policy"] },
    ],
    historyHighlights: [
      { year: "1776", title: "Declaration of Independence", description: "Thirteen colonies declare independence from Britain.", type: "founding" },
      { year: "1787", title: "Constitution Ratified", description: "The world's longest-running written national constitution established.", type: "founding" },
      { year: "1865", title: "Civil War Ends", description: "Union preserved; slavery abolished via 13th Amendment.", type: "reform" },
      { year: "1945", title: "World War II Victory", description: "US leads Allied victory in Europe and Pacific.", type: "milestone" },
      { year: "2001", title: "September 11 Attacks", description: "Terrorist attacks reshape US foreign and domestic policy.", type: "crisis" },
      { year: "2020", title: "COVID-19 Pandemic", description: "Global pandemic triggers largest US economic intervention since WWII.", type: "crisis" },
    ],
    currentSituation: "The United States faces ongoing political polarization, economic debates over inflation and trade, and active foreign policy engagements in Ukraine, the Middle East, and the Indo-Pacific. Domestic issues include immigration reform, healthcare access, and democratic norms.",
    newsTopics: ["US Congress", "White House", "US economy", "US foreign policy"],
  },
  GB: {
    code: "GB", name: "United Kingdom", capital: "London",
    population: "67M", region: "Europe", subregion: "Western Europe",
    languages: ["English"], currency: "GBP (£)", flag: "🇬🇧",
    governmentType: "Unitary Parliamentary Constitutional Monarchy",
    constitution: "Uncodified", independence: "N/A",
    stabilityIndex: 78, lat: 51.5, lng: -0.12,
    leaders: [
      { id: "gb-pm", name: "Rishi Sunak", title: "Prime Minister", level: "national", jurisdiction: "United Kingdom", country: "GB", party: "Conservative", term: "2022–", avatar: "🏰", avatarBg: "rgba(13,110,253,0.15)", bio: "First British Asian PM, former Chancellor of the Exchequer.", issues: ["Economy", "NHS", "Immigration"] },
      { id: "gb-k", name: "King Charles III", title: "Monarch", level: "national", jurisdiction: "United Kingdom", country: "GB", party: "Nonpartisan", term: "2022–", avatar: "👑", avatarBg: "rgba(184,148,60,0.15)", bio: "Acceded September 2022 following the death of Queen Elizabeth II.", issues: ["Climate", "Commonwealth", "Monarchy"] },
    ],
    historyHighlights: [
      { year: "1215", title: "Magna Carta", description: "Landmark charter limiting royal power and establishing rule of law.", type: "founding" },
      { year: "1707", title: "Acts of Union", description: "England and Scotland unite to form Great Britain.", type: "founding" },
      { year: "1940", title: "Battle of Britain", description: "RAF defeats Luftwaffe air campaign during WWII.", type: "war" },
      { year: "1973", title: "Joins EEC", description: "UK joins the European Economic Community.", type: "milestone" },
      { year: "2016", title: "Brexit Vote", description: "52% vote to leave the EU in historic referendum.", type: "milestone" },
    ],
    currentSituation: "Post-Brexit UK navigates new trade relationships, ongoing cost-of-living pressures, and NHS funding challenges. Scotland's independence movement remains active. The UK plays a key role supporting Ukraine.",
    newsTopics: ["UK Parliament", "Brexit", "UK economy", "British foreign policy"],
  },
  CN: {
    code: "CN", name: "China", capital: "Beijing",
    population: "1.4B", region: "Asia", subregion: "East Asia",
    languages: ["Mandarin Chinese"], currency: "CNY (¥)", flag: "🇨🇳",
    governmentType: "Unitary Marxist–Leninist One-Party State",
    constitution: "1982", independence: "October 1, 1949",
    stabilityIndex: 65, lat: 39.9, lng: 116.4,
    leaders: [
      { id: "cn-pg", name: "Xi Jinping", title: "President & General Secretary", level: "national", jurisdiction: "China", country: "CN", party: "Chinese Communist Party", term: "2013–", avatar: "🏯", avatarBg: "rgba(220,53,69,0.15)", bio: "China's most powerful leader since Mao Zedong, consolidating party control.", issues: ["Taiwan", "Belt & Road", "Technology"] },
      { id: "cn-pm", name: "Li Qiang", title: "Premier", level: "national", jurisdiction: "China", country: "CN", party: "CCP", term: "2023–", avatar: "🌏", avatarBg: "rgba(220,53,69,0.12)", bio: "Former Shanghai party secretary overseeing economic policy.", issues: ["Economy", "Tech Industry", "Trade"] },
    ],
    historyHighlights: [
      { year: "1949", title: "PRC Founded", description: "Communist Party wins civil war; People's Republic proclaimed.", type: "founding" },
      { year: "1966", title: "Cultural Revolution", description: "Decade-long political campaign causing widespread upheaval.", type: "crisis" },
      { year: "1989", title: "Tiananmen Square", description: "Pro-democracy protests suppressed by military force.", type: "crisis" },
      { year: "2001", title: "WTO Accession", description: "China joins World Trade Organization, accelerating economic rise.", type: "milestone" },
      { year: "2013", title: "Belt & Road Initiative", description: "Trillion-dollar global infrastructure program launched.", type: "milestone" },
    ],
    currentSituation: "China faces slowing economic growth, a property market crisis, and heightened geopolitical tensions with the US and Taiwan. Domestically, strict social controls persist while the CCP consolidates power under Xi Jinping's third term.",
    newsTopics: ["China economy", "Taiwan Strait", "CCP", "China US relations"],
  },
  RU: {
    code: "RU", name: "Russia", capital: "Moscow",
    population: "144M", region: "Europe/Asia", subregion: "Eastern Europe",
    languages: ["Russian"], currency: "RUB (₽)", flag: "🇷🇺",
    governmentType: "Federal Semi-Presidential Republic (de facto authoritarian)",
    constitution: "1993", independence: "December 25, 1991",
    stabilityIndex: 38, lat: 55.75, lng: 37.62,
    leaders: [
      { id: "ru-p", name: "Vladimir Putin", title: "President", level: "national", jurisdiction: "Russia", country: "RU", party: "United Russia", term: "2000–", avatar: "🏛️", avatarBg: "rgba(220,53,69,0.15)", bio: "Dominant figure in Russian politics since 2000; former FSB director.", issues: ["Ukraine War", "NATO", "Energy"] },
    ],
    historyHighlights: [
      { year: "1917", title: "Russian Revolution", description: "Bolsheviks overthrow Tsarist government; USSR eventually formed.", type: "founding" },
      { year: "1945", title: "WWII Victory", description: "Soviet Union suffers 27M deaths but defeats Nazi Germany.", type: "war" },
      { year: "1991", title: "USSR Dissolves", description: "Soviet Union formally dissolves into 15 independent states.", type: "milestone" },
      { year: "2014", title: "Annexation of Crimea", description: "Russia seizes Crimea from Ukraine, triggering international sanctions.", type: "crisis" },
      { year: "2022", title: "Invasion of Ukraine", description: "Full-scale military invasion of Ukraine begins February 24.", type: "war" },
    ],
    currentSituation: "Russia is engaged in a full-scale war in Ukraine, facing sweeping Western sanctions, economic isolation, and significant military casualties. Domestically, political opposition has been silenced and independent media shuttered.",
    newsTopics: ["Russia Ukraine war", "Putin", "Russia sanctions", "Russia NATO"],
  },
  UA: {
    code: "UA", name: "Ukraine", capital: "Kyiv",
    population: "44M", region: "Europe", subregion: "Eastern Europe",
    languages: ["Ukrainian"], currency: "UAH (₴)", flag: "🇺🇦",
    governmentType: "Unitary Semi-Presidential Republic",
    constitution: "1996", independence: "August 24, 1991",
    stabilityIndex: 22, lat: 50.45, lng: 30.52,
    leaders: [
      { id: "ua-p", name: "Volodymyr Zelensky", title: "President", level: "national", jurisdiction: "Ukraine", country: "UA", party: "Servant of the People", term: "2019–", avatar: "🇺🇦", avatarBg: "rgba(13,110,253,0.15)", bio: "Former comedian-turned-president who became symbol of Ukrainian resistance.", issues: ["War with Russia", "Reconstruction", "EU Integration"] },
    ],
    historyHighlights: [
      { year: "1991", title: "Independence", description: "Ukraine declares independence following USSR dissolution.", type: "founding" },
      { year: "2004", title: "Orange Revolution", description: "Mass protests overturn fraudulent presidential election.", type: "reform" },
      { year: "2014", title: "Euromaidan / Maidan", description: "Revolution ousts pro-Russia president; Russia annexes Crimea.", type: "crisis" },
      { year: "2022", title: "Russian Invasion", description: "Full-scale Russian invasion begins; Ukraine mounts fierce resistance.", type: "war" },
    ],
    currentSituation: "Ukraine is defending itself against a full-scale Russian invasion. Significant portions of eastern and southern Ukraine are under occupation or contested. Massive international aid — military, financial, humanitarian — sustains Ukrainian resistance while reconstruction planning is underway.",
    newsTopics: ["Ukraine war", "Zelensky", "Ukraine aid", "Ukraine reconstruction"],
  },
  DE: {
    code: "DE", name: "Germany", capital: "Berlin",
    population: "84M", region: "Europe", subregion: "Western Europe",
    languages: ["German"], currency: "EUR (€)", flag: "🇩🇪",
    governmentType: "Federal Parliamentary Republic",
    constitution: "Basic Law 1949", independence: "N/A",
    stabilityIndex: 84, lat: 52.52, lng: 13.4,
    leaders: [
      { id: "de-ch", name: "Olaf Scholz", title: "Chancellor", level: "national", jurisdiction: "Germany", country: "DE", party: "SPD", term: "2021–", avatar: "🏰", avatarBg: "rgba(220,53,69,0.15)", bio: "SPD chancellor leading a three-party coalition government.", issues: ["Energy Transition", "Ukraine Support", "Economic Reform"] },
    ],
    historyHighlights: [
      { year: "1871", title: "German Unification", description: "German Empire proclaimed after Franco-Prussian War.", type: "founding" },
      { year: "1945", title: "WWII Defeat", description: "Nazi Germany surrenders; country divided into East and West.", type: "war" },
      { year: "1989", title: "Berlin Wall Falls", description: "Cold War symbol collapses; German reunification follows.", type: "milestone" },
      { year: "1990", title: "Reunification", description: "East and West Germany reunite as Federal Republic of Germany.", type: "milestone" },
    ],
    currentSituation: "Germany grapples with an energy transition away from Russian gas, a manufacturing slowdown, and coalition tensions. It is Europe's largest economy and a key pillar of EU stability and Ukraine support.",
    newsTopics: ["Germany politics", "Bundestag", "German economy", "Germany energy"],
  },
  BR: {
    code: "BR", name: "Brazil", capital: "Brasília",
    population: "215M", region: "Americas", subregion: "South America",
    languages: ["Portuguese"], currency: "BRL (R$)", flag: "🇧🇷",
    governmentType: "Federal Presidential Constitutional Republic",
    constitution: "1988", independence: "September 7, 1822",
    stabilityIndex: 55, lat: -15.8, lng: -47.9,
    leaders: [
      { id: "br-p", name: "Luiz Inácio Lula da Silva", title: "President", level: "national", jurisdiction: "Brazil", country: "BR", party: "Workers' Party (PT)", term: "2023–", avatar: "🌿", avatarBg: "rgba(25,135,84,0.15)", bio: "Veteran left-wing leader serving his third presidential term after defeating Bolsonaro.", issues: ["Amazon", "Inequality", "Economy"] },
    ],
    historyHighlights: [
      { year: "1822", title: "Independence", description: "Brazil declares independence from Portugal.", type: "founding" },
      { year: "1889", title: "Republic Founded", description: "Military coup ends monarchy; republic established.", type: "founding" },
      { year: "1985", title: "Democracy Restored", description: "End of 21-year military dictatorship.", type: "reform" },
      { year: "2016", title: "Olympic Games", description: "Rio hosts Summer Olympics; first in South America.", type: "milestone" },
    ],
    currentSituation: "Brazil under Lula is refocusing on social programs, Amazon protection, and multilateral diplomacy. Economic recovery is underway but inequality and deforestation remain major challenges.",
    newsTopics: ["Brazil Lula", "Amazon deforestation", "Brazil economy", "Brazil politics"],
  },
  IN: {
    code: "IN", name: "India", capital: "New Delhi",
    population: "1.43B", region: "Asia", subregion: "South Asia",
    languages: ["Hindi", "English", "21 official languages"], currency: "INR (₹)", flag: "🇮🇳",
    governmentType: "Federal Parliamentary Constitutional Republic",
    constitution: "1950", independence: "August 15, 1947",
    stabilityIndex: 66, lat: 28.6, lng: 77.2,
    leaders: [
      { id: "in-pm", name: "Narendra Modi", title: "Prime Minister", level: "national", jurisdiction: "India", country: "IN", party: "BJP", term: "2014–", avatar: "🕌", avatarBg: "rgba(255,153,0,0.15)", bio: "Three-term PM and BJP leader who has reshaped Indian politics and the economy.", issues: ["Digital India", "Manufacturing", "China Border"] },
    ],
    historyHighlights: [
      { year: "1947", title: "Independence", description: "India gains independence from British rule; partition creates Pakistan.", type: "founding" },
      { year: "1950", title: "Republic Day", description: "India's constitution comes into force; becomes a republic.", type: "founding" },
      { year: "1991", title: "Economic Liberalization", description: "Landmark reforms open India's economy to foreign investment.", type: "reform" },
      { year: "2023", title: "World's Most Populous", description: "India surpasses China as world's most populous nation.", type: "milestone" },
    ],
    currentSituation: "India is the world's fastest-growing major economy and a key geopolitical player balancing relations with the US, Russia, and China. Domestically, debates continue around religious nationalism, press freedom, and economic inequality.",
    newsTopics: ["India Modi", "India economy", "India China border", "India elections"],
  },
};

export const ALL_COUNTRY_CODES = Object.keys(COUNTRY_DATA);

export function getCountry(code: string): CountryProfile | null {
  return COUNTRY_DATA[code] || null;
}

// Stability color scale
export function getStabilityColor(index?: number): string {
  if (index === undefined) return "#6b7280";
  if (index >= 75) return "#16a34a";
  if (index >= 55) return "#ca8a04";
  if (index >= 35) return "#ea580c";
  return "#dc2626";
}

export function getStabilityLabel(index?: number): string {
  if (index === undefined) return "Unknown";
  if (index >= 75) return "Stable";
  if (index >= 55) return "Moderate";
  if (index >= 35) return "Tense";
  return "Volatile";
}
