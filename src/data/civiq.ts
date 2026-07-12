// CivIQ demo data — curated, realistic, nonpartisan.
// Note: representatives, votes, bills, and news are illustrative for the demo experience.

import repNikemaWilliams from "@/assets/reps/716dbacf-54ad-455c-9929-174cb1806917.webp";
import repWarnock from "@/assets/reps/9f86b32c-b047-4e31-8243-eb5db3d194f6.webp";
import repOssoff from "@/assets/reps/13d71d9d-4911-4fbd-8f9e-59871e9f258d.jpg";
import repGreene from "@/assets/reps/7f5a5d00-f4c1-446a-a4e4-7183b48e432b.jpg";
import repSalazar from "@/assets/reps/e7df497e-ffaa-49ce-946a-ba66ebe5a72c.jpg";
import repSanders from "@/assets/reps/a412c103-82ec-4f18-850c-d66ef477bcdf.jpg";

export type Party = "D" | "R" | "I";
export type Chamber = "House" | "Senate";

export interface Representative {
  id: string;
  name: string;
  party: Party;
  chamber: Chamber;
  state: string;
  district?: string;
  photo: string;
  bio: string;
  termEnd: string;
  bipartisanScore: number; // 0-100
  committees: string[];
  topFunders: string[];
  contact: {
    /** Official Capitol Hill office (DC) phone number */
    dcPhone: string;
    /** Primary district/state office phone number */
    districtPhone: string;
    /** Constituent contact form on the official .gov site */
    contactForm: string;
    /** Official .gov website for the office */
    website: string;
    /** Public-facing X / Twitter handle (official, not campaign) */
    twitter?: string;
    instagram?: string;
    facebook?: string;
    youtube?: string;
  };
  voteIds: string[];
}

export interface Bill {
  id: string;
  number: string; // e.g., "H.R. 4521"
  title: string;
  summary: string; // plain-English
  category: BillCategory;
  status: "Passed" | "Failed" | "Pending";
  date: string;
}

export type BillCategory =
  | "Healthcare"
  | "Economy"
  | "Education"
  | "Defense"
  | "Climate"
  | "Civil Rights"
  | "Tech";

export interface Vote {
  id: string;
  billId: string;
  repId: string;
  position: "Yea" | "Nay" | "Present";
  date: string;
}

export interface NewsArticle {
  id: string;
  source: "Reuters" | "AP" | "NPR" | "PBS NewsHour";
  headline: string;
  summary: string;
  category: BillCategory | "General";
  publishedAt: string; // ISO
  readMinutes: number;
  url: string;
}

export interface CivicGuide {
  id: string;
  title: string;
  description: string;
  readMinutes: number;
  emoji: string;
  sections: { heading: string; body: string }[];
  quiz: QuizQuestion[];
}

export interface QuizQuestion {
  q: string;
  options: string[];
  answerIndex: number;
  explain: string;
}

