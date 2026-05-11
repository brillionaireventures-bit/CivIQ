// Sources: congress.gov, National Archives, federalregister.gov. Unbiased factual summaries.

export type PolicyCategory =
  | "civil-rights"
  | "healthcare"
  | "economic"
  | "environment"
  | "security"
  | "education"
  | "infrastructure";

export interface Policy {
  id: string;
  title: string;
  year: number;
  signedBy: string;
  category: PolicyCategory;
  summary: string;
  sourceUrl: string;
}

export const POLICIES: Policy[] = [
  {
    id: "social-security-act",
    title: "Social Security Act",
    year: 1935,
    signedBy: "Franklin D. Roosevelt",
    category: "economic",
    summary: "Established a federal system of old-age benefits and unemployment insurance funded by payroll taxes.",
    sourceUrl: "https://www.ssa.gov/history/35act.html",
  },
  {
    id: "gi-bill",
    title: "Servicemen's Readjustment Act (GI Bill)",
    year: 1944,
    signedBy: "Franklin D. Roosevelt",
    category: "education",
    summary: "Provided returning World War II veterans with funds for education, home loans, and unemployment insurance.",
    sourceUrl: "https://www.archives.gov/milestone-documents/servicemens-readjustment-act",
  },
  {
    id: "civil-rights-act-1964",
    title: "Civil Rights Act of 1964",
    year: 1964,
    signedBy: "Lyndon B. Johnson",
    category: "civil-rights",
    summary: "Outlawed discrimination based on race, color, religion, sex, or national origin in employment and public accommodations.",
    sourceUrl: "https://www.archives.gov/milestone-documents/civil-rights-act",
  },
  {
    id: "voting-rights-act-1965",
    title: "Voting Rights Act of 1965",
    year: 1965,
    signedBy: "Lyndon B. Johnson",
    category: "civil-rights",
    summary: "Prohibited racial discrimination in voting, including practices like literacy tests, and authorized federal oversight of elections in jurisdictions with a history of discrimination.",
    sourceUrl: "https://www.archives.gov/milestone-documents/voting-rights-act",
  },
  {
    id: "medicare-medicaid-1965",
    title: "Social Security Amendments of 1965 (Medicare and Medicaid)",
    year: 1965,
    signedBy: "Lyndon B. Johnson",
    category: "healthcare",
    summary: "Created Medicare, providing health insurance for Americans aged 65 and older, and Medicaid, providing health coverage for low-income individuals.",
    sourceUrl: "https://www.cms.gov/About-CMS/Agency-Information/History",
  },
  {
    id: "clean-air-act-1970",
    title: "Clean Air Act of 1970",
    year: 1970,
    signedBy: "Richard Nixon",
    category: "environment",
    summary: "Authorized federal regulation of air emissions from stationary and mobile sources and established National Ambient Air Quality Standards.",
    sourceUrl: "https://www.epa.gov/clean-air-act-overview",
  },
  {
    id: "title-ix-1972",
    title: "Title IX of the Education Amendments",
    year: 1972,
    signedBy: "Richard Nixon",
    category: "education",
    summary: "Prohibited sex-based discrimination in any school or education program receiving federal funding.",
    sourceUrl: "https://www.justice.gov/crt/title-ix-education-amendments-1972",
  },
  {
    id: "endangered-species-act",
    title: "Endangered Species Act",
    year: 1973,
    signedBy: "Richard Nixon",
    category: "environment",
    summary: "Established protections for species listed as endangered or threatened and their habitats.",
    sourceUrl: "https://www.fws.gov/law/endangered-species-act",
  },
  {
    id: "ada-1990",
    title: "Americans with Disabilities Act",
    year: 1990,
    signedBy: "George H. W. Bush",
    category: "civil-rights",
    summary: "Prohibited discrimination against individuals with disabilities in employment, public services, public accommodations, and telecommunications.",
    sourceUrl: "https://www.ada.gov/",
  },
  {
    id: "patriot-act",
    title: "USA PATRIOT Act",
    year: 2001,
    signedBy: "George W. Bush",
    category: "security",
    summary: "Expanded federal law enforcement and intelligence-gathering powers in response to the September 11 attacks.",
    sourceUrl: "https://www.congress.gov/bill/107th-congress/house-bill/3162",
  },
  {
    id: "no-child-left-behind",
    title: "No Child Left Behind Act",
    year: 2002,
    signedBy: "George W. Bush",
    category: "education",
    summary: "Required states to develop standardized assessments and accountability systems for K–12 schools receiving federal funding.",
    sourceUrl: "https://www.congress.gov/bill/107th-congress/house-bill/1",
  },
  {
    id: "dodd-frank",
    title: "Dodd-Frank Wall Street Reform and Consumer Protection Act",
    year: 2010,
    signedBy: "Barack Obama",
    category: "economic",
    summary: "Restructured financial regulation following the 2008 financial crisis and created the Consumer Financial Protection Bureau.",
    sourceUrl: "https://www.congress.gov/bill/111th-congress/house-bill/4173",
  },
  {
    id: "aca",
    title: "Patient Protection and Affordable Care Act",
    year: 2010,
    signedBy: "Barack Obama",
    category: "healthcare",
    summary: "Expanded health insurance coverage through marketplace subsidies, Medicaid expansion, and consumer protections such as coverage for preexisting conditions.",
    sourceUrl: "https://www.congress.gov/bill/111th-congress/house-bill/3590",
  },
  {
    id: "cares-act",
    title: "CARES Act",
    year: 2020,
    signedBy: "Donald Trump",
    category: "economic",
    summary: "Provided approximately $2.2 trillion in economic relief in response to the COVID-19 pandemic, including direct payments, expanded unemployment, and the Paycheck Protection Program.",
    sourceUrl: "https://www.congress.gov/bill/116th-congress/house-bill/748",
  },
  {
    id: "iija",
    title: "Infrastructure Investment and Jobs Act",
    year: 2021,
    signedBy: "Joseph R. Biden",
    category: "infrastructure",
    summary: "Authorized roughly $1.2 trillion for roads, bridges, transit, broadband, water systems, and the electric grid.",
    sourceUrl: "https://www.congress.gov/bill/117th-congress/house-bill/3684",
  },
  {
    id: "chips-act",
    title: "CHIPS and Science Act",
    year: 2022,
    signedBy: "Joseph R. Biden",
    category: "economic",
    summary: "Provided approximately $52 billion in subsidies for domestic semiconductor manufacturing and authorized additional research funding.",
    sourceUrl: "https://www.congress.gov/bill/117th-congress/house-bill/4346",
  },
  {
    id: "ira-2022",
    title: "Inflation Reduction Act",
    year: 2022,
    signedBy: "Joseph R. Biden",
    category: "environment",
    summary: "Included clean energy tax credits, prescription drug pricing reforms for Medicare, and a corporate minimum tax.",
    sourceUrl: "https://www.congress.gov/bill/117th-congress/house-bill/5376",
  },
];
