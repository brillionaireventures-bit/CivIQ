// Demo enrichment data layered on top of civiq.ts. Pure TS, no network.
// Keyed by billId / repId from civiq.ts.

export interface Tally {
  yea: number;
  nay: number;
  chamber: "House" | "Senate";
  passThreshold: number;
}

export interface DistrictImpact {
  headline: string;
  detail: string;
  affected: number;
  district: string;
}

export interface ReactionCounts {
  outraged: number;
  disappointed: number;
  expected: number;
  approved: number;
  celebrating: number;
}

export interface RelatedBill {
  billId?: string;
  title: string;
  status: "scheduled" | "voted";
  note: string;
}

export interface CampaignPromise {
  promise: string;
  relatedBillIds: string[];
}

export const tallies: Record<string, Tally> = {
  b1: { yea: 224, nay: 209, chamber: "House", passThreshold: 218 },
  b2: { yea: 67, nay: 33, chamber: "Senate", passThreshold: 51 },
  b3: { yea: 228, nay: 205, chamber: "House", passThreshold: 218 },
  b4: { yea: 49, nay: 51, chamber: "Senate", passThreshold: 51 },
  b5: { yea: 0, nay: 0, chamber: "House", passThreshold: 218 },
  b6: { yea: 310, nay: 118, chamber: "House", passThreshold: 218 },
  b7: { yea: 0, nay: 0, chamber: "Senate", passThreshold: 51 },
};

export const districtImpact: Record<string, DistrictImpact> = {
  b1: {
    headline: "89,000 borrowers in your district",
    detail:
      "Approximately 89,000 people in GA-5 carry federal student loan debt. This bill caps their interest at 4%.",
    affected: 89000,
    district: "GA-5",
  },
  b2: {
    headline: "62,000 diabetics in your district",
    detail:
      "An estimated 62,000 residents of GA-5 live with diabetes and rely on insulin. This bill caps their cost at $35/month.",
    affected: 62000,
    district: "GA-5",
  },
  b3: {
    headline: "12,400 clean-energy jobs at stake",
    detail:
      "Atlanta is projected to add 12,400 solar and grid jobs under this funding by 2030.",
    affected: 12400,
    district: "GA-5",
  },
  b4: {
    headline: "Your right to vote",
    detail:
      "Georgia is one of 9 states that would have been subject to renewed federal preclearance under this bill.",
    affected: 0,
    district: "GA-5",
  },
  b6: {
    headline: "23,500 service members in Georgia",
    detail:
      "Roughly 23,500 active-duty troops are stationed in Georgia and would receive the pay raise.",
    affected: 23500,
    district: "GA-5",
  },
};

export const reactions: Record<string, ReactionCounts> = {
  b1: { outraged: 412, disappointed: 318, expected: 901, approved: 2104, celebrating: 1488 },
  b2: { outraged: 188, disappointed: 240, expected: 612, approved: 3120, celebrating: 2055 },
  b3: { outraged: 305, disappointed: 410, expected: 740, approved: 1820, celebrating: 990 },
  b4: { outraged: 2847, disappointed: 1203, expected: 891, approved: 445, celebrating: 234 },
  b5: { outraged: 520, disappointed: 612, expected: 1402, approved: 388, celebrating: 95 },
  b6: { outraged: 720, disappointed: 540, expected: 1820, approved: 1240, celebrating: 410 },
  b7: { outraged: 110, disappointed: 220, expected: 905, approved: 1240, celebrating: 308 },
};

export const relatedBills: Record<string, RelatedBill[]> = {
  b1: [
    { title: "Higher Education Act Reauthorization", status: "scheduled", note: "Scheduled vote: June 14, 2026" },
    { billId: "b3", title: "Clean Energy Workforce Act", status: "voted", note: "Voted Feb 14 · Passed 228–205" },
  ],
  b2: [
    { title: "Medicare Negotiation Expansion", status: "scheduled", note: "Scheduled vote: July 9, 2026" },
  ],
  b3: [
    { billId: "b6", title: "National Defense Authorization Act FY26", status: "voted", note: "Voted Mar 22 · Passed 310–118" },
  ],
  b4: [
    { title: "Election Worker Protection Act", status: "scheduled", note: "Scheduled vote: May 30, 2026" },
    { billId: "b1", title: "Student Loan Transparency & Relief Act", status: "voted", note: "Voted Mar 12 · Passed 224–209" },
  ],
  b5: [
    { title: "Kids Online Safety Act", status: "scheduled", note: "Scheduled vote: June 4, 2026" },
  ],
  b6: [],
  b7: [],
};

export const campaignPromises: Record<string, CampaignPromise[]> = {
  r1: [
    { promise: "I will fight to cancel student debt.", relatedBillIds: ["b1"] },
    { promise: "I will protect every Georgian's right to vote.", relatedBillIds: ["b4"] },
    { promise: "I will lower the cost of insulin for working families.", relatedBillIds: ["b2"] },
  ],
  r2: [
    { promise: "Affordable insulin for every American.", relatedBillIds: ["b2"] },
    { promise: "Restore the Voting Rights Act.", relatedBillIds: ["b4"] },
  ],
  r3: [
    { promise: "Invest in clean-energy jobs.", relatedBillIds: ["b3"] },
    { promise: "Cut taxes for small businesses.", relatedBillIds: ["b7"] },
  ],
  r4: [
    { promise: "Oppose federal student loan bailouts.", relatedBillIds: ["b1"] },
  ],
  r6: [
    { promise: "Make healthcare a human right.", relatedBillIds: ["b2"] },
    { promise: "Cancel student debt.", relatedBillIds: ["b1"] },
  ],
};

export interface DailyDigest {
  date: string;
  items: { billId: string; passed: boolean }[];
  alignmentWith: number;
  alignmentOf: number;
}

export const dailyDigest: DailyDigest = {
  date: "2026-05-18",
  items: [
    { billId: "b6", passed: true },
    { billId: "b4", passed: false },
    { billId: "b3", passed: true },
  ],
  alignmentWith: 2,
  alignmentOf: 3,
};