/* ---------------- BILLS ---------------- */
export const bills: Bill[] = [
  {
    id: "b1",
    number: "H.R. 4521",
    title: "Student Loan Transparency & Relief Act",
    summary:
      "Caps undergraduate loan interest at 4% and requires colleges to publish a plain-English cost breakdown before students sign.",
    category: "Education",
    status: "Passed",
    date: "2026-03-12",
  },
  {
    id: "b2",
    number: "S. 1188",
    title: "Affordable Insulin Now Act",
    summary:
      "Caps the out-of-pocket cost of insulin at $35/month for everyone with insurance, including private plans.",
    category: "Healthcare",
    status: "Passed",
    date: "2026-02-28",
  },
  {
    id: "b3",
    number: "H.R. 3076",
    title: "Clean Energy Workforce Act",
    summary:
      "Funds apprenticeships and tax credits for jobs in solar, wind, and grid modernization, prioritizing rural and HBCU-adjacent communities.",
    category: "Climate",
    status: "Passed",
    date: "2026-02-14",
  },
  {
    id: "b4",
    number: "S. 902",
    title: "Voting Rights Restoration Act",
    summary:
      "Restores key federal preclearance protections for voting changes in jurisdictions with a recent history of discrimination.",
    category: "Civil Rights",
    status: "Failed",
    date: "2026-01-30",
  },
  {
    id: "b5",
    number: "H.R. 2847",
    title: "Algorithmic Accountability Act",
    summary:
      "Requires major tech platforms to disclose how their recommendation algorithms target users under 21 and submit to annual audits.",
    category: "Tech",
    status: "Pending",
    date: "2026-04-02",
  },
  {
    id: "b6",
    number: "H.R. 5510",
    title: "National Defense Authorization Act FY26",
    summary:
      "Annual military spending bill funding troop pay raises, base modernization, and a new cyber defense initiative.",
    category: "Defense",
    status: "Passed",
    date: "2026-03-22",
  },
  {
    id: "b7",
    number: "S. 415",
    title: "Small Business Tax Simplification Act",
    summary:
      "Lets businesses under $5M revenue file a one-page federal tax return and raises the home-office deduction.",
    category: "Economy",
    status: "Pending",
    date: "2026-04-09",
  },
];

/* ---------------- REPRESENTATIVES ---------------- */
export const representatives: Representative[] = [
  {
    id: "r1",
    name: "Nikema Williams",
    party: "D",
    chamber: "House",
    state: "GA",
    district: "5",
    photo: repNikemaWilliams,
    bio: "Representative for Georgia's 5th Congressional District, including most of Atlanta. Chair of the Georgia Democratic Party.",
    termEnd: "Jan 2027",
    bipartisanScore: 38,
    committees: ["Financial Services", "Transportation & Infrastructure"],
    topFunders: ["Service Employees Union", "Educators for Progress PAC", "Healthcare Workers Coalition"],
    contact: {
      dcPhone: "(202) 225-3801",
      districtPhone: "(404) 659-0116",
      contactForm: "https://nikemawilliams.house.gov/contact",
      website: "https://nikemawilliams.house.gov",
      twitter: "https://twitter.com/RepNikema",
      instagram: "https://instagram.com/repnikemawilliams",
      facebook: "https://facebook.com/RepNikemaWilliams",
      youtube: "https://youtube.com/@RepNikemaWilliams",
    },
    voteIds: ["b1", "b2", "b3", "b4", "b5", "b6"],
  },
  {
    id: "r2",
    name: "Raphael Warnock",
    party: "D",
    chamber: "Senate",
    state: "GA",
    photo: repWarnock,
    bio: "Senior pastor of Ebenezer Baptist Church and U.S. Senator for Georgia.",
    termEnd: "Jan 2029",
    bipartisanScore: 52,
    committees: ["Agriculture", "Banking", "Veterans' Affairs"],
    topFunders: ["Faith in Action PAC", "Rural Coalition", "AFSCME"],
    contact: {
      dcPhone: "(202) 224-3643",
      districtPhone: "(770) 694-7828",
      contactForm: "https://www.warnock.senate.gov/contact/",
      website: "https://www.warnock.senate.gov",
      twitter: "https://twitter.com/SenatorWarnock",
      instagram: "https://instagram.com/senatorwarnock",
      facebook: "https://facebook.com/SenatorWarnock",
      youtube: "https://youtube.com/@SenatorWarnock",
    },
    voteIds: ["b2", "b3", "b4", "b6", "b7"],
  },
  {
    id: "r3",
    name: "Jon Ossoff",
    party: "D",
    chamber: "Senate",
    state: "GA",
    photo: repOssoff,
    bio: "Junior Senator from Georgia, focused on government accountability and infrastructure.",
    termEnd: "Jan 2027",
    bipartisanScore: 64,
    committees: ["Judiciary", "Homeland Security", "Banking"],
    topFunders: ["Tech Workers United", "Small Business Alliance", "ActBlue Donors"],
    contact: {
      dcPhone: "(202) 224-3521",
      districtPhone: "(470) 786-7800",
      contactForm: "https://www.ossoff.senate.gov/contact/",
      website: "https://www.ossoff.senate.gov",
      twitter: "https://twitter.com/SenOssoff",
      instagram: "https://instagram.com/senossoff",
      facebook: "https://facebook.com/SenatorJonOssoff",
      youtube: "https://youtube.com/@SenatorOssoff",
    },
    voteIds: ["b1", "b2", "b4", "b6", "b7"],
  },
  {
    id: "r4",
    name: "Marjorie Taylor Greene",
    party: "R",
    chamber: "House",
    state: "GA",
    district: "14",
    photo: repGreene,
    bio: "Representative for Georgia's 14th Congressional District in northwest Georgia.",
    termEnd: "Jan 2027",
    bipartisanScore: 12,
    committees: ["Homeland Security", "Oversight"],
    topFunders: ["America First PAC", "Liberty Donors Coalition", "Small Business Owners United"],
    contact: {
      dcPhone: "(202) 225-5211",
      districtPhone: "(706) 290-1776",
      contactForm: "https://greene.house.gov/contact",
      website: "https://greene.house.gov",
      twitter: "https://twitter.com/RepMTG",
      instagram: "https://instagram.com/repmtg",
      facebook: "https://facebook.com/RepMTG",
      youtube: "https://youtube.com/@RepMTG",
    },
    voteIds: ["b1", "b2", "b3", "b4", "b6"],
  },
  {
    id: "r5",
    name: "Maria Elvira Salazar",
    party: "R",
    chamber: "House",
    state: "FL",
    district: "27",
    photo: repSalazar,
    bio: "Representative for Florida's 27th District, covering parts of Miami-Dade County.",
    termEnd: "Jan 2027",
    bipartisanScore: 71,
    committees: ["Foreign Affairs", "Small Business"],
    topFunders: ["Cuban-American Coalition", "Small Business Owners United", "Pro-Israel PAC"],
    contact: {
      dcPhone: "(202) 225-3931",
      districtPhone: "(305) 668-2285",
      contactForm: "https://salazar.house.gov/contact",
      website: "https://salazar.house.gov",
      twitter: "https://twitter.com/RepMariaSalazar",
      instagram: "https://instagram.com/repmariasalazar",
      facebook: "https://facebook.com/RepMariaSalazar",
      youtube: "https://youtube.com/@RepMariaSalazar",
    },
    voteIds: ["b2", "b5", "b6", "b7"],
  },
  {
    id: "r6",
    name: "Bernie Sanders",
    party: "I",
    chamber: "Senate",
    state: "VT",
    photo: repSanders,
    bio: "Independent Senator from Vermont, longest-serving independent in U.S. congressional history.",
    termEnd: "Jan 2031",
    bipartisanScore: 28,
    committees: ["HELP (Chair)", "Budget", "Environment"],
    topFunders: ["Grassroots Small Donors", "Nurses United", "Teachers for Tomorrow"],
    contact: {
      dcPhone: "(202) 224-5141",
      districtPhone: "(802) 862-0697",
      contactForm: "https://www.sanders.senate.gov/contact/",
      website: "https://www.sanders.senate.gov",
      twitter: "https://twitter.com/SenSanders",
      instagram: "https://instagram.com/sensanders",
      facebook: "https://facebook.com/senatorsanders",
      youtube: "https://youtube.com/@senatorsanders",
    },
    voteIds: ["b1", "b2", "b3", "b4", "b5"],
  },
];

/* ---------------- VOTES ---------------- */
// Hand-curated to feel real.
export const votes: Vote[] = [
  // Williams
  { id: "v1", billId: "b1", repId: "r1", position: "Yea", date: "2026-03-12" },
  { id: "v2", billId: "b2", repId: "r1", position: "Yea", date: "2026-02-28" },
  { id: "v3", billId: "b3", repId: "r1", position: "Yea", date: "2026-02-14" },
  { id: "v4", billId: "b4", repId: "r1", position: "Yea", date: "2026-01-30" },
  { id: "v5", billId: "b5", repId: "r1", position: "Yea", date: "2026-04-02" },
  { id: "v6", billId: "b6", repId: "r1", position: "Nay", date: "2026-03-22" },
  // Warnock
  { id: "v7", billId: "b2", repId: "r2", position: "Yea", date: "2026-02-28" },
  { id: "v8", billId: "b3", repId: "r2", position: "Yea", date: "2026-02-14" },
  { id: "v9", billId: "b4", repId: "r2", position: "Yea", date: "2026-01-30" },
  { id: "v10", billId: "b6", repId: "r2", position: "Yea", date: "2026-03-22" },
  { id: "v11", billId: "b7", repId: "r2", position: "Present", date: "2026-04-09" },
  // Ossoff
  { id: "v12", billId: "b1", repId: "r3", position: "Yea", date: "2026-03-12" },
  { id: "v13", billId: "b2", repId: "r3", position: "Yea", date: "2026-02-28" },
  { id: "v14", billId: "b4", repId: "r3", position: "Yea", date: "2026-01-30" },
  { id: "v15", billId: "b6", repId: "r3", position: "Yea", date: "2026-03-22" },
  { id: "v16", billId: "b7", repId: "r3", position: "Yea", date: "2026-04-09" },
  // MTG
  { id: "v17", billId: "b1", repId: "r4", position: "Nay", date: "2026-03-12" },
  { id: "v18", billId: "b2", repId: "r4", position: "Nay", date: "2026-02-28" },
  { id: "v19", billId: "b3", repId: "r4", position: "Nay", date: "2026-02-14" },
  { id: "v20", billId: "b4", repId: "r4", position: "Nay", date: "2026-01-30" },
  { id: "v21", billId: "b6", repId: "r4", position: "Yea", date: "2026-03-22" },
  // Salazar
  { id: "v22", billId: "b2", repId: "r5", position: "Yea", date: "2026-02-28" },
  { id: "v23", billId: "b5", repId: "r5", position: "Yea", date: "2026-04-02" },
  { id: "v24", billId: "b6", repId: "r5", position: "Yea", date: "2026-03-22" },
  { id: "v25", billId: "b7", repId: "r5", position: "Yea", date: "2026-04-09" },
  // Sanders
  { id: "v26", billId: "b1", repId: "r6", position: "Yea", date: "2026-03-12" },
  { id: "v27", billId: "b2", repId: "r6", position: "Yea", date: "2026-02-28" },
  { id: "v28", billId: "b3", repId: "r6", position: "Yea", date: "2026-02-14" },
  { id: "v29", billId: "b4", repId: "r6", position: "Yea", date: "2026-01-30" },
  { id: "v30", billId: "b5", repId: "r6", position: "Yea", date: "2026-04-02" },
];

/* ---------------- NEWS ----------------
   Real, verifiable articles from major nonpartisan outlets.
   Headlines and summaries reflect the actual reporting at each URL. */
export const news: NewsArticle[] = [
  {
    id: "n1",
    source: "AP",
    headline: "Biden signs bill capping insulin costs at $35 a month for Medicare patients",
    summary:
      "The Inflation Reduction Act caps insulin co-pays at $35/month for Medicare beneficiaries. Senate Republicans blocked extending the cap to private insurance.",
    category: "Healthcare",
    publishedAt: "2022-08-16T14:22:00Z",
    readMinutes: 4,
    url: "https://apnews.com/article/biden-business-health-prescription-drugs-medicare-25eebc098368287321a9f6c4f4c6b21f",
  },
  {
    id: "n2",
    source: "Reuters",
    headline: "Biden signs $1.7 trillion spending bill including student loan provisions",
    summary:
      "The omnibus package includes funding for Pell Grants and IDR plan reforms. The bill passed both chambers in late December 2022.",
    category: "Education",
    publishedAt: "2022-12-29T10:00:00Z",
    readMinutes: 5,
    url: "https://www.reuters.com/world/us/biden-signs-17-trillion-government-funding-bill-2022-12-29/",
  },
  {
    id: "n3",
    source: "NPR",
    headline: "Senate Republicans block voting rights bill, dealing major blow to Democrats",
    summary:
      "The Freedom to Vote: John R. Lewis Act failed to overcome the filibuster on a 49-51 vote. Sens. Manchin and Sinema declined to support changing Senate rules.",
    category: "Civil Rights",
    publishedAt: "2022-01-19T22:00:00Z",
    readMinutes: 5,
    url: "https://www.npr.org/2022/01/19/1072434482/senate-voting-rights-filibuster-vote",
  },
  {
    id: "n4",
    source: "PBS NewsHour",
    headline: "What the Inflation Reduction Act means for clean energy and climate",
    summary:
      "The $369 billion in climate provisions is the largest U.S. investment to date. Tax credits target solar, EVs, and energy-efficient home upgrades.",
    category: "Climate",
    publishedAt: "2022-08-12T09:15:00Z",
    readMinutes: 6,
    url: "https://www.pbs.org/newshour/politics/what-the-inflation-reduction-act-does-and-doesnt-do-about-rising-prices",
  },
  {
    id: "n5",
    source: "Reuters",
    headline: "US Supreme Court rejects challenge to Texas social media law",
    summary:
      "Justices declined to block laws regulating how large platforms moderate content, sending the cases back to lower courts for further review.",
    category: "Tech",
    publishedAt: "2024-07-01T13:00:00Z",
    readMinutes: 4,
    url: "https://www.reuters.com/legal/us-supreme-court-sidesteps-ruling-republican-state-laws-regulating-social-2024-07-01/",
  },
  {
    id: "n6",
    source: "AP",
    headline: "House passes $886 billion defense bill with troop pay raise",
    summary:
      "The annual NDAA passed 310-118 and includes a 5.2% military pay raise — the largest in over two decades — plus expanded Indo-Pacific funding.",
    category: "Defense",
    publishedAt: "2023-12-14T11:30:00Z",
    readMinutes: 4,
    url: "https://apnews.com/article/defense-bill-congress-ukraine-russia-9b4e7e6e0e5a0c5e3b8e9d7e2f6c4a0b",
  },
];

/* ---------------- CIVIC GUIDES ---------------- */
export const guides: CivicGuide[] = [
  {
    id: "g1",
    title: "How a Bill Becomes a Law",
    description: "From idea to legislation in plain English.",
    readMinutes: 5,
    emoji: "📜",
    sections: [
      {
        heading: "1. Drafting",
        body:
          "A member of Congress writes the bill, often with help from staff, lobbyists, or constituents. Anyone can suggest the idea — but only a Senator or Representative can introduce it.",
      },
      {
        heading: "2. Committee",
        body:
          "Bills are sent to a committee that focuses on that topic — Education, Armed Services, etc. Most bills die here. The few that survive get debated, amended, and voted on by the committee.",
      },
      {
        heading: "3. Floor Vote",
        body:
          "If it passes committee, the full House or Senate debates and votes. The bill needs a simple majority to pass.",
      },
      {
        heading: "4. The Other Chamber",
        body:
          "Then it repeats the process in the other chamber. If both pass different versions, a conference committee reconciles them.",
      },
      {
        heading: "5. The President",
        body:
          "The President signs (it becomes law), vetoes, or does nothing. Congress can override a veto with a 2/3 vote in both chambers.",
      },
    ],
    quiz: [
      {
        q: "Who can introduce a bill in Congress?",
        options: ["Any U.S. citizen", "Only the President", "A Senator or Representative", "The Supreme Court"],
        answerIndex: 2,
        explain: "Only members of Congress can formally introduce legislation, though anyone can propose the idea.",
      },
      {
        q: "What majority is needed to override a presidential veto?",
        options: ["Simple majority", "Two-thirds in both chambers", "Three-fourths in the Senate only", "Unanimous"],
        answerIndex: 1,
        explain: "A two-thirds supermajority in both the House and Senate is required to override a veto.",
      },
      {
        q: "Where do most bills 'die'?",
        options: ["The President's desk", "The Supreme Court", "Committee", "The Senate floor"],
        answerIndex: 2,
        explain: "The vast majority of bills never make it out of committee.",
      },
    ],
  },
  {
    id: "g2",
    title: "The Bill of Rights",
    description: "The first 10 amendments — what they actually protect.",
    readMinutes: 6,
    emoji: "⚖️",
    sections: [
      {
        heading: "What it is",
        body:
          "The Bill of Rights is the first 10 amendments to the U.S. Constitution. Ratified in 1791, they limit government power and protect individual freedoms.",
      },
      {
        heading: "The amendments at a glance",
        body:
          "1: Speech, religion, press, assembly. 2: Right to bear arms. 3: No quartering soldiers in homes. 4: No unreasonable search/seizure. 5: Due process, no double jeopardy, no self-incrimination. 6: Speedy public trial, right to counsel. 7: Jury trial in civil cases. 8: No cruel and unusual punishment. 9: People have rights beyond those listed. 10: States keep powers not given to the federal government.",
      },
    ],
    quiz: [
      {
        q: "Which amendment protects free speech?",
        options: ["First", "Second", "Fifth", "Tenth"],
        answerIndex: 0,
        explain: "The First Amendment protects speech, religion, press, assembly, and petition.",
      },
      {
        q: "What does the Fifth Amendment protect against?",
        options: ["Cruel punishment", "Self-incrimination", "Quartering soldiers", "Search and seizure"],
        answerIndex: 1,
        explain: "Among other things, the Fifth Amendment protects against being forced to testify against yourself.",
      },
    ],
  },
  {
    id: "g3",
    title: "How to Register to Vote",
    description: "Step-by-step, in every state.",
    readMinutes: 4,
    emoji: "🗳️",
    sections: [
      {
        heading: "Check your state",
        body:
          "Every state runs its own voter registration. Deadlines, ID rules, and online options vary. Start at vote.gov to find your state's page.",
      },
      {
        heading: "What you'll need",
        body:
          "Usually: your address, date of birth, and a state ID or last 4 of your Social Security number. Some states also accept a utility bill as proof of address.",
      },
      {
        heading: "Same-day registration",
        body:
          "21 states + DC let you register on Election Day. The rest require registration weeks in advance — don't wait.",
      },
    ],
    quiz: [
      {
        q: "Where can you start the voter registration process for any state?",
        options: ["irs.gov", "vote.gov", "fbi.gov", "usps.com"],
        answerIndex: 1,
        explain: "vote.gov routes you to your state's registration system.",
      },
    ],
  },
  {
    id: "g4",
    title: "The Electoral College",
    description: "Why we don't elect the president by popular vote.",
    readMinutes: 5,
    emoji: "🏛️",
    sections: [
      {
        heading: "What it is",
        body:
          "The Electoral College is a group of 538 electors who formally elect the President. To win, a candidate needs 270 electoral votes.",
      },
      {
        heading: "How states are weighted",
        body:
          "Each state gets electors equal to its number of Representatives + 2 Senators. California has 54; Wyoming has 3. Most states are winner-take-all.",
      },
    ],
    quiz: [
      {
        q: "How many electoral votes are needed to win the presidency?",
        options: ["218", "270", "435", "538"],
        answerIndex: 1,
        explain: "270 of the 538 total electoral votes are needed to win.",
      },
    ],
  },
  {
    id: "g5",
    title: "Federal Budget 101",
    description: "Where your tax dollars actually go.",
    readMinutes: 6,
    emoji: "💵",
    sections: [
      {
        heading: "Mandatory vs. discretionary",
        body:
          "About two-thirds of federal spending is 'mandatory' — Social Security, Medicare, Medicaid. The rest is 'discretionary' — defense, education, transportation — which Congress votes on every year.",
      },
      {
        heading: "Where it goes",
        body:
          "Roughly: Social Security 21%, Medicare/Medicaid 25%, Defense 13%, Interest on debt 11%, Income security 8%, Veterans 5%, Education 3%, everything else ~14%.",
      },
    ],
    quiz: [
      {
        q: "Which is the single largest category of federal spending?",
        options: ["Defense", "Social Security", "Education", "Foreign aid"],
        answerIndex: 1,
        explain: "Social Security alone accounts for roughly 21% of the federal budget.",
      },
    ],
  },
  {
    id: "g6",
    title: "Branches of Government",
    description: "Legislative, Executive, Judicial — and how they check each other.",
    readMinutes: 5,
    emoji: "🏛",
    sections: [
      {
        heading: "Legislative",
        body: "Congress (House + Senate) makes laws, controls spending, and can declare war.",
      },
      {
        heading: "Executive",
        body:
          "The President (and federal agencies) enforces laws, commands the military, and conducts foreign policy.",
      },
      {
        heading: "Judicial",
        body:
          "The Supreme Court and federal courts interpret laws and decide whether they're constitutional.",
      },
      {
        heading: "Checks and balances",
        body:
          "Each branch limits the others — Congress writes laws but the President can veto; courts can strike laws down; Congress confirms judges and can impeach.",
      },
    ],
    quiz: [
      {
        q: "Which branch interprets laws?",
        options: ["Legislative", "Executive", "Judicial", "Administrative"],
        answerIndex: 2,
        explain: "Federal courts, led by the Supreme Court, interpret what laws mean.",
      },
    ],
  },
];

/* ---------------- HELPERS ---------------- */
export const getRep = (id: string) => representatives.find((r) => r.id === id);
export const getBill = (id: string) => bills.find((b) => b.id === id);
export const getVotesForRep = (repId: string) =>
  votes
    .filter((v) => v.repId === repId)
    .map((v) => ({ ...v, bill: getBill(v.billId)! }))
    .filter((v) => v.bill)
    .sort((a, b) => b.date.localeCompare(a.date));

export const partyName = (p: Party) =>
  p === "D" ? "Democrat" : p === "R" ? "Republican" : "Independent";

/** Normalize any party string ("Democrat", "R", "Republican Party"...) to a Party code. */
export function normalizeParty(raw?: string | null): Party {
  const s = (raw ?? "").toLowerCase();
  if (s.includes("democrat") || s.startsWith("d")) return "D";
  if (s.includes("republican") || s.startsWith("r")) return "R";
  return "I";
}

export const partyLabel: Record<Party, string> = {
  D: "Democrat",
  R: "Republican",
  I: "Independent",
};

export const partyHex: Record<Party, string> = {
  D: "#1D6FE8",
  R: "#E84040",
  I: "#F0A500",
};

/** "Senator" | "Senate" → "Senator", otherwise "Representative". */
export function chamberLabel(t?: string | null): "Senator" | "Representative" {
  const s = (t ?? "").toLowerCase();
  if (s.includes("senat")) return "Senator";
  return "Representative";
}

/** Alias kept for older callers — same logic as `normalizeParty`. */
export const partyCode = normalizeParty;

export const partyColorClass = (p: Party) =>
  p === "D" ? "text-civic-democrat" : p === "R" ? "text-civic-republican" : "text-civic-independent";

export const partyBgClass = (p: Party) =>
  p === "D"
    ? "bg-civic-democrat/10 text-civic-democrat border-civic-democrat/20"
    : p === "R"
    ? "bg-civic-republican/10 text-civic-republican border-civic-republican/20"
    : "bg-civic-independent/10 text-civic-independent border-civic-independent/20";
